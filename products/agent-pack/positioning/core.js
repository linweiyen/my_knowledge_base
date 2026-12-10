// core.js — 產品定位討論稿：三個方向與四個決定的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const DIR=[{k:'personal',t:'個人 AI 助理工作站',user:'專業工作者、研究人員',job:'整理資料、研究、產出文件、執行例行任務',value:'買回來就能用自己的 AI 助理',focus:'容易開始、任務成果有用、日常體驗順暢',ask:'第一位使用者是誰？他每天最需要助理協助的三件事是什麼？',line:'為專業工作者提供可在單機使用的 AI 助理工作站，協助完成研究、資料整理與文件產出。'},
             {k:'dept',t:'企業部門的 AI Agent 套件',user:'中小企業、部門主管及 IT',job:'在內部導入 Agent，協助團隊處理工作',value:'容易部署、資料可控、有人維護',focus:'導入便利、資料使用範圍可控、後續維護服務',ask:'誰付錢、誰使用、誰管理？先落在哪一個部門工作情境？',line:'為中小企業與企業部門提供可安裝在單機上的 AI Agent 套件，降低導入與維護門檻，協助團隊處理日常工作。'},
             {k:'tool',t:'Agent 部署與管理工具',user:'工程師、系統整合商',job:'快速安裝、設定與維護不同 Agent',value:'減少部署與維運時間',focus:'技術彈性、整合效率、部署維運所需的時間',ask:'要支援哪些 Agent？目標客戶目前最耗時的導入與維護步驟是什麼？',line:'為工程師與系統整合商提供單機 Agent 部署與管理工具，縮短安裝、設定及日常維護時間。'}];
  // 四個決定；每個選項指向它最支持的方向（可多個）
  const Q=[{k:'who',t:'第一批客戶',q:'誰使用、誰付錢、誰負責管理？',opts:[['self','同一個人：自己買、自己用',['personal']],['split','部門付錢、同仁使用、IT 管理',['dept']],['si','工程師或整合商，裝好交給別人',['tool']]]},
           {k:'job',t:'第一個要解決的工作',q:'哪一至三個具體工作最需要改善？',opts:[['doc','研究、整理資料、產出文件',['personal']],['team','團隊的日常工作流程',['dept']],['ops','安裝、設定、維護 Agent 本身',['tool']]]},
           {k:'why',t:'為什麼需要單機設備',q:'資料留在內部、持續執行、成本，還是隨硬體交付？',opts:[['data','資料要留在內部',['dept']],['always','要持續執行任務',['personal','dept']],['bundle','隨硬體交付比較方便',['dept','tool']]]},
           {k:'what',t:'客戶買到什麼',q:'軟體、預裝工作站，還是含安裝維護的完整方案？',opts:[['sw','軟體',['tool']],['box','預裝好的工作站',['personal','dept']],['full','含安裝與維護的完整方案',['dept']]]}];
  const match=ans=>{const sc={personal:0,dept:0,tool:0};Q.forEach(q=>{const o=q.opts.find(o=>o[0]===ans[q.k]);if(o)o[2].forEach(d=>sc[d]+=1/o[2].length)});const ord=Object.entries(sc).sort((a,b)=>b[1]-a[1]),top=ord[0],clear=top[1]-ord[1][1]>=1;
    return {sc,top:top[0],clear,tie:!clear,dir:DIR.find(d=>d.k===top[0])}};
  const TIMELINE=[['2026-10-21','定位討論稿','三個候選方向；建議先以「企業部門的 AI Agent 套件」作為討論假設（未核定）'],['2026-10-22','決策','預整合 Agent 以驗證過的 image 提供'],['2026-10-28','啟動會議','第一版收斂為 TUI 模型啟動器＋Flowise，不含任何 Agent'],['2026-11-03','改名','第一版對外名稱定為 RTX Software Pack 2.0；「Agent Pack」留給日後加入 Agent 的版本']];
  return {DIR,Q,match,TIMELINE};
})();
if(typeof module!=='undefined')module.exports=Core;
