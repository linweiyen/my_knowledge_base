---
title: 開源 NVIDIA Run:ai 與 AIDMS 的取代策略：四個元件、Operator 依賴與差異化
created: 2026-12-09
updated: 2026-12-10
verified: 2026-12-10
status: draft
tags: [aidms, run-ai, kai-scheduler, gpu-operator, network-operator, nim-operator, dpu-operator, kubernetes]
---

# 開源 NVIDIA Run:ai 與 AIDMS 的取代策略

> 閱讀方式：[導覽頁：Run:ai 的配額與排程](run-ai.html)（12 步，可調兩個專案的需求、配額與權重，看閒置、借用與回收怎麼發生）。

待研究事項，2026-12-09 記錄。使用者已表明 AIDMS 的定位是**取代 Run:ai**（不是疊在其上）。本文整理開源事件、兩種取代做法、AIDMS 的差異化、Run:ai 與 NVIDIA 四個 Kubernetes Operator 的關係，以及由此推出的 AIDMS 安裝前提。2026-12-10 對照 NVIDIA 公開文件重新查證排程規則（第 8 節）與 Operator 關係，並依同日對儲存路徑的查證修正 Network Operator 的用途說明；開源版與商業版的功能差距仍未逐項查證，也未實測；沒有作出採用決策。

## 1. 事件：Run:ai 整個開源

- NVIDIA 於 2026-10-13 宣布將完整的 Run:ai 平台開源，作為 DSX AI Factory 平台的基礎；不需付費訂閱，NGC 上有 Helm chart 可裝整套。
- 四個可獨立採用的元件：
  - **KAI Scheduler**：GPU 感知的 Kubernetes 排程器（Apache 2.0，CNCF Sandbox，2025-04 已先開源）。gang scheduling、階層式佇列、配額公平（含 time-based fairshare）、bin-packing、搶佔、分數 GPU 感知放置、拓樸感知、DRA。
  - **GPU Fractioning Operator**：CUDA 原生的 GPU 共享；記憶體 fraction 分 request（排程器放置）與 limit（CUDA driver 執行期強制）。
  - **KAI Resource Management**：專案、部門、node pool、配額階層、保證份額與超額借用。
  - **Workload Map**：工作負載的視覺化。
- 另外已公開的：Grove、Model Streamer。
- NVIDIA 點名八家 DSX 生態夥伴整合（Crusoe、Mirantis、Nebius、OpenNebula、Rafay、Saturn Cloud、Spectro Cloud、vCluster）。

## 2. 「取代」的兩種做法

| | 做法一：自己重做排程與配額 | 做法二：內嵌開源元件，AIDMS 做它們沒有的那層 |
|---|---|---|
| 要做的事 | 自行實作 gang scheduling、佇列、配額公平、搶佔、GPU fraction（需 driver 層配合） | 內嵌 KAI Scheduler＋GPU Fractioning Operator＋KAI Resource Management（Apache 2.0 可合法打包） |
| 成本 | 等於與 NVIDIA 的開源版正面競爭，差一個數量級 | 低；差異化放在開源 Run:ai 沒做的事 |
| 客戶觀感 | 「免費的 Run:ai 不是更成熟？」 | 客戶看到的 UI、專案、配額、Job、推論部署全是 AIDMS；底層排程器是實作細節 |
| 建議 | 不採 | **採** |

**操作門檻（2026-12-09 討論）**：Run:ai 使用者門檻中等（表單是 K8s 概念：image、資源、Data Source、連接埠、tolerations；要懂配額與搶佔；體驗好壞取決於管理員是否做好範本與資產），管理員門檻高（自備 DB／Helm／憑證／Prometheus／CSI／registry，設 Department／Project／node pool／排程規則／SSO；文件假設讀者會 K8s，NVIDIA 定位給平台團隊）。AIDMS 入門低但上限低。**做法二的設計原則**：內嵌開源排程元件時，不把 Run:ai 的 Department／node pool／over-quota 等概念原封搬進 UI；配額、佇列、搶佔要有預設值與簡化版，保住入門低的優勢。

## 3. AIDMS 的差異化（開源 Run:ai 沒有的）

