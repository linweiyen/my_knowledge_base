# 知識庫

個人技術研究與產品決策的長期知識庫，內容聚焦 AIDMS、GPU 基礎設施、AI research 與 AI coding。研究成果保留來源、限制與查證狀態，方便日後閱讀、搜尋與交叉引用。

## 閱讀入口

- [知識庫首頁](index.html)：以研究卡片與完整檔案樹瀏覽全部內容
- [工作區規劃](KNOWLEDGE_BASE_PLAN.md)：目錄、命名、研究格式與維護規則
- [待整理資料](inbox/)：尚未完成分類的新資料

## 目前研究

### AIDMS 產品與架構

- [AIDMS 的演進與推論工程定位](products/aidms/architecture/inference-engineering/aidms-evolution-inference.html)
- [AIDMS GPU Sharing Strategy：MPS 與 MIG](products/aidms/architecture/gpu-sharing/aidms_mps_mig_full_report.html)
- [AIDMS × Supermicro HGX B300](products/aidms/architecture/hgx-b300/aidms-hgx-b300.html)
- [Backend.AI vs AIDMS](products/aidms/competitors/backend-ai/backend_ai_vs_aidms_table.html)
- [Inference Router 研究筆記](products/aidms/architecture/inference-router/research.md)

- [AIDMS 的共享儲存存取（待研究）](products/aidms/requirements/storage-access/index.html)：Pod 走儲存埠、權限兩道關卡、靜態掛載 vs CSI／PVC、AIDMS 要新增的功能
- [AIDMS 的一鍵部署推論服務（待研究）](products/aidms/requirements/inference-deploy/index.html)：自封裝 vLLM vs NIM／NIM Operator、可借鏡的設計、模型快取與儲存的關係
- [開源 Run:ai 與 AIDMS 的取代策略（待研究）](products/aidms/competitors/run-ai/index.html)：四個開源元件、內嵌 vs 自做、差異化、Operator 依賴、DPU Operator 不實作
- [以 Nutanix NKP 納管多個 AIDMS 叢集（待研究）](products/aidms/architecture/multi-cluster-management/index.html)：Ultimate 附掛、治理層 vs 生命週期、HA VIP、網路受限模式、帳號重疊

### GPU

- [B300 vs RTX PRO 6000 Blackwell](products/gpu/b300-vs-rtx-pro-6000/pro6000_vs_b300.html)

### RTX Software Pack 2.0（研究目錄 agent-pack）

- [產品規劃啟動會議簡報](products/agent-pack/kick-off/index.html)：商業價值、定位、情境、產品缺口與執行安排
- [產品定位：Kick off 討論稿](products/agent-pack/positioning/index.html)：三個候選方向與會議決策問題
- [單機管理系統研究入口](products/agent-pack/index.html)
- [第一版開發計畫](products/agent-pack/development-plan/index.html)：架構、模組分解、里程碑 M0–M6、驗收對應與風險（草稿）
- [決策紀錄](products/agent-pack/decisions/index.html)：2026-10-28 第一版縮為 TUI 模型啟動器與 Flowise；2026-10-22 預整合 Agent 以普通 image 提供（部分被取代）
- [全庫閱讀與規格影響](products/agent-pack/repository-review/index.html)：62 個檔案盤點、架構、能力與驗證缺口
- [完整來源索引](products/agent-pack/repository-review/source-inventory.html)

### VAST Data

- [VAST Data 架構研究：DASE 與 AI 資料平台](products/vast-data/architecture/index.html)：共享資料與 metadata、讀寫流程、EBox、驗證重點；附 [12 步導覽頁](products/vast-data/architecture/vast-data-architecture.html)（讀取 vs 寫入）

### AI Coding

- [AI Coding 民間案例研究](topics/ai-coding/workflows/real-world-cases/index.html)

- [AI Harness Engineering 與 Context Engineering](topics/ai-coding/harness-engineering/overview/ai_harness_engineering_report.html)
- [Harness Engineering of Claude Code](topics/ai-coding/tools/claude-code/harness_engineering_of_claude_code.html)

### AI Research

- [Agentic AI 的 Agent Evaluation 方法論](topics/ai-research/evaluation/agent-evaluation/agent_evaluation_methodology_report.html)
- [驗證 Fine-tuned LLM 的方法論](topics/ai-research/evaluation/llm-evaluation/llm_evaluation_methodology.html)

### AI 基礎設施

- [DGX B300 的三套網路：前端、儲存、後端](topics/ai-infrastructure/dgx-b300-network/index.html)：三種網卡、/31 點對點、RoCEv2 無損、bond0 與儲存雙 IP；附 [12 步導覽頁](topics/ai-infrastructure/dgx-b300-network/dgx-b300-network.html)

## 目錄結構

```text
MyKnowledgeBase/
├── index.html                 # 知識庫網站首頁
├── products/                  # AIDMS、GPU 與 VAST Data 產品研究
│   ├── aidms/
│   │   ├── architecture/      # 架構、推論、GPU 共享與基礎設施
│   │   ├── competitors/       # 競品與橫向比較
│   │   ├── requirements/      # 使用情境與需求
│   │   └── decisions/         # 已採用的決策與理由
│   └── gpu/                   # GPU 規格、比較與選型
├── topics/                    # 通用 AI 研究、AI coding 與 AI 基礎設施
│   ├── ai-research/
│   ├── ai-coding/
│   └── ai-infrastructure/
├── radar/                     # 具時效性的動態與追蹤線索
├── inbox/                     # 等待分類與整理的暫存區
├── _templates/                # 可複用的研究寫作範本
├── _tools/                    # 生成流程與技能（step-guide 導覽頁）
└── archive/                   # 已停止維護或被取代的內容
```

## 研究筆記慣例

- 同一份研究只保留一個主要位置，跨主題用連結引用。
- AIDMS 的具體應用與決策放在 `products/aidms/`；通用知識放在 `topics/`。
- 最新、仍需追蹤的資訊先記錄在 `radar/`，再視價值整理成完整研究。
- 新研究優先以 Markdown 維護；既有 HTML 報告可保留作為閱讀版本。
- 未重新核對的內容不視為已驗證結論；研究筆記應清楚區分外部事實、推論、建議與決策。

## 維護方式

研究內容以 Git 保存。新增或修改研究後，請同步更新對應的入口頁與連結；根目錄 `index.html` 是完整瀏覽入口，`README.md` 是 GitHub 儲存庫首頁說明。

