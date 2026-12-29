"""Browser smoke and output checks. Run: python -m pip install playwright Pillow PyMuPDF; playwright install chromium; python tests/smoke_tools.py"""
import contextlib, http.server, os, pathlib, tempfile, threading, time
from PIL import Image, ImageDraw
import fitz
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1] / 'dist'

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

def serve():
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), lambda *a, **kw: QuietHandler(*a, directory=str(ROOT), **kw))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

def wait_js(page, expression, arg=None, timeout=30000):
    # Direct evaluation is CDP/Playwright test instrumentation. Do not disable the site's CSP.
    deadline=time.monotonic()+timeout/1000
    while time.monotonic()<deadline:
        if page.evaluate(expression,arg): return
        time.sleep(0.05)
    raise AssertionError(f'Timed out waiting for: {expression}')

def fixtures(d):
    photo = Image.effect_noise((900, 1200), 50).convert('RGB')
    exif = Image.Exif(); exif[270] = 'Synthetic test portrait'; exif[315] = 'Test author'
    photo.save(d/'photo.jpg', quality=96, exif=exif)
    sig = Image.new('RGB', (700, 260), 'white')
    draw = ImageDraw.Draw(sig); draw.line([(80,190),(150,70),(210,145),(270,90),(350,180),(530,110)], fill='#173080', width=10)
    sig.save(d/'signature.png')
    scan = Image.new('RGB', (800, 1000), '#30343c')
    draw = ImageDraw.Draw(scan); draw.polygon([(145,110),(690,165),(650,860),(100,830)], fill='#f8f8ef')
    for i in range(8): draw.line([(180,240+i*55),(570,260+i*55)], fill='#555555', width=5)
    scan.save(d/'scan.png')
    doc=fitz.open()
    for i in range(2):
        p=doc.new_page(); p.insert_text((50,70),f'Utility Desk selectable sample page {i+1}')
        p.insert_image(fitz.Rect(30,120,530,770),filename=str(d/'photo.jpg'))
    doc.set_metadata({'title':'Synthetic sample','author':'Test author'})
    doc.save(d/'sample.pdf',deflate=False)
    doc.close()
    return photo

