---
title: AIDMS × Supermicro HGX B300
created: 2026-09-01
updated: 2026-12-11
verified: 2026-12-11
status: draft
tags: [aidms, hgx-b300, supermicro, gpu, positioning]
---

# AIDMS × Supermicro HGX B300

> 閱讀方式：[導覽頁：一台八張 GPU 的主機怎麼被用起來](hgx-b300.html)（9 步，可調四個專案各要幾張 GPU、模型多大要幾張卡）。原始報告（概念簡報）：[aidms-hgx-b300.html](aidms-hgx-b300.html)。

本檔是原始概念簡報的文字整理，並於 2026-12-11 重新核對硬體規格。簡報內容是定位與功能描述，沒有量測過的效益數字。

## 1. 硬體規格（已核對）

| 項目 | 數值 | 來源 |
| --- | --- | --- |
| GPU | 8 張 NVIDIA HGX B300（Blackwell Ultra） | Supermicro SYS-822GS-NB3RT 規格 |
| GPU 記憶體 | 每張 288 GB HBM3e；每台 2.3 TB（8 × 288 = 2304 GB） | 同上 |
| GPU 互連 | 第五代 NVLink，1.8 TB/s，經 NVSwitch | 同上 |
| 對外網路 | 8 張 ConnectX-8 SuperNIC，最高 800 Gb/s；另可配南北向網卡或 BlueField-3 | 同上 |
| 每張 GPU 功耗 | 1100 W TDP | Supermicro HGX B300 資料表 |
| 機型 | 氣冷 8U、液冷 4U 等 | Supermicro 資料表 |

原簡報的四個數字（8 張、2.3 TB、1.8 TB/s、800 Gb/s）與公開規格一致。

## 2. 簡報的主張

- 硬體到位之後，企業還要回答：團隊怎麼快速拿到可用的模型與環境、多個專案怎麼分用 GPU、模型版本與服務怎麼管理、從一台擴到多台後怎麼維持一致。
- AIDMS 的角色：在硬體之上提供使用者與專案管理、模型與執行環境（預載以 vLLM 執行的模型、支援自行封裝與匯入、模型版本、介面啟動並以 API 位址提供）、GPU 配置與共享、監控，以及多節點集中管理。
- 硬體監控（設備是否健康）與工作負載管理（算力在支援什麼）要合起來看。

## 3. 讀這份簡報時要記得的事

| 項目 | 說明 |
| --- | --- |
| 排程 | AIDMS 目前沒有排程（資源不足時自動排隊、搶占）；簡報裡的「GPU Sharing」是指以專案配置與共享，不是排程。見 [Run:ai 比較](../../competitors/run-ai/index.html)。 |
| GPU 共享的做法 | 目前使用 MPS；隔離程度與其他做法的差異見 [GPU 共享](../gpu-sharing/index.html)。 |
| 跨多台跑同一個模型 | 未確認；建立 LLM job 時指定單一節點。見 [推論請求的路徑](../inference-engineering/index.html)。 |
| 效益 | 「提升 ROI」「縮短時間」是方向性的說法，沒有前後對照的量測。 |

## 來源（查詢日期 2026-12-11）

- [Supermicro SYS-822GS-NB3RT 規格](https://www.supermicro.com/en/products/system/datasheet/sys-822gs-nb3rt)
- [Supermicro：NVIDIA AI Factories HGX B300 資料表](https://www.supermicro.com/datasheet/Datasheet_Supermicro_NVIDIA_AI_Factories_HGX_B300.pdf)
- [Supermicro 新聞稿：Blackwell Ultra 解決方案](https://www.supermicro.com/en/pressreleases/supermicro-adds-portfolio-next-wave-ai-nvidia-blackwell-ultra-solutions-featuring)
