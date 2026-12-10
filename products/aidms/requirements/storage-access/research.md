---
title: AIDMS 的共享儲存存取：Pod 怎麼讀到 VAST／NetApp 上的資料
created: 2026-12-09
updated: 2026-12-10
verified: 2026-12-10
status: draft
tags: [aidms, storage, csi, pvc, vast-data, netapp, kubernetes, network-operator]
---

# AIDMS 的共享儲存存取

> 閱讀方式：[導覽頁：Pod 到儲存的路徑](storage-access.html)（12 步，可切換連線方式與位址轉換，看出口與來源位址怎麼變）。

待研究事項，2026-12-09 記錄；2026-12-10 對照公開文件重新查證並修正第 2 節與第 3 節的網路前提。未做實測；沒有作出採用決策。

## 1. 問題

AIDMS 2.0 在 Kubernetes 多節點上跑 Job（例如 LLM fine-tune），資料集與 checkpoint 放在共享儲存（VAST 或 NetApp ONTAP）。要回答三件事：

1. Pod 的儲存流量怎麼保證走 DGX 的儲存埠（BlueField-3 P1），不走前端。
2. Pod 怎麼拿到資料的讀寫權限。
3. AIDMS 本身要新增哪些功能。

## 2. 目前的理解（2026-12-10 查證後）

- **出口由主機路由表決定**：儲存埠位址與儲存服務位址在同一網段時直連；跨網段要在節點加靜態路由，否則落到預設路由走前端。驗證：`ip route get <儲存 IP>`。
- **掛載進來的目錄（hostPath、in-tree NFS、CSI／PVC）由主機 kernel 連儲存**：容器只是讀寫一個目錄，發 NFS 請求的是主機的 NFS 用戶端。CSI 的節點元件以主機網路在主機上執行掛載——NetApp 的知識庫寫明 Trident 的 node daemonset 一律使用主機網路，NFS 走工作節點自己的儲存介面；VAST 的文件寫 node pod「在它所在的節點（主機）上建立掛載」。所以這三種做法的資料路徑相同，都走主機路由表選出的介面，不需要額外元件。
- **路 A 與路 B 走的介面相同**：兩條路只差「誰執行 mount」（管理員 vs CSI 節點元件）。路 A 少的是管理面（每 Project 空間、配額、快照、自動開空間），不是資料路徑。
- **RDMA 掛載是主機層的事**：`proto=rdma,port=20049` 寫在掛載參數（CSI 則寫在 StorageClass 的 mountOptions；VAST 文件的範例即如此），需要主機有網卡的 RDMA 驅動、儲存端開啟 NFS over RDMA。GPU Operator 的文件說網卡驅動可由 Network Operator 管理，或直接裝在主機上（`driver.rdma.useHostMofed=true`）；DGX OS 已內建。
- **Pod 內的程式自己連線時**（S3 用戶端、容器內自跑的檔案系統用戶端）：封包先進主機，仍由同一張路由表選出口；離開叢集時，叢集網路通常把來源改成節點位址（Calico 的 `natOutgoing`）。會失敗的情況是：目的地不在儲存網段又沒有靜態路由（走前端）、或沒有位址轉換（儲存看到 Pod 位址）。
- **什麼時候才需要 Network Operator**（或等效的手動設定）：Pod 自己要握有第二網卡或 RDMA 裝置時——多節點訓練的 Pod 之間走 RoCE（GPUDirect RDMA）、Pod 內的使用者空間 RDMA 程式、要讓 Pod 以自己的位址出現在儲存網段。Network Operator 管的是：DOCA-OFED 驅動、RDMA 共享裝置外掛、SR-IOV 裝置外掛、Multus、位址配發（NV-IPAM）、NicClusterPolicy／NicNodePolicy。
- **更正（2026-12-10）**：2026-12-09 版寫「Pod 自己對儲存講話時看不到 BF3，全部走前端；要讓 Pod 用 BF3 儲存埠必須整合 Network Operator」。這句話對「Pod 自己要用 RDMA 裝置」的情境成立，但套用到一般的 NFS 掛載（含 CSI／PVC 與 RDMA 掛載）過寬：那些情況做事的是主機，不受 Pod 網路影響。技術主管於 2026-12-09 的說法（未整合 Network Operator 都走前端）與此不完全一致，建議以實測定案：CSI 掛一個 PVC 後，在節點上看 `nfsstat -m` 的 `clientaddr` 與 `proto`。
- **權限有兩道**：儲存端匯出規則（NetApp export-policy／SVM、VAST view policy／tenant）以來源位址決定能不能掛；檔案層以 UID／GID 比對，Pod 的 `securityContext.runAsUser`／`fsGroup` 要和儲存端檔案擁有者一致，最好共用同一個 LDAP。root 在 root_squash 下會被降成 nobody。
- **兩家掛載方式不同**：NetApp 以 NFSv4.1 pNFS＋session trunking（ONTAP 9.14.1 起）分散到各 LIF，另有 nconnect；VAST 以多個 VIP 分散，其 NFS 用戶端提供 `nconnect`、`remoteports` 等多路徑參數。相關：[DGX B300 的三套網路](../../../../topics/ai-infrastructure/dgx-b300-network/index.html)、[VAST 架構研究](../../../vast-data/architecture/index.html)。

