"""Synthetic valid/invalid file, privacy, lazy engine, cancellation and offline browser checks."""
from pathlib import Path
import os, tempfile, zipfile
from playwright.sync_api import sync_playwright
from smoke_tools import serve, fixtures, wait_js

def main():
    server=serve()
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        d=Path(tmp);fixtures(d)
        (d/'bad.pdf').write_bytes(b'not a PDF')
        (d/'empty.jpg').write_bytes(b'')
        (d/'sample.csv').write_text('reference,name\n001,Test\n',encoding='utf-8')
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=['--no-sandbox'])
        context=browser.new_context(accept_downloads=True)
        page=context.new_page();requests=[];errors=[]
        page.on('request',lambda r:requests.append(r.url));page.on('pageerror',lambda e:errors.append(str(e)))
        root=f'http://127.0.0.1:{server.server_port}/';page.goto(root)
        page.wait_for_selector('#quickGrid .quick-card')
        assert not any('/vendor/pdf-lib.js' in s or '/vendor/ocr/' in s or '/vendor/qr.js' in s for s in requests)
        def open_tool(id):
            if page.locator('#dialog').evaluate('(d)=>d.open'):
                page.locator('#close').click();wait_js(page,"!document.querySelector('#dialog').open && !document.querySelector('#body').children.length")
            page.evaluate('(id)=>openTool(id)',id)
        def load(id,file):page.locator('#'+id).set_input_files(str(d/file))
        def click(id):page.locator('#'+id).click()
        def wait_text(id,s):wait_js(page,"([id,s])=>document.querySelector('#'+id)?.textContent.includes(s)",[id,s])
        def result(id,name):
            click(id);page.wait_for_selector('#results a[download]',timeout=90000)
            with page.expect_download() as dl:page.locator('#results a[download]').first.click()
            dest=d/name;dl.value.save_as(str(dest));return dest
        open_tool('compress-image');load('file','empty.jpg');wait_text('status','empty file');assert page.locator('#run').is_disabled()
        open_tool('compress-pdf');load('file','bad.pdf');click('run');wait_js(page,"document.querySelector('#status').classList.contains('error')");assert page.locator('#results a[download]').count()==0
        open_tool('csv-xlsx');load('sourceFile','sample.csv');dest=result('docConvert','sample.xlsx')
        with zipfile.ZipFile(dest) as z:assert z.testzip() is None;assert b'001' in z.read('xl/worksheets/sheet1.xml')
        open_tool('xlsx-csv');load('sourceFile','sample.xlsx');dest=result('docConvert','export.csv');assert '001' in dest.read_text()
        open_tool('qr-create');page.locator('#qrText').fill('Utility Desk test');dest=result('qrGen','qr.png');assert any('/vendor/qr.js' in s for s in requests)
        open_tool('qr-read');load('qrFile','qr.png');click('readQr');wait_js(page,"document.querySelector('#cscTextOut')?.value.includes('Utility Desk test')")
        open_tool('age');page.locator('#dob').fill('2000-01-01');page.locator('#cutoff').fill('2026-01-01');click('ageCalc');assert page.locator('#ay').inner_text()=='26'
        open_tool('json');page.locator('#textInput').fill('{invalid');click('runText');assert page.locator('#status').get_attribute('class').endswith('error')
        page.locator('#textInput').fill('{"valid":true}');click('runText');assert 'true' in page.locator('#output').inner_text()
        # Deterministic lifecycle smoke: the real cancel control cancels a job at its next checkpoint.
        page.evaluate("(()=>{let j=beginJob('Test cancellation');setTimeout(()=>{try{checkJob(j)}catch(e){document.querySelector('#status').textContent=e.name}finally{finishJob(j)}},1500)})()")
        page.locator('#cancelJob').click();wait_text('status','AbortError')
        # Offline availability: download all static assets, then reconnect the homepage in offline mode.
        open_tool('offline');click('packOffline');wait_text('offlineInfo','Offline pack ready');wait_js(page,"!document.querySelector('#dialog').classList.contains('job-running')")
        page.locator('#close').click();context.set_offline(True);page.goto(root);page.wait_for_selector('#quickGrid .quick-card');assert page.locator('#quickGrid .quick-card').count()==6;page.locator('#explore').click();assert page.locator('#sections .tool-open').count()==58;page.goto(root+'guides/index.html');assert page.locator('h1').inner_text()=='Free CSC tools and document guides';context.set_offline(False)
        assert not errors,errors
        assert not [u for u in requests if not u.startswith((root,'blob:','data:'))],requests
        browser.close()
    server.shutdown();print('PASS malformed/empty files, CSV roundtrip, lazy QR roundtrip, age, JSON, cancellation and offline')
if __name__=='__main__': main()
