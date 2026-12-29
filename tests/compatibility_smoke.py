"""Cross-browser responsive smoke: all tool dialogs, mobile nav and simple text processing."""
import os
from playwright.sync_api import sync_playwright
from smoke_tools import serve, wait_js

def main():
    server=serve();engine=os.environ.get('BROWSER','chromium')
    with sync_playwright() as pw:
        browser=getattr(pw,engine).launch(headless=True)
        for size in [{'width':1366,'height':900},{'width':390,'height':844}]:
            context=browser.new_context(viewport=size,has_touch=size['width']<500)
            page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            root=f'http://127.0.0.1:{server.server_port}/';page.goto(root);page.wait_for_selector('#quickGrid .quick-card')
            assert page.locator('#quickGrid .quick-card').count()==6
            assert page.locator('#categoryGrid .directory-card').count()==9
            assert not page.locator('#tools').is_visible()
            assert not page.locator('#guideSection').is_visible()
            assert not page.locator('#workflows').is_visible()
            page.locator('#explore').click()
            assert page.locator('#sections .tool-open').count()==58
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if size['width']<500:
                page.get_by_role('button',name='Open navigation').click()
                assert page.locator('#side').evaluate('(e)=>e.classList.contains("open")')
                page.get_by_role('button',name='Close navigation').click()
            for id in page.evaluate('tools.map(t=>t.id)'):
                page.evaluate('(id)=>openTool(id)',id)
                assert page.locator('#modalTitle').inner_text()
                page.locator('#close').click()
                wait_js(page,"!document.querySelector('#dialog').open && !document.querySelector('#body').children.length")
            page.evaluate("openTool('word-count')")
            page.locator('#textInput').fill('Hello world')
            assert page.locator('#stat0').inner_text()=='2'
            assert not errors,errors
            context.close()
        browser.close()
    server.shutdown()
    print('PASS '+engine+' desktop and mobile viewport: all 58 tools open')
if __name__=='__main__':main()
