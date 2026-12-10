// core.js — B300 vs RTX PRO 6000 Blackwell（各 8 張）：規格、價格與選型規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const M={b300:{name:'B300 × 8',short:'B300',n:8,mem:288,price:650000,powerW:1100,link:'NVLink 5，經 NVSwitch',rt:0,mig:7,platform:'Blackwell Ultra，HGX（SXM 模組）',memType:'HBM3e'},
           pro:{name:'RTX PRO 6000 × 8',short:'Pro 6000',n:8,mem:96,price:220000,powerW:600,link:'沒有 NVLink，靠 PCIe',rt:188,mig:4,platform:'Blackwell，PCIe 介面卡',memType:'GDDR7（ECC）',bwGB:1597}};
  const total=k=>M[k].n*M[k].mem;
  const money={save:M.b300.price-M.pro.price,get savePct(){return this.save/M.b300.price},ratio:M.b300.price/M.pro.price,breakeven:M.pro.price/M.b300.price};
  // 划不划算：speed＝B300 的吞吐量是 Pro 6000 的幾倍；回傳每單位吞吐量的價格
  const value=({speed=2.85,pb=M.b300.price,pp=M.pro.price}={})=>{const cb=pb/speed,cp=pp,be=pb/pp;return {cb,cp,be,win:Math.abs(speed-be)<0.005?'tie':speed>be?'b300':'pro',adv:speed>be?1-cb/cp:1-cp/cb}};
  // 公開的一組對照（原報告引用；單一視覺語言模型，僅供方向參考）
  const BENCH=[[1,71,203],[64,685,2396],[256,622,2792]].map(r=>({conc:r[0],pro:r[1],b300:r[2],x:r[2]/r[1]}));
  // 模型放不放得下：params 十億；bytes 每參數位元組；多留 20%
  const fit=({params=70,bytes=2}={})=>{const need=params*bytes*1.2,f=k=>{const c=Math.ceil(need/M[k].mem);return {cards:c,fits:c<=M[k].n,one:c<=1,cross:c>1&&c<=M[k].n}};return {need,b300:f('b300'),pro:f('pro')}};
  const WORK=[{k:'pretrain',t:'從零訓練大型語言模型',pick:'b300',why:'需要大量記憶體與高速的 GPU 互連'},{k:'fullft',t:'大型模型全參數訓練或大幅微調',pick:'b300',why:'權重之外還有梯度與最佳化器的狀態，容量壓力很大'},{k:'lora',t:'70 億到 320 億參數的 LoRA 微調',pick:'pro',why:'單卡 96 GB 已有實用的空間；8 張卡可以分給不同實驗'},{k:'rag',t:'RAG、企業問答、文件摘要、向量化',pick:'pro',why:'多數工作可以拆成各自獨立的服務，不太需要跨卡'},{k:'serve',t:'高併發的大型模型服務',pick:'b300',why:'模型愈大、同時使用者愈多，記憶體與互連的優勢愈明顯'},{k:'sim',t:'Omniverse／Isaac Sim／工廠 3D 模擬',pick:'pro',why:'有光線追蹤核心；B300 沒有'}];
  return {M,total,money,value,BENCH,fit,WORK};
})();
if(typeof module!=='undefined')module.exports=Core;
