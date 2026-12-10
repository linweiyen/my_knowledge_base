# 個人研究知識庫規劃

核定日期：2026-09-10

## 目的與範圍

此工作區用於長期累積研究，讓未來能方便瀏覽、查詢、交叉引用與追溯結論。
內容包括 AIDMS 產品研究（競品、規格、技術比較與架構選型，不含產品程式碼）、
AI 研究資訊、AI coding，以及日後新增的持續性研究方向。
使用 Git/GitHub 保存版本。知識庫網站所需的輔助工具不等同 AIDMS 產品程式碼。

## 核定的目錄結構

採用「主題分類＋主題索引＋研究日期」。以下為目標結構，並非要求一次建立所有空目錄。

```text
MyKnowledgeBase/
├── AGENTS.md                       # 代理執行前必要閱讀指示
├── KNOWLEDGE_BASE_PLAN.md           # 本規劃與長期約定
├── README.md                       # GitHub 首頁說明與閱讀入口
├── index.html                      # 知識庫網站首頁
├── inbox/                          # 尚未整理的新資料
├── products/
│   ├── index.html
│   ├── gpu/                       # GPU 產品研究、規格與比較
│   │   └── index.html
│   └── aidms/
│       ├── index.html              # 產品研究總覽、結論與待研究問題
│       ├── competitors/            # 個別競品研究及橫向比較
│       ├── requirements/           # 使用情境、需求與規格研究
│       ├── architecture/           # 技術選型與架構比較
│       │   └── gpu-sharing/
│       └── decisions/              # 實際採用的決策、理由與適用條件
├── topics/
│   ├── index.html
│   ├── ai-research/
│   │   ├── index.html
│   │   ├── models/
│   │   ├── agents/
│   │   ├── evaluation/
│   │   └── inference-and-training/
│   ├── ai-coding/
│   │   ├── index.html
│   │   ├── tools/
│   │   ├── harness-engineering/
│   │   └── workflows/
│   └── ai-infrastructure/          # AI 基礎設施：GPU 叢集的網路、儲存、機房
│       ├── index.html
│       └── dgx-b300-network/
├── radar/                          # 有時效性的動態與追蹤線索
│   └── 2026/
│       └── 2026-09.md
├── _templates/                     # 空白寫作範本，非研究成果
├── _tools/                         # 生成流程與技能（例如 step-guide 導覽頁），非研究成果
├── .claude/skills/                 # 給 Claude Code 的技能指向檔，主版本在 _tools/
└── archive/                        # 已停止維護或被取代的內容
```

只有供閱讀的內容目錄需要 `index.html`。`assets/`、`_templates/`、`_tools/` 等輔助目錄不需要入口。
新增長期領域用 `topics/<主題>/`，新產品用 `products/<產品>/`，只在有內容時擴充分類。
分類依研究內容決定，不受匯入時的原始目錄限制。

## HTML 入口與 Markdown 正文

- `index.html`：每個內容目錄的閱讀入口，提供摘要、研究清單、核心結論、待解問題與相關主題連結。
- 不另行維護功能重複的 `index.md`。
- 根目錄保留 `README.md`，供 GitHub 儲存庫頁面顯示說明與閱讀入口。
- 新研究以 Markdown 作為主要可維護來源；研究題目資料夾內預設使用 `research.md`。
- 之後由固定流程產生 HTML 正文及目錄入口，避免 Markdown 和 HTML 各自手動維護而失去一致性。
- HTML 生成工具、版型與部署方式尚未選定，實作時再決定。
- 只有 commit HTML 到 GitHub 不會自動建立網站；如需線上瀏覽，須另外設定 GitHub Pages 或其他靜態網站服務。
- 原有 HTML 可以保留為現存原始報告並加入導覽，不要求立刻全部轉成 Markdown。
- 需要獨立完整排版閱讀版時可用 `report.html`；不要無必要地產生重複版本。
- 有先後流程或有數字可互動的主題，可另做**導覽頁**（逐步出場、可調參數的單一自含 HTML，含導覽與閱讀兩種模式、每步說明抽屜與「關於」頁），檔名與研究目錄同名（例如 `dgx-b300-network.html`）。導覽頁是研究的第三種閱讀視角，不是新的內容型態，也不是教材；用語一律是「筆記」「導覽頁」。做法見 `_tools/step-guide/SKILL.md`。**只在使用者明確指名（呼叫 step-guide 或要求做導覽頁）時才製作，代理不得自行決定做導覽頁。**
- 導覽頁的來源分三份、各管一件事：`research.md` 管事實與出處、`core.js` 管數字與公式、`guide.src.html`＋`notes.js` 管步驟劇本與說明。事實與數字以前兩者為準，頁面文字只能引用，不能另寫一個版本。內容錯誤先改來源再用 `_tools/step-guide/build.py` 重產，與下列修改流程一致。
- 資料驅動的圖（由 `core.js` 計算座標與數值的 SVG）可以輸出成靜態檔放進 `assets/` 給 `research.md` 與入口頁用；這類圖不直接改 SVG，改資料或畫圖程式再重產。

