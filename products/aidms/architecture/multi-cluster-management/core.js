// core.js — 以 NKP 納管多個 AIDMS 叢集：規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const CLUSTERS=['AIDMS 叢集 1','AIDMS 叢集 2','AIDMS 叢集 3'],MGMT=3;                // 示範：三個叢集，各三台管理節點＋一個 VIP
  const DEMO={vip:'10.30.1.10',nodes:['10.30.1.11','10.30.1.12','10.30.1.13'],nkp:'10.40.0.10'};   // 示範位址
  // 附掛連線是否存活。target：kubeconfig 指向 'vip' 或 'node1'；down：故障的管理節點編號陣列；mode：'direct'（NKP→叢集）或 'tunnel'（叢集→NKP）；fwIn／fwOut：防火牆放行的方向
  const attach=({target='vip',down=[],mode='direct',fwIn=true,fwOut=true})=>{
    const alive=[1,2,3].filter(n=>!down.includes(n)),quorum=alive.length>=2,vipOwner=quorum?alive[0]:null;
    let ok,why;
    if(!quorum){ok=false;why='三台管理節點壞了兩台以上，叢集本身的 API 已停擺。'}
    else if(mode==='direct'){if(!fwIn){ok=false;why='防火牆不允許 NKP 連進 AIDMS 的網段。'}
      else if(target==='vip'){ok=true;why=`VIP 目前在第 ${vipOwner} 台；NKP 連的是 VIP，不受單台故障影響。`}
      else if(alive.includes(1)){ok=true;why='第 1 台還活著，連線正常。'}else{ok=false;why='kubeconfig 寫死第 1 台，它故障後 NKP 就連不上，即使叢集本身還在運作。'}}
    else{if(!fwOut){ok=false;why='防火牆不允許 AIDMS 連出到 NKP。'}else{ok=true;why='叢集裡的代理主動連到 NKP 建立隧道；哪一台管理節點故障都不影響。'}}
    return {ok,why,quorum,vipOwner,alive}};
  // 三個版本（Nutanix 公開的版本說明）
  const EDITIONS=[{k:'Starter',own:true,apps:false,attach:false,note:'隨 NCI Pro／Ultimate 附贈，只在 Nutanix 上建叢集'},{k:'Pro',own:true,apps:true,attach:false,note:'單一叢集上線所需的平台服務'},{k:'Ultimate',own:true,apps:true,attach:true,note:'機群管理；可附掛並管理別人建的叢集'}];
  // 附掛的叢集 vs NKP 自建的叢集：能管什麼
  const CAPS=[['儀表板與指標',true,true],['集中登入與權限',true,true],['應用目錄與 GitOps 部署',true,true],['政策一致性',true,true],['升級 Kubernetes',false,true],['增減節點',false,true],['更換作業系統映像',false,true]];
  // 與 AIDMS 的重疊
  const OVERLAP=[['使用者與登入','本機帳號（電子郵件＋密碼）','集中登入，對應 Kubernetes 權限','兩套帳號；要一致得接同一個目錄服務'],['監控','GPU 即時監控與用量統計','跨叢集的儀表板與指標','資料來源可共用，入口不同'],['部署應用','LLM／Instance 工作任務','應用目錄、GitOps','對象不同：AI 工作 vs 平台服務'],['節點與升級','節點納管、線上升級','只對自建叢集','附掛時仍由 AIDMS 與安裝工具負責']];
  // 合不合理（本筆記的判斷）
  const fit=({nutanix=false,hub=true,lifecycle=false})=>{
    if(lifecycle)return {ok:false,t:'不合理',why:'附掛的叢集不含生命週期管理；升級與增減節點仍要用原本的安裝工具。'};
    if(!nutanix)return {ok:false,t:'不划算',why:'為了管三個叢集另購整套基礎設施與 Ultimate 授權；只要統一入口，有免費的替代做法。'};
    if(!hub)return {ok:false,t:'沒有必要',why:'AIDMS 自己已有節點、專案、使用者與監控；不需要跨叢集的統一入口就不必多一層。'};
    return {ok:true,t:'合理',why:'已有 Nutanix 基礎設施，且需要同一個入口看三個叢集的狀態、登入與部署。'}};
  return {CLUSTERS,MGMT,DEMO,attach,EDITIONS,CAPS,OVERLAP,fit};
})();
if(typeof module!=='undefined')module.exports=Core;
