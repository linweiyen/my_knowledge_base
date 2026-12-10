/* ---------- 每一步的說明（抽屜與閱讀模式共用）；順序對應 STEPS ---------- */
const NOTES=(()=>{const a=C.alloc([6,2,1,1]),s=C.alloc([.5,.5,.5,.5]),s2=C.alloc([.5,.5,.5,.5],{share:true}),f1=C.fit({}),f2=C.fit({params:405}),f3=C.fit({params:1200});
 return [
{key:['三層：最下面是硬體，中間是 AIDMS，最上面是使用模型服務的應用程式。','硬體只提供算力；「誰能用、用哪個模型、怎麼啟動」是中間那一層的事。','範例 A 是一台；範例 B 是三台，管理入口仍是同一個。'],
 ask:[['沒有中間那一層，主機能用嗎？','能；但每個團隊要自己裝環境、自己協調誰用哪張卡。']],mis:[]},
{key:[`八張 GPU，每張 ${C.HW.memGB} GB，合計 ${C.HW.totalGB} GB，約 2.3 TB。`,'GPU 之間用 NVLink 互連（1.8 TB/s）；對外是八張網卡，最高 800 Gb/s。','每張 GPU 最高 1100 瓦。'],
 ask:[['2.3 TB 是怎麼來的？',`${C.HW.gpus} × ${C.HW.memGB} = ${C.HW.totalGB} GB。`],['NVLink 和對外網路差在哪？','NVLink 是同一台裡 GPU 之間；對外網路是主機與主機、主機與儲存之間。']],mis:['「2.3 TB 是主機的記憶體」——那是 GPU 上的記憶體合計。']},
{key:['四個問題：模型與環境怎麼來、GPU 怎麼分、版本誰管、變多台後怎麼辦。','這些都不是硬體規格能回答的。'],ask:[['哪一題和「多人共用」最有關？','第二題：多個專案怎麼分用 GPU。']],mis:[]},
{key:['AIDMS 對應的能力：預載模型、自行匯入、版本、介面啟動、以專案分配、多節點管理。','沒有的：排程——資源不足時自動排隊或讓出。','這張表是功能描述，不是量測結果。'],
 ask:[['「分配」和「排程」差在哪？','分配是事先決定誰有幾張；排程是不夠時自動決定誰先用、誰讓出。']],mis:['「有分配就等於有排程」——不是。']},
{key:['四個專案依序拿 GPU；要不到就整筆不給。',`邊界一：需求 6／2／1／1 超過八張 → ${a.waiting} 個專案沒拿到，而且不會自動排隊。`,`邊界二：四個專案各要 0.5 張，不共享時進位成 ${s.used} 張；允許共享只用 ${s2.used} 張。`],
 ask:[['不共享時，要 0.5 張為什麼佔一張？','整張分配的最小單位就是一張。'],['共享有代價嗎？','有；同一張卡上的工作會互相影響，隔離程度依共享方式不同。']],mis:[]},
{key:['估算：參數量 × 每個參數的位元組 ＝ 權重大小；再多留兩成。',`示範：700 億參數、16 位元 → 需要 ${Math.round(f1.needGB)} GB，${f1.cards} 張卡。`,`邊界：4050 億參數 → ${f2.cards} 張；1.2 兆參數 → ${f3.cards} 張，一台裝不下。`],
 ask:[['降到 8 位元，需要的記憶體變多少？','大約一半。'],['一台裝不下怎麼辦？','降低精度，或跨多台主機——後者需要執行方式支援。']],mis:['「記憶體夠放權重就能跑」——還要留空間給同時的請求與長上下文。']},
{key:['硬體監控回答「設備正常嗎」；工作負載管理回答「算力在支援什麼」。','兩者合起來才知道：哪個專案、哪個模型，用了哪幾張卡。'],ask:[['GPU 溫度過高，看哪一邊？','硬體監控。'],['想知道哪個專案佔了最多 GPU？','工作負載管理。']],mis:[]},
{key:['三台：GPU 與記憶體變三倍，管理入口與啟動方式不變。','單一模型能用到的仍是同一台的八張；跨台執行沒有確認。'],ask:[['哪幾列兩邊一樣？','管理入口、模型版本與啟動方式。']],mis:['「三台就能跑三倍大的模型」——沒有確認。']},
{key:['硬體：八張 GPU、約 2.3 TB。','平台：模型、專案、GPU 分配。','限制：沒有排程。'],ask:[],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>一台八張 GPU 的主機提供算力；要讓多個團隊真的用起來，中間需要一層管理模型、專案與 GPU 分配的平台。</p>
<h3>範例</h3><table><tr><th>範例</th><th>內容</th><th>用途</th></tr><tr><td>A</td><td>單台 HGX B300（8 張 GPU）</td><td>主線</td></tr><tr><td>B</td><td>三台（24 張 GPU）</td><td>對照：數量變多，管理方式不變</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>分配規則（步驟 ${sn('探索：四個專案')}）</td><td>依序、要不到就不給</td><td>AIDMS 以專案配置資源；實際操作流程依產品</td></tr><tr><td>模型大小（步驟 ${sn('探索：模型多大')}）</td><td>參數量 × 位元組 × 1.2</td><td>還要看同時請求數、上下文長度與執行引擎</td></tr><tr><td>平台能力</td><td>依概念簡報的描述</td><td>沒有量測過的效益數字</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>公開規格</td><td>${sn('這台主機')}</td></tr><tr><td>依規則計算（core.js）</td><td>${sn('探索：四個專案')}、${sn('探索：模型多大')}、${sn('比較')}</td></tr><tr><td>研究筆記</td><td>其餘各步</td></tr></table>
<h3>來源</h3><ul><li>${esc(SRC)}</li><li>${L('Supermicro SYS-822GS-NB3RT 規格',U.smc)}</li><li>${L('Supermicro：NVIDIA AI Factories HGX B300 資料表',U.smcds)}</li><li>${L('Supermicro 新聞稿：Blackwell Ultra 解決方案',U.smcpr)}</li><li>研究筆記與原始報告（本目錄的 research.md、aidms-hgx-b300.html）。</li></ul><div class="small muted">查詢日期：2026-12-11。</div>`;