### 閱讀 HTML 時發現錯誤的修改流程

- 對於同時有 `research.md` 與生成 HTML 的研究，**內容以 Markdown 為單一來源**。事實、文字、表格內容、來源或結論有誤時，先修改 `research.md`，按實際情況更新 `updated`；只有重新核對來源後才能更新 `verified`。
- 使用者只需指出 HTML 中哪裡有錯及期望修正的內容，不必自行查找或修改 Markdown。代理應判斷錯誤性質並完成對應檔案的修改。
- **內容錯誤：**代理先修正對應的 `research.md`，隨即在同一次任務中重新產生對應 HTML、檢查內容與連結；不能只修改生成的 HTML 正文，也不能要求使用者另行提出同步請求。使用者重新整理瀏覽器後即可閱讀更新內容。這裡的「自動同步」指代理完成修改後立即同步，現階段沒有檔案變更即時監看服務。
- **純 HTML 格式問題：**例如字體、版面、樣式或表格顯示，直接修正 HTML，不必修改 Markdown 正文。若該 HTML 由工具產生，也應視需要同步調整產生工具或版型，避免下次重新產生時覆蓋這次的格式修正。
- 若是原本只有 HTML、沒有對應 Markdown 來源的舊報告，直接修改該 HTML，保留既有內容與使用者修改。日後若建立 Markdown 來源，再明確界定單一來源與生成流程。

單份研究的建議結構：

```text
products/aidms/architecture/gpu-sharing/
├── index.html       # 研究入口／生成的閱讀頁面
├── research.md      # 新研究的可維護正文
├── report.html      # 可選：舊報告或獨立排版版本
└── assets/          # 圖片、附表及必要附件
```

## 研究筆記規範

每份研究建議包含：

1. 研究問題與摘要：回答什麼、目前結論。
2. 依據與限制：來源連結、適用版本、實測結果、尚待驗證項目。
3. 產品影響或個人判斷：清楚區分外部事實、推論、建議與已核定的決策。
4. 未解問題與相關研究：待研究事項及其他筆記的相對連結。

新 Markdown 研究使用少量前置欄位，例如：

```yaml
---
title: AIDMS GPU 共享策略：MPS 與 MIG 比較
created: 2026-09-10
updated: 2026-09-10
verified: null
status: draft
tags: [gpu-sharing, mps, mig, multi-tenancy]
---
```

此日期只為格式示例，不應直接當成舊文件的研究日期。
`created` 為筆記建立日期，`updated` 為內容修改日期，`verified` 為最近核對來源的日期。
未知日期不可臆造；未查證填 `null`。匯入或轉檔不代表完成重新查證。
狀態應反映實際整理情況，不能以整理完成冒充事實已驗證。

## 分類與持續更新規則

- 同一研究只有一個主要位置，跨主題用連結引用，不複製多份正文。
- 通用知識放 `topics/`；針對 AIDMS 的具體應用、評估或決策放 `products/aidms/` 並連結通用研究。
- 最新資訊先放 `radar/`，記錄發布日期、來源、摘要與追蹤原因；值得深入的項目再形成主題研究。
- `radar/` 是有價值的時序紀錄；`inbox/` 是等待分類與整理的暫存區。
- 穩定主題使用英文小寫與連字號，例如 `gpu-sharing`；中文標題寫在正文及入口。
- 具時間意義的比較、實驗或快照才在名稱加 `YYYY-MM-DD`。
- 不使用 `final-v2-new` 之類命名。一般修訂交給 Git，值得保留的歷史快照另存獨立紀錄。
- 被取代的研究保留指向新研究的說明；必要時移入 `archive/`，並修復引用連結。
- 初期以導覽與文字搜尋為基礎；未來可擴充全文或語意搜尋，但不在此規劃階段預設建立搜尋服務。

