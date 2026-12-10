/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const a=C.count('meeting'),b=C.count('v1'),c=C.scnStatus('C','v1'),bb=C.scnStatus('B','v1');
 return [
{key:['四條產品線：RTX Pack 升級成這個產品；GDMS 另行規劃；AIDMS 繼續管多台主機。','新產品的位置：單機、開箱即用。','範例 A 是會議當天簡報的提案；範例 B 是會後定案的第一版。'],ask:[['客戶之後加機器怎麼辦？','升級到 AIDMS。']],mis:['「GDMS 的客戶都會轉到新產品」——簡報沒有這樣推定。']},
{key:['起因：只買一台工作站、想跑語言模型、不想自己裝工具的小型客戶。','AIDMS 2.0 基於 Kubernetes，對他們太重。','會議時還沒有客戶需求的證據與成本基準。'],ask:[['「四張 GPU 以內」是出貨規格嗎？','不是；是代表情境。']],mis:[]},
{key:[`會議提案：包含 ${a.in}、有限制 ${a.limited}、不含 ${a.out}。`,`會後定案：包含 ${b.in}、有限制 ${b.limited}、不含 ${b.out}。`,'切換範例看每一列的變化。'],ask:[['哪兩項在會後被拿掉？','Agent image 目錄、Web 管理介面與帳號。']],mis:[]},
{key:['三種配置：整卡分配、單張共享、單一容器跨多卡。','整卡與跨多卡在兩個版本都包含。','邊界：單張共享在會後定案變成「有限制」——可以共用，但不保證隔離，也不管理 MPS／MIG。'],ask:[['跨多卡只要容器看得到兩張卡就算數嗎？','不算；要模型實際用到兩張卡完成推論。']],mis:['「共享＝固定比例切割」——簡報明說不是。']},
{key:['情境 A：雙 GPU 跑一個大模型；B：同機多個工作；C：接入 image。',`邊界：切到範例 B，情境 C 的「${c.dropped.map(x=>x.t).join('、')}」不在範圍內；情境 B 的「${bb.limited.map(x=>x.t).join('、')}」有限制。`,'情境 A 在兩個版本都完整。'],ask:[['情境 C 在會後還剩什麼？','客戶自製 image 的匯入與啟動。']],mis:[]},
{key:['可以沿用：舊產品的安裝維護經驗、AIDMS 的資源配置、既有 Agent 研究。','還要補：簡化交付與復原、本機模型容器的管理、通用的 image 接入規則。','舊產品將退場；參考經驗不等於沿用架構。'],ask:[['研究庫是一個完成的管理產品嗎？','不是；是安裝、維運與實測的紀錄。']],mis:[]},
{key:['六個驗收項目，每一項都要有可以量測或演練的證據。','災難復原要由非工程人員實際照文件做一次。','交付成本要有基準：現行的出貨方式。'],ask:[['為什麼要先量現行流程？','否則「降低成本」沒有比較的對象。']],mis:[]},
{key:['拿掉：Agent 目錄、Web 介面與帳號。','加上限制：同卡共享、災難復原。','定下來：入口是 TUI、引擎是 vLLM、畫面是 Flowise。'],ask:[['哪幾列兩邊一樣？','表中只列出有變化或被定下來的項目；整卡、跨多卡、自製 image 接入沒有變。']],mis:[]},
{key:['起因是小型客戶。','簡報提了十項範圍。','會後收斂成 TUI＋模型服務＋Flowise。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>啟動會議的簡報提出了一個涵蓋容器平台、三種 GPU 配置、Agent 目錄的第一版；會議後收斂為 TUI 模型啟動器加 Flowise。這份筆記把兩個版本放在一起看。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>2026-10-28 會議當天簡報的提案</td><td>主線：這份簡報本身</td></tr><tr><td>B</td><td>會後定案的第一版</td><td>對照：實際要做的範圍</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>範圍項目</td><td>整理成十項、三種狀態</td><td>簡報與決策的原文更細，且有待定事項</td></tr><tr><td>GPU 配置圖（步驟 ${sn('探索：三種')}）</td><td>兩張卡、兩個容器的示意</td><td>初版硬體尚未定案</td></tr><tr><td>產品名稱</td><td>RTX Software Pack 2.0</td><td>簡報內文仍稱 Agent Pack（2026-11-03 改名）</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則判定（core.js）</td><td>${sn('探索：三種')}、${sn('探索：三個')}、${sn('比較')}</td></tr><tr><td>簡報</td><td>其餘各步</td></tr><tr><td>範圍決策</td><td>範例 B 的各列</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}</li><li>本目錄的 research.md（簡報原文）；決策紀錄與開發計畫見同一產品目錄。</li></ul><div class="small muted">本筆記不改動簡報內容；整理日期：2026-12-11。</div>`;
