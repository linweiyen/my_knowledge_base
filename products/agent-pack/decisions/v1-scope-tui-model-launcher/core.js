// core.js — 第一版範圍決策（TUI 模型啟動器＋Flowise）：候選方案、範圍組合與重新評估條件的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 可以放進第一版的功能塊；risk＝它帶進來的主要工程風險或待定設計（條列），plan＝哪些候選方案包含它
  const F=[
   {k:'tui',t:'TUI 模型啟動器',risk:[],plans:['A','B','C'],base:1},
   {k:'model',t:'模型服務（vLLM 容器，OpenAI 相容 API）',risk:[],plans:['A','B','C'],base:1},
   {k:'ui',t:'預裝一個可直接操作的畫面',risk:['畫面本身的版本與登入設定'],plans:['A','B']},
   {k:'own',t:'客戶自製 image 接入',risk:['匯入方式與安全邊界'],plans:['A','B']},
   {k:'agent',t:'預整合的 Agent 與 Agent 目錄',risk:['Agent 脫離原包裝後能否運作（需技術驗證）','適配層','健康檢查','任務取消'],plans:['A']},
   {k:'share',t:'GPU 共享的管理（MPS／MIG）',risk:['各型 GPU 的行為要逐一實測','隔離保證的範圍'],plans:['A']},
   {k:'web',t:'Web 管理介面',risk:['帳號系統','遠端存取如何保護'],plans:['A']}];
  const PLANS={A:{t:'簡報原提案',d:'容器平台＋驗證 image 目錄＋自製 image 接入＋候選 Agent',pro:'一次涵蓋所有已確認的需求',con:'工程量大；Agent 與 GPU 共享的驗證風險高；首版時程難估'},
               B:{t:'會議結論（採用）',d:'Docker＋TUI 模型啟動器＋模型服務＋Flowise',pro:'範圍最小且可展示；帳號問題隨 TUI 消失；Agent 風險整段移除',con:'Flowise 不是純聊天介面，需預建流程；Web 服務與帳號問題只剩 Flowise 一處'},
               C:{t:'只有 TUI 與模型 API',d:'不預裝任何介面',pro:'最簡單',con:'開箱後沒有可直接操作的畫面，售前無法展示'}};
  const preset=p=>F.filter(f=>f.plans.includes(p)).map(f=>f.k);
  const evalScope=picked=>{const on=F.filter(f=>f.base||picked.includes(f.k)),risks=on.flatMap(f=>f.risk.map(r=>({f:f.t,r}))),keys=on.map(f=>f.k).sort().join(',');
    const match=Object.keys(PLANS).find(p=>preset(p).sort().join(',')===keys)||null;
    return {on,risks,n:risks.length,match,demo:picked.includes('ui'),estimable:!picked.includes('agent'),account:picked.includes('web')}};
  const IN=[['Docker 架構','單機 Docker，不採 Kubernetes；模型服務與 Flowise 皆為容器'],['程式架構','單一 rtxpack 程式直接操作 Docker；不做常駐管理服務'],['TUI 模型啟動器','列出 GPU、選模型、選 GPU（整卡或跨多卡）、啟停、狀態與日誌、顯示 API 位址'],['模型服務','vLLM；沿用 AIDMS 已封裝的模型 image；開機自動啟動'],['Flowise','取代 Open WebUI；出廠預建一個指向本機模型的流程'],['GPU 配置','整卡、跨多卡；同卡共享以顯示記憶體提示衝突，不保證隔離'],['自製 image 匯入','保留；支援責任以平台為限'],['授權綁定','與機器綁定；離線啟用；機制仿照 AIDMS 2.0'],['交付與維護','工廠或夥伴預裝；容器層可回到出廠狀態；不做自動快照']];
  const OUT=[['任何 Agent','不預裝，也不提供 Agent 目錄'],['MPS／MIG 管理','不切割、不設定、不顯示；後續評估'],['Web 管理介面與帳號系統','管理只透過 TUI'],['多節點、排程、Agent 管制層','後續範圍']];
  // 重新評估條件
  const TRIG=[{k:'agent',t:'客戶明確需要預裝 Agent',add:'依 2026-10-22 決策的原則，以驗證過的 image 加回目錄'},{k:'mig',t:'客戶需要在同一張 GPU 上隔離多個工作，且硬體支援 MIG',add:'評估加入 MIG 管理'},{k:'web',t:'客戶需要從遠端以瀏覽器管理機器',add:'評估 Web 管理介面與帳號系統'}];
  const MIG=[['RTX PRO 6000 Blackwell',4],['RTX PRO 5000 Blackwell',2],['RTX PRO 4500 Blackwell',2],['Ada 與更早世代',0]];
  const reeval=({agent=false,iso=false,gpu=0,web=false}={})=>{const a=[];if(agent)a.push(TRIG[0]);if(iso&&MIG[gpu][1]>0)a.push(TRIG[1]);if(web)a.push(TRIG[2]);return {adds:a,migBlocked:iso&&MIG[gpu][1]===0,stay:a.length===0}};
  return {F,PLANS,preset,evalScope,IN,OUT,TRIG,MIG,reeval};
})();
if(typeof module!=='undefined')module.exports=Core;