## 內部資料的去識別

- 凡取自內部文件的設定值（IP、VLAN 編號、主機與交換器名稱、埠位、廠商與產品名稱、版本、日期、檔名、工作表名、人員與案件名稱）進入知識庫時，一律重新設計成「示範設定」：自成一套、有內在邏輯、不對應任何實際環境，且不只換其中一組數字。
- 研究正文、入口頁與導覽頁不得提及內部來源檔案（檔名、路徑、工作表、欄位），也不加「已去識別化」之類的標示。出處只寫「本筆記的示範配置（依 ○○ 參考架構的典型做法）」與公開文件。
- 廠商專有名稱若非公開標準或公開產品，改成通用說法。
- 內部文件本身留在 `inbox/` 或 repo 之外，不隨研究目錄提交。

## 寫作範本

`_templates/` 只放可複用的空白格式，不放完成的研究筆記：

- `research-note.md`：研究問題、摘要、證據、限制、来源、相關研究。
- `competitor-analysis.md`：競品定位、功能、規格、優缺點、查證日期。
- `comparison.md`：比較對象、評估條件、比較表、結論。
- `decision-record.md`：背景、候選方案、採用理由、影響與重新評估條件。

套用範本後的研究成果放回對應的 `products/` 或 `topics/`。

## Git 提交原則

研究知識庫的成果以 Git/GitHub 保存。以下內容預設應提交：

- `index.html`、其他研究 HTML 與網站導覽頁。
- `research.md`、其他 Markdown 研究筆記、README、範本與規劃文件。
- 研究需要的圖片、表格、PDF、簡報、文件與其他附件；若檔案過大，再個別評估儲存方式。
- `.gitkeep`，用來保留尚未有內容但已規劃的資料夾。

`.gitignore` 只排除本機作業系統檔案、編輯器設定、秘密設定、本機暫存、日誌、依賴套件與快取。
不要用忽略規則排除研究格式或某個主題目錄，避免重要研究內容未被 Git 發現。
若可重建的網站工具產生輸出，仍須依當次網站規劃決定是否提交；目前既有及規劃中的 HTML 閱讀頁面都應提交。

## 目前落實範圍

2026-12-11：使用者以 step-guide 指名「重新製作一次所有資料」，並在確認時選定：**全部 24 篇都做成導覽頁**（包含競品比較與決策紀錄——這是使用者對本次的指定，`_tools/step-guide/SKILL.md`「競品比較、決策紀錄不需要」的一般原則不變）、沿用「完全外行」的讀者設定、重新查證並更新。落實內容：
- 每個研究目錄新增導覽頁（與目錄同名的 `.html`）與三份來源檔（`core.js`、`notes.js`、`guide.src.html`）；先前已有導覽頁的兩篇（DGX B300 三套網路、VAST Data）重新核對後重產。
- 只有 HTML 的早期報告（AIDMS 的演進與推論工程定位、GPU 共享、HGX B300、Backend.AI 比較、B300 vs RTX PRO 6000、Harness Engineering 兩篇、兩篇評估方法論）各補一份 `research.md` 與 `index.html` 閱讀頁；**原始報告保留不動**，由閱讀頁連結。
- 閱讀頁統一由各目錄的 `build.py`（`research.md` → `index.html`，python-markdown）產生；RTX Software Pack 2.0 六篇仍用各自原有的產生器，只在導覽列加上導覽頁連結，內容不改。
- 重新查證後與原內容不同、已更正的地方：共享儲存存取（NFS 掛載由主機核心在主機網路執行，不需要 Network Operator；只有 Pod 自己要第二張網卡或 RDMA 裝置時才需要）、Backend.AI 比較（Backend.AI 已有模型服務與 Model Store；AIDMS 目前沒有排程）、AIDMS 版本比較（GPU Operator 已納入）、Claude Code 的鷹架（Agent SDK 是把同一套鷹架當函式庫使用）、VAST Data（新版以寫入緩衝的抹除碼取代雙份鏡像）。各篇 `research.md` 有「重新核對」一節；沒有重新查證的來源照實標示，`verified` 留空。
- `_tools/step-guide/scaffold.html` 加入一組共用的畫面元件（K.*）與探索頁的繫結函式，`SKILL.md` 補上說明；根目錄 `index.html` 每列加「導覽頁」連結、早期報告改連到新的閱讀頁、更新日期與「最近更新」；README 的研究清單同步。
- 未 commit；等使用者指示。

