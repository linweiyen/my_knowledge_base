// core.js — AI Coding 民間案例：證據分層、說法檢查與成本的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 證據層級由弱到強
  const EV=[['none','沒有證據'],['page','入口觀察：頁面存在'],['self','作者自述'],['vendor','供應商刊載的案例（有行銷與選樣偏誤）'],['indep','獨立查核']];
  const lv=k=>EV.findIndex(e=>e[0]===k);
  const CASES={
   medai:{t:'MedAI',what:'官網標示為醫療 AI 助手',builder:'未確認',ev:{exist:'page',expert:'none',aicoding:'none',speed:'none',outcome:'none'}},
   legal:{t:'法律偵探／TLR',what:'法律網站，加上 AI 助理可以呼叫的檢索工具',builder:'法律＋軟體與產業背景（自述）',ev:{exist:'page',expert:'self',aicoding:'none',speed:'none',outcome:'none'}},
   elora:{t:'Elora Health',what:'健康習慣與挑戰的應用',builder:'健康背景、無程式經驗（自述）',ev:{exist:'vendor',expert:'vendor',aicoding:'vendor',speed:'vendor',outcome:'vendor'}},
   kbag:{t:'Kbag',what:'建材配送與廢棄物回收的物流平台',builder:'產業業者＋技術夥伴',ev:{exist:'vendor',expert:'vendor',aicoding:'vendor',speed:'vendor',outcome:'vendor'}}};
  // 常見的說法：需要的最低證據層級
  const CLAIMS=[{k:'exist',t:'這個產品存在',need:'page'},{k:'expert',t:'作者是領域專家',need:'self'},{k:'aicoding',t:'它是用 AI 協助寫出來的',need:'self'},{k:'speed',t:'幾週內就做出第一版',need:'vendor'},{k:'outcome',t:'它帶來了商業成果',need:'indep'}];
  const check=(caseK,claimK)=>{const c=CASES[caseK],cl=CLAIMS.find(x=>x.k===claimK),have=c.ev[claimK],ok=lv(have)>=lv(cl.need);return {c,cl,have,haveT:EV[lv(have)][1],needT:EV[lv(cl.need)][1],ok,say:ok?'可以這樣說，並註明證據的層級':lv(have)===0?'沒有依據，不能這樣說':'只能說「有人這樣描述」，不能當成已證實'}};
  // 對照實驗：base 原本的工時；delta 使用 AI 後的變化（+19% 表示多花 19%）
  const METR={devs:16,tasks:246,delta:0.19};
  const uplift=({base=10,delta=METR.delta,couldBefore=true}={})=>({after:base*(1+delta),diff:base*delta,measurable:couldBefore,kind:couldBefore?(delta>0?'slower':delta<0?'faster':'same'):'new'});
  // 總成本：平台費之外
  const cost=({platform=500,hours=120,rate=40,api=100,months=3,ops=200}={})=>{const labor=hours*rate,run=(api+ops)*months,total=platform+labor+run;return {platform,labor,run,total,share:platform/total}};
  return {EV,CASES,CLAIMS,check,METR,uplift,cost};
})();
if(typeof module!=='undefined')module.exports=Core;
