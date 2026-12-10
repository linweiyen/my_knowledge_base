---
title: 以 Nutanix NKP 納管多個 AIDMS（Kubespray）叢集：可行性、做法與 HA 注意點
created: 2026-12-09
updated: 2026-12-10
verified: 2026-12-10
status: draft
tags: [aidms, nkp, nutanix, kubespray, multi-cluster, ha]
---

# 以 Nutanix NKP 納管多個 AIDMS 叢集

> 閱讀方式：[導覽頁：用 NKP 納管多個 AIDMS 叢集](multi-cluster-management.html)（9 步，可弄壞管理節點、切換防火牆方向，看附掛連線還在不在）。

待研究事項，2026-12-09 記錄。問題：用 Nutanix Kubernetes Platform（NKP）管理另外三個由 Kubespray 安裝、具 HA 架構的 AIDMS 叢集，是否合理、怎麼做。依 Nutanix 公開資料與 NKP 前身 D2iQ Kommander 的附掛文件整理，未實測。2026-12-10 重新核對：版本分級（附掛外部叢集屬 Ultimate）與現行版本（2.17、2.19）的公開說明一致；附掛流程的細節仍取自前身產品文件，現行版本以 Nutanix 入口網站為準。

## 1. 合不合理：三個條件

- **授權**：NKP Starter 隨 NCI Pro／Ultimate 附贈，只能在 AHV 上建叢集；Pro 為單叢集企業功能；**附掛並管理外部 CNCF 認證叢集、機群管理、集中觀測、應用目錄只有 Ultimate**。
- **「管理」的範圍**：附掛進來的叢集只得到治理層（儀表板與指標、集中 SSO／RBAC、GitOps／應用目錄部署、政策一致性）。生命週期（升級 K8s、加減節點、換 OS／Driver）走 Cluster API，只有 NKP 自建的叢集才有；Kubespray 叢集仍由 Kubespray 與 AIDMS 的 NOD 功能管。
- **合理的情境**：客戶已是 Nutanix 用戶、加購 Ultimate 可接受、三個叢集需要同一入口做觀測與帳號；或部分叢集本就跑在 AHV 上。**不合理的情境**：沒有 Nutanix 基礎設施卻為了管三個叢集買整套；期待它升級 Kubespray 叢集；只想一個畫面看三個叢集（Rancher 社群版、Headlamp／Lens 即可）。

## 2. 納管步驟

1. NKP 管理叢集（Ultimate）先就緒，本身應為三個 control plane 的 HA，否則成為單點。
2. 在 AIDMS 叢集建專用 ServiceAccount 綁 cluster-admin，以其 token 產生 kubeconfig；**server 位址填 AIDMS HA 的 VIP**（規格書 HA-01：Kubernetes API 經由 VIP 存取），不填單一管理節點。
3. 附掛：UI 的 Add Cluster 貼 kubeconfig，或 `nkp attach cluster -n <name> --attached-kubeconfig <file>`。
4. 附掛時 NKP 會在 AIDMS 叢集建立 namespace 並部署 workspace 平台服務（指標採集、Flux、cert-manager、ingress 等，可於 workspace 層選擇）。這些 Pod 吃 AIDMS 叢集資源，須以 taint／nodeSelector 限制在管理節點，不落在 GPU 節點。

## 3. 網路方向

- 預設模式：NKP 管理叢集必須能連到目標叢集的 API server（VIP:6443）與服務。
- 網路受限模式：在 AIDMS 叢集套用 NKP 產生的 YAML 建立反向隧道，方向改為 AIDMS → NKP ingress；對隔離網段與斷網客戶較易談（只需單向出站）。

## 4. HA 架構下的注意點

- AIDMS 三管理節點＋VIP 讓 API 端點高可用，附掛只認 VIP，故障轉移對 NKP 透明；HA-02 的「數分鐘」轉移期間 NKP 會顯示叢集暫時離線，屬正常。
- NKP 塞入的平台服務若要 PVC（如 Prometheus 本地指標），會用 AIDMS 叢集的預設 StorageClass；須確認走 Longhorn 或 ZFS 路徑，不佔平台保留的 50 GB（OPS-08）。
- 升級順序：Kubespray 升 K8s 版本前先查 NKP 該版支援的 K8s 區間，否則附掛失效。

## 5. 與 AIDMS 的重疊

- 帳號兩套：NKP 的 SSO 對 K8s RBAC，AIDMS 自己的帳號對 AIDMS 功能；除非 AIDMS 接 LDAP 並與 NKP 用同一目錄（AIDMS 目前無 SSO／外部目錄，見 [Run:ai 比較](../../competitors/run-ai/research.md)）。
- 監控兩套：NKP 的集中儀表板與 AIDMS 的 DCGM 儀表板資料來源可共用，但入口不同。
- NKP 能多給的主要是跨叢集的統一登入與觀測；AIDMS 自身已有節點、專案、使用者、監控。

## 6. 待查證與未解

- NKP 現行版本支援附掛的 Kubernetes 版本區間，與 Kubespray 裝的 1.35／1.36 是否相容。
- 附掛時預設部署的平台服務清單與資源需求（CPU／記憶體／PVC），以及能否全部限制在管理節點。
- 網路受限模式在 AIDMS 斷網環境（OPS-06）的可行性：出站到 NKP ingress 是否符合客戶資安。
- Ultimate 的計價單位（節點／核心）與三個 AIDMS 叢集的成本。
- 標案責任分界：Nutanix 對附掛叢集的支援範圍 vs AIDMS／Kubespray 的升級責任。

## 來源（查詢日期 2026-12-10）

- Nutanix：[NKP 資料表](https://www.nutanix.com/library/datasheets/nkp)、[2024-05 新聞稿](https://nutanix.com/press-releases/2024/nutanix-simplifies-management-and-operations-of-kubernetes-clusters)、[NKP 2.19 產品更新](https://next.nutanix.com/product-updates/nutanix-kubernetes-platform-nkp-2-19-45966)
- D2iQ（NKP 前身）：[Attach an existing Kubernetes cluster](https://docs.d2iq.com/dkp/2.5/attach-an-existing-kubernetes-cluster)、[nkp attach cluster](https://docs.d2iq.com/dkp/2.8/nkp-attach-cluster)、[Requirements for attaching](https://archive-docs-old.d2iq.com/dkp/kommander/2.1/clusters/attach-cluster/requirements-for-attaching)、[Attach a cluster with networking restrictions](https://archive-docs.d2iq.com/dkp/2.4/attach-a-cluster-with-networking-restrictions)
- AIDMS v2.2.3-rc.1 軟體功能規格（高可用架構 HA-01～05、OPS-08）

## 相關

- [Run:ai 比較（含 SSO 缺口）](../../competitors/run-ai/research.md)
- [共享儲存存取](../../requirements/storage-access/research.md)
