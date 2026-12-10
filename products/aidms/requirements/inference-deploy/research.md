---
title: AIDMS 的一鍵部署推論服務：自封裝 vLLM image 與 NIM／NIM Operator 的關係
created: 2026-12-09
updated: 2026-12-10
verified: 2026-12-10
status: draft
tags: [aidms, inference, vllm, nim, nim-operator, kubernetes]
---

# AIDMS 的一鍵部署推論服務

> 閱讀方式：[導覽頁：一鍵部署推論服務](inference-deploy.html)（10 步，可調模型大小、節點數與速度，比較「模型即映像」與「引擎＋共享快取」的空間、啟動時間與健康檢查等待）。

待研究事項，2026-12-09 記錄；2026-12-10 對照 NVIDIA 公開文件查證 NIM 與 NIM Operator 的說明並修正第 2 節。未實測；沒有作出採用決策。

## 1. 現況

AIDMS 的「一鍵部署推論服務」是：起一個我們自己封裝的 vLLM image。不是部署 NVIDIA NIM。

## 2. NIM 與 NIM Operator 是什麼（2026-12-10 查證）

- **NIM**：NVIDIA 把推論引擎連同整理過的權重、驗證過的設定、API server、健康檢查與指標打包成的 container image。現行的 NIM for LLM／VLM（2.x）文件寫明它建立在開源的 **vLLM 與 SGLang** 之上，每個映像內含其中一個引擎；較早的版本另以 TensorRT-LLM 為後端（NIM Operator 仍有 `nimbuild` 資源用來產生 TRT-LLM 引擎）。除模型專屬的 NIM 外，也有可載入自有權重的版本。需要 NVIDIA AI Enterprise 授權，拉映像與下載權重要 NGC API key。
- **NIM Operator**（現行 3.1.x）：管「怎麼在 Kubernetes 上起 NIM」的 Operator。自訂資源：`nimcaches`（把模型下載到 PVC；PVC 可由 Operator 建立或自備）、`nimservices`（起服務，可用既有的快取或 PVC；可設副本數、自動擴縮、KServe、多節點）、`nimpipelines`（一組服務）、`nimbuild`。3.0.0 把 NIMService 的啟動檢查逾時加長到 20 分鐘，以免模型未預先快取時被重啟。3.x 支援 NeMo 微服務與以 DRA 配置 GPU。
- **它只管 NIM 的映像**，不會幫忙起自封裝的 vLLM image。

## 3. 自封裝 vLLM 與 NIM 的比較

| | NIM＋NIM Operator | 自封裝 vLLM＋AIDMS |
|---|---|---|
| 引擎版本與調校 | NVIDIA 選好引擎（vLLM 或 SGLang）與驗證過的設定檔 | 自己挑 vLLM 版本、自己調參數；彈性大，要自己測 |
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

## 來源（查詢日期 2026-12-10）

- NVIDIA：[NIM for LLM and VLM 文件](https://docs.nvidia.com/nim/large-language-models)、[開源授權致謝](https://docs.nvidia.com/nim/large-language-models/2.1.5/resources/legal.html)
- NVIDIA：[NIM Operator 3.1.4](https://docs.nvidia.com/nim-operator/3.1.4/index.html)、[Caching NIM Models](https://docs.nvidia.com/nim-operator/3.1.3/cache.html)、[3.0.0 Release Notes](https://docs.nvidia.com/nim-operator/3.0.0/release-notes.html)、[NIM Operator Deployment](https://docs.nvidia.com/nim/large-language-models/2.1.5-pb7/deployment/kubernetes-deployment/nim-operator-deployment)
- AIDMS v2.2.3-rc.1 軟體功能規格（模型管理、LLM 工作任務、健康檢查的預設與上限）

## 相關

- [AIDMS 的共享儲存存取](../storage-access/research.md)
- [DGX B300 的三套網路](../../../../topics/ai-infrastructure/dgx-b300-network/index.html)
