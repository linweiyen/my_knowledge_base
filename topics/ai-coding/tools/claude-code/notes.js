/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const c=C.count(),a=C.rule('claudemd',false),b=C.rule('perm',false);
 return [
{key:['由內而外三層：語言模型、Claude Code 這套鷹架、使用者可以設定的東西。','範例 A 是一開始的說法：使用者只能給外部規範。','範例 B 是修正後：使用者的設定作用在最外圈，有些還是真正會執行的程式。'],ask:[['是什麼問題引出這個修正？','「我們給的規範，不能算是 harness engineering 嗎？」']],mis:['「使用者能做的只有寫提示」。']},
{key:['鷹架是通用的詞：包在模型外面、讓它能完成任務的整套東西。','官方文件：Claude Code 是鷹架，Claude 是裡面的模型。','它提供檔案存取、執行指令、權限把關、載入記憶與迴圈。'],ask:[['模型自己能讀檔或執行指令嗎？','不能；那是鷹架提供的工具。']],mis:[]},
{key:[`八個機制：${c.soft} 個軟規則、${c.hard} 個硬機制。`,'軟規則：寫成文字，靠模型理解與遵循。','硬機制：由程式執行，不靠模型自律。'],ask:[['CLAUDE.md 是哪一類？','軟規則。'],['權限規則為什麼是硬的？','每次工具呼叫都先檢查，拒絕的直接擋下。']],mis:['「寫在 CLAUDE.md 就一定會被遵守」。']},
{key:['同一條禁止規則：放在 CLAUDE.md，模型照做才有效。',`邊界：把「模型這一次有照做」取消 → CLAUDE.md：那件事${a.happens?'發生了':'沒發生'}；權限規則：${b.happens?'發生了':'沒有發生'}。`,'硬機制給的是保證；軟規則給的是傾向。'],ask:[['那軟規則還有用嗎？','有；大部分的慣例與背景都適合用文字說明，而且成本最低。']],mis:[]},
{key:['教慣例 → CLAUDE.md；特定作法 → Skill；絕對禁止 → 權限規則；自動執行 → Hook。','接外部系統 → MCP；交出一件大工作 → Subagent；嵌進自己的程式 → Agent SDK。'],ask:[['想讓它每次改完檔案都跑測試，寫在 CLAUDE.md 夠嗎？','它多半會做，但不保證；要保證就用 Hook。']],mis:[]},
{key:['原筆記說 Agent SDK 是「完全自建、跳出本體」。','官方文件：Agent SDK 提供與 Claude Code 相同的工具、迴圈與上下文管理，可以程式化控制。','所以它是把同一套鷹架當函式庫用，不是從零自建。'],ask:[['這個修正影響整體結論嗎？','不影響；它仍然是最深的一層控制。']],mis:[]},
{key:['修正前：使用者在外面給規範。','修正後：使用者在最外圈做工程，由淺到深。'],ask:[['哪一列兩邊一樣？','沒有。']],mis:[]},
{key:['Claude Code 是鷹架。','軟規則與硬機制要分開看。','要保證的事放在硬機制。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>Claude Code 是包在語言模型外面的鷹架。使用者能設定的東西分兩類：靠模型遵循的軟規則，與真正會執行的硬機制；所以使用者不是只能「給規範」，而是能由淺到深地改變這套鷹架。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>修正前：使用者只能給外部規範</td><td>對照</td></tr><tr><td>B</td><td>修正後：多個層級都能設定</td><td>主線</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>軟／硬的二分</td><td>每個機制歸一類</td><td>有些機制兩者兼具（例如 Subagent 的系統提示是文字，工具限制是程式）</td></tr><tr><td>規則實驗（步驟 ${sn('探索：同一條')}）</td><td>模型「照做／沒照做」的開關</td><td>假設情境；實際的遵循程度依模型與指示而定</td></tr><tr><td>需求對應（步驟 ${sn('探索：這個需求')}）</td><td>一個需求對一個機制</td><td>常常是幾個機制合用</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則判定（core.js）</td><td>${sn('探索：同一條')}、${sn('探索：這個需求')}</td></tr><tr><td>官方文件（2026-12-11 核對）</td><td>${sn('「鷹架」')}、${sn('重新核對')}</td></tr><tr><td>研究筆記</td><td>其餘各步</td></tr></table>
<h3>來源</h3><ul><li>${L('Claude Code 文件：How Claude Code works',U.how)}</li><li>${L('Claude Code 文件：Glossary',U.glo)}</li><li>${L('Claude Code 文件：Agent SDK',U.sdk2)}、${L('Agent SDK overview',U.sdk)}、${L('agent loop',U.loop)}</li><li>研究筆記與原始報告（本目錄的 research.md、harness_engineering_of_claude_code.html）。</li></ul><div class="small muted">查詢日期：2026-12-11。</div>`;
