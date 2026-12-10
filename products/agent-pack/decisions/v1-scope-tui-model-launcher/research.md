---
title: 決策：第一版縮為 TUI 模型啟動器與 Flowise，不含 Agent，不管理 MPS／MIG
created: 2026-10-29
updated: 2026-11-03
verified: null
status: accepted
tags: [agent-pack, decision, v1-scope, tui, flowise, docker, mig]
---

# 決策：第一版縮為 TUI 模型啟動器與 Flowise，不含 Agent，不管理 MPS／MIG

> 閱讀方式：[導覽頁：第一版只做 TUI 模型啟動器與 Flowise（8 步，可自己組合範圍、切換重新評估的條件）](v1-scope-tui-model-launcher.html)

**決策日期：2026-10-28（啟動會議結論）｜記錄：2026-10-29｜狀態：會議核定，待定事項列於第 6 節**

> RTX Software Pack 2.0（原稱 Agent Pack）第一版只做三件事：以 Docker 架構在單機上啟動大語言模型服務、提供一個 TUI 讓使用者選模型與 GPU 把模型跑起來、預裝一個 Flowise image 作為使用模型的介面。第一版不包含任何 Agent，不管理 MPS／MIG，不做 Web 管理介面與帳號系統。

## 1. 背景

- [啟動會議簡報](../../kick-off/index.html)（2026-10-21 初稿、10-28 修訂）提出的第一版範圍包含：單機管理入口、容器管理與自製 image 接入、三種 GPU 配置、模型服務、驗證 image 目錄（模型服務＋對話介面＋候選 Agent）、維護。
- [2026-10-22 決策](../pre-integrated-agents-as-images/index.html)把預整合 Agent 定義為「驗證過的普通 Docker image」，並安排 1–2 週技術驗證確認 OpenClaw／Hermes 脫離 NemoClaw／OpenShell 後是否可用。
- 2026-10-28 啟動會議檢視後，與會者認為上述範圍對第一版仍然太大，決議收斂為「把模型跑起來」這一條路。

## 2. 候選方案

| 方案 | 內容 | 優點 | 代價 |
|---|---|---|---|
| A. 簡報原提案 | 容器平台＋驗證 image 目錄＋自製 image 接入＋候選 Agent | 一次涵蓋所有已確認需求 | 工程量大；Agent 與 GPU 共享的驗證風險高；首版時程難估 |
| B. 會議結論（採用） | Docker＋TUI 模型啟動器＋模型服務＋Flowise image | 範圍最小且可展示；免帳號問題隨 TUI 消失；Agent 風險整段移除 | Flowise 不是純聊天介面，需預建流程；Web 服務與帳號問題只剩 Flowise 一處 |
| C. 只有 TUI 與模型 API | 不預裝任何介面 | 最簡單 | 開箱後沒有可直接操作的畫面，售前無法展示 |

## 3. 採用理由

