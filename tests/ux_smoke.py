"""Playwright UI checks for the responsive Phase 2 workspace. Requires installed Chromium."""
import os
from playwright.sync_api import sync_playwright
from smoke_tools import serve, fixtures
import tempfile
from pathlib import Path

def main():
    server=serve()
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        d=Path(temp); fixtures(d)
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1366,'height':900})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        url=f'http://127.0.0.1:{server.server_port}/'
        page.goto(url)
        assert page.locator('#sections .tool-open').count()==58
        search=page.get_by_role('searchbox',name='Search all tools')
        search.fill('JPG to PDF');assert page.locator('#sections [data-tool=images-pdf]').is_visible()
        page.get_by_role('button',name='List view').click();assert page.locator('#sections .tool-list').is_visible()
        page.get_by_role('button',name='Clear search').click()
        page.locator('#sections [data-star=passport]').click()
        page.locator('#side [data-view=Favorites]').click();assert page.locator('#sections .tool-open').count()==1
        page.locator('#side [data-view="All tools"]').click()
        page.locator('[data-flow=application]').click()
        assert page.locator('#workflowPanel .workflow-steps li').count()==5
        page.locator('[data-step-check=passport]').check()
        page.locator('#workflowNext').click();assert page.locator('#modalTitle').inner_text()=='Signature maker'
        page.locator('#close').click();page.wait_for_function("!document.querySelector('#body').children.length")
        page.locator('#quickGrid [data-tool=form-image]').click()
        page.locator('#sourceFile').set_input_files(str(d/'photo.jpg'))
        page.wait_for_function("document.querySelector('#sourceFileSummary')?.textContent.includes('photo.jpg')")
        page.locator('#close').click();page.wait_for_function("!document.querySelector('#body').children.length")
        page.locator('#sections [data-tool=compress-image]').click()
        page.locator('#file').set_input_files(str(d/'photo.jpg'))
        page.locator('#run').click()
        page.wait_for_selector('#results a[download]',timeout=60000)
        page.locator('#nextTool').select_option('file-check')
        page.locator('#openNextTool').click()
        page.wait_for_function("document.querySelector('#modalTitle')?.textContent==='File size checker' && document.querySelector('#checkFilesSummary')?.textContent.length>0")
        page.locator('#close').click()
        page.set_viewport_size({'width':390,'height':844})
        page.get_by_role('button',name='Open navigation').click()
        assert page.locator('#side').evaluate('(e)=>e.classList.contains("open")')
        page.get_by_role('button',name='Close navigation').click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.goto(url+'#tool=merge');page.wait_for_function("document.querySelector('#modalTitle')?.textContent==='Merge PDF'")
        assert page.locator('#dialog').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
        browser.close()
    server.shutdown()
    print('PASS desktop/mobile navigation, search, list mode, favorites, guided workflow, actual output handoff and deep link')

if __name__=='__main__':main()
