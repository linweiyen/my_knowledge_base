// core.js — Backend.AI vs AIDMS：比較表與需求評分的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // v：y＝有、p＝部分、n＝沒有。old＝原表（先前的看法）；now＝2026-12-11 重新核對後。why＝改動原因（沒改則為空）
  const ROWS=[
   {k:'cluster',t:'多節點 GPU 叢集管理',layer:'infra',bk:{old:['y','核心能力'],now:['y','核心能力']},ai:{old:['y','2.0 朝多節點發展'],now:['y','2.0 為 Kubernetes 多節點']},why:''},
   {k:'container',t:'容器執行環境',layer:'infra',bk:{old:['y','以容器工作階段為核心'],now:['y','以容器工作階段為核心']},ai:{old:['y','1.0 Docker；2.0 Kubernetes'],now:['y','1.0 Docker；2.0 Kubernetes']},why:''},
   {k:'sched',t:'GPU 排程',layer:'infra',bk:{old:['y','強項：工作排程'],now:['y','強項：工作排程']},ai:{old:['p','發展中'],now:['n','目前沒有排程']},why:'產品方確認 AIDMS 目前沒有排程'},
   {k:'fgpu',added:1,t:'把一張 GPU 切給多人',layer:'infra',bk:{old:['y','GPU 虛擬化'],now:['y','GPU 虛擬化']},ai:{old:['p','—'],now:['p','使用 MPS']},why:'原表沒有這一列；補上'},
   {k:'notebook',t:'互動式開發環境',layer:'infra',bk:{old:['y','Jupyter、VS Code 等'],now:['y','Jupyter、VS Code 等']},ai:{old:['p','可整合'],now:['p','Instance job 提供可操作的環境']},why:''},
   {k:'store',t:'模型庫',layer:'platform',bk:{old:['n','非核心；模型自備'],now:['p','有 Model Store']},ai:{old:['y','模型庫、下載、管理'],now:['y','模型庫、匯入、版本']},why:'Backend.AI 的文件有 Model Store'},
   {k:'deploy',t:'在介面上啟動模型服務',layer:'platform',bk:{old:['n','非核心；多由使用者自行處理'],now:['y','服務啟動器，可選 vLLM 或 SGLang']},ai:{old:['y','選模型後部署'],now:['y','LLM job，視覺化設定']},why:'Backend.AI 的文件有 Serving 頁面與服務啟動器'},
   {k:'llm',t:'LLM 服務管理',layer:'platform',bk:{old:['p','以執行環境為主'],now:['y','模型服務、版本（revision）']},ai:{old:['y','推論與服務化管理'],now:['y','推論與服務化管理']},why:'同上'},
   {k:'cv',t:'電腦視覺訓練流程',layer:'platform',bk:{old:['n','沒有產品化的流程'],now:['n','沒有產品化的流程']},ai:{old:['y','1.0 已有；2.0 規劃'],now:['p','1.0 已有；2.0 原訂 2026/11，是否釋出未確認']},why:'2.0 的 CV 功能是規劃項目'},
   {k:'dataset',t:'資料集管理',layer:'platform',bk:{old:['n','管理儲存，不是資料集生命週期'],now:['n','管理儲存資料夾']},ai:{old:['y','資料集與版本'],now:['y','資料集與版本']},why:''},
   {k:'train',t:'訓練流程',layer:'platform',bk:{old:['p','使用者自建'],now:['p','使用者自建；另有流程工具（FastTrack）']},ai:{old:['y','產品化'],now:['p','1.0 CV 訓練；2.0 規劃中']},why:'2.0 的訓練功能是規劃項目'},
   {k:'scenario',added:1,t:'應用情境一鍵部署（RAG、MCP 等）',layer:'platform',bk:{old:['n','—'],now:['n','未見對應功能']},ai:{old:['y','—'],now:['y','2.0 支援']},why:'原表沒有這一列；補上'}];
  const VAL={y:1,p:.5,n:0};
  const rows=ver=>ROWS.filter(r=>ver==='now'||!r.added);
  const count=(ver)=>{const c={bk:{y:0,p:0,n:0},ai:{y:0,p:0,n:0}};rows(ver).forEach(r=>{c.bk[r.bk[ver][0]]++;c.ai[r.ai[ver][0]]++});return c};
  const changed=()=>ROWS.filter(r=>r.why);
  // 需求評分：needs＝被勾選的列代號
  const score=(needs,ver)=>{const rs=rows(ver).filter(r=>needs.includes(r.k)),bk=rs.reduce((s,r)=>s+VAL[r.bk[ver][0]],0),ai=rs.reduce((s,r)=>s+VAL[r.ai[ver][0]],0);return {n:rs.length,bk,ai,lead:rs.length===0?'none':Math.abs(bk-ai)<0.25?'tie':bk>ai?'bk':'ai',gapsBk:rs.filter(r=>r.bk[ver][0]==='n').map(r=>r.t),gapsAi:rs.filter(r=>r.ai[ver][0]==='n').map(r=>r.t)}};
  return {ROWS,rows,VAL,count,changed,score};
})();
if(typeof module!=='undefined')module.exports=Core;
