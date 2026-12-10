/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const a=C.evalScope(C.preset('A')),b=C.evalScope(C.preset('B')),c=C.evalScope(C.preset('C'));
 return [
{key:['第一版只做三件事：單機 Docker 啟動模型服務、TUI 選模型與 GPU、預裝 Flowise。','不含任何 Agent、不管理 MPS／MIG、不做 Web 管理介面與帳號。',`範例 A（原提案）帶進 ${a.n} 項風險或待定設計；範例 B（會議結論）${b.n} 項。`],ask:[['TUI 是什麼？','在終端機裡用鍵盤操作的文字畫面。']],mis:['「拿掉 Agent 是因為做不到」——是為了讓第一版可靠、可估工。']},
{key:['A：全部都做；B：只做模型這條路加一個畫面；C：連畫面都不要。','B 的代價：Flowise 不是純聊天介面，需要預建流程。','C 最簡單，但開箱沒有畫面可以展示。'],ask:[['為什麼不選 C？','售前無法展示。']],mis:[]},
{key:['基本盤是 TUI 與模型服務；其他五塊可以自己勾。',`邊界一：五塊全不勾 → 方案 C，${c.n} 項風險，但不能展示。`,'邊界二：勾了 Agent → 首版難以估工。','勾 Web 介面 → 多出帳號與遠端存取的設計。'],ask:[['哪一塊帶進最多風險？','預整合的 Agent：四項。']],mis:['「功能愈多愈好賣」——每一塊都有驗證與維護的成本。']},
{key:['四個理由：做可靠、移除最大風險、帳號問題消失、讓客戶自己組流程。','Flowise 的授權與功能在出貨前要再核對。'],ask:[['為什麼 TUI 能解決帳號問題？','只有登入作業系統的人能用；不需要另一套帳號。']],mis:[]},
{key:[`包含 ${C.IN.length} 項，不包含 ${C.OUT.length} 項。`,'同卡共享：可以共用，以顯示記憶體提示衝突，不保證隔離。','不做常駐管理服務；容器靠 Docker 的重啟設定在開機後恢復。'],ask:[['授權檢查在什麼時候做？','rtxpack 啟動模型的時候。']],mis:[]},
{key:['三個條件：要預裝 Agent、要同卡隔離且硬體支援 MIG、要遠端用瀏覽器管理。','邊界：勾了「同卡隔離」，但 GPU 選 Ada 或更早世代 → 不支援 MIG，加管理功能也沒用。','RTX PRO 6000 Blackwell 最多 4 個 MIG 實例；5000／4500 最多 2 個。'],ask:[['MIG 是什麼？','把一張 GPU 切成幾個彼此隔離的小 GPU。']],mis:['「第一版不做 MIG＝硬體做不到」——是範圍收斂。']},
{key:[`原提案 ${a.n} 項風險／待定，會議結論 ${b.n} 項。`,'兩邊都能展示；差在能不能估工。'],ask:[['哪幾列兩邊一樣？','TUI、模型服務、畫面、自製 image 接入、開箱可展示。']],mis:[]},
{key:['只做模型這條路。','為了可靠與可估工。','條件出現再加回。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>啟動會議認為原提案對第一版太大，收斂為「把模型跑起來」：TUI 模型啟動器、模型服務與 Flowise。拿掉的功能各自帶著一串風險；決策同時寫明什麼條件下再加回來。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>簡報原提案（方案 A）</td><td>對照</td></tr><tr><td>B</td><td>會議結論（方案 B，採用）</td><td>主線</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>功能塊與風險數（步驟 ${sn('探索：自己組')}）</td><td>七塊、每塊幾項風險的整理</td><td>決策原文是敘述；風險沒有量化</td></tr><tr><td>包含／不包含</td><td>摘要</td><td>原文更細，並有九項待定事項</td></tr><tr><td>MIG 實例上限</td><td>依 NVIDIA 支援清單</td><td>各型 GPU 的實際行為未實測</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則判定（core.js）</td><td>${sn('探索：自己組')}、${sn('探索：什麼情況')}、${sn('比較')}</td></tr><tr><td>公開文件</td><td>MIG 實例上限</td></tr><tr><td>決策紀錄</td><td>其餘各步</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}（本目錄的 research.md）</li><li>${L('NVIDIA MIG User Guide：Supported GPUs',U.mig)}</li></ul><div class="small muted">本筆記不改動決策內容；整理日期：2026-12-11。</div>`;