- 目標客戶是只買一台工作站（四張 GPU 以內）、不想自行安裝 Ollama 或 vLLM 的小型客戶；第一版把「開機就能跑起模型並有畫面可用」做到可靠，比功能廣度重要。
- Agent 的技術驗證、適配層、健康檢查與任務取消等問題（見[全庫閱讀研究](../../repository-review/index.html) §4–§5）是第一版最大的工程風險，整段移除後首版可估工。
- TUI 只能在本機或 SSH 登入後使用，等於以 OS 登入作為權限邊界，「免帳號管理」與「遠端存取如何保護」兩個待定設計一併解決。
- Flowise 為 Apache 2.0 授權的開源 LLM 應用建構工具，可用 Docker image 部署、支援 OpenAI 相容端點與 Ollama；由客戶在其上自行組合流程或 Agentflow，符合「不預裝特定 Agent」的定位（產品名稱於 2026-11-03 改定為 RTX Software Pack 2.0，見第 8 節）。授權與功能於出貨前需再核對。
- MPS／MIG 不在第一版管理，是範圍收斂而非硬體限制：RTX PRO 6000 Blackwell 支援最多 4 個 MIG 實例、RTX PRO 5000／4500 Blackwell 支援 2 個（[NVIDIA MIG 支援清單](https://docs.nvidia.com/datacenter/tesla/mig-user-guide/latest/supported-gpus.html)，2026-10-29 查閱）；Ada 與更早世代不支援。MIG 列為後續版本最值得優先評估的差異化功能。

## 4. 第一版範圍

| 包含 | 說明 |
|---|---|
| Docker 架構 | 單機 Docker，不採 Kubernetes；模型服務與 Flowise 皆為容器 |
| 程式架構 | 2026-11-03 改定：第一版為單一 `rtxpack` 程式（TUI＋子命令）直接操作 Docker，容器由 Docker restart policy 開機恢復，授權只在啟動時檢查；不做常駐管理服務與本機 API，日後需要 Web 介面或背景監控再抽出 |
| TUI 模型啟動器 | 本機或 SSH 使用：列出 GPU 與顯示記憶體、選模型、選引擎設定、選 GPU（整卡或跨多卡）、啟動／停止、狀態與日誌、顯示 API 位址、還原到出廠狀態 |
| 模型服務 | 推論引擎採 vLLM（2026-10-29 核定）；模型沿用 AIDMS 已封裝的模型 image（vLLM 引擎＋權重的完整可執行 OCI image，2026-11-03 確認），以容器執行並提供 OpenAI 相容 API；開機自動啟動（systemd＋Docker restart policy），不需每次進 TUI |
| Flowise image | 取代 Open WebUI；出廠預建一個指向本機模型服務的預設 chatflow，讓客戶打開即可對話 |
| GPU 配置 | 整卡分配、單一容器跨多卡；同卡共享為 Docker 預設時間切片，TUI 以可用顯示記憶體提示衝突，不保證隔離 |
| 自製 image 匯入 | 保留（2026-10-29 核定）：客戶登入 OS 後以 TUI 匯入自己的 Docker image 並啟動；支援責任以平台為限 |
| 授權綁定 | 授權與機器綁定（2026-10-29 核定）：目的為防止整套軟體複製到非 Leadtek 機器，不做 DRM 等級保護；授權檢查於 rtxpack 啟動模型時執行（2026-11-03 改定，原規劃為常駐服務）；離線啟用：TUI 顯示機器單一識別序號 → 換取簽章授權檔 → 匯入；授權機制仿照 AIDMS 2.0（綁定方式、授權檔格式與簽發流程），不共用同一個 License Server（2026-10-29 核定，11-03 釐清）；綁定依據（MAC、主機板序號、系統 UUID、GPU UUID）尚未決定 |
| 免帳號管理 | TUI 走 OS 登入；Flowise 使用其自身的登入設定 |
| 交付與維護 | 工廠或夥伴預裝；使用者自助災難復原：容器層以 `rtxpack recover` 回到出廠狀態（模型、匯入 image、授權保留）；主機層（驅動等被改壞）的做法待討論，候選方案見開發計畫 3.2；不做自動快照（2026-10-29） |

| 不包含（第一版） | 說明 |
|---|---|
| 任何 Agent | 不預裝 OpenClaw、Hermes 或其他 Agent；不提供 Agent 目錄 |
| MPS／MIG 管理 | 不切割、不設定、不顯示 MIG 實例；後續評估 |
| Web 管理介面與帳號系統 | 管理只透過 TUI |
| 多節點、排程、Agent policy 管制層 | 維持為後續範圍 |

## 5. 影響

- **2026-10-22 決策**部分被取代：「預整合 Agent 以普通 Docker image 提供、不依賴 NemoClaw／OpenShell」的原則保留，適用於日後重新加入 Agent 時；該決策安排的 OpenClaw／Hermes 技術驗證不再是第一版前置工作。
- **啟動會議簡報**：第 3、4、6、7 章與「未來工作事項」仍是含 Agent 與 image 目錄的版本，簡報保留為 10-28 會議當天使用的版本；後續規劃以本決策與開發計畫為準。
- **全庫閱讀研究**：OpenClaw／Hermes 相關章節（§4–§6、§8–§10）對第一版不適用，保留供後續版本；其安裝、備份、健康檢查與資料保存的經驗仍是第一版維護設計的依據。
- **客戶自製 image 接入**：2026-10-29 核定保留，由 TUI 匯入與啟動。

## 6. 待定事項（開發計畫需回答）

| 項目 | 需決定的內容 |
|---|---|
| 推論引擎 | 已定 vLLM；待定固定版本、支援的模型格式與量化、跨多卡設定範本 |
| 模型取得 | 出廠預載哪些模型（檔案大小與硬碟空間）；TUI 是否支援從 Hugging Face 下載；內網離線客戶的更新方式 |
| 自製 image 接入 | 已定保留；待定匯入方式（tar、registry）、可設定的參數、安全邊界（privileged、Docker socket、GPU 指派） |
| 授權綁定 | 綁定依據（MAC、主機板序號、系統 UUID、GPU UUID 或其組合）；硬體更換時的重新啟用規則；AIDMS 2.0 授權機制中可直接仿照的部分與需改為離線流程的部分；簽發工具由誰維護 |
| Flowise | 固定版本；綁 localhost 或開放區網；登入設定；資料持久化 volume；預設 chatflow 內容；授權核對 |
| TUI 技術 | 實作語言與框架；支援的 OS 與終端機；SSH 使用情境 |
| 初版硬體與 OS | GPU 型號與數量、作業系統版本、驅動與 CUDA 組合 |
| 更新機制 | 容器 image 與 TUI 的更新方式；離線更新包 |
| 驗收基準 | 工廠／夥伴預裝工時、客戶開機到模型可用時間、交機後支援工時的量測方法 |

## 7. 重新評估條件

- 客戶明確需要預裝 Agent 時，依 2026-10-22 決策的原則以驗證過的 image 加回目錄。
- 客戶需要在同一張 GPU 上隔離多個工作負載，且初版硬體為支援 MIG 的 RTX PRO Blackwell 時，評估加入 MIG 管理。
- 客戶需要從遠端以瀏覽器管理機器時，評估 Web 管理介面與帳號系統。

## 8. 產品名稱（2026-11-03 補充核定）

第一版對外名稱定為 **RTX Software Pack 2.0**，為 RTX Software Pack 1.0（framework 開發環境）的升級版，提供 LLM 推論模型；程式代號 `rtxpack`。「Agent Pack」保留給日後加入 Agent 能力的版本，知識庫研究目錄 `products/agent-pack/` 不改名。

## 9. 相關研究

- [決策清單](../index.html)
- [2026-10-22 決策：預整合 Agent 以驗證過的 Docker image 提供](../pre-integrated-agents-as-images/index.html)
- [產品規劃啟動會議簡報](../../kick-off/index.html)
- [全庫閱讀與單機管理系統研究](../../repository-review/index.html)
- [研究入口](../../index.html)

本決策整理自 2026-10-28 啟動會議結論與 2026-10-29 的討論；Flowise 的授權、功能與版本、各 GPU 的 MIG 行為均未實測，`verified: null`。
