"""導覽頁驗收：截圖、console error、版面、導覽鍵、模式切換。

用法：python _tools/step-guide/check.py <導覽頁.html> [截圖目錄]
需要 playwright（pip install playwright && playwright install chromium）。
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

if len(sys.argv) < 2:
    sys.exit(__doc__)
html = pathlib.Path(sys.argv[1]).resolve()
shots = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else html.parent / '_check')
shots.mkdir(exist_ok=True)
errors, problems = [], []
FIT = "(()=>{const s=document.querySelector('.scene'),f=document.querySelector('.fitbox');if(!s||!f)return null;const a=s.getBoundingClientRect(),b=f.getBoundingClientRect();return [b.left-a.left,b.top-a.top,a.right-b.right,a.bottom-b.bottom]})()"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900})
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errors.append('console.error: ' + m.text) if m.type == 'error' else None)
    pg.goto(html.as_uri()); pg.wait_for_timeout(600)
    n = pg.evaluate('STEPS.length'); pg.evaluate('setSpd(2)')
    for ex in ['A', 'B']:
        pg.evaluate(f"setEx('{ex}')"); pg.wait_for_timeout(300)
        for i in range(n):
            pg.evaluate(f"S.busy=false;S.step={i};render(0)"); pg.wait_for_timeout(2400 if ex == 'A' else 800)
            h = pg.evaluate("document.querySelector('#stage').clientHeight")
            if h < 640: problems.append(f'stage 高度 {h} < 640（步驟 {i+1}）')
            fit = pg.evaluate(FIT)
            if fit and min(fit) < -0.5: problems.append(f'溢出 步驟 {i+1} 範例 {ex} {fit}')
            if ex == 'A': pg.screenshot(path=str(shots / f'step{i+1:02d}.png'))
    for w, hh in [(1280, 640), (1000, 560), (760, 900)]:
        pg.set_viewport_size({'width': w, 'height': hh}); pg.wait_for_timeout(300)
        for i in range(n):
            pg.evaluate(f"S.busy=false;S.step={i};render(0)"); pg.wait_for_timeout(400)
            fit = pg.evaluate(FIT)
            if fit and min(fit) < -0.5: problems.append(f'小視窗 {w}x{hh} 溢出 步驟 {i+1} {fit}')
    pg.set_viewport_size({'width': 1440, 'height': 900})
    # 導覽鍵：只有 ← → PageUp/PageDown 與圓點換頁
    pg.evaluate("S.busy=false;S.step=0;render(0)"); pg.wait_for_timeout(400)
    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(700); s1 = pg.evaluate('S.step')
    pg.keyboard.press('Space'); pg.keyboard.press('Enter'); pg.mouse.click(700, 450); pg.mouse.wheel(0, 300); pg.wait_for_timeout(300); s2 = pg.evaluate('S.step')
    pg.keyboard.press('PageDown'); pg.wait_for_timeout(700); s3 = pg.evaluate('S.step')
    pg.keyboard.press('PageUp'); pg.wait_for_timeout(700); s4 = pg.evaluate('S.step')
    exp = [1, 1, min(2, n - 1), min(2, n - 1) - 1]
    if [s1, s2, s3, s4] != exp: problems.append(f'導覽鍵行為異常 {[s1, s2, s3, s4]}（預期 {exp}）')
    # 模式切換與章節同步
    pg.evaluate(f"S.busy=false;S.step={min(4, n-1)};render(0)"); pg.wait_for_timeout(500)
    pg.click('#drawerBtn'); pg.wait_for_timeout(300); pg.screenshot(path=str(shots / 'drawer.png')); pg.keyboard.press('Escape')
    pg.click('#modeseg button[data-mode="read"]'); pg.wait_for_timeout(1500)
    top = pg.evaluate("(()=>{const R=document.querySelector('#reading'),t=R.getBoundingClientRect().top;return [...R.querySelectorAll('.rsec')].map(x=>x.getBoundingClientRect().top-t).findIndex(v=>v>=-5)+1})()")
    if top != min(5, n): problems.append(f'閱讀模式未捲到目前章節（在第 {top} 節）')
    pg.screenshot(path=str(shots / 'reading.png'))
    pg.click('#modeseg button[data-mode="guide"]'); pg.wait_for_timeout(700)
    pg.click('#aboutBtn'); pg.wait_for_timeout(300); pg.screenshot(path=str(shots / 'about.png')); pg.keyboard.press('Escape')
    b.close()
text = html.read_text(encoding='utf-8')
for bad in ['} style="', '教材', '教學', '課堂', '老師', '學生']:
    if bad in text: problems.append(f'grep：出現「{bad}」')
print('截圖：', shots)
print('ERRORS:', errors or '無')
print('PROBLEMS:', problems or '無')
sys.exit(1 if errors or problems else 0)
