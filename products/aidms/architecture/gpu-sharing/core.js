// core.js — GPU 共享：數字與規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // MIG 規格取自 NVIDIA MIG User Guide（Supported GPUs／Supported MIG Profiles）；ms＝記憶體切片數、cs＝運算切片數
  const GPUS={
   pro6000:{name:'RTX PRO 6000 Blackwell',mem:96,ms:4,cs:4,profiles:[{n:'1g.24gb',ms:1,cs:1,max:4},{n:'2g.48gb',ms:2,cs:2,max:2},{n:'4g.96gb',ms:4,cs:4,max:1}]},
   h100:{name:'H100',mem:80,ms:8,cs:7,profiles:[{n:'1g.10gb',ms:1,cs:1,max:7},{n:'1g.20gb',ms:2,cs:1,max:4},{n:'2g.20gb',ms:2,cs:2,max:3},{n:'3g.40gb',ms:4,cs:3,max:2},{n:'4g.40gb',ms:4,cs:4,max:1},{n:'7g.80gb',ms:8,cs:7,max:1}]},
   b200:{name:'B200',mem:180,ms:8,cs:7,profiles:[{n:'1g.23gb',ms:1,cs:1,max:7},{n:'1g.45gb',ms:2,cs:1,max:4},{n:'2g.45gb',ms:2,cs:2,max:3},{n:'3g.90gb',ms:4,cs:3,max:2},{n:'4g.90gb',ms:4,cs:4,max:1},{n:'7g.180gb',ms:8,cs:7,max:1}]}};
  const pmem=(g,p)=>g.mem*p.ms/g.ms;
  const MODES={whole:{t:'整卡獨占',s:'一個服務一張卡'},ts:{t:'時間切片',s:'輪流用，不設上限'},mps:{t:'MPS',s:'同時用，可設上限'},frac:{t:'記憶體分數',s:'排程器分配、驅動強制'},mig:{t:'MIG',s:'切成固定的小卡'}};
  // 各模式分得開什麼：y 分得開、p 部分、n 分不開
  const ISO={whole:{mem:'y',sm:'y',bw:'y',fault:'y',flex:'n'},ts:{mem:'n',sm:'n',bw:'n',fault:'n',flex:'y'},mps:{mem:'p',sm:'p',bw:'n',fault:'n',flex:'y'},frac:{mem:'p',sm:'n',bw:'n',fault:'n',flex:'y'},mig:{mem:'y',sm:'y',bw:'y',fault:'y',flex:'n'}};
  const ISOROW=[['mem','記憶體'],['sm','運算核心'],['bw','記憶體頻寬與快取'],['fault','故障範圍'],['flex','隨時調整大小']];
  const pick=(g,d)=>g.profiles.filter(p=>pmem(g,p)>=d).sort((a,b)=>a.ms-b.ms||a.cs-b.cs)[0]||null;
  // 塞進一張卡：demands 為各服務要的記憶體（GB）
  const pack=(mode,gk,demands)=>{const g=GPUS[gk],sum=demands.reduce((a,b)=>a+b,0);let alloc,fits,cards=1,note='';
    if(mode==='whole'){alloc=demands.map(d=>({d,got:g.mem,ok:d<=g.mem}));cards=demands.length;fits=demands.length<=1&&alloc.every(a=>a.ok);note='每個服務各佔一張卡'}
    else if(mode==='mig'){alloc=demands.map(d=>{const p=pick(g,d);return {d,got:p?pmem(g,p):0,prof:p,ok:!!p}});
      const ms=alloc.reduce((a,x)=>a+(x.prof?x.prof.ms:0),0),cs=alloc.reduce((a,x)=>a+(x.prof?x.prof.cs:0),0);fits=alloc.every(a=>a.ok)&&ms<=g.ms&&cs<=g.cs;
      if(!fits){ // 需要幾張卡：依序裝
        let c=1,m=0,s=0;alloc.forEach(a=>{if(!a.prof){c++;return}if(m+a.prof.ms>g.ms||s+a.prof.cs>g.cs){c++;m=0;s=0}m+=a.prof.ms;s+=a.prof.cs});cards=c}
      note='每個服務拿到不小於需求的最小切片'}
    else{alloc=demands.map(d=>({d,got:d,ok:true}));fits=sum<=g.mem;cards=Math.max(1,Math.ceil(sum/g.mem));note=mode==='ts'?'沒有上限，先佔先贏':'每個服務的上限等於它的需求'}
    const got=alloc.reduce((a,x)=>a+x.got,0);return {mode,g,alloc,sum,fits,cards,waste:mode==='whole'||mode==='mig'?got-sum:0,free:Math.max(0,g.mem*cards-(mode==='whole'||mode==='mig'?got:sum)),note}};
  // 超用情境：卡 96GB，A 上限 qa、B 上限 qb；A 先佔 ua，B 之後要 qb
  const OOM={mem:96,qa:36,qb:60};
  const over=(mode,ua)=>{const {mem,qa,qb}=OOM;
    if(mode==='ts')return {a:Math.min(ua,mem),aOOM:ua>mem,bGets:Math.max(0,Math.min(qb,mem-ua)),bOOM:mem-ua<qb,who:mem-ua<qb?'B':'—'};
    if(mode==='mig'){const g=GPUS.pro6000,pa=pick(g,qa),pb=pick(g,qb);return {a:Math.min(ua,pmem(g,pa)),aOOM:ua>pmem(g,pa),bGets:qb,bOOM:false,who:ua>pmem(g,pa)?'A':'—',pa,pb,oneCard:pa.ms+pb.ms<=g.ms}}
    return {a:Math.min(ua,qa),aOOM:ua>qa,bGets:qb,bOOM:false,who:ua>qa?'A':'—'}};
  // 大模型要幾張整卡
  const cardsFor=(gk,need)=>Math.ceil(need/GPUS[gk].mem);
  // 選哪一種：same 同一個信任邊界、hard 要硬體隔離、need 單一服務的記憶體、gk
  const choose=({same=true,hard=false,need=30,gk='pro6000'})=>{const g=GPUS[gk];
    if(need>g.mem)return {mode:'whole',t:`完整的卡 × ${cardsFor(gk,need)}`,why:'一張卡裝不下；跨卡要用完整的卡，切片不能合體。'};
    if(!same||hard){const p=pick(g,need);return p&&p.ms<g.ms?{mode:'mig',t:'MIG '+p.n,why:(same?'':'跨信任邊界，')+'需要硬體隔離；選不小於需求的最小切片。'}:{mode:'whole',t:'整卡獨占',why:'需要隔離，但需求大到只剩整張卡的規格。'}}
    return {mode:'mps',t:'MPS（或記憶體分數）',why:'同一個信任邊界內的小服務，彈性共享最划算。'}};
  const MPS={maxClients:48,uidRule:'同一個使用者身分',memEnv:'CUDA_MPS_PINNED_DEVICE_MEM_LIMIT',thrEnv:'CUDA_MPS_ACTIVE_THREAD_PERCENTAGE'};
  const SUPPORT=[['B300',288,7],['B200',180,7],['H100',80,7],['RTX PRO 6000 Blackwell',96,4],['RTX PRO 5000 Blackwell',48,2],['RTX PRO 4500 Blackwell',32,2]];
  return {GPUS,pmem,MODES,ISO,ISOROW,pick,pack,OOM,over,cardsFor,choose,MPS,SUPPORT};
})();
if(typeof module!=='undefined')module.exports=Core;
