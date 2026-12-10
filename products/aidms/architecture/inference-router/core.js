// core.js — AIDMS 推論路由器：規則與數字的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const JOBS=[{n:'qwen-job-a',model:'Qwen',ver:'X'},{n:'qwen-job-b',model:'Qwen',ver:'X'},{n:'qwen-job-c',model:'Qwen',ver:'Y'}];   // 示範：設計稿中的三個工作
  const compatible=(a,b)=>a.model===b.model&&a.ver===b.ver;
  // 分配模擬：seq 是一串對話代號（同一代號的請求有相同的開頭）；命中前一次算過的開頭只要 HIT 單位，否則 MISS 單位
  const COST={hit:4,miss:10},SEQ='AABCABBCACBC';
  const simulate=(policy,up=[true,true,true],seq=SEQ)=>{const J=up.map((u,i)=>({i,up:u,load:0,n:0,seen:new Set()})),alive=J.filter(j=>j.up);if(!alive.length)return {ok:false,J,total:0,hits:0,log:[]};
    let rr=0,hits=0,total=0;const log=[];
    [...seq].forEach(c=>{let j;const least=()=>alive.slice().sort((a,b)=>a.load-b.load||a.i-b.i)[0];
      if(policy==='rr'){j=alive[rr%alive.length];rr++}else if(policy==='lq'){j=least()}
      else{const l=least(),s=alive.filter(x=>x.seen.has(c)).sort((a,b)=>a.load-b.load)[0];j=s&&s.load-l.load<=COST.miss?s:l}
      const hit=j.seen.has(c),cost=hit?COST.hit:COST.miss;j.load+=cost;j.n++;j.seen.add(c);if(hit)hits++;total+=cost;log.push({c,j:j.i,hit})});
    return {ok:true,J,total,hits,n:seq.length,max:Math.max(...J.map(j=>j.load)),log}};
  // 自動擴縮：rate 每秒請求、cap 每個工作每秒能處理、target 目標使用率；受最少／最多與專案剩餘 GPU 限制
  const scale=({rate=12,cap=5,target=0.8,min=1,max=6,freeGpu=4,gpuPer=1,cur=2})=>{const need=Math.max(1,Math.ceil(rate/(cap*target))),want=Math.min(max,Math.max(min,need)),canAdd=Math.floor(freeGpu/gpuPer),got=want>cur?Math.min(want,cur+canAdd):want;
    return {need,want,got,delta:got-cur,blocked:got<want?'quota':need>max?'max':null,util:rate/(got*cap)}};
  const STEPS5=['應用程式呼叫路由器的固定網址','檢查呼叫者有沒有權限','從已加入且可用的工作裡選一個','把請求送到那個工作','把回答（或串流）傳回應用程式'];
  const OPEN=['同一個工作能不能同時加入多個路由器','刪除路由器時，批次建立的工作要保留還是刪除','固定數量模式故障後要不要自動補足','工作清單與狀態怎麼同步給底層的路由元件','路由元件本身怎麼部署'];
  return {JOBS,compatible,COST,SEQ,simulate,scale,STEPS5,OPEN};
})();
if(typeof module!=='undefined')module.exports=Core;
