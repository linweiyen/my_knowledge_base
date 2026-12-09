/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{return [
{key:['重點一（三到五條，數字從 C 算，不手打）','重點二'],ask:[['問問自己：一個問題？','答案。']],mis:['常見誤解一——為什麼錯。']},
{key:['探索的邊界：參數到 90 以上性質不成立。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>這份筆記最想讓讀者看懂的一個現象。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td class="mono">範例一</td><td>主線</td></tr><tr><td>B</td><td class="mono">範例二</td><td>對照</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>…</td><td>示範設定</td><td>依各環境不同</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>示範配置（示範設定）</td><td>…</td></tr><tr><td>依公式計算（core.js）</td><td>…</td></tr><tr><td>示意</td><td>…</td></tr><tr><td>公開文件</td><td>…</td></tr></table>
<h3>需要在實機確認的地方（⚠）</h3><ul><li>…</li></ul>
<h3>來源</h3><ul><li>${esc(SRC)}</li></ul><div class="small muted">查詢日期：YYYY-MM-DD。</div>`;
