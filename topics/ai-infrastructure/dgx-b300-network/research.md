---
title: DGX B300 的三套網路：前端、儲存、後端怎麼接、怎麼編址
created: 2026-12-08
updated: 2026-12-10
verified: 2026-12-10
status: research-note
tags: [dgx-b300, networking, bluefield-3, connectx-8, rocev2, ipam, ai-infrastructure]
---

# DGX B300 的三套網路：前端、儲存、後端

查證日期：2026-12-08；2026-12-10 重新核對所列公開文件，內容無需更動。本文整理一台 DGX B300 接進 AI POD 時的網路分工與位址規劃方式，並以一套**示範配置**（見第 3 節）把規則具體化。示範配置是本筆記自行設計的，依 NVIDIA DGX B300 參考架構與 Cisco AI POD 的典型接法，位址、VLAN、埠位與設備名稱不對應任何實際環境。verified 表示已核對所列公開文件，未取得設備實測。

閱讀方式：[導覽頁（12 步互動）](dgx-b300-network.html) 把本文的內容做成逐步出場的圖與可調參數的探索區；本文是事實與出處的來源，`core.js` 是數字與公式的來源。

## 1. 研究問題與摘要

**問題**：一張 DGX B300 的 IP／埠位配置表為什麼有那麼多列、那麼多 IP？每一條線在做什麼？

**結論**：一台 DGX B300 身上有三套彼此獨立的網路，各走各的網卡與線：

| 網路 | 網卡與埠 | 線數 | 編址方式 | 用途 |
| --- | --- | --- | --- | --- |
| 後端（運算） | 8 張 ConnectX-8，每張 800G 埠設成 2 × 400G | 16 | 每條線一個 /31，第 3 層路由 | GPU ↔ GPU 的 RDMA（RoCEv2） |
| 儲存 | 2 張 BlueField-3 的 P1 | 2 | 各自一個 IP，同一 VLAN | 讀寫儲存叢集，MTU 9000／9216 |
| 前端（帶內） | 2 張 BlueField-3 的 P2 | 2 | 兩條線 LACP 綁成 bond0，一個 IP | 使用者與其他網段存取服務，經防火牆 |

另有 BMC 走 OOB 管理網路，不在本文範圍。一台 DGX 共 20 條 400G 線、3 個一般 IP、16 個點對點 IP；配置表裡每台 6 列（BF3 四埠各一列、後端兩個平面各一列）。四台機器規則完全一樣，只有編號在變。

## 2. 依據

### 2.1 硬體與分工

