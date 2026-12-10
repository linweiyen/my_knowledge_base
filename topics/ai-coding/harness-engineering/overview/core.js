// core.js — AI Harness Engineering：層級、簡報檢查、上下文預算與完成判定的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const LEVELS=[['Prompt Engineering','怎麼把指令寫清楚？','系統提示、使用者提示、範例','格式跑掉、理解錯任務、回覆空泛'],['Task Briefing','任務本身說清楚了嗎？','背景、目標、限制、輸入、完成定義','做了看似合理、但不是你要的事'],['Context Engineering','這一回合模型該看到哪些資訊？','整理好的上下文、檢索片段、工具定義、歷史摘要','拿錯資料、漏資料、塞爆、被舊資訊誤導'],['Harness Engineering','整個 agent 怎麼安全、可驗證地執行？','流程控制、工具閘道、政策、驗證器、追蹤紀錄','提早宣告完成、亂呼叫工具、無法追查、權限外洩']];
  // 一次模型呼叫裡，應用程式能控制的五個槓桿
  const LEVERS=[['角色與自訂指示','定義角色、語氣、長期偏好與高層規則'],['可用的工具','能呼叫哪些工具、參數格式與風險邊界'],['檢索／資料庫連接','怎麼取得外部知識與企業文件'],['使用者提交的資料','上傳的檔案、圖片、表格、程式碼'],['你的提示','最後一層：這一次要完成的事']];
  // 任務簡報五項＋觀測；fail＝缺了它的常見訊號
  const BRIEF=[{k:'bg',t:'背景',q:'模型知道任務的來龍去脈與資料範圍嗎？',fail:'回覆空泛、忽略公司的脈絡'},{k:'goal',t:'目標',q:'這次的任務能用一句話說清楚嗎？',fail:'模型自己擴大任務範圍'},{k:'cons',t:'限制',q:'哪些格式、安全、權限的規則不能違反？',fail:'格式跑掉、越權呼叫工具'},{k:'res',t:'資源',q:'可以用哪些文件、工具、API？',fail:'檢索錯誤、工具太多、資料被污染'},{k:'done',t:'完成定義',q:'什麼外部條件成立才算完成？',fail:'模型提早宣告成功'}];
  const brief=have=>{const miss=BRIEF.filter(b=>!have.includes(b.k));return {miss,n:BRIEF.length-miss.length,ready:miss.length===0,signals:miss.map(m=>m.fail)}};
  // 上下文預算（單位：千 token，示意）
  const budget=({win=200,sys=4,tools=12,hist=60,rag=40,files=30,reserve=16}={})=>{const parts=[['系統指示',sys],['工具定義',tools],['對話歷史',hist],['檢索結果',rag],['附件',files]],used=parts.reduce((s,p)=>s+p[1],0),room=win-reserve,over=Math.max(0,used-room);
    return {parts,used,room,over,fits:over===0,fill:used/room,biggest:parts.slice().sort((a,b)=>b[1]-a[1])[0][0]}};
  // 完成判定：模型自稱完成＋外部檢查
  const CHECKS=[['test','測試通過'],['schema','輸出格式驗證通過'],['ground','內容有依據（引用得到來源）'],['human','需要人確認的部分已確認']];
  const done=({claim=true,ok={},need=['test','schema']}={})=>{const failed=need.filter(k=>!ok[k]);return {claim,failed,naive:claim,real:claim&&failed.length===0,gap:claim&&failed.length>0}};
  const CASES=[['OpenAI Codex','「harness engineering」一詞的代表文章：工程師的工作從寫每一行程式，轉成設計環境、說明意圖、建立回饋迴圈','已核對'],['Spotify 的背景程式代理','讓使用者手動挑上下文容易失敗；改以更好的上下文工程、驗證迴圈與沙箱','未重查'],['Air India 的客服助理','把檢索、資料庫、API、安全與升級流程整合成完整的系統','未重查'],['先整理上下文、再交給推理模型','讓一個專門的程序先整理大量文件或程式庫','未重查']];
  return {LEVELS,LEVERS,BRIEF,brief,budget,CHECKS,done,CASES};
})();
if(typeof module!=='undefined')module.exports=Core;