**內建映像庫與模型庫的評價（2026-12-09 討論，如實記）**：Run:ai 不含 registry 也不含模型庫（image 由叢集向客戶自備的 registry 拉、模型靠 Data Source 指向 PVC／NFS／S3）；AIDMS 內建 Harbor、模型即映像、內建模型清單、ZFS＋NFS-Ganesha 共享儲存。這對沒有平台團隊、地端斷網的客戶是實用賣點，可寫進標案；但 Harbor／NFS-Ganesha／ZFS／Longhorn 都是開源現成品，優勢在整合與支援而非元件本身，SI 與 NVIDIA 自家交付（Base Command Manager、Mission Control）都能包出同樣的東西，Backend.AI 等整套競品也有，屬於「交付完整度」的門票而非長期差異化。另外要注意：模型即映像在大模型（數十 GB）時吃映像庫空間與拉取時間，多台 DGX 同時拉會放大，Run:ai 以 PVC 指向共享儲存反而更適合大模型；規格書目前只能用平台映像庫（INS-01）、外部儲存只到 NFS 白名單（JOB-07），客戶既有 registry／S3 時內建變成多一套要維護；Run:ai 已免費開源，「整套」要賣得過「免費排程器＋SI 整合費」。長期差異化較可能在模型打包流程（commit 成模型、與 RTX Software Pack 共用 image）、在地支援與授權模式、以及把開源排程元件整合得比 SI 省事。

- 模型供應鏈：模型打包成 OCI image、版本管理、與 RTX Software Pack 共用的 image 格式。
- 一鍵部署推論服務（自封裝 vLLM）、端點管理、權重快取（見 [一鍵部署推論服務](../../requirements/inference-deploy/research.md)）。
- License Server、繁中介面、台灣在地支援與整合（LDAP／AD、既有儲存）。
- 資料集與共享儲存的存取管理（見 [共享儲存存取](../../requirements/storage-access/research.md)）。
- 與 DGX 硬體搭售的 turn-key 交付：Kubespray＋Operators＋AIDMS 一次裝好。

## 3b. Run:ai（商業版）vs AIDMS v2.2.3-rc.1 功能比較表

AIDMS 欄依《AIDMS v2.2.3-rc.1 軟體功能規格書》（2026-11-20，只列已具備功能）整理，功能編號可對照；Run:ai 欄為 NVIDIA 商業支援版（SaaS／self-hosted，2026-10 起與開源版同源），依公開文件整理、未逐項實測。「優勢」欄：Run:ai／AIDMS／相當／皆無。「LLM 推論必要性」與「LLM Fine-tune 必要性」分別指客戶以 LLM 推論服務、或以 LLM fine-tune（含分散式訓練）為主要用途時，此功能的重要程度：**高**＝沒有就影響推論服務的部署或營運；**中**＝規模變大或混跑訓練時才需要；**低**＝該場景少用。

