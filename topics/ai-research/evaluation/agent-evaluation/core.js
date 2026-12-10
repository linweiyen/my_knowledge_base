// core.js — Agent Evaluation：軌跡、連乘、重複試驗與信賴區間的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const LAYERS=[['結果層','任務最後有沒有完成？資料有沒有變成目標狀態？','成功率、狀態比對'],['過程層','每一步合不合理？工具有沒有用對？錯從哪一步開始？','步驟正確率、工具名稱與參數是否正確'],['營運層','安全、穩定、便宜、夠快嗎？上線後有沒有退化？','重複試驗的穩定度、攻擊成功率、每次任務的成本與延遲']];
  // 一條示範軌跡：幫客戶改訂單的送貨地址
  const TRACE=[{t:'理解需求',d:'要改訂單 A123 的地址',ok:true},{t:'查訂單',d:'呼叫「查詢訂單」，參數 A123',ok:true},{t:'改地址',d:'呼叫「更新訂單」，參數填成 A132',ok:false,why:'訂單編號填錯：改到別人的訂單'},{t:'確認',d:'回讀訂單 A123：地址沒變',ok:false,why:'沒有發現不一致'},{t:'回覆',d:'「已經幫您改好了」',ok:false,why:'回報成功，實際上沒有完成'}];
  const firstFail=()=>TRACE.findIndex(s=>!s.ok);
  // 每一步正確率 s、步數 m → 整個任務成功的機率（各步獨立的簡化）
  const chain=(s,m)=>Math.pow(s,m);
  // 同一題跑 k 次：p 單次成功率
  const repeat=(p,k)=>({any:1-Math.pow(1-p,k),all:Math.pow(p,k)});
  // Wilson 95% 信賴區間
  const wilson=(x,n,z=1.96)=>{if(n===0)return {lo:0,hi:1,p:0};const p=x/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return {p,lo:Math.max(0,c-h),hi:Math.min(1,c+h)}};
  const compare=(xa,xb,n)=>{const a=wilson(xa,n),b=wilson(xb,n),overlap=a.lo<=b.hi&&b.lo<=a.hi;return {a,b,overlap,diff:a.p-b.p}};
  const METHODS=[['公開基準測試','比較不同模型或 agent 的通用能力','容易比較','不一定符合自己的場景'],['單元測試','測單一工具或單一節點','快、便宜','看不到整體任務'],['整合測試','測多個工具或子 agent 的串接','抓得到串接問題','維護成本較高'],['端到端任務','真實任務有沒有完成','最貼近使用者','錯了不一定知道錯在哪'],['用模型當評審','語意品質、摘要、客服回覆','可以放大規模','評審也有偏誤，要校準'],['人工評估','高風險、專業、標準模糊的情況','最對齊真實需求','慢、貴'],['沙箱模擬','網頁、作業系統、資料庫的操作','可重現、風險可控','環境建置成本高'],['紅隊測試','惡意輸入、越權操作','提前找出最糟情況','攻擊面廣，容易漏'],['追蹤紀錄分析','除錯、上線監控','知道它怎麼壞掉','要有完整紀錄']];
  return {LAYERS,TRACE,firstFail,chain,repeat,wilson,compare,METHODS};
})();
if(typeof module!=='undefined')module.exports=Core;
