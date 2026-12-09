"""research.md → index.html（與 products/vast-data/architecture/build.py 相同版型；需要 pip install markdown）。"""
import pathlib, re, markdown
root = pathlib.Path(__file__).parent
md = (root / 'research.md').read_text(encoding='utf-8')
fm = re.match(r'(?s)\A---\r?\n(.*?)\r?\n---\r?\n', md)
meta = dict(re.findall(r'^(\w+):\s*(.*)$', fm.group(1), re.M)) if fm else {}
body = md[fm.end():] if fm else md
html = markdown.markdown(body, extensions=['tables'])
style = "body{margin:0;background:#f4f7fb;color:#172033;font-family:Segoe UI,Microsoft JhengHei,sans-serif;line-height:1.85}main{max-width:1180px;margin:30px auto;padding:32px;background:white;border-radius:18px}h1,h2{line-height:1.4}h2{margin-top:2.2em;border-bottom:1px solid #dde4ef;padding-bottom:10px}a{color:#1756b9}table{width:100%;border-collapse:collapse;font-size:.9rem;display:block;overflow-x:auto}td,th{border:1px solid #dce3ee;padding:8px 10px;text-align:left;vertical-align:top}th{background:#eef4fc;white-space:nowrap}tr td:first-child{white-space:nowrap;font-weight:600}pre{overflow:auto;background:#eef3fa;padding:20px;border-radius:10px}nav{font-size:.9rem}.meta{color:#64748b;font-size:.88rem;margin:-6px 0 18px}@media(max-width:700px){main{margin:0;padding:20px;border-radius:0}}"
nav = '<nav><a href="../../../../index.html">知識庫首頁</a> · <a href="research.md">Markdown 原文</a> · <a href="../../requirements/storage-access/index.html">共享儲存存取</a> · <a href="../../requirements/inference-deploy/index.html">一鍵部署推論服務</a></nav>'
metaline = f'<p class="meta">建立 {meta.get("created","")}・更新 {meta.get("updated","")}・status: {meta.get("status","")}・verified: {meta.get("verified","")}</p>'
html = re.sub(r'(</h1>)', r'\1' + metaline, html, count=1)

# 比較表篩選：找出表頭含「優勢」與「必要性」的表格，加上篩選列
style += ".flt{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:14px 0 8px;font-size:.88rem}.flt .lbl{color:#64748b;margin-right:2px}.flt button{font:inherit;font-size:.82rem;padding:4px 10px;border:1px solid #cfd8e6;border-radius:999px;background:#fff;color:#334155;cursor:pointer}.flt button.on{background:#172033;color:#fff;border-color:#172033}.flt .cnt{color:#64748b;margin-left:auto}tr.sec td{background:#f6f8fc}tr.hide{display:none}"
script = """<script>(function(){
document.querySelectorAll('table').forEach(function(t){
  var ths=[].map.call(t.querySelectorAll('thead th'),function(x){return x.textContent.trim()});
  var ia=ths.findIndex(function(x){return x.indexOf('優勢')>-1});
  var necCols=[];ths.forEach(function(x,k){if(x.indexOf('必要性')>-1)necCols.push({i:k,label:x,state:{}});});
  if(ia<0||!necCols.length)return;
  var rows=[].slice.call(t.querySelectorAll('tbody tr'));
  rows.forEach(function(r){var c=r.children;if(c.length&&[].slice.call(c,1).every(function(x){return !x.textContent.trim()}))r.classList.add('sec');});
  var adv=['Run:ai','AIDMS','相當','皆無'],nec=['高','中','低'];var sa={};
  var bar=document.createElement('div');bar.className='flt';
  function grp(label,items,state){var l=document.createElement('span');l.className='lbl';l.textContent=label;bar.appendChild(l);
    items.forEach(function(v){var b=document.createElement('button');b.textContent=v;b.onclick=function(){state[v]=!state[v];b.classList.toggle('on',!!state[v]);run();};bar.appendChild(b);});
    var sp=document.createElement('span');sp.style.width='10px';bar.appendChild(sp);}
  grp('優勢：',adv,sa);necCols.forEach(function(c){grp(c.label+'：',nec,c.state);});
  var cnt=document.createElement('span');cnt.className='cnt';bar.appendChild(cnt);
  function run(){var A=adv.filter(function(v){return sa[v]}),any=A.length>0,shown=0,total=0,lastSec=null,secHas=false;
    var N=necCols.map(function(c){var sel=nec.filter(function(v){return c.state[v]});if(sel.length)any=true;return sel;});
    rows.forEach(function(r){if(r.classList.contains('sec')){if(lastSec)lastSec.classList.toggle('hide',!secHas);lastSec=r;secHas=false;return;}
      total++;var ta=r.children[ia].textContent;
      var ok=!A.length||A.some(function(v){return ta.indexOf(v)>-1});
      necCols.forEach(function(c,k){if(!ok||!N[k].length)return;var tn=(r.children[c.i]||{textContent:''}).textContent.trim();ok=N[k].some(function(v){return tn.charAt(0)===v});});
      r.classList.toggle('hide',!ok);if(ok){shown++;secHas=true;}});
    if(lastSec)lastSec.classList.toggle('hide',!secHas);
    cnt.textContent=any?('顯示 '+shown+' / '+total+' 列'):(total+' 列');}
  t.parentNode.insertBefore(bar,t);run();
});})();</script>"""

out = f'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{meta.get("title","開源 Run:ai 與 AIDMS 的取代策略")}</title><style>{style}</style></head><body><main>{nav}{html}</main>{script}</body></html>'
(root / 'index.html').write_text(out, encoding='utf-8')
print('built index.html', len(out))