| 功能面向 | Run:ai（商業版） | AIDMS v2.2.3-rc.1 | 優勢 | LLM 推論必要性 | LLM Fine-tune 必要性 |
|---|---|---|---|---|---|
| **排程與 GPU 資源** | | | | | |
| GPU 感知排程器 | KAI Scheduler（gang、bin-packing、搶佔、拓樸感知、排程規則） | K8s 預設排程器；超配額即無法建立（PRJ-07） | Run:ai | 低（跨節點推論或混跑訓練時為中） | 高（多 Job 搶 GPU、gang） |
| 佇列與等待 | 階層式佇列，資源不足時排隊 | 不排隊，顯示等待／失敗原因（JOB-08／09） | Run:ai | 低 | 高 |
| 分數 GPU（記憶體切分） | GPU fractions／dynamic fractions，request／limit 由 driver 強制 | 無 | Run:ai | 中（多個小模型共卡時為高） | 低（訓練通常整卡） |
| GPU 共享機制 | 時間切片、MPS、MIG，三者由平台管理 | MPS（NOD-06）；vLLM 記憶體比例依配置自動計算（LLM-05） | Run:ai | 中 | 低 |
| 專案配額 | Project／Department 兩層，保證份額、超額借用、time-based fairshare | Project 單層，CPU／記憶體／GPU／磁碟／暫存配額（PRJ-01～07） | Run:ai | 中（基本配額為高，公平與借用為低） | 高（含公平與借用） |
| Node pool／節點分群 | 有 | 無；節點納管與各 GPU 使用設定（NOD-01～04） | Run:ai | 低 | 中 |
| 混合 GPU 型號與 Driver 版本 | 有（依 GPU Operator） | 可依節點指定 Driver 版本（NOD-05） | 相當 | 中 | 中 |
| DRA | 有 | 無 | Run:ai | 低 | 低 |
| **工作負載** | | | | | |
| 互動式開發環境 | Workspace（Jupyter、VS Code、自訂 image）、網頁終端 | Instance 工作任務（任意映像、自訂指令、網頁終端機，INS-01～04） | 相當 | 低 | 高（資料準備、除錯） |
| 訓練 Job | Training、分散式（PyTorch／TF／MPI／XGBoost／Ray、LWS） | 無專用訓練 Job（以 Instance 執行）；分散式無 | Run:ai | 低（fine-tune 客戶為高） | 高 |
| LLM 推論服務 | Inference workload，依指標自動擴縮、scale-to-zero，NIM／Dynamo／KServe 整合 | LLM 工作任務（vLLM、Embedding、Qdrant、Flowise，LLM-01～08）；無自動擴縮 | Run:ai（自動擴縮）；基本部署相當 | 高 | 中（訓練後驗證部署） |
| 建立工作的方式 | 網頁表單、範本（環境／資源／資料來源資產）、CLI、REST API／SDK；YAML 為選項之一 | 部署精靈（內建模型與固定組合）、REST API；無 CLI、無範本 | 入門：AIDMS；通用性與範本：Run:ai | 高 | 高 |
| vLLM 參數設定（context length 等） | 無專用欄位：進階設定以 `--max-model-len=` 等裸旗標輸入；fraction 記憶體與 `--gpu-memory-utilization` 需自行對齊；可存範本 | 自訂 args（LLM-04）；自動帶入 vLLM 建議環境變數並依 GPU 記憶體自動算使用比例（LLM-05）；context length 需手打 | AIDMS（記憶體對齊已做掉） | 高 | 低 |
| RAG／MCP 應用一次部署 | 無（以 workload 範本自建） | 有：LLM-02，失敗元件可單獨重試 | AIDMS | 中（RAG 客戶為高） | 低 |
| 健康檢查與停止緩衝 | 沿用 K8s probe | Startup／Readiness／Liveness 與 vLLM 建議值一鍵套用、停止緩衝（JOB-03／04） | AIDMS | 高 | 低 |
| 連接埠與叢集內服務互連 | Service／Ingress 由平台產生 | 連接埠區段、TCP／UDP、固定服務名稱互連（JOB-05／06） | 相當 | 高 | 中（分散式 worker 互連） |
| 日誌與失敗原因 | 有 | 重啟前日誌保留、失敗原因即時反映（JOB-09～11） | 相當 | 高 | 高 |
| Workload 視覺化（叢集全貌圖） | Workload Map：所有工作負載與其節點／GPU／專案／Data Source 的關係畫成一張圖 | 部分：專案資源配置（PRJ-04）、節點與各 GPU 使用狀況（NOD-02）、用量統計（MON-03）以清單呈現，無全貌圖 | Run:ai | 低 | 中 |
| **模型與資料** | | | | | |
| 模型目錄（找模型） | NGC NIM 動態清單、Hugging Face 目錄瀏覽；NGC 預設關閉 | 內建支援模型清單（附錄），平台持續更新 | 連網：Run:ai；斷網：AIDMS | 高 | 中（基底模型取得） |
| 模型庫（存模型：上傳、版本、隔離） | 無：以 Data Source 當 model store，不管理上傳、版本與隔離 | 系統模型／專案模型、分塊續傳、>8 GiB、Harbor 映像庫、專案隔離（MDL-01～09） | AIDMS | 高 | 高（基底與產出模型的版本） |
| 離線環境的模型供應 | 需自行把權重搬進 PVC；HF／NGC 斷網不可用 | 內建模型隨平台提供，可離線部署 | AIDMS | 高（地端斷網客戶） | 中 |
| 工作任務提交為模型 | 無 | commit 成新模型（MDL-05） | AIDMS | 中 | 高（訓練成果保存） |
| 模型打包為 OCI image | 無 | 模型即映像，與 RTX Software Pack 共用 | AIDMS（大模型時見第 3 節評價） | 中 | 中 |
| 模型快取／串流載入 | Model Streamer | 無 | Run:ai | 中（大模型多副本時為高） | 低 |
| 模型跨專案共享 | 改 Data Source 的 scope 即可 | 專案模型不可跨專案（MDL-08），需管理員重匯入為系統模型 | Run:ai | 中 | 中 |
| 容器映像庫（registry） | 無，客戶自備；私有 registry 以 Credential 接 | 內建 Harbor，含空間檢查與回收（MDL-09、OPS-08） | 無平台團隊：AIDMS；已有 registry：Run:ai | 高 | 高（訓練環境映像） |
| 專案共享儲存 | PVC Data Source，依叢集 CSI | 共享磁碟區（ZFS＋NFS-Ganesha）、多任務掛載、網頁上傳下載與檔案管理（VOL-01～08） | AIDMS | 中 | 高（資料集、checkpoint） |
| 外部儲存掛載 | NFS、S3、Git、host path、ConfigMap 等 Data Source | 外部 NFS 白名單（JOB-07）；S3／Git 無 | Run:ai | 中 | 高（資料在 NetApp／VAST） |
| 儲存走儲存埠／RDMA | NFS 類儲存卷由主機連線，走主機路由；Pod 自己要 RDMA 裝置時依 Network Operator | NFS 類儲存卷同樣由主機連線（外部 NFS 掛載 JOB-07）；未整合 Network Operator | Run:ai | 低（推論載入權重一次；GDS 訓練為中） | 高（資料吞吐、GDS） |
| **平台與營運** | | | | | |
| 使用者／角色 | 系統與 Project 角色，細粒度 RBAC | 最高管理員／管理員／開發者＋專案管理員／成員（ACC、4.3） | 相當 | 高 | 高 |
| SSO／外部目錄 | SAML、OIDC、LDAP | 本機帳號（JWT、bcrypt） | Run:ai | 中（企業客戶為高） | 中 |
| 多租戶 | Department 層、multi-tenant 版本 | Project 單層隔離 | Run:ai | 低 | 低 |
| 監控儀表板 | Prometheus／Grafana、GPU 用量與配額分析、歷史報表 | DCGM 即時監控、儀表板、用量統計（MON-01～04） | Run:ai（歷史分析）；即時監控相當 | 中 | 高（GPU 利用率、訓練進度） |
| 稽核紀錄 | 有 | 無（僅敏感資訊遮罩 SEC-06） | Run:ai | 中（公部門為高） | 中 |
| API／CLI | REST API、CLI、Python SDK | REST API＋OpenAPI；無 CLI | Run:ai | 中 | 高（腳本提交 Job） |
| 多語系介面 | 英文 | 繁中、簡中、英、日、韓、越（ACC-07） | AIDMS | 中 | 低 |
| 授權 | 依 GPU 數，隨 NVIDIA AI Enterprise／DSX | 授權檔、依 GPU 數計價、最低 2 張（LIC-01～03） | 相當 | — | — |
| **部署與維運** | | | | | |
| 安裝方式 | Helm；控制平面 SaaS 或 self-hosted，需自備 DB／憑證／Prometheus | 文字安裝精靈、部署前磁碟檢查、一體機／單管理節點／HA（OPS-01／02、3.2） | AIDMS | 高 | 中 |
| 高可用 | 依 K8s；self-hosted 控制平面需自備 HA | 三管理節點＋VIP、自動轉移、Longhorn 三副本（HA-01～05） | AIDMS | 高（正式服務） | 低（訓練可重跑） |
| 離線運作 | 可（需離線映像準備） | 安裝後斷網運作、內建 DNS 轉送（OPS-06） | AIDMS | 高（地端客戶） | 中 |
| 升級與備份 | 依 Helm；備份自理 | 線上升級保留資料、資料庫每日備份保留 7 份（OPS-04／05） | AIDMS | 高 | 中 |
| 一鍵健康檢查 | 無 | OPS-03 | AIDMS | 中 | 低 |
| 操作門檻 | 使用者中等（K8s 概念、裸參數；靠範本降低）；管理員高 | 使用者低但窄；管理員低 | 入門：AIDMS；上限：Run:ai | 高 | 中（使用者多為工程師） |
| **NVIDIA Operator 整合** | | | | | |
| GPU Operator | 必要前提（25.10–26.7.1） | 內建，管 Driver 與 Container Toolkit；DCGM 收指標（3.1、NOD-05） | 相當 | 高 | 高 |
| Network Operator | RDMA／多節點時必要（25.10–26.1） | 無；**應增加**（2026-12-09 使用者指示）：Pod 之間走 RoCE 的多節點訓練、Pod 需要儲存或後端網段的第二網卡時的前提（NFS 類儲存卷由主機連線，不在此列；2026-12-10 修正） | Run:ai | 低（推論）／中（訓練） | 高（多節點 NCCL） |
| NIM Operator | 可選整合（3.0.x） | 無；**應增加**（2026-12-09 使用者指示）：以 NIM 為 image 類型之一，客戶指定 NIM 時可用 | Run:ai | 低（客戶指定 NIM 時為高） | 低 |
| DPU Operator | 無 | 無；不實作 | 皆無 | 低 | 低 |
| Kubernetes 發行版 | 上游、OpenShift、RKE2、EKS、GKE、AKS 等 | Kubespray 上游，Ubuntu 24.04 | Run:ai | 低 | 低 |

