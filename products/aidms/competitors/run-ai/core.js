// core.js — Run:ai 配額與排程：規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const TOTAL=8;                                       // 示範：一台 8 張 GPU 的主機
  const BASE={total:TOTAL,q:{x:4,y:4},w:{x:1,y:1},d:{x:{np:0,p:6},y:{np:1,p:0}}};   // 專案 X 想跑 6 張的訓練；專案 Y 只有 1 張的推論
  const LATER={...BASE,d:{x:{np:0,p:6},y:{np:4,p:0}}};                               // 之後 Y 的推論擴到 4 張
  // mode：'hard' 配額是硬上限、不排隊；'fair' 保證配額＋超額借用（依權重）
  const alloc=(mode,c)=>{const P=['x','y'],r={};let used=0;
    P.forEach(k=>{const d=c.d[k],q=c.q[k];const np=Math.min(d.np,q),pin=Math.min(d.p,q-np);r[k]={np,pin,over:0,want:d.np+d.p,q};used+=np+pin});
    let free=c.total-used;
    if(mode==='fair'){const rem=k=>c.d[k].p-r[k].pin-r[k].over;
      while(free>0){const cand=P.filter(k=>rem(k)>0&&c.w[k]>0);if(!cand.length)break;cand.sort((a,b)=>c.w[b]/(r[b].over+1)-c.w[a]/(r[a].over+1)||a.localeCompare(b));r[cand[0]].over++;free--}}
    P.forEach(k=>{const a=r[k];a.got=a.np+a.pin+a.over;a.pend=a.want-a.got;a.fairshare=a.q+(mode==='fair'?a.over:0)});
    return {mode,x:r.x,y:r.y,idle:free,total:c.total}};
  // 回收：比較 before／after 兩次分配，X 失去幾張超額
  const reclaim=(before,after)=>({lost:Math.max(0,before.x.over-after.x.over),yGain:after.y.got-before.y.got});
  // 預設類別（Run:ai 文件的預設對應）
  const CATS=[{k:'build',t:'開發環境（Build）',prio:'High',pre:false},{k:'train',t:'訓練（Train）',prio:'Low',pre:true},{k:'deploy',t:'推論服務（Deploy）',prio:'Very high',pre:false}];
  // 同專案內的優先權搶佔：配額 q，已在跑的工作與新進工作；回傳被中斷的
  const RANK={'Very high':4,'High':3,'Low':1};
  const preempt=({q=4,running=[{t:'訓練 1',cat:'train',n:2},{t:'開發環境',cat:'build',n:2}],incoming={t:'新的推論服務',cat:'deploy',n:2}})=>{
    const cat=k=>CATS.find(c=>c.k===k);let free=q-running.reduce((s,w)=>s+w.n,0),victims=[];
    const order=running.filter(w=>cat(w.cat).pre&&RANK[cat(w.cat).prio]<RANK[cat(incoming.cat).prio]).sort((a,b)=>RANK[cat(a.cat).prio]-RANK[cat(b.cat).prio]);
    for(const w of order){if(free>=incoming.n)break;victims.push(w);free+=w.n}
    return {ok:free>=incoming.n,victims,free:free-(free>=incoming.n?incoming.n:0)}};
  // 各情境下排程功能的價值（本筆記的判斷）
  const VALUE=[['只跑推論服務',1,'推論長駐、不可中斷，只在配額內；用不到借用與回收'],['推論＋偶爾微調',2,'微調可中斷，能借用推論沒用到的卡'],['多個團隊的訓練',3,'借用、回收、排隊都是日常'],['跨多台主機的大型訓練',3,'還需要同時啟動與節點分群']];
  return {TOTAL,BASE,LATER,alloc,reclaim,CATS,preempt,VALUE};
})();
if(typeof module!=='undefined')module.exports=Core;
