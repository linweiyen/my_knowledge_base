// core.js — RTX Software Pack 2.0 啟動會議：提案範圍、三種 GPU 配置與會後定案的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const LINES=[['RTX Pack','升級為本產品','延續既有經驗，重新設計使用體驗'],['GDMS','整併方向另行規劃','不預設承接全部能力或架構'],['本產品（會議時稱 Agent Pack）','新的單機 AI 管理產品','開箱即用：管理資源、模型與容器'],['AIDMS','持續管理多台 GPU 主機','多節點的分工；客戶擴充時的升級路徑']];
  // 範圍項目：meeting＝10-28 簡報的提案；v1＝會後定案的第一版。st：in／limited／out
  const SCOPE=[
   {k:'entry',t:'管理入口',meeting:['in','免帳號的單機管理入口（形式待定）'],v1:['in','TUI；以作業系統登入作為權限邊界']},
   {k:'whole',t:'整張 GPU 分配',meeting:['in','各容器指派不同的 GPU'],v1:['in','保留']},
   {k:'multi',t:'單一容器跨多卡',meeting:['in','模型實際跨卡運行'],v1:['in','保留']},
   {k:'share',t:'單張 GPU 共享',meeting:['in','呈現共享關係、用量與支援限制'],v1:['limited','可以共用，以可用顯示記憶體提示衝突；不保證隔離，不管理 MPS／MIG']},
   {k:'model',t:'模型服務',meeting:['in','首個推論引擎與模型清單待定'],v1:['in','vLLM；沿用 AIDMS 已封裝的模型 image']},
   {k:'ui',t:'開箱可用的畫面',meeting:['in','對話介面（Open WebUI，待評估）'],v1:['in','Flowise，預建一個指向本機模型的流程']},
   {k:'own',t:'客戶自製 image 接入',meeting:['in','上傳或由 registry 取得，填參數後啟動'],v1:['in','保留：由 TUI 匯入與啟動']},
   {k:'agent',t:'驗證過的 Agent image 目錄',meeting:['in','候選 Agent 依技術驗證決定'],v1:['out','第一版不含任何 Agent']},
   {k:'web',t:'Web 管理介面與帳號',meeting:['limited','管理入口的形式待定'],v1:['out','不做']},
   {k:'maint',t:'維護與災難復原',meeting:['in','設定保存、開機恢復、備份還原、自助復原'],v1:['limited','自助復原（涵蓋範圍待討論）；不做自動快照']}];
  const count=v=>SCOPE.reduce((c,s)=>(c[s[v][0]]++,c),{in:0,limited:0,out:0});
  // 三種 GPU 配置
  const GPU=[{k:'whole',t:'整張 GPU 分配',eg:'容器 A 用 GPU 0，容器 B 用 GPU 1',show:'各容器指派的 GPU 與占用',lay:[['A'],['B']]},{k:'share',t:'單張 GPU 共享',eg:'A、B 共用 GPU 0',show:'共享關係、用量及支援限制',lay:[['A','B'],[]]},{k:'multi',t:'單一容器跨多卡',eg:'A 使用 GPU 0、GPU 1',show:'模型實際跨卡運行',lay:[['A'],['A']]}];
  const gpuStatus=(k,v)=>SCOPE.find(s=>s.k===k)[v];
  // 三個核心情境
  const SCN=[{k:'A',t:'雙 GPU 跑一個大模型',ops:['資源總覽確認兩卡可用','建立模型服務，選 GPU 0、1','套用驗證過的跨卡設定','送出測試請求'],accept:'容器取得兩張卡，模型確實利用多卡完成推論',needs:['multi','model']},{k:'B',t:'同機運行多個工作',ops:['整卡分開','同卡共享','新工作超過資源時提示衝突'],accept:'指派與實際使用一致；共享限制明示；可停止與恢復',needs:['whole','share']},{k:'C',t:'接入 image',ops:['上傳 tar 或由 registry 取得','填入 GPU、環境變數、連接埠、掛載','模型 API 位址自動注入','啟動、看日誌'],accept:'依接入規則部署、成功呼叫模型；停止與重啟後符合設定',needs:['own','agent']}];
  const scnStatus=(k,v)=>{const s=SCN.find(x=>x.k===k),st=s.needs.map(n=>({n,t:SCOPE.find(q=>q.k===n).t,st:SCOPE.find(q=>q.k===n)[v][0]}));return {s,st,full:st.every(x=>x.st==='in'),dropped:st.filter(x=>x.st==='out'),limited:st.filter(x=>x.st==='limited')}};
  const GAPS=[['安裝與維護','RTX Pack／GDMS／授權伺服器的程式碼、文件與經驗','簡化交付、狀態、診斷、更新、還原到出廠狀態'],['模型服務','連接既有的模型 API','本機模型容器的部署與管理'],['資源配置','AIDMS 1.0（Docker）與 2.0（Kubernetes）的 GPU 資源配置','評估是否加入 MIG'],['image 接入','既有 Agent 的設定、記憶、任務取消研究','通用接入規則、相容約定、Docker 層的圍欄']];
  return {LINES,SCOPE,count,GPU,gpuStatus,SCN,scnStatus,GAPS};
})();
if(typeof module!=='undefined')module.exports=Core;