2026-12-09：依使用者指示記錄 `products/aidms/architecture/multi-cluster-management/`（status draft、verified null）：以 Nutanix NKP 納管多個 Kubespray／HA 的 AIDMS 叢集——Ultimate 才能附掛、附掛只得治理層、kubeconfig 用 HA VIP、網路受限模式、平台服務限制在管理節點、帳號與監控重疊、待查證。`index.html` 由同目錄 `build.py` 自 `research.md` 產生。首頁、README 已加入口。

2026-12-09：依使用者指示記錄 `products/aidms/competitors/run-ai/`（status draft、verified null）：Run:ai 於 2026-10-13 整個開源、四個元件、AIDMS「取代 Run:ai」的兩種做法（建議內嵌開源元件）、差異化、與 GPU／Network／NIM／DPU Operator 的關係及安裝前提；同篇記錄「DPU Operator（DPF）不實作」與重新評估條件。同日另記錄 `products/aidms/requirements/inference-deploy/`（自封裝 vLLM 與 NIM／NIM Operator）。首頁、README 已加入口。未 commit。 後續同日補入第 3b 節「Run:ai（商業版）vs AIDMS v2.2.3-rc.1 功能比較表」（五欄：功能、Run:ai、AIDMS、優勢、LLM 推論必要性；AIDMS 欄依 v2.2.3-rc.1 規格書功能編號）、操作門檻、排程在推論場景的權重、內建映像庫與模型庫的評價；該目錄的 `index.html` 改由 `build.py`（與 vast-data 同版型）自 `research.md` 產生，修改內容時改 Markdown 再重跑。

2026-12-09：依使用者要求重新設計根目錄 `index.html`：由卡片牆改為「分類區塊＋逐列清單」，每列含子分類、標題、一句摘要、狀態標籤（草稿／研究筆記／進行中／已採用／部分被取代／舊報告／導覽頁）與 `updated` 日期；新增置頂分類分頁（點選只顯示該分類，不捲動；狀態寫入網址 hash）、分頁下方的子分類標籤篩選（可複選）、標題與摘要的即時搜尋（`/` 聚焦）、「最近更新」區（僅在「全部」顯示）；分為「產品」與「主題」兩群。補列先前未在首頁的 RTX Software Pack 2.0 開發計畫與兩份決策；僅有 HTML 的早期報告標為「舊報告」且不標日期。新增研究時在對應區塊加一列並更新篇數、最近更新與頁首統計。未 commit。

2026-12-09：依使用者指示，將討論中形成的需求判斷記為待研究事項 `products/aidms/requirements/storage-access/`（status draft、verified null）：Pod 走儲存埠的路由、權限兩道關卡、靜態掛載 vs CSI／PVC、AIDMS 要新增的功能；未查證、未決策。root `index.html` 與 README 已加入口。

2026-12-09：使用者以 step-guide 指名重做 `products/vast-data/architecture`：重新核對六個官方來源並更新 `research.md`（updated／verified 2026-12-09，補充 SCM 寫入緩衝、146+4 與 36+4、5.5 版術語、AI OS 執行引擎）；新增導覽頁 `vast-data-architecture.html` 與三份來源檔（`core.js`、`notes.js`、`guide.src.html`），主線為「一次讀取 vs 一次寫入」、讀者設定為完全外行；新增 `build.py`（python-markdown，與 `build.ps1` 同版型）重產閱讀頁。`_tools/step-guide/scaffold.html` 小修（空公式列隱藏）。未 commit。