**讀法**：只看「必要性＝高」的列，AIDMS 佔優或相當的有：建立工作的方式（入門）、vLLM 參數的記憶體對齊、健康檢查、模型庫、斷網模型供應、內建 registry（無平台團隊客戶）、安裝、HA、離線、升級備份、操作門檻；Run:ai 佔優的高必要性項目只有推論自動擴縮與連網時的模型目錄。Run:ai 的優勢多集中在必要性低或中的排程、配額公平、多租戶、分散式訓練、外部儲存種類、SSO 與稽核。對以 LLM 推論為主的地端客戶，AIDMS 最該補的是**推論自動擴縮**；對混跑 fine-tune 或企業整合要求高的客戶，再補 SSO、稽核、排程。

**Fine-tune 場景的讀法**：把篩選切到「Fine-tune 必要性＝高」，優勢幾乎全在 Run:ai——排程器、佇列、配額公平、訓練 Job（分散式）、外部儲存種類、RDMA／Network Operator、CLI；AIDMS 佔優的只剩模型庫、commit 成模型、內建 registry 與共享儲存。AIDMS 若要承接 fine-tune 客戶，缺的不是介面而是整個訓練工作負載層：專用訓練 Job、gang scheduling、佇列與搶佔、分散式（多節點 NCCL 需 Network Operator）、外部儲存與 RDMA、CLI／SDK 腳本提交。這正是第 2 節建議內嵌開源元件的理由，也與儲存存取研究的結論相接。

