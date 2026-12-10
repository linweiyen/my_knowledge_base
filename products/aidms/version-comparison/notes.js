/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const d1=C.decide(['multi','llm']),d2=C.decide(['cv','multi']),d3=C.decide(['cv']);
 return [
{key:['1.0：一台 Ubuntu 20.04 主機上的 Docker。','2.0：Ubuntu 24.04 加 Kubernetes，可以集中管理多台主機。','兩個版本都有 Project 與使用者角色。'],ask:[['2.0 多了哪一層？','Kubernetes：負責跨多台主機安排容器。']],mis:['「2.0 只是 1.0 的更新版」——底層架構換了。']},
{key:['Instance Job：可操作的運算環境。','CV Job：電腦視覺模型的訓練；1.0 有，2.0 規劃中。','LLM Job：語言模型的推論服務；只有 2.0 有。'],ask:[['1.0 能跑語言模型嗎？','能，用 Instance Job；只是沒有參數設定介面。']],mis:[]},
{key:['1.0：開一個 Instance Job，進去自己準備、自己下指令。','2.0：用 LLM Job，在介面上選模型、填參數、按建立。','2.0 目前支援的推論引擎是 vLLM。'],ask:[['兩種做法最後得到的東西一樣嗎？','都是一個可以呼叫的模型服務；差別在設定留在哪裡、能不能重複。']],mis:[]},
{key:['十四列裡，一樣的只有 Project 與使用者、GPU 資源調配（都用 MPS）。','2.0 新增：後端 API、HTTPS、整合儀表板、情境部署、LLM Job、GPU Operator。','1.0 獨有：完整的電腦視覺訓練流程（2.0 規劃中）。'],ask:[['哪幾列兩邊一樣？','Project 與使用者、GPU 資源調配。']],mis:[]},
{key:['規則：勾選的需求裡，只要有一項該版本「沒有」就不適用；「規劃中」算要等。',`預設（多台主機＋介面啟動 LLM）→ ${d1.pick==='v2'?'用 2.0':''}。`,`邊界一：只勾電腦視覺訓練 → ${d3.pick==='v1'?'1.0 符合，但它不再維護':''}。`,`邊界二：電腦視覺訓練＋多台主機 → ${d2.pick==='wait'?'1.0 沒有多台主機，2.0 的 CV 還在規劃：要等':''}。`],
 ask:[['為什麼「有限制」不算不適用？','做得到，只是比較費工；是否可接受由使用者判斷。']],mis:[]},
{key:['GPU Operator：原訂 2026/11，現在已在 v2.2.3-rc.1 的規格裡。','CV Job 與電腦視覺訓練：沒有新的資訊，維持「未確認」。'],ask:[['可以用「原訂 2026/11」來排導入時程嗎？','不建議；以實際釋出的版本為準。']],mis:[]},
{key:['1.0 適合單機的電腦視覺開發與訓練。','2.0 適合多台主機、Project 資源配置與 LLM 推論服務。','1.0 不再維護。'],ask:[['哪一列兩邊一樣？','GPU 資源調配：都用 MPS。']],mis:[]},
{key:['架構不同。','起 LLM 服務的方式不同。','同時要 CV 與多節點：要等。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>AIDMS 1.0 與 2.0 的底層架構不同（單機 Docker 對 Kubernetes 多節點），產品重心也從電腦視覺訓練轉到 LLM 服務；選哪一個取決於需求裡有沒有對方缺的項目。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>AIDMS 1.0</td><td>對照：不再維護</td></tr><tr><td>B</td><td>AIDMS 2.0</td><td>主線：發展主力</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>1.0 起 LLM 服務的四步（步驟 ${sn('起一個 LLM')}）</td><td>依「可用 Instance Job 啟動、無參數設定介面」展開的示意</td><td>實際步驟依環境與模型而定</td></tr><tr><td>選版規則（步驟 ${sn('探索：勾選')}）</td><td>一項沒有就不適用</td><td>實際還要看授權、既有環境與導入時程</td></tr><tr><td>規劃項目</td><td>依 2026-09 的說法與 2026-12 的規格</td><td>以實際釋出的版本為準</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>依規則判定（core.js）</td><td>${sn('探索：勾選')}</td></tr><tr><td>產品方說明（2026-09-23）</td><td>比較表各列</td></tr><tr><td>軟體功能規格（v2.2.3-rc.1）</td><td>GPU Operator 一列</td></tr></table>
<h3>需要再確認的地方（⚠）</h3><ul><li>2.0 的 CV Job 與電腦視覺訓練功能是否已釋出、功能範圍。</li></ul>
<h3>來源</h3><ul><li>${esc(SRC)}</li><li>研究筆記（本目錄的 research.md）：產品方於 2026-09-23 提供的資訊。</li><li>AIDMS v2.2.3-rc.1 軟體功能規格。</li></ul><div class="small muted">核對日期：2026-12-11。</div>`;
