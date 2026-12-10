/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const a=C.reach('A').filter(x=>x.ok).length,c=C.reach('C').filter(x=>x.ok).length,f=C.fence({priv:true,sock:true,allGpu:true});
 return [
{key:['範例 A：沿用既有的部署方式——一個特權模式的外層容器，裡面還有一套容器引擎與沙箱。','範例 B：每個 Agent 是一個普通容器，和客戶自己上傳的 image 走同一套機制。','「預整合」的意思變成：我們驗證過的 image。'],ask:[['兩層管理的問題在哪？','管理平台看不到、也管不到裡面的 Agent。']],mis:['「預整合就得用原廠的整套堆疊」——需求是開箱有東西可用，不是用哪一套堆疊。']},
{key:['沙箱執行環境自己管沙箱、政策、推論路由與密鑰。','包裝層是主機端的工具，驅動沙箱執行環境。','平台若直接包這一整套，就是兩套管理系統並存。'],ask:[['沙箱系統提供了什麼是普通容器沒有的？','網路與檔案的政策、受管密鑰、推論路由。']],mis:[]},
{key:[`五項管理功能：範例 A 生效 ${a} 項；範例 B 生效 ${c} 項。`,'原因只有一個：Agent 是不是平台直接管理的容器。'],ask:[['範例 A 裡，GPU 分配為什麼不生效？','平台只能把 GPU 給外層容器；裡面怎麼分由內層決定。']],mis:[]},
{key:['A 沿用既有堆疊；B 只給上傳空間；C 通用平台加驗證過的 image 目錄。','B 的問題：開箱是空的。','C 的代價：失去沙箱的管制，要自己補圍欄；還要驗證 Agent 脫離包裝後能不能跑。'],ask:[['目錄一開始要多大？','可以很小：一個模型服務加一個對話介面就算開機可用。']],mis:[]},
{key:['四個既有限制多半來自包裝層。','換成普通容器後不再直接適用，但不代表自動消失。'],ask:[['「容器顯示執行中」為什麼不等於可用？','程序在跑，不代表使用者實際走的那條路是通的。']],mis:['「換架構就沒問題了」——要重新驗證。']},
{key:['三個預設：不給特權、不掛 Docker socket、GPU 只給指定的卡。',`邊界：三個全開 → ${f.n} 項風險，等級「高」。`,'只開「看得到全部的 GPU」：不危及主機，但會打亂 GPU 指派。'],ask:[['為什麼 Docker socket 這麼危險？','拿到它就能指揮主機的 Docker 做任何事。']],mis:[]},
{key:['要定的規格：image 來源、容器設定、相容約定、安全邊界、支援責任。','要先驗證：兩個 Agent 以普通容器執行、在圍欄內完成基本情境、列出失去的能力。'],ask:[['客戶自己上傳的 image 出問題，誰負責？','image 的內容不在支援範圍；平台本身由我方支援。']],mis:[]},
{key:['原則仍有效；第一版的 Agent 目錄與技術驗證已被取代。','三個條件出現時重新評估。'],ask:[['現在第一版有 Agent 嗎？','沒有。']],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>既有的 Agent 部署方式是一個外層容器裡再跑一套系統；管理平台包住它會形成兩層管理。決策改成：預整合的 Agent 就是驗證過的普通 image，與客戶自製的 image 走同一條路。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>繼承現有堆疊：兩層管理</td><td>對照</td></tr><tr><td>B</td><td>通用平台＋驗證 image：一層管理</td><td>主線（決策的方案 C）</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>拓樸圖</td><td>示意</td><td>既有堆疊的細節見全庫閱讀研究</td></tr><tr><td>管理功能生效與否（步驟 ${sn('管理功能管得到')}）</td><td>全有或全無</td><td>決策原文的說法是「皆不生效」；未逐項實測</td></tr><tr><td>圍欄的風險等級（步驟 ${sn('探索：拿掉')}）</td><td>三級</td><td>本筆記的整理，不是安全評估</td></tr><tr><td>Agent 脫離包裝後能否運作</td><td>—</td><td>未實測</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則判定（core.js）</td><td>${sn('管理功能管得到')}、${sn('探索：拿掉')}</td></tr><tr><td>公開文件</td><td>${sn('既有堆疊')}（2026-10-22 查閱，本次未重查）</td></tr><tr><td>決策紀錄</td><td>其餘各步</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}（本目錄的 research.md）</li><li>${L('NVIDIA NemoClaw：How it works',U.nemo)}</li></ul><div class="small muted">本筆記不改動決策內容；整理日期：2026-12-11。</div>`;
