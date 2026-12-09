---
title: AIDMS 的一鍵部署推論服務：自封裝 vLLM image 與 NIM／NIM Operator 的關係
created: 2026-12-09
updated: 2026-12-09
verified: null
status: draft
tags: [aidms, inference, vllm, nim, nim-operator, kubernetes]
---

# AIDMS 的一鍵部署推論服務

待研究事項，2026-12-09 記錄。內容為討論中形成的判斷，未查證 NIM Operator 現行版本的 CRD 細節，也未實測；沒有作出採用決策。

## 1. 現況

AIDMS 的「一鍵部署推論服務」是：起一個我們自己封裝的 vLLM image。不是部署 NVIDIA NIM。

## 2. NIM 與 NIM Operator 是什麼

- **NIM**：NVIDIA 把推論引擎（底層為 vLLM、TensorRT-LLM 或 SGLang 其中之一）連同模型設定、API server、健康檢查、指標輸出打包成的 container image。需要 NVIDIA AI Enterprise 授權，正式環境要 NGC API key。
- **NIM Operator**：管「怎麼在 Kubernetes 上起 NIM」的 Operator。主要 CRD：`NIMCache`（先把模型權重下載到 PVC）、`NIMService`（起 Deployment、Service、Ingress、HPA）、`NIMPipeline`（串多個服務）。3.0 起支援 NeMo 微服務、多節點 NIM、KServe，並以 DRA 管 GPU（技術預覽）。
- **它只認 NIM image**，不會幫忙起自封裝的 vLLM image。

## 3. 自封裝 vLLM 與 NIM 的比較

| | NIM＋NIM Operator | 自封裝 vLLM＋AIDMS |
|---|---|---|
| 引擎版本與調校 | NVIDIA 選好、針對特定 GPU 預先最佳化（TRT-LLM engine profile） | 自己挑 vLLM 版本、自己調參數；彈性大，要自己測 |
| 模型來源 | NGC 的 NIM 目錄，或 multi-LLM NIM 吃 HF 模型 | 任何 HF／本地模型，含客戶自訓的 |
| 授權 | 要 NVAIE 授權 | vLLM Apache-2.0，無授權成本 |
| 模型快取 | `NIMCache` 管 PVC | AIDMS 自己管（回到共享儲存存取的問題） |
| 擴縮與觀測 | Operator 內建 HPA、Prometheus 指標 | AIDMS 自己接 vLLM 的 `/metrics` 與 HPA |
| 與 Run:ai 的關係 | 可當一般 workload 跑在 Run:ai 專案下 | 同樣可以 |

## 4. 對 AIDMS 的判斷

- **不需要整合 NIM Operator**（2026-12-09 上午的判斷）。走自封裝 vLLM 是合理的，尤其客戶要跑自己微調的模型、或不想綁 NVAIE 授權時。
  - **更新（同日下午，使用者指示）**：AIDMS 應增加 NIM Operator 整合，作為 image 類型之一與自封裝 vLLM 並列；見 [Run:ai 比較](../../competitors/run-ai/research.md) 第 6 節。
- **NIM Operator 的設計可當 AIDMS 一鍵部署功能的規格參考**，這幾項遲早要自己做：
  - 模型快取與服務分開：先把權重下載到共享儲存，再起服務；多台 DGX 共享同一份權重。
  - 服務起來前的 readiness probe（vLLM 載入模型需時數分鐘）。
  - 以 Prometheus 指標（vLLM `/metrics`）做自動擴縮。
  - 多模型路由。
- **模型快取會碰到儲存存取的問題**：權重放在 NetApp／VAST 上，Pod 要掛得到，走 hostPath 還是 PVC，見 [共享儲存存取](../storage-access/research.md)。
- **保留 NIM 作為 image 類型之一**：若客戶指定要 NIM（部分政府或大型企業標案會寫），AIDMS 部署層要能起 NIM image；屆時用 NIM Operator 比自己兜省事。建議設計成「image 類型」的選項，而非另一套流程。

## 5. 待查證與未解

- NIM Operator 現行版本的 CRD 欄位與相容的 K8s／GPU Operator 版本。
- 自封裝 vLLM image 的版本策略：跟 vLLM 上游多快、哪些 GPU（B300 的 Blackwell Ultra）要哪個最低版本。
- 模型權重快取的放置：共享儲存上的目錄結構、多 Pod 同時讀同一份權重的效能（與 GDS／RDMA 是否有關）。
- 若要支援 NIM image：NVAIE 授權取得方式、NGC API key 在 AIDMS 裡怎麼保管。

## 相關

- [AIDMS 的共享儲存存取](../storage-access/research.md)
- [DGX B300 的三套網路](../../../../topics/ai-infrastructure/dgx-b300-network/index.html)
