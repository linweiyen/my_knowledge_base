// core.js — 數字與公式的單一來源；瀏覽器與 node 共用（node core.js 可以直接驗證）
const Core=(()=>{
  const ITEMS=[{name:'範例一',value:12},{name:'範例二',value:34}];   // 範例 A、B 的資料
  const f=v=>Math.round(v*1.5);                                       // 探索頁用的公式
  return {ITEMS,f};
})();
if(typeof module!=='undefined')module.exports=Core;
