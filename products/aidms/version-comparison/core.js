// core.js — AIDMS 1.0 與 2.0：比較表與選版規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // st：y＝有、p＝部分或有限制、n＝沒有、plan＝規劃中
  const ROWS=[
   ['作業系統','Ubuntu 20.04','Ubuntu 24.04'],['系統架構','單機 Docker','Kubernetes，可管理多台主機'],['資源與工作','以單台主機為主','以 Project 配置多台主機的資源；建立工作時可指定節點'],
   ['Project 與使用者','支援 Project 與角色','支援 Project 與角色'],['工作類型','Instance Job、CV Job','Instance Job、LLM Job；CV Job 規劃中'],['電腦視覺訓練','完整的訓練流程','規劃中（原訂 2026/11）'],
   ['LLM 推論','可用 Instance Job 啟動，沒有參數設定介面','LLM Job：視覺化設定；支援 vLLM'],['應用情境部署','用 Instance Job 自行處理','一鍵部署 RAG、LLM、MCP 等情境'],['後端 API','不提供','提供'],
   ['傳輸加密','僅 HTTP','HTTPS'],['監控','Netdata API','整合 Grafana 與 Netdata 儀表板'],['GPU 資源調配','NVIDIA MPS','NVIDIA MPS'],['NVIDIA GPU Operator','不支援','已納入（依 v2.2.3-rc.1 規格）'],['後續','不再維護','發展主力']];
  const NEEDS=[
   {k:'multi',t:'管理多台主機',v1:'n',v2:'y'},{k:'cv',t:'電腦視覺訓練流程',v1:'y',v2:'plan'},{k:'llm',t:'用介面設定並啟動 LLM 服務',v1:'p',v2:'y'},{k:'scn',t:'一鍵部署 RAG／MCP 等情境',v1:'n',v2:'y'},
   {k:'api',t:'用 API 串接平台',v1:'n',v2:'y'},{k:'https',t:'HTTPS 加密傳輸',v1:'n',v2:'y'},{k:'dash',t:'整合的監控儀表板',v1:'p',v2:'y'},{k:'maint',t:'持續有更新與維護',v1:'n',v2:'y'}];
  // 選版：任何一項 n 就不適用；plan 表示要等
  const decide=picked=>{const ns=NEEDS.filter(n=>picked.includes(n.k)),ev=v=>{const bad=ns.filter(n=>n[v]==='n'),wait=ns.filter(n=>n[v]==='plan'),part=ns.filter(n=>n[v]==='p');return {ok:!bad.length&&!wait.length,bad,wait,part}},a=ev('v1'),b=ev('v2');
    return {n:ns.length,v1:a,v2:b,pick:ns.length===0?'none':b.ok?'v2':a.ok?'v1':b.wait.length&&!b.bad.length?'wait':'neither'}};
  const JOBS=[['Instance Job','可操作的運算環境：開發、測試、執行自訂工作','y','y'],['CV Job','電腦視覺模型的訓練','y','plan'],['LLM Job','大型語言模型的推論服務','n','y']];
  const LLM1=['建立 Instance Job','進入環境，自己安裝或準備推論程式','自己下指令、帶參數啟動','自己記下位址與連接埠'],LLM2=['選擇模型','在介面上設定資源與參數','按下建立','取得 API 位址'];
  return {ROWS,NEEDS,decide,JOBS,LLM1,LLM2};
})();
if(typeof module!=='undefined')module.exports=Core;
