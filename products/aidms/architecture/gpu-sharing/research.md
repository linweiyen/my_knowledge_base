---
title: AIDMS GPU 共享策略：MPS、MIG、時間切片與記憶體分數
created: 2026-12-10
updated: 2026-12-10
verified: 2026-12-10
status: research-note
tags: [aidms, gpu-sharing, mps, mig, time-slicing, gpu-fraction, multi-tenancy]
---

# AIDMS GPU 共享策略：MPS、MIG、時間切片與記憶體分數

> 閱讀方式：[導覽頁：GPU 共享](gpu-sharing.html)（11 步，可調各服務的記憶體需求與卡型，看塞不塞得下、有人超用時誰倒下）。原始報告：[AIDMS GPU Sharing Strategy](aidms_mps_mig_full_report.html)（早期整理，保留原貌）。

本檔於 2026-12-10 建立，把原始報告中的外部事實對照 NVIDIA 公開文件重新查證，並補上時間切片與記憶體分數兩種分法。原始報告關於 AIDMS 的產品判斷（Project 邊界、對外說法）照錄於第 4 節，屬內部判斷，不是外部事實。

## 1. 摘要

- 幾個小服務共用一張 GPU 有五種分法：整卡獨占、時間切片、MPS、記憶體分數、MIG。彈性與隔離只能偏一邊。
- MPS 讓多個行程同時使用同一張卡，可設記憶體上限與運算比例上限，但運算核心、頻寬、快取仍共用，嚴重錯誤會波及同一張卡上的所有用戶端。
- MIG 在硬體層把卡切成固定規格的小卡，記憶體與故障都隔開，但只有固定規格、改切法時卡上不能有工作。
- AIDMS 的做法：以 Project 為信任邊界，MPS 只在同一個 Project 內共享；跨邊界或要固定份額時用 MIG 或整卡。

## 2. 查證過的事實

| 項目 | 內容 | 出處 |
| --- | --- | --- |
| MIG 支援的卡與最多片數 | B300 288 GB、B200 180 GB、H100 80 GB：最多 7 片；RTX PRO 6000 Blackwell 96 GB：4 片；RTX PRO 5000 Blackwell 48 GB、RTX PRO 4500 Blackwell 32 GB：2 片 | MIG User Guide：Supported GPUs |
| RTX PRO 6000 Blackwell 的規格 | `1g.24gb`（4 片）、`2g.48gb`（2 片）、`4g.96gb`（1 片）；另有 `+gfx`、`+me` 等變體。沒有三份的規格 | MIG User Guide：Supported MIG Profiles |
| B200 的規格 | `1g.23gb`（7）、`1g.45gb`（4）、`2g.45gb`（3）、`3g.90gb`（2）、`4g.90gb`（1）、`7g.180gb`（1） | 同上 |
| H100 的規格 | `1g.10gb`（7）、`1g.20gb`（4）、`2g.20gb`（3）、`3g.40gb`（2）、`4g.40gb`（1）、`7g.80gb`（1） | 同上 |
| MIG 模式的圖形支援 | MIG 模式下不支援圖形 API，RTX PRO Blackwell 的 `+gfx` 規格除外 | MIG User Guide：Deployment Considerations |
| MPS 用戶端數 | 運算能力 7.0 以上的卡每張最多 48 個用戶端（更早的世代 16 個） | nvidia-cuda-mps-control 手冊 |
| MPS 的身分限制 | MPS 服務只接受與它相同 UID 的用戶端 | MPS：When to Use MPS |
| MPS 的故障範圍 | 一個用戶端的嚴重 GPU 錯誤會通報給同一組 GPU 上的所有用戶端，受影響的用戶端須自行結束；其他 GPU 上的用戶端不受影響 | 同上 |
| MPS 的資源上限 | `CUDA_MPS_PINNED_DEVICE_MEM_LIMIT` 限制用戶端可配置的 GPU 記憶體；`CUDA_MPS_ACTIVE_THREAD_PERCENTAGE` 限制可用的運算比例（上限，不是保留） | MPS：環境變數 |
| 時間切片 | 把一張卡宣告成多個副本供容器共用；副本之間沒有記憶體與故障隔離，各行程拿到相等的時間 | GPU Operator：Time-Slicing GPUs in Kubernetes |
| 記憶體分數（Run:ai） | 記憶體分數有請求與上限：排程器依請求放置，上限由 CUDA 驅動在執行時強制 | NVIDIA Run:ai 開源公告（2026-10-13） |

原始報告中「Ampere 啟用 MIG 可能需要 GPU reset、Hopper 之後通常不需要」一段，本次未找到可直接引用的現行段落，維持原報告的說法並列為待確認。

## 3. 兩個常被混淆的點

- **運算比例不是保留**：MPS 的 active thread percentage 是「最多同時用幾成」的上限；兩個用戶端的比例加起來超過 100% 時仍共用運算核心。MIG 才是固定分配。
- **看得到不等於能合體**：容器可以同時看到多個 MIG 切片，但 MIG 的設計目的是隔離；大模型需要跨卡平行時，用完整的卡，不用多個切片拼。

## 4. 對 AIDMS 的判斷（原始報告，內部判斷）

- Project 是主要的資源與租戶邊界：一張卡同一時間只屬於一個 Project，MPS 服務不跨 Project。這擋住了跨租戶共用 MPS 服務、互搶記憶體與故障波及；Project 內的服務仍共用運算核心與頻寬。
- 可以對外說：支援 LLM instance 層級的 vRAM 配額；MPS 共享適合 Project 內多個小型服務；需要硬體隔離時用 MIG 或整卡。
- 避免對外說：MPS 等同 MIG、MPS 提供完整硬體隔離、可保證每個 instance 固定的運算核心與頻寬、大模型可穩定跨多個 MIG 切片。
- 設計規則：MPS 服務不跨 Project；卡不跨 Project 共享；只有 Project 內才允許 MPS 共享；強隔離需求用 MIG 或整卡；大模型跨卡用完整的卡。
- 配額是否生效要看是否真的設到 MPS 或驅動層；只在平台介面顯示而沒有設到底層，等於沒有上限。

## 5. 未解問題

- AIDMS v2.2.3 的 MPS 記憶體比例（規格書 LLM-05、NOD-06）實際是用哪個機制設定上限，超用時的行為。
- 是否在 AIDMS 加入 MIG 管理（切片規格選擇、改切法時的工作遷移）。
- 記憶體分數（開源 Run:ai 的 GPU Fractioning Operator）與 AIDMS 現有 MPS 做法的取捨，見 [Run:ai 比較](../../competitors/run-ai/index.html)。
- Ampere／Hopper／Blackwell 各世代啟用與變更 MIG 是否需要重置 GPU。

## 6. 來源（查詢日期 2026-12-10）

- NVIDIA MIG User Guide：[Supported GPUs](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html)、[Supported MIG Profiles](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-mig-profiles.html)、[Deployment Considerations](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/620/deployment-considerations.html)
- NVIDIA MPS：[When to Use MPS](https://docs.nvidia.com/deploy/mps/when-to-use-mps.html)、[Appendix: Environment Variables](https://docs.nvidia.com/deploy/mps/appendix-environment-variables.html)、[nvidia-cuda-mps-control 手冊](https://man.archlinux.org/man/nvidia-cuda-mps-control.1.en)
- NVIDIA GPU Operator：[Time-Slicing GPUs in Kubernetes](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/26.7/gpu-sharing.html)
- NVIDIA：[Run:ai Is Now Open Source](https://developer.nvidia.com/blog/nvidia-runai-is-now-open-source-as-part-of-nvidia-dsx-ai-factory-platform/)