## 4. 風險

- 開源 Run:ai 的控制平面也開源了，生態夥伴已在整合；AIDMS 與這些人同場。
- NVIDIA 把它定位為 DSX AI Factory 基礎，DGX 未來可能預裝；「取代」要能回答「客戶為什麼不用預裝的」。
- 若自己做排程（做法一），GPU fraction 需 driver 層配合，很難追上 NVIDIA 自家。
- 先前「Run:ai 沒有 MPS」的理解需更新：KAI 的 NvFractions 走 MPS，全部開源後 AIDMS 可直接用。

## 5. Run:ai 與 NVIDIA 四個 Kubernetes Operator 的關係

| Operator | 與 Run:ai 的關係 | 依據 |
|---|---|---|
| GPU Operator | **必要前提**。Run:ai 不自己裝驅動／device plugin；GPU fraction 與 MIG 疊在其上。v3.0 支援 25.10–26.7.1；DRA driver 25.8–25.12 在支援矩陣內 | Run:ai 支援矩陣、系統需求 |
| Network Operator | **有 RDMA／多節點 NVLink 節點時必要**（B200／GB200 等），用於 GPUDirect RDMA 與第二網卡；支援 25.10–26.1 | 同上 |
| NIM Operator | **可選整合**。Run:ai 對 NIM Operator 3.0.x 提供 out-of-the-box 的 YAML 提交，但 operator 與 CRD 要叢集端先裝；同模式還有 Dynamo operator、LeaderWorkerSet | Run:ai integrations 頁 |
| DPU Operator（DPF） | **無整合**。在 Run:ai 之下兩層，排程器看不到 | Run:ai 文件無記載；NVAIE 軟體套件說明 |
| Prometheus／Kube-Prometheus Stack | 隱含依賴，3.13.1 / 88.6.5 以上；儀表板與配額用量靠它 | Run:ai 支援矩陣 |

