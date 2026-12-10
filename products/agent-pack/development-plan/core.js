// core.js — RTX Software Pack 2.0 第一版開發計畫：範圍、資源指派與復原規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const IN=['單機、Ubuntu 24.04 LTS、Docker Engine','TUI 操作介面：選模型、指定 GPU、設定 CPU 與 RAM、啟停、看狀態與日誌','沿用 AIDMS 已封裝的模型 image（vLLM），提供 OpenAI 相容 API','GPU 指派：整卡分配、單一模型跨多卡','Flowise，開箱即可與本機模型對話','客戶自製 image 的匯入與啟動','授權綁定機器（機制仿照 AIDMS 2.0）','使用者自助災難復原（範圍待討論）','我方版本的離線更新','以 USB 安裝整套系統','升級至 AIDMS 時的資產搬遷'];
  const OUT=['Kubernetes、多節點、排程','Web 管理介面與帳號系統','任何 Agent 與 Agent 目錄','MPS／MIG 管理；同卡共享的隔離保證','自動快照與回到任意時間點','原地升級為 AIDMS'];
  const MODULES=[['A','基礎環境','乾淨機器可重現安裝；安全更新並重開機後 GPU 與模型服務自動恢復'],['B','模型啟動與資源指定','整卡分配與跨多卡皆可啟動並實際推論；重開機後服務自行恢復'],['C','TUI 操作介面','非工程人員依畫面完成啟動與查看狀態，全程不輸入指令'],['D','模型供應','預載模型以單卡與跨多卡成功推論；加入新模型 image 後可直接選用'],['E','Flowise','開箱後不需設定即可對話'],['F','自製 image 匯入','客戶 image 經 TUI 匯入、啟動，重啟後符合設定'],['G','授權','離線啟用成功；未授權時的行為符合規格'],['H','維護與災難復原','非工程人員照一頁文件完成復原演練'],['I','USB 安裝與工廠交付','工廠以 USB 無人值守完成安裝並通過自動驗機'],['J','升級至 AIDMS','改佈署為 AIDMS 節點後，原有模型與流程可用'],['K','測試與驗收','驗收項目全數通過並有量測紀錄']];
  const MS=[['M0','規格定案','把待定事項變成規格','待定事項全部有決定，或有負責人與期限；支援的硬體組合定稿'],['M1','環境與模型驗證','證明 AIDMS 的模型 image 能在目標硬體上跑；基礎環境可用 USB 安裝','預載模型可重現啟動，單卡與跨多卡皆實際推論'],['M2','模型啟動功能','透過 rtxpack 指定模型與資源後啟停','可啟停；重開機後自行恢復；狀態正確'],['M3','TUI 第一版','使用者自己把模型跑起來','非工程人員不看文件完成啟動並送出測試請求'],['M4','Flowise 與 image 匯入','開箱有畫面可用，能接自己的容器','打開 Flowise 即可對話；客戶 image 能使用本機模型'],['M5','授權、更新與災難復原','具備出貨所需的保護與可維護性','離線啟用通過；復原演練完成；離線更新成功'],['M6','USB 安裝、工廠交付與試用','交到客戶手上','USB 安裝與自動驗機通過；驗收全數通過；試用回饋關閉']];
  // 資源指派（示範）：cards 張 GPU，每張 mem GB；jobs＝[{need GB, on:[卡的索引]}]
  const assign=(jobs,{cards=2,mem=48}={})=>{const use=Array.from({length:cards},()=>[]);jobs.forEach((j,i)=>j.on.forEach(c=>{if(c<cards)use[c].push(i)}));
    const res=jobs.map((j,i)=>{const on=j.on.filter(c=>c<cards);if(!on.length)return {i,state:'none',msg:'沒有指定 GPU'};const cap=on.length*mem,shared=on.some(c=>use[c].length>1);
      // 同卡共享時，可用的顯示記憶體要扣掉同卡其他工作的需求（平均分攤在它們各自的卡上）
      const other=on.reduce((s,c)=>s+use[c].filter(k=>k<i).reduce((a,k)=>a+jobs[k].need/Math.max(1,jobs[k].on.filter(x=>x<cards).length),0),0);
      const ok=j.need<=cap-other+1e-9;return {i,on,cap,shared,other,ok,multi:on.length>1,state:!ok?'fail':shared?'warn':'ok',msg:!ok?(j.need>cap?`需要 ${j.need} GB，指定的 ${on.length} 張卡共 ${cap} GB，不夠`:`同卡先啟動的工作已佔用約 ${Math.round(other)} GB，剩下的不夠`):shared?'與其他工作共用同一張卡：不保證互不影響':on.length>1?'單一模型跨多卡':'整卡分配'}});
    return {res,use,okAll:res.every(r=>r.state==='ok'||r.state==='none'),fails:res.filter(r=>r.state==='fail').length,warns:res.filter(r=>r.state==='warn').length}};
  // 災難復原：三種情境；cover＝第一版涵蓋到第幾層（1–3，待決定）
  const DR=[{k:1,t:'軟體層損壞',eg:'模型服務或 Flowise 起不來、設定被改亂、image 被誤刪',keep:'回到出廠狀態；已載入的模型、自製 image 與授權保留'},{k:2,t:'主機環境損壞',eg:'自行安裝或升級 GPU 驅動，導致 GPU 無法使用',keep:'回到出廠時驗證過的環境；資料保留'},{k:3,t:'作業系統無法開機',eg:'系統損壞或更換系統碟',keep:'重灌後回到出廠狀態；模型與資料是否保留待決定'}];
  const recover=(scenario,cover)=>({self:scenario<=cover,sc:DR[scenario-1],how:scenario<=cover?'客戶照文件自行復原':'第一版不涵蓋：需要支援人員協助'});
  const MIGRATE=[['模型 image','與 AIDMS 是同一批，直接沿用'],['Flowise 流程','匯出後匯入 AIDMS 的 Flowise'],['客戶自製 image 與資料','搬移後沿用'],['授權','各自簽發；升級時簽發 AIDMS 授權，是否折抵待定'],['本產品的設定','不保留，重新設定']];
  const COUNTS={risks:14,open:14,accept:12};
  return {IN,OUT,MODULES,MS,assign,DR,recover,MIGRATE,COUNTS};
})();
if(typeof module!=='undefined')module.exports=Core;
