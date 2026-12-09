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
out = f'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{meta.get("title","開源 Run:ai 與 AIDMS 的取代策略")}</title><style>{style}</style></head><body><main>{nav}{html}</main></body></html>'
(root / 'index.html').write_text(out, encoding='utf-8')
print('built index.html', len(out))
