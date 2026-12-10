// core.js — Agent Pack 全庫閱讀研究：內容地圖、健康分層、變更影響與測試分母的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const MAP=[['根目錄',3,'說明、授權、忽略清單'],['docker-dind',8,'現行的部署包裝、設定範本、自癒與除錯紀錄'],['docker-dood',7,'前一代部署；保留演進與除錯經驗'],['docs',22,'通用管理、兩個 Agent 的設定、比較研究'],['reports',7,'六份 HTML 報告；部分內容落後原始筆記'],['scripts',15,'測試腳本、歷史安裝腳本、外部監看程式']];
  const TOTAL=MAP.reduce((s,m)=>s+m[1],0);
  // 能力落差：v1＝對不含 Agent 的第一版還有沒有參考價值
  const GAPS=[['安裝','Compose、命令列安裝、已知修法','安裝精靈、前置檢查、失敗續跑',1],['Agent 管理','兩類 Agent 的啟用開關、名稱、連接埠','動態實例清單、真正的啟停狀態',0],['模型連線','端點／模型設定','可達性與模型資訊檢查、切換影響預覽',0],['搜尋與通道','設定流程與事故紀錄','憑證表單、端到端測試、重建後恢復',0],['記憶','檔案、資料庫與測試腳本','區分同對話、跨對話、索引健康',0],['任務／排程','任務流程、看板、排程指令','真正取消、逾時收尾、時區、通知',0],['監控','狀態／日誌／修復指令、HTTP 監看','分層健康、退化狀態、告警與復原歷程',1],['備份','快照／還原、涵蓋範圍核對','完整性、遺漏資料、整機復原演練',1],['資源','每個 Agent 的 CPU／記憶體設定入口','安全預設、總量預算；範本留空代表無上限',1],['更新','版本配對與遷移事故經驗','可重建的發行包、相容矩陣、回復策略',1]];
  // 健康分層：由下而上；使用者可用＝全部通過
  const LAYERS=[['container','容器在執行'],['proc','Agent 程序在跑'],['http','HTTP 轉發通了'],['infer','模型推論有回應'],['tool','工具真的可以呼叫'],['chan','通道（訊息）送得出去']];
  const health=ok=>{const first=LAYERS.findIndex(l=>!ok[l[0]]);return {naive:!!ok.container,real:first<0,failAt:first<0?null:LAYERS[first],mislead:!!ok.container&&first>=0,passed:LAYERS.filter(l=>ok[l[0]]).length}};
  // 設定變更 → 觸發的動作（由輕到重）
  const CHANGE=[{k:'policy',t:'調整政策',act:'即時生效',down:false,backup:false,note:'不必重啟'},{k:'channel',t:'新增或更改通道',act:'重建沙箱',down:true,backup:true,note:'備份只涵蓋清單指定的內容；重建後要重新套用部分設定'},{k:'resource',t:'更改 CPU／記憶體等建立時的設定',act:'重新建立',down:true,backup:true,note:'比重建更重；資料保留靠應用層的快照與還原'}];
  const PLAN=['備份','套用','恢復設定','功能驗證'];
  const change=k=>{const c=CHANGE.find(x=>x.k===k);return {...c,steps:c.down?PLAN:['套用','功能驗證']}};
  // 測試的分母：pass 通過、stalled 卡住、total 總題數
  const rate=({pass=17,stalled=10,total=30}={})=>{const valid=total-stalled;return {valid,e2e:pass/total,ofValid:valid>0?pass/valid:0,gap:(valid>0?pass/valid:0)-pass/total}};
  const BENCH={a:{name:'OpenClaw',pass:24,stalled:0,total:30},b:{name:'Hermes',pass:17,stalled:10,total:30}};
  const STATES=['執行中','等待核准','正在取消','已停止','成功','失敗','結果待驗證'];
  return {MAP,TOTAL,GAPS,LAYERS,health,CHANGE,PLAN,change,rate,BENCH,STATES};
})();
if(typeof module!=='undefined')module.exports=Core;
