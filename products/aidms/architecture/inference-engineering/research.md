---
title: AIDMS 的演進與推論工程定位
created: 2026-09-08
updated: 2026-12-10
verified: 2026-12-10
status: draft
tags: [aidms, inference-engineering, vllm, llm-d, agent-harness]
---

# AIDMS 的演進與推論工程定位

> 閱讀方式：[導覽頁：推論請求的路徑](inference-engineering.html)（9 步，可調輸入長度、輸出長度與同時請求數，看等待時間怎麼變）。原始報告（投影片形式）：[aidms-evolution-inference.html](aidms-evolution-inference.html)。

本檔是原始報告的文字整理，並於 2026-12-10 重新核對其中引用的公開資料。產品歷史與現況依產品方說明；API 依 2026-09-08 的文件核對，屬文件核對、非實機驗收。

## 1. 產品演進

| 面向 | AIDMS 1.0 | AIDMS 2.0 |
| --- | --- | --- |
| 執行基礎 | 單機 Docker | Kubernetes，多節點管理 |
| 工作類型 | CV 訓練、Instance job | Instance、Train、LLM job |
| 資源配置 | 以單機環境為中心 | 以 Project 分配資源，Job 指定節點 |
| Project 與使用者 | 可加入使用者並設定角色 | 可加入使用者並設定角色 |
| LLM 推論 | 後來確認可以跑 | 支援 vLLM；規劃整合 llm-d |

- 多節點「管理」是已確認的方向；單一模型跨節點「運算」未確認。建立 LLM job 的請求要求指定節點，不能據此宣稱具備跨節點的平行運算。
- 更完整的版本對照見 [AIDMS 1.0 與 2.0 功能比較](../../version-comparison/index.html)。

## 2. 推論請求的五種分工

| 步驟 | 負責元件 | 工作 | 與 AIDMS 的關係 |
| --- | --- | --- | --- |
| Client | 應用程式／Agent Harness | 組合提示、歷史與參數，呼叫模型 API | 不在 AIDMS 規劃內 |
| Gateway | API Gateway／反向代理 | 驗證、限流、統一入口 | 不在 AIDMS 規劃內 |
| Router | 模型路由元件 | 選模型與 worker，跨 worker 分流 | 規劃整合 llm-d |
| Worker | vLLM | 載入模型、讀輸入、逐字輸出、快取與併批 | AIDMS 管生命週期 |
| Output | vLLM 產生、Client 接收 | 串流回應 | 同上 |

五項是功能分工，不必部署五套軟體；只有單一模型服務時不一定需要獨立的路由。

## 3. 控制面與請求路徑

- AIDMS 是管理控制面：Project 資源配置、使用者指派、節點管理、LLM job 生命週期。
- 模型請求走另一條路（應用 → 入口／分流 → vLLM）；AIDMS 不必是每個請求的必經之站。
- 目前沒有租戶（Tenant）模型；有專案角色，但不能宣稱完整的多租戶隔離。

## 4. 指標分四層

| 層級 | 代表指標 | 回答的問題 |
| --- | --- | --- |
| 使用者等待 | TTFT、ITL／TPOT、整體延遲 | 多久看到第一個字？後面順不順？ |
| 推論服務 | 每秒 token 數、排隊、KV 快取、goodput | 在延遲目標內能服務多少請求？ |
| 基礎設施 | GPU 使用率、記憶體、節點與工作狀態 | 資源夠不夠？工作健不健康？ |
| Agent 任務 | 成功率、工具錯誤、總時間、總成本 | 任務有沒有正確完成？ |

AIDMS 有基礎設施層的監控入口（Grafana、Netdata 代理）；這不能直接證明已提供 TTFT、TPOT 或 SLO 儀表板。

## 5. 2026-12-10 重新核對

| 項目 | 結果 |
| --- | --- |
| TTFT、整體延遲、ITL／TPOT 的定義 | 與 NVIDIA NIM 的效能量測文件一致：TTFT 為送出到收到第一個 token；整體延遲＝TTFT＋產生時間；ITL 亦稱 TPOT。不同工具的算法略有差異，比較前要先對齊定義。 |
| llm-d 的路由 | 由 InferencePool、Proxy、Endpoint Picker 組成；Endpoint Picker 依即時指標與快取親和性選擇模型伺服器。與原報告「llm-d 提供模型感知的跨 worker 分流」一致。 |
| AIDMS 的 API 與功能 | 本次沒有重新讀取 API 文件；沿用 2026-09-08 的核對結果。 |

## 6. 待確認

- 單一模型跨節點運算。
- 原生的多副本與自動擴縮（設計草案見 [推論路由器](../inference-router/index.html)）。
- 推論服務層的指標儀表板。
- llm-d 的整合範圍。

## 來源（查詢日期 2026-12-10）

- [NVIDIA NIM LLMs Benchmarking：Metrics](https://docs.nvidia.com/nim/benchmarking/llm/metrics)
- [llm-d：Architecture](https://llm-d.ai/docs/architecture)
- [vLLM 文件](https://docs.vllm.ai/)
- 產品方說明與 AIDMS API Reference（2026-09-08）