2026-12-08：使用者核定「導覽頁」為研究的第三種閱讀視角（非教材），並建立 `_tools/step-guide/`（SKILL.md、scaffold.html、core.sample.js、notes.sample.js、build.py、check.py）與 `.claude/skills/step-guide/` 指向檔；新增「內部資料的去識別」規則。第一份導覽頁為 `topics/ai-infrastructure/dgx-b300-network/`（新主題 ai-infrastructure），含 research.md、index.html、導覽頁與三份來源檔；其中的位址、VLAN、埠位與設備名稱皆為示範設定。root `index.html` 與 README 已加入口。未 commit。

2026-11-19：使用者指示開發計畫只寫目標，不寫實作細節，不限制 RD 的實作方式。`products/agent-pack/development-plan/` 已整份改寫：正文只留產品目標、範圍、各模組目標與完成定義、里程碑順序、驗收項目、風險與 M0 待定事項；先前討論過的做法全部移到文末「附錄：技術參考（非實作規定）」。日後修改此計畫時維持這個分工。

2026-11-03（補記）：同日後續核定與釐清，已反映於開發計畫與 10-28 決策紀錄：第一版 rtxpack 傾向單一程式、不做常駐管理服務（取代 10-29 記錄中「授權檢查放在常駐管理服務」）；模型沿用 AIDMS 已封裝的模型 image（vLLM 引擎加權重、endpoint 已內建）；授權為仿照 AIDMS 2.0 的機制自行實作，不共用 License Server（取代 10-29 記錄中「沿用 AIDMS 2.0 License Server」）；rtxpack 的目的為使用者不需輸入 docker 與 nvidia-smi 指令即可選擇 image、CPU、RAM 與 GPU；升級 AIDMS 的方式為重新佈署為節點並搬遷資產。

2026-11-03：使用者核定作業系統採 Ubuntu 24.04 LTS；開發計畫新增 3.2 系統更新策略（驅動與 Docker 鎖版本、核心以預編簽章模組跟隨安全更新、禁止發行版升級、離線更新包）、3.3 災難復原候選方案、模組 I 改為 USB 安裝（autoinstall 為主）、架構圖改為 HTML 排版；授權是否在工廠啟用列為 M0 待定。

2026-11-03：使用者核定第一版產品名稱為 RTX Software Pack 2.0（RTX Software Pack 1.0 提供 framework 開發環境，2.0 提供 LLM 推論模型），程式代號 `rtxpack`；「Agent Pack」保留給日後加入 Agent 能力的版本。開發計畫開頭新增五項產品目標。入口頁、決策清單、10-28 決策、開發計畫、README 與首頁已改名；簡報僅改封面標題並於備註說明；研究目錄 `products/agent-pack/` 與 GitLab 研究庫名稱 agentpack 不改。

2026-10-29：依使用者要求建立 `products/agent-pack/development-plan/` 第一版開發計畫（只排里程碑順序，不含工時與日期），依據同日補充核定：推論引擎 vLLM、保留自製 image 以 TUI 匯入、授權沿用 AIDMS 2.0 License Server、授權檢查放在常駐管理服務、綁定依據待定。

2026-10-29：記錄 2026-10-28 啟動會議結論為決策 `products/agent-pack/decisions/v1-scope-tui-model-launcher/`：第一版縮為 Docker 架構、TUI 模型啟動器、模型服務與 Flowise image（取代 Open WebUI），不含任何 Agent，不管理 MPS／MIG；待定事項（推論引擎、模型取得、自製 image 接入、Flowise 設定等）由開發計畫回答。2026-10-22 決策標示為部分被取代，原則保留。Agent Pack 入口頁、決策清單與全庫閱讀研究已加上狀態說明；`kick-off/` 簡報保留為會議當天版本不修改（僅更正備註中 MIG 支援的事實：RTX PRO 6000 Blackwell 支援 4 個實例、PRO 5000／4500 支援 2 個）。`repository-review/build-report.mjs` 不再產生 Agent Pack 入口頁，入口頁改為手動維護。

