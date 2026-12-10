---
title: Claude Code 的鷹架：使用者能動到多深
created: 2026-12-11
updated: 2026-12-11
verified: 2026-12-11
status: draft
tags: [ai-coding, claude-code, harness-engineering, hooks, permissions]
---

# Claude Code 的鷹架：使用者能動到多深

> 閱讀方式：[導覽頁：使用者能動到多深](claude-code.html)（8 步，可把同一條規則放進不同機制，看模型不照做時會怎樣）。原始報告（2026-07-10 的對話整理）：[harness_engineering_of_claude_code.html](harness_engineering_of_claude_code.html)。

本檔是原始報告的文字整理，並於 2026-12-11 對照 Claude Code 官方文件重新核對；**有一格與原報告不同**（Agent SDK，見第 3 節）。

## 1. 鷹架是什麼

- 鷹架（harness）是通用的詞：包在語言模型外面、把模型變成能完成任務的 agent 的整套東西。
- 官方文件把 Claude Code 稱為包在 Claude 外面的 agentic harness，提供工具、上下文管理與執行環境；詞彙表的說法是「Claude Code 是鷹架，Claude 是裡面的模型」，鷹架提供檔案存取、執行指令、權限把關、載入記憶，以及把動作串起來的迴圈。（已核對）

## 2. 三層與八個機制

由內而外：核心（語言模型）→ 鷹架（Claude Code：工具呼叫、上下文管理、執行環境、迴圈）→ 控制層（使用者可以設定的）。

| 機制 | 性質 | 說明 |
| --- | --- | --- |
| CLAUDE.md | 軟規則 | 自然語言的指示，靠模型理解與遵循，不強制執行 |
| Skills | 軟規則 | 需要時才載入的作法說明，同樣不強制 |
| settings.json 的權限規則 | 硬機制 | 每次工具呼叫都檢查；拒絕的規則會擋下 |
| 環境變數 | 硬機制 | 直接注入工作階段的執行環境 |
| Hooks | 硬機制 | 在生命週期事件上執行使用者的程式，可以攔截、修改或阻擋工具呼叫 |
| Subagents | 硬機制 | 限定工具組、指定模型、獨立的系統提示 |
| MCP 伺服器 | 硬機制 | 新增真正的工具能力 |
| Agent SDK | 硬機制 | 把同一套工具、迴圈與上下文管理當成函式庫，嵌進自己的程式（見第 3 節） |

結論：CLAUDE.md 是軟規則；權限、Hooks、MCP、Agent SDK 等是真正在執行的程式。使用者不是只能「給外部規範」，而是能由淺到深地改變這套鷹架。要「一定發生」或「一定不發生」的事，放在硬機制。

## 3. 2026-12-11 重新核對

| 項目 | 原報告 | 官方文件 | 處理 |
| --- | --- | --- | --- |
| 「agentic harness」的說法 | 引用官方文件 | 文件仍有這個說法（How Claude Code works、Glossary） | 一致 |
| Hooks | 能阻擋或改寫工具呼叫 | 可以攔截、修改或阻擋工具呼叫 | 一致 |
| Agent SDK | 「完全自建 loop、工具、context 管理——跳出 Claude Code 本體」 | 提供與 Claude Code 相同的工具、agent loop 與上下文管理，可用 Python 與 TypeScript 程式化控制；是一個執行 Claude Code 程式的函式庫 | **修正**：不是從零自建，而是把同一套鷹架當函式庫使用 |
| 擴充的描述 | 控制層 | 文件稱 skills、MCP、hooks、subagents 為「疊在核心迴圈上的一層」；另有 plugins 可打包這些擴充 | 補充；分層方向不變 |

## 來源（查詢日期 2026-12-11）

- [Claude Code 文件：How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works)
- [Claude Code 文件：Glossary](https://code.claude.com/docs/en/glossary)
- [Claude Code 文件：Agent SDK](https://code.claude.com/docs/en/agent-sdk.md)、[Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview.md)、[Agent loop](https://code.claude.com/docs/en/agent-sdk/agent-loop.md)
