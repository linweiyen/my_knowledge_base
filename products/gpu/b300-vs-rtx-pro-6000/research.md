---
title: B300 vs RTX PRO 6000 Blackwell：AI 與 Omniverse 選型
created: 2026-12-11
updated: 2026-12-11
verified: 2026-12-11
status: draft
tags: [gpu, b300, rtx-pro-6000, blackwell, omniverse, sizing]
---

# B300 vs RTX PRO 6000 Blackwell：AI 與 Omniverse 選型

> 閱讀方式：[導覽頁：貴三倍，要快多少才划算](b300-vs-rtx-pro-6000.html)（9 步，可調 B300 的速度倍數看誰划算、調模型大小看放不放得下、選工作看建議）。原始報告（2026-09）：[pro6000_vs_b300.html](pro6000_vs_b300.html)。

本檔是原始報告的文字整理，並於 2026-12-11 重新核對規格。比較的是兩台都是 8 張 GPU 的整機。

## 1. 價格（報價）

| 項目 | B300 × 8 | RTX PRO 6000 Blackwell Server Edition × 8 |
| --- | --- | --- |
| 整機報價（2026-09） | US$650,000 | US$220,000 |

- Pro 6000 少花 US$430,000（省 66.2%）；B300 是 Pro 6000 的 2.95 倍價格。
- 打平門檻：Pro 6000 的有效吞吐量只要達到 B300 的 33.85%（＝220 ÷ 650），每一塊錢買到的吞吐量就相同。反過來說，B300 要快過 2.95 倍才划算。
- 報價會隨時間、配置與通路變動；三個數字都要跟著重算。

## 2. 規格（2026-12-11 核對）

| 項目 | B300 × 8 | RTX PRO 6000 × 8 | 核對結果 |
| --- | --- | --- | --- |
| 平台 | Blackwell Ultra，HGX（SXM） | Blackwell，PCIe | 一致 |
| GPU 記憶體 | 每張 288 GB HBM3e；合計 2304 GB（約 2.3 TB） | 每張 96 GB GDDR7（ECC）；合計 768 GB | 一致。原報告寫「約 2.16–2.30 TB」，Supermicro 的 HGX B300 規格為每張 288 GB、每台 2.3 TB；採購仍以報價上的確切料號為準 |
| 記憶體頻寬 | — | 每張 1597 GB/s；8 張合計約 12.8 TB/s | Pro 6000 一致。⚠ 原報告的「B300 8 卡合計約 64 TB/s」本次沒有找到可核對的出處 |
| GPU 互連 | NVLink 5，1.8 TB/s，經 NVSwitch | 沒有 NVLink，靠 PCIe Gen 5 | 一致 |
| 光線追蹤核心 | 沒有 | 每張 188 個（第四代） | 一致 |
| MIG | 每張最多 7 個實例 | 每張最多 4 個，各 24 GB | 一致 |
| 功耗 | 每張約 1100 W | 每張 400–600 W | 一致 |

## 3. 速度（⚠ 未能重新核對）

原報告引用一組公開的 vLLM 測試（同一個視覺語言模型 Cosmos3-Nano，輸出 token／秒）：

| 同時請求數 | Pro 6000 | B300 | B300 約快 |
| --- | --- | --- | --- |
| 1 | 71 | 203 | 2.86 倍 |
| 64 | 685 | 2,396 | 3.50 倍 |
| 256 | 622 | 2,792 | 4.49 倍 |

- 倍數由表中數字相除得到（原報告寫 2.85 與 4.48，是無條件捨去）。
- 本次沒有找到這組數字的原始出處，無法重新核對；而且是單一模型、未揭露與兩台 8 卡整機相同的配置，**只能當方向參考**。
- 對照打平倍數 2.95：1 個同時請求時 Pro 6000 略划算；64 個以上時 B300 划算。同一組測試，負載不同結論就不同。

## 4. 依工作選

| 工作 | 建議 | 原因 |
| --- | --- | --- |
| 從零訓練大型語言模型 | B300 | 需要大量記憶體與高速 GPU 互連 |
| 大型模型全參數訓練或大幅微調 | B300 | 權重之外還有梯度與最佳化器狀態 |
| 7B–32B 的 LoRA／QLoRA 微調 | Pro 6000 | 單卡 96 GB 已有實用空間；8 張卡可分給不同實驗 |
| RAG、企業問答、文件摘要、Embedding | Pro 6000 | 多數工作可拆成獨立服務，不太需要跨卡 |
| 高併發的大型模型服務 | B300 | 模型愈大、同時使用者愈多，記憶體與互連的優勢愈明顯 |
| Omniverse／Isaac Sim／工廠 3D 模擬 | Pro 6000 | 有光線追蹤核心；B300 沒有 |

以上是方向性的判斷，不是量測結果。導入前應以客戶指定的模型、文件長度、精度與同時請求數實測。

## 來源（查詢日期 2026-12-11）

- [NVIDIA RTX PRO 6000 Blackwell Server Edition](https://www.nvidia.com/en-in/data-center/rtx-pro-6000-blackwell-server-edition/)
- [NVIDIA 部落格：RTX PRO 6000 Blackwell Server Edition](https://blogs.nvidia.com/blog/rtx-pro-6000-blackwell-server-edition)
- [Supermicro SYS-822GS-NB3RT（HGX B300 8-GPU）](https://www.supermicro.com/en/products/system/datasheet/sys-822gs-nb3rt)
- [NVIDIA MIG User Guide：Supported GPUs](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html)
- 整機報價：2026-09 取得的報價
