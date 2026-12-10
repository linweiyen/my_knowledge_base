/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const one=C.lat({conc:1}),lng=C.lat({prompt:24000}),a=C.lat({conc:24,workers:1}),b=C.lat({conc:24,workers:3});const ms=v=>v>=1000?(v/1000).toFixed(1)+' 秒':Math.round(v)+' 毫秒';
 return [
{key:['模型請求走「資料面」：應用程式 →（入口與分流）→ vLLM。','AIDMS 在「控制面」：管 Project 的資源、使用者、節點，以及 LLM job 的建立與啟停。','範例 A 只有一個 vLLM；範例 B 是同一個模型開三份，前面多一層分流。'],
 ask:[['AIDMS 暫時連不上，正在跑的模型服務會停嗎？','依這張責任圖，請求不經過 AIDMS；服務是否受影響要看實際部署。'],['模型的回答是誰算出來的？','vLLM。']],mis:['「每個請求都先經過 AIDMS」——它管的是資源與生命週期。']},
{key:['1.0 是單機 Docker，以電腦視覺訓練為主。','確認語言模型可以在平台上跑之後，重心轉向叢集管理。','2.0 是 Kubernetes 多節點，以 Project 分配資源。'],
 ask:[['2.0 的一個模型可以同時用兩台主機的 GPU 嗎？','沒有確認；建立 LLM job 時要指定一個節點。']],mis:['「多節點管理」不等於「跨節點運算」。']},
{key:['五種分工：Client、Gateway、Router、Worker、Output。','Client 與外部 Gateway 不在 AIDMS 規劃內；Router 規劃用 llm-d；Worker 是 vLLM，AIDMS 管它的生命週期。','簡單部署可以把幾項合在一起，或直接省略。'],
 ask:[['worker 內部的排隊與併批是誰做的？','vLLM 自己。'],['工具呼叫是誰執行的？','Agent Harness；模型只輸出「我要呼叫什麼」。']],mis:[]},
{key:['框內：llm-d（規劃）、vLLM（已支援）、Kubernetes（現有），加上四項管理能力。','框外：Agent Harness 與外部的 Gateway／Router。','沒有租戶模型：有專案角色，但不能宣稱完整的多租戶隔離。'],
 ask:[['沒有租戶模型，是不是就沒有存取控制？','不是；專案裡有使用者與角色。只是不能承諾租戶級的隔離。']],mis:[]},
{key:['TTFT：送出到看見第一個字，包含網路、排隊與讀完輸入。',`TPOT：第一個字之後，平均每個字的間隔。示範值：TTFT ${ms(one.ttft)}、TPOT ${one.tpot.toFixed(0)} 毫秒、整體 ${ms(one.e2e)}。`,'整體時間＝TTFT＋之後的輸出時間。'],
 ask:[['聊天時覺得「卡一下才開始」，是哪個數字？','TTFT。'],['覺得「字出得很慢」呢？','TPOT。']],mis:['「每秒幾個字」高就代表反應快——那是系統總量，不是單一使用者的等待。']},
{key:['輸入愈長，第一個字愈晚：模型要先讀完整段輸入。',`邊界一：輸入拉到 24000 字，沒有人排隊，第一個字也要 ${ms(lng.ttft)}，超過 1 秒的目標。`,`邊界二：同時 24 個請求、只有一個 worker：${a.waiting} 個在排隊，達標 ${a.good} 個。`,'同時請求變多：每個字略慢，但系統總產出變多，直到上限。'],
 ask:[['輸入太長造成的慢，加 worker 有用嗎？','沒用；那是單一請求自己的讀取時間。'],['排隊造成的慢呢？','有用；或限制同時請求數。']],mis:['「GPU 還有空就不會慢」——長輸入的第一個字一樣慢。']},
{key:['使用者等待、推論服務、基礎設施、Agent 任務：四層各看各的。','AIDMS 目前提供的是基礎設施層的監控入口。','推論服務層的儀表板尚未確認。'],
 ask:[['GPU 使用率 95%，使用者體驗好嗎？','不知道；要看第一個字與每個字的時間。']],mis:[]},
{key:[`相同負載（同時 24 個請求）：一個 worker 排隊 ${a.waiting} 個；三個 worker 排隊 ${b.waiting} 個。`,'三個 worker 需要前面有一層分流；AIDMS 目前負責把三個 LLM job 建起來。'],ask:[['哪一列兩邊一樣？','沒有。']],mis:[]},
{key:['AIDMS 是控制面。','等待時間分兩段。','多份模型需要分流，目前在 AIDMS 之外。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>一個模型請求經過五種分工；AIDMS 是管理控制面，不在請求路徑上。等待時間可以拆成第一個字之前與之後兩段，各有不同的原因與對策。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>應用程式直連單一 vLLM</td><td>主線：最簡單的部署</td></tr><tr><td>B</td><td>同一模型三個 vLLM，經入口分流</td><td>對照：容量三倍，多一層元件</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>延遲模型（步驟 ${sn('一個請求的時間')}、${sn('探索：拉長')}）</td><td>線性的示意公式與固定參數</td><td>依模型、GPU、併批與快取設定實測</td></tr><tr><td>「字」</td><td>把 token 稱為字</td><td>一個 token 不等於一個中文字或英文單字</td></tr><tr><td>責任圖</td><td>功能分層</td><td>不是封包的實體路徑</td></tr><tr><td>AIDMS 的能力</td><td>依產品方說明與 API 文件</td><td>文件化的介面不等於每項都已實機驗證</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>示範設定</td><td>延遲模型的參數、滑桿預設值</td></tr><tr><td>依規則計算（core.js）</td><td>${sn('一個請求的時間')}、${sn('探索：拉長')}、${sn('比較')}</td></tr><tr><td>公開文件</td><td>指標定義（${sn('一個請求的時間')}）、llm-d 零件（${sn('五種分工')}）</td></tr><tr><td>研究筆記</td><td>其餘各步</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}</li><li>研究筆記與原始報告（本目錄的 research.md、aidms-evolution-inference.html）。</li><li>${L('NVIDIA NIM LLMs Benchmarking：Metrics',U.met)}</li><li>${L('llm-d：Architecture',U.llmd)}</li></ul><div class="small muted">查詢日期：2026-12-10。</div>`;
