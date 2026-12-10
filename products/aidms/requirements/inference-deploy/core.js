// core.js — 一鍵部署推論服務：數字與規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 示範參數：模型大小與各段速度都是示範設定，不是實測
  const DEMO={size:40,nodes:2,pull:0.5,load:1.0,net:0.8,dl:0.2,engine:8};
  const r1=v=>Math.round(v*10)/10,min=s=>r1(s/60);
  // 路 A：模型即映像（引擎＋權重打包成一個映像）。映像庫 1 份，每台要跑的節點各拉 1 份
  const pathA=({size,nodes,pull,load})=>({stored:[{t:'映像庫',v:size},{t:`${nodes} 台節點各一份`,v:size*nodes}],total:size*(1+nodes),
    first:size/pull+size/load,again:size/load,steps:[{t:'節點拉映像',s:size/pull},{t:'載入 GPU',s:size/load}]});
  // 路 B：權重放共享快取（一份），映像只有引擎
  const pathB=({size,nodes,pull,net,dl,engine})=>({stored:[{t:'共享快取',v:size},{t:'映像庫（只有引擎）',v:engine},{t:`${nodes} 台節點各一份引擎`,v:engine*nodes}],total:size+engine*(1+nodes),
    prep:size/dl,first:engine/pull+size/net,again:size/net,steps:[{t:'節點拉引擎映像',s:engine/pull},{t:'從共享快取載入 GPU',s:size/net}]});
  // 啟動健康檢查：等待預算 = 次數 × 間隔；載入時間超過預算就被重啟
  const BUDGET={k8s:{t:'Kubernetes 存活檢查常見設定',m:1},nim:{t:'NIM Operator 預設',m:20},aidms:{t:'AIDMS 預設',m:30},max:{t:'AIDMS 上限',m:120}};
  const probe=({size,speed,budgetMin})=>{const need=size/speed/60;return {need:r1(need),ok:need<=budgetMin,restarts:need<=budgetMin?0:Infinity}};
  // 選哪條路（本筆記的判斷）
  const choose=({own=false,support=false,spec=false})=>{
    if(spec)return {k:'nim',t:'NIM＋NIM Operator',why:'客戶或標案指定 NIM；用官方的部署方式最省事。'};
    if(own)return {k:'vllm',t:'自封裝 vLLM 映像',why:'客戶自己微調的模型不在 NIM 目錄裡；自封裝沒有授權限制。'};
    if(support)return {k:'nim',t:'NIM＋NIM Operator',why:'需要原廠對推論軟體的支援與弱點修補，這是 NIM 的賣點。'};
    return {k:'vllm',t:'自封裝 vLLM 映像',why:'沒有特殊要求時，自封裝最單純，也不必另購授權。'}};
  const PARTS=[['推論引擎','vLLM','vLLM 或 SGLang（每個映像一個）'],['模型權重','打包在同一個映像裡','另外下載到快取（PVC）'],['對外介面','OpenAI 相容 API','OpenAI 相容 API'],['健康檢查','平台設定三種檢查','Operator 代為設定'],['授權','Apache-2.0，無授權費','需 NVIDIA AI Enterprise 授權與 NGC 金鑰']];
  return {DEMO,r1,min,pathA,pathB,BUDGET,probe,choose,PARTS};
})();
if(typeof module!=='undefined')module.exports=Core;
