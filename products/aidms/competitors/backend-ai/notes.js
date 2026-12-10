/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const o=C.count('old'),n=C.count('now'),s1=C.score(['deploy','llm','store'],'old'),s2=C.score(['deploy','llm','store'],'now'),s3=C.score(['sched','fgpu','notebook'],'now');
 return [
{key:['Backend.AI 從基礎設施這一層出發：GPU、容器工作階段、排程。','AIDMS 從模型與應用這一層出發：模型、資料集、訓練、推論服務。','範例 A 是先前的比較表；範例 B 是重新核對後——Backend.AI 已經往上長。'],
 ask:[['兩個產品是互相取代的關係嗎？','重疊的部分是；各自獨有的部分不是。']],mis:['「一個管硬體、一個管模型，沒有重疊」——重新核對後重疊不小。']},
{key:['Backend.AI：AI 基礎設施平台，開源並有企業版。','AIDMS：AI 開發與部署平台。'],ask:[['哪一個的 2.0 是 Kubernetes？','AIDMS。']],mis:[]},
{key:['表格分兩層看：基礎設施、模型與應用。','切換範例 A／B，標了「有改」的列就是重新核對後不同的地方。','打勾＝有；半勾＝部分；叉＝沒有。'],
 ask:[['重新核對後，AIDMS 有哪一列是「沒有」？','GPU 排程。']],mis:[]},
{key:[`共 ${C.changed().length} 列有改動。`,'Backend.AI：模型庫、在介面上啟動模型服務、LLM 服務管理三列往上調。','AIDMS：排程改為「沒有」；2.0 的 CV 與訓練是規劃項目，改為「部分」。'],
 ask:[['原表錯了嗎？','原表較早製作；Backend.AI 之後加了功能，AIDMS 的狀態也有更明確的說明。'],['哪兩列是新增的？','把一張 GPU 切給多人、應用情境一鍵部署。']],mis:[]},
{key:['勾選需求後，把對應的列加總：有 1 分、部分 0.5 分、沒有 0 分。',`預設勾選（模型庫、啟動服務、LLM 管理）：原表 Backend.AI ${s1.bk}、AIDMS ${s1.ai}；重新核對後 ${s2.bk} 對 ${s2.ai}。`,`邊界：只勾排程、GPU 切分、開發環境 → Backend.AI ${s3.bk}、AIDMS ${s3.ai}，而且 AIDMS 缺排程。`,'一項都不勾：沒有比較可言。'],
 ask:[['分數高就該選它嗎？','不；這只是把表格加總。「沒有」的那幾項是不是你的必要條件，比總分重要。']],mis:['「分數接近＝兩個產品一樣」——各自缺的項目不同。']},
{key:['Backend.AI 比較強：排程、把一張 GPU 切給多人、互動式開發環境。','AIDMS 比較強：CV 訓練流程（1.0）、資料集管理、應用情境一鍵部署。','在介面上啟動模型服務，兩邊都有；模型庫的差距縮小。'],
 ask:[['對只做 LLM 推論的客戶，哪些差異還重要？','排程通常不重要；應用情境部署與操作門檻比較重要。']],mis:[]},
{key:[`原表：Backend.AI 有／部分／沒有＝${o.bk.y}／${o.bk.p}／${o.bk.n}；重新核對後＝${n.bk.y}／${n.bk.p}／${n.bk.n}。`,`AIDMS：${o.ai.y}／${o.ai.p}／${o.ai.n} → ${n.ai.y}／${n.ai.p}／${n.ai.n}。`,'結論從「全面領先」變成「重疊變大、差異集中在幾項」。'],ask:[['哪幾列兩邊一樣？','沒有；每一列都變了。']],mis:[]},
{key:['出發點不同。','重疊變大。','差異集中在排程、GPU 切分，與 CV、資料集、應用情境。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>先前的比較表把模型庫與一鍵部署列為 AIDMS 獨有；重新核對後 Backend.AI 也有模型服務，AIDMS 的排程則確認為沒有。差異縮小到幾個明確的項目。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>原表（先前的看法）</td><td>對照</td></tr><tr><td>B</td><td>2026-12-11 重新核對後</td><td>主線</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>有／部分／沒有</td><td>三級</td><td>每一項都有程度與版本的差別</td></tr><tr><td>評分（步驟 ${sn('探索：勾選')}）</td><td>把表格加總</td><td>不是產品評測；必要條件比總分重要</td></tr><tr><td>Backend.AI 的功能</td><td>依公開文件與發表資料</td><td>沒有實機操作；企業版與開源版可能不同</td></tr><tr><td>AIDMS 的功能</td><td>依產品方說明</td><td>規劃項目以實際釋出為準</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則計算（core.js）</td><td>${sn('探索：勾選')}、${sn('重新核對之後')}、${sn('比較')}</td></tr><tr><td>公開資料</td><td>Backend.AI 各列</td></tr><tr><td>產品方說明</td><td>AIDMS 各列</td></tr></table>
<h3>需要再確認的地方（⚠）</h3><ul><li>Backend.AI 企業版與開源版的功能差異、授權與報價。</li><li>Backend.AI 的 Model Store 與服務啟動器的實際操作流程（本次只讀到文件片段）。</li><li>AIDMS 2.0 的 CV 與訓練功能是否已釋出。</li></ul>
<h3>來源</h3><ul><li>${esc(SRC)}</li><li>Backend.AI 網頁介面文件原始檔（lablup/backend.ai-webui 的 model_serving 與 admin_menu 章節；經搜尋結果中的片段確認）。</li><li>${L('VAST Data 新聞稿：與 Lablup 的合作（2025-11）',U.vast)}</li><li>${L('Lablup：FastTrack 3 簡報',U.ft)}</li><li>研究筆記與原始比較表（本目錄的 research.md、backend_ai_vs_aidms_table.html）。</li></ul><div class="small muted">查詢日期：2026-12-11。</div>`;
