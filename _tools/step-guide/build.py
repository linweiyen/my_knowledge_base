"""把 core.js 與 notes.js 內嵌進 guide.src.html，產生單一自含的導覽頁。

用法：python _tools/step-guide/build.py <研究目錄> <輸出檔名.html>
研究目錄內需有 guide.src.html、core.js、notes.js。
"""
import pathlib, sys

if len(sys.argv) != 3:
    sys.exit(__doc__)
folder = pathlib.Path(sys.argv[1])
out = folder / sys.argv[2]
src = (folder / 'guide.src.html').read_text(encoding='utf-8')
core = (folder / 'core.js').read_text(encoding='utf-8')
notes = (folder / 'notes.js').read_text(encoding='utf-8')
assert '/*CORE*/' in src and '/*NOTES*/' in src, 'guide.src.html 缺少 /*CORE*/ 或 /*NOTES*/ 標記'
html = src.replace('/*CORE*/', core, 1).replace('/*NOTES*/', notes, 1)
assert '} style="' not in html, '發現重複的 style 屬性（} style="）'
for bad in ['教材', '教學', '課堂']:
    assert bad not in html, f'用語檢查：出現「{bad}」'
out.write_text(html, encoding='utf-8')
print('built', out, len(html), 'bytes')
