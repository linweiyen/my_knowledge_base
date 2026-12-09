// core.js — VAST 架構導覽頁的數字與公式；瀏覽器與 node 共用（node core.js 可直接驗證）
// 架構事實取自 research.md 所列的官方文件；流量、延遲、容量、成本等數字皆為示範設定，不是實測。
const Core=(()=>{
  // 範例 A＝一次讀取、B＝一次寫入：經過的站
  const ITEMS=[
    {id:'A',name:'一次讀取',verb:'讀',stations:[['送出請求','主機說：我要某個檔案'],['櫃檯查帳本','CNode 到共享 SCM 查 metadata，找到資料放在哪幾顆 SSD'],['到倉庫取貨','CNode 經 NVMe fabric 直接從 SSD 讀資料塊'],['交回去','資料回傳主機'],['（沒有背景工作）','讀取不改任何東西']],buffer:false},
    {id:'B',name:'一次寫入',verb:'寫',stations:[['送出請求','主機說：把這段資料存起來'],['先放進保險箱','CNode 把資料寫到兩顆 SCM SSD 的寫入緩衝'],['登記帳本','更新 metadata，交易要嘛全做、要嘛不做'],['回覆「存好了」','此時資料已在兩顆 SCM 上，不是只在記憶體'],['背景整理','之後再縮減、編碼、搬到容量 flash，釋放緩衝']],buffer:true}];
  // 示範叢集：示範設定
  const DEMO={cnodeGBs:20, dboxGBs:60, fabricGBs:400, cnodes:4, dboxes:3};
  // 擴充模型：吞吐 = min(CNode 總能力, SSD 機箱總頻寬, fabric 上限)
  const throughput=(c,d)=>{const a=c*DEMO.cnodeGBs,b=d*DEMO.dboxGBs,f=DEMO.fabricGBs;const t=Math.min(a,b,f);return {t,a,b,f,bottleneck:t===f?'fabric':t===a?'cnode':'ssd'}};
  // 寫入緩衝模型（示範）：緩衝 100 單位；水位(t) = min(100, (rin − rout)·t)；穩態吞吐 = min(rin, rout)
  const BUF=100;
  const bufferLevel=(rin,rout,t)=>Math.max(0,Math.min(BUF,(rin-rout)*t));
  const fillTime=(rin,rout)=>rin>rout?BUF/(rin-rout):Infinity;
  const steady=(rin,rout)=>Math.min(rin,rout);
  // Erasure coding：D 個資料 + P 個校驗 → 額外負擔 = P/D；可承受 P 顆壞掉
  const EC=[{n:'VAST 白皮書例子',d:146,p:4},{n:'DBox-HA 配置',d:36,p:4},{n:'常見 RAID 6',d:8,p:2},{n:'三副本',d:1,p:2}];
  const overhead=(d,p)=>p/d;
  // 容量估算（示範比例）：可用 = raw × 縮減比 × (1 − EC) × (1 − 保留) ；保留 = metadata＋快照＋重建餘裕
  const CAP={meta:0.03,snap:0.10,rebuild:0.10};
  const usable=(raw,ratio,ecOverhead,reserve)=>raw*ratio*(1-ecOverhead/(1+ecOverhead))*(1-reserve);
  const naive=(raw,ratio)=>raw*ratio;
  // 多協定：傳統＝每種協定一份副本、每換一次協定搬一次；共享＝一份、零搬運
  const copies=(steps,shared)=>shared?{copies:1,moves:0}:{copies:steps,moves:steps-1};
  // 共享一切 vs shared-nothing：n 個節點，資料平均分散，命中本機的機率 1/n
  const forwardProb=n=>1-1/n;
  const f=x=>x;
  return {ITEMS,DEMO,throughput,BUF,bufferLevel,fillTime,steady,EC,overhead,CAP,usable,naive,copies,forwardProb,f};
})();
if(typeof module!=='undefined')module.exports=Core;
