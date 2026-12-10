# 知識庫

個人技術研究與產品決策的長期知識庫，內容聚焦 AIDMS、GPU 基礎設施、AI research 與 AI coding。研究成果保留來源、限制與查證狀態，方便日後閱讀、搜尋與交叉引用。

## 閱讀入口

- [知識庫首頁](index.html)：以研究卡片與完整檔案樹瀏覽全部內容
- [工作區規劃](KNOWLEDGE_BASE_PLAN.md)：目錄、命名、研究格式與維護規則
- [待整理資料](inbox/)：尚未完成分類的新資料

## 目前研究

每一份研究都有三種閱讀方式：`research.md`（事實與出處）、`index.html`（閱讀頁）、同名的導覽頁（逐步出場、可調參數）。2026-12-10～11 全部重新整理過一輪；各篇是否重新查證，見該篇 `research.md` 的 `verified` 與「重新核對」一節。

### AIDMS 產品與架構

- [AIDMS 的共享儲存存取](products/aidms/requirements/storage-access/index.html)：Pod 到儲存的路徑、權限兩道關卡、哪些情況才需要 Network Operator（2026-12-10 更正）；[12 步導覽頁](products/aidms/requirements/storage-access/storage-access.html)
- [AIDMS 的一鍵部署推論服務](products/aidms/requirements/inference-deploy/index.html)：自封裝 vLLM 與 NIM／NIM Operator 的差別；[10 步導覽頁](products/aidms/requirements/inference-deploy/inference-deploy.html)
- [AIDMS GPU 共享：時間切片、MPS、MIG](products/aidms/architecture/gpu-sharing/index.html)：三種共享方式的隔離程度與各型 GPU 的 MIG 上限；[11 步導覽頁](products/aidms/architecture/gpu-sharing/gpu-sharing.html)；原始報告保留
- [以 Nutanix NKP 納管多個 AIDMS 叢集](products/aidms/architecture/multi-cluster-management/index.html)：附掛只得治理層、連線指向 HA VIP、網路受限模式；[9 步導覽頁](products/aidms/architecture/multi-cluster-management/multi-cluster-management.html)
- [AIDMS 推論路由器設計](products/aidms/architecture/inference-router/index.html)：固定網址後面的多個工作、分配與自動擴縮（llm-d）；[10 步導覽頁](products/aidms/architecture/inference-router/inference-router.html)
- [AIDMS 的演進與推論工程定位](products/aidms/architecture/inference-engineering/index.html)：控制面與請求路徑、TTFT／TPOT；[9 步導覽頁](products/aidms/architecture/inference-engineering/inference-engineering.html)；原始報告保留
- [AIDMS × Supermicro HGX B300](products/aidms/architecture/hgx-b300/index.html)：硬體規格（已核對）與平台補上的那一層；[9 步導覽頁](products/aidms/architecture/hgx-b300/hgx-b300.html)；原始報告保留
- [開源 Run:ai 與 AIDMS 的取代策略](products/aidms/competitors/run-ai/index.html)：功能比較表、配額與排程規則；[12 步導覽頁](products/aidms/competitors/run-ai/run-ai.html)
- [Backend.AI vs AIDMS](products/aidms/competitors/backend-ai/index.html)：重新核對後有幾格與原表不同；[8 步導覽頁](products/aidms/competitors/backend-ai/backend-ai.html)；原始比較表保留
- [AIDMS 1.0 與 2.0 功能比較](products/aidms/version-comparison/index.html)：[8 步導覽頁](products/aidms/version-comparison/version-comparison.html)

### GPU

- [B300 vs RTX PRO 6000 Blackwell](products/gpu/b300-vs-rtx-pro-6000/index.html)：價格倍數與打平門檻、模型放不放得下、依工作選；[9 步導覽頁](products/gpu/b300-vs-rtx-pro-6000/b300-vs-rtx-pro-6000.html)；原始報告保留

### RTX Software Pack 2.0（研究目錄 agent-pack）

內部規劃文件；導覽頁只是另一種閱讀方式，不改動內容。

- [單機管理系統研究入口](products/agent-pack/index.html)
- [第一版開發計畫](products/agent-pack/development-plan/index.html)：模組、里程碑 M0–M6、驗收與風險（草稿）；[10 步導覽頁](products/agent-pack/development-plan/development-plan.html)
- [產品規劃啟動會議簡報](products/agent-pack/kick-off/index.html)：[9 步導覽頁](products/agent-pack/kick-off/kick-off.html)（會議提案與會後定案的對照）
- [決策紀錄](products/agent-pack/decisions/index.html)：2026-10-28 第一版縮為 TUI 模型啟動器與 Flowise（[8 步導覽頁](products/agent-pack/decisions/v1-scope-tui-model-launcher/v1-scope-tui-model-launcher.html)）；2026-10-22 預整合 Agent 以普通 image 提供，部分被取代（[8 步導覽頁](products/agent-pack/decisions/pre-integrated-agents-as-images/pre-integrated-agents-as-images.html)）
- [產品定位：Kick off 討論稿](products/agent-pack/positioning/index.html)：[8 步導覽頁](products/agent-pack/positioning/positioning.html)
- [全庫閱讀與規格影響](products/agent-pack/repository-review/index.html)：[9 步導覽頁](products/agent-pack/repository-review/repository-review.html)；[完整來源索引](products/agent-pack/repository-review/source-inventory.html)

### VAST Data

- [VAST Data 架構研究：DASE 與 AI 資料平台](products/vast-data/architecture/index.html)：共享資料與 metadata、讀寫流程、EBox、驗證重點；[12 步導覽頁](products/vast-data/architecture/vast-data-architecture.html)（讀取 vs 寫入）

### AI Coding

- [AI Coding 民間案例研究](topics/ai-coding/workflows/real-world-cases/index.html)：[8 步導覽頁](topics/ai-coding/workflows/real-world-cases/real-world-cases.html)（說法與證據的層級）
- [AI Harness Engineering 與 Context Engineering](topics/ai-coding/harness-engineering/overview/index.html)：[9 步導覽頁](topics/ai-coding/harness-engineering/overview/overview.html)；原始報告保留
- [Claude Code 的鷹架：使用者能動到多深](topics/ai-coding/tools/claude-code/index.html)：Agent SDK 一格已依官方文件修正；[8 步導覽頁](topics/ai-coding/tools/claude-code/claude-code.html)；原始報告保留

### AI Research

- [Agent Evaluation 方法論](topics/ai-research/evaluation/agent-evaluation/index.html)：[9 步導覽頁](topics/ai-research/evaluation/agent-evaluation/agent-evaluation.html)；原始報告保留
- [驗證微調後的 LLM：雙層評估](topics/ai-research/evaluation/llm-evaluation/index.html)：[9 步導覽頁](topics/ai-research/evaluation/llm-evaluation/llm-evaluation.html)；原始報告保留

### AI 基礎設施

- [DGX B300 的三套網路：前端、儲存、後端](topics/ai-infrastructure/dgx-b300-network/index.html)：三種網卡、/31 點對點、RoCEv2 無損、bond0 與儲存雙 IP；[12 步導覽頁](topics/ai-infrastructure/dgx-b300-network/dgx-b300-network.html)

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