四個開源元件對應：KAI Scheduler、GPU Fractioning Operator 依賴 GPU Operator（DRA 路線再加 DRA driver）；KAI Resource Management、Workload Map 為純控制平面；分散式訓練再加 Network Operator。

## 6. 對 AIDMS 的推論

- **排程在推論場景的權重（2026-12-09 討論）**：推論服務長駐，不像訓練 Job 排隊釋放，gang／佇列／fairshare／搶佔對純推論客戶價值低，K8s 預設排程器＋專案配額即可。排程重新變重要的條件：同叢集混跑 fine-tune 與推論（優先權與搶佔）、模型多 GPU 少（scale-to-zero、依流量起停、fraction 塞小模型）、跨節點推論（gang scheduling）、長期開關造成 GPU 碎片（bin-packing）。因此內嵌開源元件的優先序調整為：推論自動擴縮與放置（fraction／MIG）→ 混跑時的優先權與搶佔 → 其他排程功能；不為純推論客戶整套搬 KAI。
- 採做法二時，AIDMS 的安裝前提自動變成：**GPU Operator（必要）＋ Network Operator（Pod 之間走 RoCE 或 Pod 需要第二網卡時）＋ Prometheus**；與儲存存取研究推出的清單一致。
- **Operator 整合的方向（2026-12-09 使用者指示）**：AIDMS 應增加 Network Operator 與 NIM Operator 的整合；GPU Operator 已內建；DPU Operator 不實作。
- NIM Operator：**應增加**（2026-12-09 使用者指示，取代先前「客戶指定時才裝」的保留意見）：設計成 image 類型之一，與自封裝 vLLM 並列。
- **DPU Operator（DPF）：不實作。** 理由：AIDMS 用 BF3 只到 NIC 模式（儲存埠＋前端），由主機路由與（Pod 需要網卡資源時）Network Operator 處理；DPF 解的是多租戶零信任、CNI 資料平面卸載、儲存協定卸載等機房營運者的問題，客戶是自用企業、主機與租戶同一信任域；DPF 需多維運跑在 DPU 上的第二個 K8s 叢集與 BFB 韌體，v25.10 才 GA、K8s 相容 1.32–1.34，放大交付失敗面積。**重新評估條件**：客戶要求租戶級網路隔離到硬體（公有雲型、學研共享中心標案）、要把前端流量加密或防火牆卸載到卡上、或 NVIDIA 將 DPF 納入 DGX 標準交付。
- NVIDIA 在 K8s 上的其他元件與 AIDMS 的優先序：GPU Operator（已有）→ Network Operator → DCGM／GFD 接進儀表板 → 視需求 NIM Operator；DRA driver 列觀察（NVIDIA 已捐給 CNCF，支援 MPS 與 MIG 共享）；IMEX 只有機櫃級多節點 NVLink 需要，B300 單機不需要。

## 8. 排程與配額的規則（查證 2026-12-10）

依 NVIDIA Run:ai 文件（Concepts and Principles、How the Scheduler Works、Workload Priority and Preemption）：

