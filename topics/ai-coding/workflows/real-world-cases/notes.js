/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const a=C.check('legal','aicoding'),b=C.check('kbag','outcome'),u=C.uplift({}),c=C.cost({});
 return [
{key:['兩個問題：產品有沒有用 AI；產品是不是 AI 協助寫出來的。','公開網站、公開原始碼、一人開發，都不能直接證明後者。','範例 A 是專家主導、AI 開發未確認；範例 B 是供應商刊載、有明確的開發敘事。'],ask:[['要證明「是 AI 協助寫的」，需要什麼？','作者的說明、開發紀錄，或可追溯的提交紀錄。']],mis:['「一個人做出這麼大的系統，一定是靠 AI」。']},
{key:['四個案例：MedAI、法律偵探／TLR、Elora Health、Kbag。','前兩個沒有 AI 開發的證據；後兩個來自同一家供應商刊載的案例。','沒找到證據，不代表作者沒有用 AI。'],ask:[['哪兩個案例有明確的 AI 開發敘事？','Elora Health 與 Kbag。']],mis:[]},
{key:['五層：沒有證據、入口觀察、作者自述、供應商案例、獨立查核。','供應商的案例有行銷與選樣的偏誤。','四個案例都沒有到最上面那一層。'],ask:[['作者自述能支持什麼？','只能支持「作者這樣描述」。']],mis:[]},
{key:['每個說法都有最低需要的證據層級。',`邊界一：法律偵探／TLR＋「是 AI 協助寫的」→ ${a.ok?'站得住':'站不住'}（${a.say}）。`,`邊界二：Kbag＋「帶來商業成果」→ ${b.ok?'站得住':'站不住'}：只有供應商的說法。`,'Kbag＋「幾週內做出第一版」站得住，但要註明是供應商刊載。'],ask:[['MedAI 能說什麼？','只能說這個頁面存在。']],mis:['「有報導就等於證實」。']},
{key:[`對照實驗：${C.METR.devs} 位資深開發者、${C.METR.tasks} 項任務，允許用 AI 後平均多花 ${Math.round(C.METR.delta*100)}% 時間。`,`示範：原本 10 小時 → ${u.after.toFixed(1)} 小時。`,'這是特定族群、任務與時期的結果；後續說明也指出很難可靠估計加速幅度。','邊界：取消「原本就做得出來」→ 沒有基線，不能算快慢。'],ask:[['這個結果能套用到新手做新應用嗎？','不能。'],['那能說「AI 讓人變慢」嗎？','也不能；工具與用法都在變。']],mis:['「人人十倍速」；以及反過來的「AI 沒有用」。']},
{key:['平台費只是帳單上看得到的那一筆。',`示範設定：總成本 $${c.total.toLocaleString('en-US')}，平台費只佔 ${Math.round(c.share*100)}%。`,'邊界：把工時、外部服務、維運都歸零，平台費才是全部。'],ask:[['最容易漏算的是哪一項？','人的時間：學習、返工、部署與維護。']],mis:['「500 美元就做出一個物流平台」。']},
{key:['兩個案例都不能簡化成「外行人靠 AI 一個人完成」。','能說到哪裡，取決於證據的層級。'],ask:[['哪一列兩邊一樣？','「能不能說帶來商業成果」：兩邊都不行。']],mis:[]},
{key:['兩個問題分開問。','說法要對得上證據。','做得出來不等於省工時；平台費不等於總成本。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>看 AI Coding 的案例時，先把「產品用了 AI」和「產品是 AI 幫忙寫的」分開；再看每個說法手上的證據到哪一層。兩個常見的誤算：把「做得出來」當成「省了工時」，把平台費當成總成本。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>法律偵探／TLR：專家主導，AI 開發未確認</td><td>主線</td></tr><tr><td>B</td><td>Kbag：供應商刊載、有明確的 AI 開發敘事</td><td>對照</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>說法需要的證據層級（步驟 ${sn('探索：這個說法')}）</td><td>每個說法一個門檻</td><td>是本筆記的判斷；不同用途的標準不同</td></tr><tr><td>成本各項的預設值（步驟 ${sn('探索：500')}）</td><td>示範設定</td><td>不是該案例的實際數字</td></tr><tr><td>對照實驗（步驟 ${sn('探索：用了 AI')}）</td><td>一個平均值</td><td>特定族群、任務與時期；後續研究指出估計困難</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>示範設定</td><td>成本各項、工時的預設</td></tr><tr><td>依規則計算（core.js）</td><td>${sn('探索：這個說法')}、${sn('探索：用了 AI')}、${sn('探索：500')}、${sn('比較')}</td></tr><tr><td>研究筆記引用的公開來源（查證日 2026-10-21，本次未重查）</td><td>案例內容、對照實驗的數字</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}（本目錄的 research.md，含全部十個來源）</li><li>${L('METR：早期 2025 的對照實驗',U.metr1)}、${L('METR：研究設計更新',U.metr2)}</li><li>${L('Lovable：Kbag 案例',U.kbag)}、${L('Lovable：Elora Health 案例',U.elora)}</li></ul><div class="small muted">整理日期：2026-12-11；來源沿用 2026-10-21 的查證。</div>`;