def main():
    server=serve()
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        d=pathlib.Path(tmp); fixtures(d)
        executable=os.environ.get('CHROMIUM_EXECUTABLE')
        browser=pw.chromium.launch(headless=True,executable_path=executable, args=['--no-sandbox'])
        context=browser.new_context(accept_downloads=True)
        page=context.new_page()
        errors=[]; remote=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: remote.append(r.url) if not r.url.startswith(('http://127.0.0.1:','blob:','data:')) else None)
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_selector('[data-tool="passport"]')
        def open_tool(id):
            if page.locator('#dialog').evaluate('(d)=>d.open'):
                page.locator('#close').click();wait_js(page,"!document.querySelector('#dialog').open && !document.querySelector('#body').children.length")
            page.evaluate("(id)=>openTool(id)",id)
        def select_file(id,name):
            page.locator('#'+id).set_input_files(str(d/name))
        def val(id,value): page.locator('#'+id).fill(str(value))
        def choose(id,value): page.locator('#'+id).select_option(value)
        def wait_text(id,text):
            wait_js(page,"([id,t])=>document.querySelector('#'+id)?.textContent.includes(t)",[id,text])
        def run_and_download(id,name):
            page.locator('#'+id).click()
            page.wait_for_selector('#results a[download]',timeout=90000)
            with page.expect_download() as dl:
                page.locator('#results a[download]').first.click()
            dest=d/name;dl.value.save_as(str(dest));return dest
        # Passport physical dimensions, exact DPI metadata, multi-sheet preview and download.
        open_tool('passport');select_file('sourceFile','photo.jpg');wait_text('photoSheetInfo','sheet(s)')
        wait_js(page,"document.querySelector('#photoPlaceholder').hidden")
        val('photoMaxKb',80);val('copies',12);val('photoGap',4);wait_text('photoSheetInfo','sheet(s)')
        out=run_and_download('photoSave','passport.jpg')
        with Image.open(out) as im:
            assert im.size==(413,531), im.size
            assert im.info.get('dpi')==(300,300),im.info
        assert out.stat().st_size<=80*1024
        sheet=run_and_download('photoSheet','sheet.pdf')
        doc=fitz.open(sheet)
        assert len(doc)>1 and abs(doc[0].rect.width-288)<1
        doc.close()
        print('PASS passport dimensions, DPI, KB limit and print PDF',flush=True)
        # Signature preview and real transparent output.
        open_tool('signature');select_file('sigFile','signature.png')
        wait_js(page,"document.querySelector('#sigEmpty').hidden")
        val('sw',320); val('sh',100)
        dest=run_and_download('sigMake','sig.png')
        with Image.open(dest) as im:
            assert im.size==(320,100) and im.mode=='RGBA', (im.size,im.mode)
            alpha=im.getchannel('A');assert alpha.getextrema()==(0,255)
        print('PASS signature preview, dimensions and transparency',flush=True)
        # Application photo exact upper and lower limit with no false successful download.
        open_tool('form-image');select_file('sourceFile','photo.jpg')
        wait_text('formOriginalInfo','900 × 1200')
        val('fw',240);val('fh',300);val('maxkb',40);val('minkb',1)
        dest=run_and_download('formMake','form.jpg')
        assert 1024<=dest.stat().st_size<=40*1024
        with Image.open(dest) as im: assert im.size==(240,300)
        wait_text('formSpec','within requested range')
        val('fw',20);val('fh',20);val('minkb',35);page.locator('#formMake').click()
        wait_text('status','below the requested minimum')
        assert page.locator('#results a[download]').count()==0
        print('PASS form image exact dimensions, max/min enforcement',flush=True)
        # PDF structural optimization retains selectable text; scan mode rasterizes intentionally.
        open_tool('compress-pdf');select_file('file','sample.pdf')
        dest=run_and_download('run','optimized.pdf')
        with fitz.open(dest) as doc: assert len(doc)==2 and 'selectable sample page 1' in doc[0].get_text()
        assert dest.stat().st_size<=(d/'sample.pdf').stat().st_size
        choose('pdfMethod','raster');choose('quality','small')
        dest=run_and_download('run','raster.pdf')
        with fitz.open(dest) as doc: assert len(doc)==2 and not doc[0].get_text().strip()
        print('PASS PDF text-preserving and image-only methods',flush=True)
        # Target limit: reject impossible preserve mode, allow explicit raster mode.
        open_tool('pdf-kb');select_file('pdfCapFile','sample.pdf');wait_text('pdfCapInfo','Original')
        val('pdfCap',10);page.locator('#pdfCapRun').click();wait_text('status','could not reach the limit')
        assert page.locator('#results a[download]').count()==0
        val('pdfCap',100);choose('pdfCapMethod','raster')
        dest=run_and_download('pdfCapRun','limited.pdf')
        assert dest.stat().st_size<=100*1024
        with fitz.open(dest) as doc: assert len(doc)==2
        print('PASS PDF KB strict cap and deliberate raster fallback',flush=True)
        # Auto paper corner estimation on synthetic high-contrast document.
        open_tool('deskew');select_file('sourceFile','scan.png')
        wait_js(page,"document.querySelector('#scanCornersEmpty').hidden")
        page.locator('#scanDetect').click();wait_text('status','Corners estimated')
        page.locator('#scanCorners').focus();page.keyboard.press('ArrowRight')
        dest=run_and_download('scanExport','straight.jpg')
        with Image.open(dest) as im: assert 480<im.width<660 and 650<im.height<820,im.size
        print('PASS automatic scanner crop and keyboard adjustment',flush=True)
        # Metadata inventory reports original EXIF and its removal.
        open_tool('meta-remove');select_file('metaFiles','photo.jpg')
        page.locator('#metaInspect').click();wait_text('metaReport','EXIF block')
        dest=run_and_download('metaRun','clean.jpg')
        with Image.open(dest) as im: assert not im.getexif()
        wait_text('metaReport','After:')
        assert 'EXIF block' not in page.locator('#metaReport').inner_text().split('After:',1)[1]
        print('PASS metadata inspection before/after, EXIF removed',flush=True)
        # Open each of the existing tools to catch construction/initialization regressions.
        ids=page.evaluate("tools.map(t=>t.id)")
        assert len(ids)==58
        for id in ids:
            open_tool(id)
            assert page.locator('#modalTitle').inner_text()
        assert not errors, errors
        assert not remote,remote
        print('PASS all 58 tool dialogs open, no page errors or external requests',flush=True)
        browser.close()
    server.shutdown()

if __name__=='__main__': main()
