---
title: AIDMS 的共享儲存存取：Pod 怎麼讀到 VAST／NetApp 上的資料
created: 2026-12-09
updated: 2026-12-09
verified: null
status: draft
tags: [aidms, storage, csi, pvc, vast-data, netapp, kubernetes]
---

# AIDMS 的共享儲存存取

待研究事項，2026-12-09 記錄。內容為討論中形成的需求判斷，尚未查證各 CSI driver 的現行版本與相容表，也未做實測；沒有作出採用決策。

## 1. 問題

AIDMS 2.0 在 Kubernetes 多節點上跑 Job（例如 LLM fine-tune），資料集與 checkpoint 放在共享儲存（VAST 或 NetApp ONTAP）。要回答三件事：

1. Pod 的儲存流量怎麼保證走 DGX 的儲存埠（BlueField-3 P1），不走前端。
2. Pod 怎麼拿到資料的讀寫權限。
3. AIDMS 本身要新增哪些功能。

## 2. 目前的理解（推論，待查證）

- **流量走哪個介面由主機路由決定**：儲存埠 IP 與儲存系統 IP 在同一網段時自然直連；跨網段要在節點加靜態路由。容器用主機的網路堆疊，不需另外設定。儲存端的匯出規則通常只允許儲存網段的來源 IP，走錯介面會被拒絕。驗證：`ip route get <儲存 IP>`、`ss -tn` 看連線的本機 IP。
- **路 A 與路 B 走的介面相同**：兩條路只差「誰執行 mount」（管理員／Pod 規格 vs CSI node plugin），mount 之後資料流都由節點路由決定；CSI 不會自動選儲存埠，靜態掛載也不會因此改走前端。路 A 少的是管理面（每 Project 空間、配額、快照、自動開空間），不是資料路徑。
- **權限有兩道**：儲存端匯出規則（NetApp export-policy／SVM、VAST view policy／tenant）決定哪些節點能掛；檔案層以 UID／GID 比對，Pod 的 `securityContext.runAsUser`／`fsGroup` 要和儲存端檔案擁有者一致，最好共用同一個 LDAP。root 在 root_squash 下會被降成 nobody。
- **Pod 層與主機層不同（2026-12-09 技術主管補充）**：主機 mount 走主機路由，會走 BF3 儲存埠；但 Pod 住在 CNI 的 Pod 網路，預設綁在前端 bond0，Pod 自己對儲存講話（Pod 內 NFS client、S3、CSI 以 RDMA 掛載、GPUDirect Storage）時看不到 BF3、拿不到 RDMA 裝置，全部走前端。要讓 Pod 用 BF3 儲存埠，必須整合 NVIDIA Network Operator：MOFED 驅動容器、Multus 第二網卡（host-device／macvlan／SR-IOV）接在儲存網段、RDMA 裝置外掛、NicClusterPolicy。驗證分兩層：主機 `ip route get`；Pod 內 `ip addr` 看到儲存網段的第二網卡、`ibv_devices` 列得出 RDMA 裝置。
- **兩家掛載方式不同**：NetApp 以 NFSv4.1 pNFS＋session trunking 分散到各 LIF，用 RDMA 時儲存埠要 active/passive bond 或各自獨立放不同 VLAN；VAST 以多個 VIP 分散。GPUDirect Storage 需要 NFS over RDMA、節點裝 nvidia-fs、容器拿到 RDMA 裝置。相關：[DGX B300 的三套網路](../../../../topics/ai-infrastructure/dgx-b300-network/index.html)、[VAST 架構研究](../../../vast-data/architecture/index.html)。

## 3. 兩條做法

| | A：靜態掛載 | B：CSI 動態供應 |
| --- | --- | --- |
| 做法 | 節點預先掛 NFS，或 Pod 用內建 `nfs` volume 寫死路徑 | 裝 CSI driver（NetApp Trident、VAST CSI），StorageClass 定義空間種類，Project 開 PVC |
| 網路前提 | 主機 mount＋hostPath 不需 Network Operator，但只有 TCP 的 NFS，無 RDMA | 要 RDMA／GPUDirect Storage 或 Pod 直接存取儲存，必須先整合 Network Operator |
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

- **整合 NVIDIA Network Operator**（第一優先）：要讓 Pod 用 BF3 儲存埠與 RDMA 的前提；查證其與 DGX OS、GPU Operator、所用 CNI 的相容版本，以及第二網卡採 host-device、macvlan 還是 SR-IOV。
  - **GPUDirect Storage（GDS）是此項的子項**：裸機上 GDS 只需 MOFED＋`nvidia-fs`（DGX OS 內建）＋儲存端 NFS over RDMA；但 Pod 要用 GDS，必須同時具備四樣：Network Operator 給 Pod 的 RDMA 裝置與儲存網段第二網卡、GPU Operator 提供的 `nvidia-fs` 與 GPU 裝置、CSI 的 StorageClass 以 `proto=rdma` 掛載（或主機先用 RDMA mount）、儲存端已開 NFS over RDMA。缺任一樣 GDS 不會動；沒有 Network Operator 時 Pod 連 RDMA 裝置都申請不到。待查證：GPU Operator 與 Network Operator 的相容版本組合、所選 CSI driver 是否支援 RDMA 掛載參數。
- Trident 與 VAST CSI 的現行版本、對 ONTAP／VAST OS 版本的相容表、RDMA mount options 的支援方式。
- 節點需求：nfs-utils、MOFED、`rpcrdma`、nvidia-fs 在 DGX OS 的版本。
- 多租戶身分：是否接公司 LDAP，UID 範圍怎麼分配給 Project。
- 與現有 Job／排程功能的責任界線（PVC 的生命週期由誰管）。
- 先以路 A 跑通資料路徑與權限，再把第 4 節排進開發計畫——這是建議，未核定。
