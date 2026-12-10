// core.js — 驗證微調後的 LLM：雙層評估的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  // 示範案件：標準答案是三條法規；候選清單五條（後兩條是不該出現的）
  const LAWS=['公平交易法 §19','個人資料保護法 §27','消費者保護法 §7','刑法 §339','民法 §184'],TRUTH=[0,1,2];
  const prf=(pred,truth=TRUTH)=>{const tp=pred.filter(i=>truth.includes(i)).length,fp=pred.length-tp,fn=truth.length-tp,p=pred.length?tp/pred.length:0,r=truth.length?tp/truth.length:0,f=p+r?2*p*r/(p+r):0;return {tp,fp,fn,p,r,f,missed:truth.filter(i=>!pred.includes(i)),extra:pred.filter(i=>!truth.includes(i))}};
  // Macro 與 Micro：案件一只有 1 條（模型答對）；案件二有 n2 條，模型答對 hit 條、另外多講 extra 條
  const agg=({n2=10,hit=4,extra=2}={})=>{const c1={tp:1,fp:0,fn:0},c2={tp:Math.min(hit,n2),fp:extra,fn:n2-Math.min(hit,n2)},f=c=>{const p=c.tp+c.fp?c.tp/(c.tp+c.fp):0,r=c.tp+c.fn?c.tp/(c.tp+c.fn):0;return p+r?2*p*r/(p+r):0},f1=f(c1),f2=f(c2),macro=(f1+f2)/2,micro=f({tp:c1.tp+c2.tp,fp:c1.fp+c2.fp,fn:c1.fn+c2.fn});return {f1,f2,macro,micro,gap:macro-micro}};
  // 四種模型輸出：結論對不對 × 推理好不好。setup：leak＝評審看得到標準答案；blind＝雙層、評審看不到
  const SAMPLES=[{k:'gg',t:'結論對、推理紮實',ans:true,rea:true},{k:'gb',t:'結論碰巧對、推理薄弱',ans:true,rea:false},{k:'bg',t:'推理合理、漏了一條法規',ans:false,rea:true},{k:'bb',t:'結論錯、推理也錯',ans:false,rea:false}];
  const verdict=(setup,s)=>setup==='leak'?{one:s.ans?'通過':'不通過',sees:s.ans===s.rea&&s.ans?'ok':(s.ans!==s.rea?'blind-spot':'ok'),detail:'評審看過答案：像答案的就判對'}:{a:s.ans?'通過':'不通過',b:s.rea?'通過':'不通過',sees:'ok',detail:'程式比結論；評審只看案件與推理'};
  const blindSpots=setup=>SAMPLES.filter(s=>verdict(setup,s).sees==='blind-spot').length;
  // 評審與人的一致程度：四格
  const agree=({pp=12,ff=4,pf=2,fp=2}={})=>{const n=pp+ff+pf+fp;if(!n)return {n:0,po:0,kappa:0,ok:false};const po=(pp+ff)/n,jp=(pp+pf)/n,hp=(pp+fp)/n,pe=jp*hp+(1-jp)*(1-hp),kappa=pe===1?0:(po-pe)/(1-pe);return {n,po,pe,kappa,ok:po>=0.7,trap:po>=0.7&&kappa<0.4}};
  const DESIGN=[['只用通過／不通過','1 到 5 分的評審會集中在中間；二選一強迫做出判斷'],['一定要引用證據','沒有引用原文的「通過」只是感覺'],['明寫「不要猜正確答案」','模型很容易把評審變成猜答案'],['評估項目三到五項','太多會分散注意力'],['只輸出 JSON','方便程式讀；溫度設為 0 提高穩定度']];
  const CARE=[['留出沒看過的測試集','微調用過的案件不能拿來測；100 件裡至少留 20 到 30 件'],['評審用不同家的模型','同一個底的模型會偏好和自己風格相似的輸出'],['同一件跑三次','取多數決；三次不一致的拉出來人工複核'],['用人校準','先讓專家評 10 到 20 件；評審與人的一致程度低於七成，就要改評估準則']];
  return {LAWS,TRUTH,prf,agg,SAMPLES,verdict,blindSpots,agree,DESIGN,CARE};
})();
if(typeof module!=='undefined')module.exports=Core;