- DGX B300 配備 8 張 ConnectX-8 SuperNIC 與 2 張雙埠 BlueField-3 DPU，每埠 400 Gb/s。來源：[NVIDIA DGX B300 User Guide](https://docs.nvidia.com/dgx/dgxb300-user-guide/introduction-to-dgxb300.html)。
- NVIDIA 參考架構把 BF3 的埠分成儲存與帶內管理兩組，每組一對、提供平行路徑；運算網路由 ConnectX-8 承擔。來源：[DGX SuperPOD B300 Reference Architecture – Network Fabrics](https://docs.nvidia.com/dgx-superpod/reference-architecture/scalable-infrastructure-b300-xdr/latest/network-fabrics.html)。
- ConnectX-8 設成 2 × 400G、接到兩個互為備援的後端平面，是 Cisco 以太網 AI 叢集的做法。來源：[Cisco Nexus 9000 Enterprise Reference Architecture for GB300 NVL72／B300](https://www.cisco.com/c/en/us/products/collateral/data-center-networking/n9000-gb300-nvl72-era.html)。
- BlueField-3 與 ConnectX 系列的埠可在 InfiniBand 與 Ethernet 之間切換，出廠預設依型號而異，以 `mlxconfig` 查詢與設定 `LINK_TYPE_P1/P2`。來源：[BlueField-3 Networking Platform User Guide – Setting High-Speed-Port Link Type](https://docs.nvidia.com/networking/display/BF3DPU/Setting+High-Speed-Port+Link+Type)。

### 2.2 後端：無損以太網與 /31

- RoCEv2 依賴 PFC 與 ECN 做無損；接收端收到 ECN 標記後送 CNP 通知來源減速。來源：[NVIDIA Cumulus Linux – RDMA over Converged Ethernet](https://docs.nvidia.com/networking-ethernet-software/cumulus-linux-513/Layer-1-and-Switch-Ports/Quality-of-Service/RDMA-over-Converged-Ethernet-RoCE/)。
- Cisco AI 藍圖：RoCEv2 標 DSCP 24 進 qos-group 3（no-drop、ECN-WRED）、CNP 標 DSCP 48 進 strict priority 隊列、交換器 MTU 9216，後端用第 3 層路由（每條線一個 /31）加 BGP。來源：[Cisco Validated Design – Data Center Networking Blueprint for AI/ML](https://www.cisco.com/c/en/us/td/docs/dcn/whitepapers/cvd-for-data-center-networking-blueprint-for-ai.html)。
- /31 用於點對點鏈路，兩個位址都可指派。來源：[RFC 3021](https://www.rfc-editor.org/rfc/rfc3021)。

### 2.3 前端與儲存

- 主機用 2 埠 LACP bond 接到一對 leaf（vPC），儲存走 jumbo frame：主機 MTU 9000、交換器 9216。來源：[Cisco AI POD Deployment Guide](https://www.cisco.com/c/en/us/td/docs/unified_computing/ucs/UCS_CVDs/cisco_aipod_pure.html)。
- LACP（IEEE 802.3ad）依連線的位址雜湊分散到成員線路，單一連線只走一條；vPC 讓兩台 Nexus 對主機呈現為一台。通用技術知識。

### 2.4 限制

- 未實測。QoS 門檻、ECN／PFC 參數在不同平台與線長下需調校。
- 儲存端的多路徑方式（例如 NFS nconnect、GPUDirect Storage）依儲存系統與掛載參數而定，本文未展開。容器讀寫儲存時封包從哪個出口離開、哪些用途才需要 Network Operator，見 [AIDMS 的共享儲存存取](../../../products/aidms/requirements/storage-access/index.html)（附導覽頁）。
- 小型叢集（兩台後端交換器）下「rail-optimized」等同於「雙平面」；大型叢集的 rail／spine 分層另需研究。

## 3. 示範配置（本筆記設計）

| 項目 | 設定 |
| --- | --- |
| 機器 | DGX-B300-01 … 04（第 n 台） |
| 前端 | VLAN 110，10.10.110.0/24，閘道 .254（防火牆）；第 n 台 bond0 = 10.10.110.(10+n)；接 fe-leaf1／fe-leaf2 的 E1/n |
| 儲存 | VLAN 120，10.10.120.0/24，閘道 .254；第 n 台兩個 IP = .(99+2n)、.(100+2n)；接 fe-leaf1／fe-leaf2 的 E1/(40+n)；儲存叢集 8 台節點 × 8 個 IP（.1–.64，E1/17–24） |
| 後端 | 兩個平面 be-leaf1（ASN 65101）、be-leaf2（ASN 65102）；GPU k 的 /31 = 10.20.p.[32(n−1)+2(k−1)]，GPU 端偶數、交換器端 +1；交換器埠 Eth1/[4(n−1)+⌈k/2⌉]/[1 或 2] |
| 其他 VLAN | 10（Infra DATA，10.10.10.0/24）、20（Infra MGMT／BMC，10.10.20.0/24）、250（transit，10.10.250.8/29）、901／902（儲存叢集內部） |
| 交換器 | 前端／儲存：兩台 64 埠 400G（vPC 配對）；後端：兩台，每台接全部 GPU |
| MTU／QoS | 前端 1500；儲存與後端主機 9000、交換器 9216；RoCEv2 DSCP 24／26 → qos-group 3（no-drop、90%）、CNP DSCP 48 → qos-group 7 |

所有公式與使用量統計由 `core.js` 計算（`node core.js` 可直接驗證）。

## 4. 判斷與影響

- 外部事實：三套網路分工、RoCEv2 的 PFC／ECN／CNP、/31 點對點、LACP 與 vPC 的行為（第 2 節）。
- 推論：儲存不綁 bond 而給兩個 IP，是為了讓儲存軟體對兩條線各開連線；實際依儲存端設定。
- 對產品與部署的意義：同一套規劃方法（三分法、每台只差一個編號）可套用到 HGX 伺服器，只是埠位與介面名稱要照實際硬體改；驗收時最先檢查的是 BF3 埠的鏈路型態與 jumbo frame 是否端到端一致。

## 5. 未解問題與相關研究

- 大型叢集的 rail-optimized 與 spine 分層、NCCL 對雙平面的使用方式。
- DCQCN 參數調校與 Nexus Dashboard 的監看項目（PFC pause 次數、ECN 標記數）。
- 相關：[VAST Data 架構研究](../../../products/vast-data/architecture/index.html)（儲存叢集的內部架構）、[AIDMS × HGX B300](../../../products/aidms/architecture/hgx-b300/aidms-hgx-b300.html)、[B300 vs RTX PRO 6000](../../../products/gpu/b300-vs-rtx-pro-6000/pro6000_vs_b300.html)。