2026-10-28：使用者檢視啟動會議簡報後核定對外說法：產品名稱標示為「Agent Pack (RTX Pack 2.0)」，與 RTX Pack 的關係由「取代」改為「升級」，GDMS 後續整併方向另行規劃；「不建立產品帳號」改稱「免帳號管理」。簡報、Agent Pack 入口頁、決策清單、首頁與 README 已同步；2026-10-21 的記錄保留為當時的討論脈絡。簡報另新增使用者自助災難復原的範圍與驗收、以工廠／夥伴預裝為前提的交付成本驗收，Open WebUI 列為待評估。

2026-10-27：依使用者要求，將 `products/agent-pack/kick-off/` 簡報由 26 頁精簡為 10 頁，並依 2026-10-22 決策更新內容（預整合 Agent 以驗證過的 image 提供，情境 C 涵蓋自製與驗證 image）。原 26 頁版本保留於 Git 歷史，不另存快照。`build-report.mjs` 的 marked 匯入路徑為使用者本機 codex 快取，代理在本機 Linux 環境執行時以 `npm install marked` 後的替換路徑副本產生 HTML。

2026-10-22：使用者核定 Agent Pack 第一版採「通用 Docker 容器平台＋驗證過的 image 目錄」：預整合 Agent（OpenClaw、Hermes 等）以普通 Docker image 提供，與客戶自製 image 共用同一管理機制，不把 NemoClaw／OpenShell 堆疊納入產品架構；OpenClaw／Hermes 脫離包裝後的可用性待 spike 驗證。決策紀錄存於 `products/agent-pack/decisions/pre-integrated-agents-as-images/`，並新增 `products/agent-pack/decisions/` 入口。該決策的 HTML 以 Python `build-report.py`（python-markdown）產生，因既有 `build-report.mjs` 依賴本機 codex 快取中的 marked 路徑。

2026-10-21：Agent Pack 為單機 Agent 產品研究。使用者因維護考量，明確指定採 Docker、不採 Kubernetes。此為 Agent Pack 的部署原則，不代表 AIDMS 架構變更；具體 Docker 拓樸（含是否沿用研究中的 DinD）仍需工程驗證。

2026-10-21：使用者補充定位：RTX Pack 與 GDMS 準備 phase out，重新設計 Agent Pack 取代 RTX Pack，不推定承接 GDMS 全部能力。主要服務只購單台 GPU 工作站／伺服器的小型客戶，降低 AIDMS 多 node／Kubernetes 部署維護成本壓力。Agent Pack 免建立產品帳號，管理本機資源與模型／Agent Container。需求包含整卡分配、單卡共享、單一 container 使用多張 GPU；共享限制與隔離、多卡模型能力須依硬體及方案驗證。工作負載含大語言模型、客戶自製 Agent container、GitLab 已研究的 OpenClaw／Hermes 候選整合，首版清單仍待核定。最新定位以 `products/agent-pack/kick-off/` 簡報為準，早期定位稿保留討論脈絡。

2026-09-10：使用者核定此規劃，要求記錄在工作區，並在此工作區執行任何動作前閱讀。
已建立規劃與 `AGENTS.md` 入口指示。

2026-09-10：依使用者要求，新增 `products/gpu/`，與 `products/aidms/` 並列，用於 GPU 產品研究、規格與比較。

2026-09-10：已建立上述規劃的分類資料夾與五個研究目錄，完成五份報告歸位。空分類目錄以 `.gitkeep` 保留，方便 Git/GitHub 追蹤；加入實際內容後可移除此佔位檔。

截至 2026-09-10，尚未建立 `index.html` 入口、Markdown 研究正文、寫作範本內容或月份筆記，也未設定網站生成、部署或執行 commit/push。目錄樹中的這些檔案仍為後續規劃，依使用者任務逐步落實。

2026-09-23：依使用者要求，建立 AIDMS 1.0／2.0 比較的 `research.md`、HTML 閱讀頁與該研究專用的生成腳本；全站共用生成流程仍未核定。使用者確認「閱讀 HTML、內容修正先改 Markdown 再重新產生 HTML；版面問題改版型；只有 HTML 的舊報告直接修改 HTML」，已記入上述修改流程。

2026-09-23：使用者進一步確認日後只會指出 HTML 的錯誤。代理須自行處理：內容錯誤先改 Markdown 並在同次任務同步 HTML；純 HTML 格式問題直接改 HTML。上述修改流程已依此更新。
