// core.js — HGX B300 × AIDMS：規格、分配與模型大小的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const HW={gpus:8,memGB:288,get totalGB(){return this.gpus*this.memGB},nvlink:'1.8 TB/s',nics:8,nicSpeed:'800 Gb/s',tdpW:1100};   // Supermicro HGX B300 8-GPU 系統的公開規格
  const QUESTIONS=['團隊怎麼快速拿到可用的模型與環境？','多個專案怎麼分用 GPU？','模型的版本與服務由誰管理？','從一台變多台之後，管理方式會不會變？'];
  // AIDMS 對應的能力；st：have＝現有、plan＝規劃中
  const CAPS=[['預載模型','預載以 vLLM 執行的常用模型','have'],['自行封裝與匯入','使用者可匯入自己的模型與映像','have'],['模型版本','辨識與管理模型版本','have'],['介面啟動、API 提供','在介面上啟動模型服務，以 API 位址提供','have'],['以專案分配 GPU','依使用者與專案配置 GPU','have'],['多節點管理','多台主機集中管理','have'],['GPU 排程（排隊、搶占）','資源不足時自動排隊或讓出','none']];
  // 分配：demands 每個專案要的 GPU 數（可為小數，表示共享）；pool＝節點數×8；share＝是否允許一張卡切給多個專案
  const alloc=(demands,{nodes=1,share=false}={})=>{const pool=nodes*HW.gpus;let left=pool;const rows=demands.map((d,i)=>{const need=share?d:Math.ceil(d),got=need<=left+1e-9?need:0;left-=got;return {i,want:d,need,got,ok:got>0||need===0}});
    return {pool,rows,used:pool-left,left,waiting:rows.filter(r=>!r.ok).length,wasted:rows.reduce((s,r)=>s+(r.ok?r.need-r.want:0),0)}};
  // 模型要幾張卡：params 十億參數；bytes 每個參數的位元組（16 位元＝2、8 位元＝1、4 位元＝0.5）；overhead 額外比例（執行時的快取等）
  const fit=({params=70,bytes=2,overhead=0.2}={})=>{const w=params*bytes,need=w*(1+overhead),cards=Math.ceil(need/HW.memGB);return {weightsGB:w,needGB:need,cards,fitsOne:cards<=1,fitsBox:cards<=HW.gpus,leftGB:cards*HW.memGB-need}};
  return {HW,QUESTIONS,CAPS,alloc,fit};
})();
if(typeof module!=='undefined')module.exports=Core;