## 3. 兩條做法

| | A：靜態掛載 | B：CSI 動態供應 |
| --- | --- | --- |
| 做法 | 節點預先掛 NFS，或 Pod 用內建 `nfs` volume 寫死路徑 | 裝 CSI driver（NetApp Trident、VAST CSI），StorageClass 定義空間種類，Project 開 PVC |
| 資料路徑 | 主機 kernel 連儲存，走主機路由表選出的介面 | 相同（CSI 節點元件以主機網路掛載） |
| 網路前提 | 儲存服務位址在儲存網段，或有靜態路由；TCP 不需額外元件 | 相同；RDMA 掛載另需主機 RDMA 驅動、儲存端開啟、StorageClass 加掛載參數 |
| AIDMS 要改 | Job 的 Pod 規格掛路徑、設 UID | 見第 4 節 |
| 隔離與配額 | 只能靠子目錄與 UID，無每 Project 配額與快照 | 每個 Project 獨立 volume／view，配額與快照在儲存端生效 |
| 適用 | PoC、單租戶、先驗證資料路徑 | 產品化、多 Project |
| 換儲存廠牌 | 改每台節點的掛載 | 換 driver 與 StorageClass，AIDMS 程式不動 |

## 4. 走 B 時 AIDMS 要新增的功能

1. Project 建立時自動開 PVC（資料集、checkpoint 各一；StorageClass 由管理員設定），刪除時回收。
2. Job 的 Pod 規格掛 PVC，不寫死廠牌或路徑。
3. Project 成員的 UID／GID 寫進 Pod securityContext，與儲存端一致。
4. 配額與用量顯示（PVC 大小與儲存端 API）。
5. 可選：快照（snapshot controller 與 VolumeSnapshotClass）、S3 金鑰發放給物件存取的 Job。

原則：AIDMS 只對 PVC 與 StorageClass 講話，不綁定廠牌。

## 5. 待查證與未解

- **實測資料路徑**（第一優先）：CSI 掛 PVC 後在節點上確認 `clientaddr` 是儲存網段位址；再以 `proto=rdma` 掛一次確認 RDMA 成立。這一步同時回答「是否必須整合 Network Operator」。
- **GPUDirect Storage（GDS）**：需要 `nvidia-fs` 模組（GPU Operator 的 `gds.enabled=true`，或主機已有）、網卡 RDMA 驅動（Network Operator 或主機）、NFS over RDMA 掛載、容器內有對應的程式庫。GPU Operator 文件的 GDS 驗證只檢查節點上的 `nvidia_fs`，沒有寫明 Pod 是否要另外申請 RDMA 裝置資源——需實測。
- **Network Operator**：若要做多節點訓練（Pod 之間 RoCE）或讓 Pod 有儲存網段的第二網卡，才需要整合；查證其與 DGX OS、GPU Operator、所用 CNI 的相容版本，以及第二網卡採 host-device、macvlan 還是 SR-IOV。
- 叢集網路外掛的位址轉換範圍與多網卡節點的行為（Pod 內 S3 用戶端的出口與來源位址）。
- Trident 與 VAST CSI 的現行版本、對 ONTAP／VAST OS 版本的相容表。
- 多租戶身分：是否接公司 LDAP，UID 範圍怎麼分配給 Project。
- 與現有 Job／排程功能的責任界線（PVC 的生命週期由誰管）。
- 先以路 A 跑通資料路徑與權限，再把第 4 節排進開發計畫——這是建議，未核定。

## 6. 來源（查詢日期 2026-12-10）

- NetApp 知識庫：[Can Trident use Multus on OpenShift for the storage network?](https://kb.netapp.com/Cloud/Astra/Trident/Can_Trident_use_Multus_on_OpenShift_for_the_storage_network%3F)（節點元件一律使用主機網路）；[Trident Pod 安全設定](https://docs.netapp.com/us-en/trident-2602/trident-reference/pod-security.html)
- VAST：[About VAST CSI Driver](https://kb.vastdata.com/documentation/docs/about-vast-csi-driver-new)、[Using Storage Classes](https://kb.vastdata.com/documentation/docs/using-storage-classes)（mountOptions 範例含 `proto=rdma`）
- NVIDIA：[GPU Operator：GPUDirect RDMA and GPUDirect Storage](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/gpu-operator-rdma.html)、[Network Operator v26.7.0：NicNodePolicy](https://docs.nvidia.com/networking/display/kubernetes2670/customizations/nic-node-policy.html)、[GDS：VAST NFSoRDMA 與多路徑](https://docs.nvidia.com/gpudirect-storage/troubleshooting-guide/setting-up-and-troubleshooting-vast-data-nfsordma-multipath.html)
- Calico：[Configure outgoing NAT](https://docs.tigera.io/calico/latest/networking/configuring/workloads-outside-cluster)
- NetApp ONTAP：[NFS trunking](https://docs.netapp.com/us-en/ontap/nfs-trunking/index.html)、[Configure NICs for NFS over RDMA](https://docs.netapp.com/us-en/ontap/nfs-rdma/configure-nics-task.html)
