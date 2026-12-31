"""Optional browser smoke test: pip install playwright; Chromium available on PATH."""
import os, pathlib, shutil
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    executable=os.environ.get('BIM_QA_CHROMIUM_PATH')
    options={'executable_path':executable} if executable else {}
    browser=pw.chromium.launch(headless=True, **options)
    page=browser.new_page(viewport={'width': 1280, 'height': 800}, accept_downloads=True)
    errors=[]; requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request', lambda req: requests.append(req.url))
    page.goto((root/'index.html').as_uri())
    page.get_by_role('button',name='Load synthetic demo').click()
    assert page.locator('#rows tr').count()==6, page.locator('#notice').inner_text()
    assert page.locator('#reports article').count()==2
    page.locator('#level').select_option('warning'); assert page.locator('#rows tr').count()==2
    page.locator('#level').select_option('changed'); page.locator('#query').fill('area'); assert page.locator('#rows tr').count()==1
    with page.expect_download() as event: page.get_by_role('button',name='Export CSV').click()
    file=event.value.path(); assert '3.125' in pathlib.Path(file).read_text()
    page.get_by_role('button',name='Clear',exact=True).click(); assert page.locator('#rows tr').count()==0
    page.locator('#input').set_input_files([str(root/'examples/site.json')]); page.wait_for_function("document.querySelectorAll('#reports article').length===1"); assert page.locator('#rows tr').count()==2
    page.locator('#input').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"schema_version":2}'}); page.wait_for_function("document.querySelector('#notice').innerText.includes('Unsupported')")
    assert page.locator('#reports article').count()==1
    page.set_viewport_size({'width':390,'height':844}); page.get_by_role('button',name='Load synthetic demo').click(); assert page.locator('#rows tr').count()==6; assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
    assert not errors,errors; assert all(u.startswith(('file:','blob:','data:')) for u in requests),requests
    browser.close()
print('Browser smoke: demo, filters, search, CSV, clear, upload, invalid file, mobile width and zero network passed')
