// core.js — 決策：預整合 Agent 以驗證過的 image 提供：兩種拓樸、管理功能的可及範圍與容器圍欄的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 平台的管理功能，能不能管到 Agent 本身。A＝繼承現有堆疊（外層容器裡再跑一層）；C＝通用平台＋驗證 image
  const MGMT=[['容器清單','看得到每一個 Agent'],['GPU 分配','指定每個 Agent 用哪張卡'],['資源配置','限制每個 Agent 的 CPU 與記憶體'],['模型服務位址注入','把本機模型的 API 位址交給 Agent'],['啟停與日誌','個別啟動、停止、看日誌']];
  const reach=topo=>MGMT.map(m=>({t:m[0],d:m[1],ok:topo==='C',why:topo==='C'?'Agent 就是平台管理的容器':'平台只看得到外層容器；裡面的 Agent 由內層系統管理'}));
  const LIMITS=['單一閘道共用一條推論路由','設定異動觸發重建，且有資料遺失的紀錄','容器顯示執行中，不代表可用','每次啟動先下載安裝腳本'];
  const PLANS={A:{t:'繼承現有堆疊',d:'包裝既有的外層容器（內含管理工具、沙箱閘道與巢狀的容器引擎）',pro:'直接沿用既有的部署與除錯經驗',con:'兩層管理並存；特權容器與巢狀容器引擎；繼承既有限制；與「簡單、Docker、單機」衝突'},
               B:{t:'只提供上傳空間',d:'平台只管理客戶自己上傳的 image',pro:'範圍最小',con:'開箱後是空的；售前沒有可展示的內容'},
               C:{t:'通用平台＋驗證 image 目錄（採用）',d:'預整合 Agent 以普通 image 提供，與自製 image 共用同一套機制',pro:'單一管理路徑；複雜度大幅降低；目錄可以從小開始',con:'失去原沙箱系統的管制與受管密鑰，要用 Docker 層的控制補最低限度的圍欄；Agent 脫離包裝後能否運作需驗證'}};
  // 容器圍欄：三個開關，預設值為「安全」
  const fence=({priv=false,sock=false,allGpu=false}={})=>{const r=[];if(priv)r.push(['特權模式','容器幾乎等同主機的管理者；能直接碰主機的裝置與核心設定']);if(sock)r.push(['掛入 Docker socket','容器可以指揮主機的 Docker：啟動任何容器、讀任何資料']);if(allGpu)r.push(['看得到全部的 GPU','會佔用到別的工作被指派的卡；指派與實際使用不一致']);
    return {risks:r,n:r.length,level:priv||sock?'high':allGpu?'mid':'ok',matchesA:priv}};
  const SPEC=[['image 來源','上傳檔案離線載入、公開 registry、客戶內部 registry；內網必須能離線載入'],['容器設定','GPU 選擇、環境變數、連接埠、資料掛載；模型 API 位址自動注入'],['相容 image 的約定','接收模型位址的環境變數名稱、健康檢查路徑、持久化目錄；不符合的仍可執行，只是自動設定較少'],['安全邊界','預設不給特權、不掛 Docker socket、GPU 只給指定的卡'],['支援責任','平台與目錄內的 image 由我方支援；客戶自己上傳的 image 內容不在範圍']];
  const SPIKE=['第一個 Agent 以普通容器執行，接上本機模型服務','第二個 Agent 同上','在沒有特權、沒有 Docker socket、指定 GPU 的限制下完成基本情境','列出失去的能力：不需要／可用 Docker 替代／需另行設計'];
  const TRIG=['企業客戶明確要求網路出口管制、資料外流管制或受管密鑰，且 Docker 層的控制無法滿足','技術驗證顯示某個 Agent 脫離包裝後無法完成基本情境，且修補成本高於沿用','與 AIDMS 的整合方式核定後，若要求統一的 Agent 管制層'];
  return {MGMT,reach,LIMITS,PLANS,fence,SPEC,SPIKE,TRIG};
})();
if(typeof module!=='undefined')module.exports=Core;
