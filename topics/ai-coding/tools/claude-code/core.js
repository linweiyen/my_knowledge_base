// core.js — Claude Code 的鷹架：使用者能動到多深（瀏覽器與 node 共用）
const Core=(()=>{
  // kind：soft＝軟規則（靠模型理解與遵循）；hard＝硬機制（由程式執行）
  const MECH=[
   {k:'claudemd',t:'CLAUDE.md',kind:'soft',what:'用自然語言寫的指示；模型讀了之後照著做',enforce:false},
   {k:'skill',t:'Skills',kind:'soft',what:'需要時才載入的作法說明；同樣靠模型遵循',enforce:false},
   {k:'perm',t:'settings.json 的權限規則',kind:'hard',what:'每一次工具呼叫都先檢查；被拒絕的規則會直接擋下',enforce:true},
   {k:'env',t:'環境變數',kind:'hard',what:'直接注入工作階段的執行環境',enforce:false},
   {k:'hook',t:'Hooks',kind:'hard',what:'在生命週期的事件上執行你的程式；可以阻擋或改寫工具呼叫',enforce:true},
   {k:'subagent',t:'Subagents',kind:'hard',what:'限定工具組、指定模型、獨立的系統提示；把工作交給它',enforce:true},
   {k:'mcp',t:'MCP 伺服器',kind:'hard',what:'新增真正的工具能力，接上外部服務',enforce:false},
   {k:'sdk',t:'Agent SDK',kind:'hard',what:'把同一套工具、迴圈與上下文管理當成函式庫，嵌進自己的程式',enforce:true}];
  // 一條禁止規則放在不同機制：obey＝模型這一次有沒有打算遵守
  const rule=(mech,obey)=>{const m=MECH.find(x=>x.k===mech);if(m.kind==='soft')return {m,happens:!obey,by:obey?'模型讀到指示並照做':'模型這一次沒有照做；沒有東西擋它',guaranteed:false};
    return {m,happens:false,by:obey?'模型沒有嘗試；就算嘗試也會被擋下':'模型嘗試了，被程式擋下',guaranteed:true}};
  const NEEDS=[{k:'conv',t:'教它這個專案的慣例與背景',pick:'claudemd',why:'寫成文字就好；每次工作階段都會載入'},{k:'proc',t:'某一類工作的標準作法，需要時才用',pick:'skill',why:'不佔平常的上下文；用到才載入'},{k:'never',t:'絕對不能執行某個指令或碰某個路徑',pick:'perm',why:'要「一定擋下」就不能靠模型自律'},{k:'auto',t:'每次改完檔案就自動跑格式化或測試',pick:'hook',why:'掛在事件上的程式，每次都會執行'},{k:'ext',t:'讓它能查公司內部的系統',pick:'mcp',why:'這是新增工具能力，不是給建議'},{k:'iso',t:'把一件大工作交出去，不要塞滿主對話',pick:'subagent',why:'有自己的上下文與受限的工具組'},{k:'embed',t:'把同樣的能力放進自己的應用程式',pick:'sdk',why:'以程式控制工具、權限與輸出'}];
  const count=()=>({soft:MECH.filter(m=>m.kind==='soft').length,hard:MECH.filter(m=>m.kind==='hard').length});
  return {MECH,rule,NEEDS,count};
})();
if(typeof module!=='undefined')module.exports=Core;
