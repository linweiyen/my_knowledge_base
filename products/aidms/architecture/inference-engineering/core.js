// core.js — 推論請求的路徑、責任與時間：規則與數字的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 五個功能分工；scope：AIDMS 與這一段的關係
  const STAGES=[
    {k:'client',t:'Client',who:'應用程式／Agent Harness',job:'組合提示、對話歷史與參數，呼叫模型 API',scope:'out',why:'由外部應用提供，不在 AIDMS 規劃內'},
    {k:'gw',t:'Gateway',who:'API Gateway／反向代理',job:'身分驗證、限流、統一入口',scope:'out',why:'由外部入口元件提供；簡單部署可以直連'},
    {k:'router',t:'Router',who:'模型路由元件（規劃整合 llm-d）',job:'選模型與 worker，跨 worker 分流',scope:'plan',why:'規劃中'},
    {k:'worker',t:'Worker',who:'vLLM',job:'載入模型，讀完輸入、逐字產生輸出，管理快取與併批',scope:'manage',why:'AIDMS 管它的生命週期；運算由 vLLM 自己做'},
    {k:'out',t:'Output',who:'vLLM 產生、Client 接收',job:'以串流送回文字；應用程式顯示或繼續處理',scope:'manage',why:'同上'}];
  // 示意的延遲模型（單位：毫秒；token 以「字」稱呼）
  const P={net:20,prefill:8000,tpot0:20,slow:0.06,cap:8};   // 讀輸入：每秒 8000 字；單獨一個請求時每字 20ms；每多一個同時請求慢 6%；每個 worker 同時處理上限 8
  const lat=({prompt=2000,out=300,conc=4,workers=1,sloTTFT=1000,sloTPOT=50}={})=>{
    const per=conc/workers,run=Math.min(per,P.cap),tpot=P.tpot0*(1+P.slow*(Math.max(run,1)-1)),pre=prompt/P.prefill*1000,gen=(out-1)*tpot,svc=pre+gen;
    const waitFrac=per>P.cap?(per-P.cap)/per:0,queue=per>P.cap?(per-P.cap)/P.cap*svc/2:0;    // 超過上限的請求要排隊
    const ttftRun=P.net+pre,ttftQ=ttftRun+queue*2,ttft=ttftRun+queue*waitFrac*2,e2e=ttft+gen;
    const tps=Math.min(conc,P.cap*workers)*1000/tpot;
    const okRun=ttftRun<=sloTTFT&&tpot<=sloTPOT,okQ=ttftQ<=sloTTFT&&tpot<=sloTPOT;
    const served=Math.min(conc,P.cap*workers),good=(okRun?served:0)+(okQ?conc-served:0);
    return {per,tpot,pre,gen,queue,ttftRun,ttftQ,ttft,e2e,tps,good,conc,served,waiting:conc-served,okRun}};
  const EVO=[['執行基礎','單機 Docker','Kubernetes，多節點管理'],['工作類型','CV 訓練、Instance job','Instance、Train、LLM job'],['資源配置','以單機環境為中心','以 Project 分配資源，Job 指定節點'],['Project 與使用者','可加入使用者並設定角色','可加入使用者並設定角色'],['LLM 推論','後來確認可以跑','支援 vLLM；規劃整合 llm-d']];
  const LAYERS=[['使用者等待','TTFT、TPOT、整體時間','多久看到第一個字？後面順不順？'],['推論服務','每秒產生的字數、排隊、快取、有效服務量','在延遲目標內能服務多少請求？'],['基礎設施','GPU 使用率、記憶體、節點與工作狀態','資源夠不夠？工作健不健康？'],['Agent 任務','成功率、工具錯誤、總時間、總成本','任務有沒有正確完成？']];
  return {STAGES,P,lat,EVO,LAYERS};
})();
if(typeof module!=='undefined')module.exports=Core;