- **保證配額（deserved quota）**：每個專案在每個 node pool 有一組保證的 GPU／CPU／記憶體配額。排程器先滿足所有配額內的分配，才分配超額。
- **超額（over quota）**：專案可以分到 node pool 裡未被使用的資源，分多少依超額權重；部門層級同理，超額先分給部門再分給其專案。超額只能給可中斷的工作使用。
- **公平份額（fairshare）**＝保證配額＋分到的超額；低於公平份額的佇列可以向超過的佇列要回資源。
- **回收（reclaim）**：跨專案、跨部門的中斷，依公平性而非工作優先權。低優先權的訓練可以從跑著高優先權可中斷工作的另一個專案收回它超額使用的資源。
- **優先權搶佔**：工作優先權只在同一個專案的佇列內作用。
- **預設類別**：Build（Workspaces）High、不可中斷；Train Low、可中斷；Deploy（推論）Very high、不可中斷。不可中斷的工作只能排在配額內，排進去後不會被中斷。
- **AIDMS v2.2.3 的對照**：配額是上限，超出時無法建立（PRJ-07），不排隊、不借用。只跑推論時兩者結果相近；混跑可中斷的訓練或多團隊時，硬上限會出現閒置與不足並存。

## 7. 待查證與未解

- 模型跨專案共享／提升為系統模型：規格書 MDL-08 禁止跨專案使用與下載，A 專案上傳的模型要給 B 專案用只能管理員重新匯入為系統模型或 B 重新上傳（映像庫多存一份）；Run:ai 改 Data Source 的 scope 即可。
- 接客戶既有 registry：規格書只寫平台映像庫（INS-01），無外部 registry 來源。
- 大模型以映像形式存放的空間與拉取效能：多台 DGX 同時拉同一 image 的行為、Harbor layer 去重對權重 layer 的實際效果。
- 開源版 Run:ai 與 SaaS／self-hosted 商業版的功能差距（SSO、稽核、多租戶、支援）。
- 四個元件的授權條款是否允許內嵌於商業產品並改名；控制平面的安裝依賴（DB、認證）。
- KAI Scheduler 與 Kubespray 裝的上游 K8s 1.36 的相容版本；與 GPU Operator、DRA driver 的版本組合。
- GPU Fractioning Operator 在 B300 上的 MPS／MIG 行為實測。
- AIDMS 現有的配額與 Job 模型對應到 KAI Resource Management 的 Project／Department／Queue 需要改什麼。

## 相關

- [AIDMS 的共享儲存存取](../../requirements/storage-access/research.md)
- [AIDMS 的一鍵部署推論服務](../../requirements/inference-deploy/research.md)
- [AIDMS GPU Sharing Strategy（舊報告）](../../architecture/gpu-sharing/aidms_mps_mig_full_report.html)
- [Backend.AI vs AIDMS（舊報告）](../backend-ai/backend_ai_vs_aidms_table.html)

## 來源（查詢日期 2026-12-10）

- NVIDIA：[Run:ai Is Now Open Source as Part of NVIDIA DSX AI Factory Platform](https://developer.nvidia.com/blog/nvidia-runai-is-now-open-source-as-part-of-nvidia-dsx-ai-factory-platform/)
- NVIDIA Run:ai 文件：[Concepts and Principles](https://run-ai-docs.nvidia.com/saas/platform-management/runai-scheduler/scheduling/concepts-and-principles)、[How the Scheduler Works](https://run-ai-docs.nvidia.com/self-hosted/platform-management/runai-scheduler/scheduling/how-the-scheduler-works)、[Workload Priority and Preemption](https://run-ai-docs.nvidia.com/self-hosted/platform-management/runai-scheduler/scheduling/workload-priority-control)、[Support Matrix](https://docs.nvidia.com/run-ai/self-hosted/documentation/installation-and-configuration/support-matrix)、[Integrations](https://run-ai-docs.nvidia.com/self-hosted/infrastructure-setup/advanced-setup/integrations)、[Inference Overview](https://run-ai-docs.nvidia.com/self-hosted/workloads-in-nvidia-run-ai/using-inference/nvidia-run-ai-inference-overview)、[Hugging Face Inference](https://run-ai-docs.nvidia.com/self-hosted/workloads-in-nvidia-run-ai/using-inference/hugging-face-inference)
- AIDMS v2.2.3-rc.1 軟體功能規格（2026-11-20，功能編號見比較表）
