"""Run with Python Playwright and Chromium in a disposable profile."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
url = 'http://127.0.0.1/index.html'
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    def launch():
        context = pw.chromium.launch_persistent_context(
            tmp, executable_path=which('chromium'), viewport=dict(width=980, height=680))
        page = context.pages[0]
        page.set_default_timeout(5000)
        page.route(url, lambda route: route.fulfill(path=root/'Sources/Visionary/Resources/index.html'))
        page.goto(url)
        page.wait_for_selector('.branch')
        return context, page

    context, page = launch()
    page.keyboard.press('Control+k')
    search = page.get_by_role('searchbox')
    search.fill('RUNBOOK')
    assert page.locator('.match').count() == 1
    page.locator('select[name=status]').select_option('week')
    assert page.locator('.match').count() == 0
    page.locator('select[name=status]').select_option('all')
    search.press('Enter')
    assert page.locator('.card h3').inner_text() == 'Publish the runbook'
    page.locator('[data-act=back]').click()
    assert page.evaluate('async()=>{'+(root/'check.js').read_text()+'}') == 'PASS'
    context.close()
    context, page = launch()
    def click(action):
        page.locator(f'[data-act="{action}"]').first.click()

    for width,height in [(980,680),(1380,900)]:
        page.set_viewport_size(dict(width=width,height=height))
        print("Checking",width,height,flush=True)
        for i in range(12):
            for fraction in (0.115,0.35):
                rect = page.locator('.branch rect[role=button]').nth(i)
                name = rect.get_attribute('aria-label')
                rect.scroll_into_view_if_needed()
                box = rect.bounding_box()
                page.mouse.click(box['x']+box['width']*fraction,box['y']+box['height']/2)
                assert page.locator('h1').inner_text().startswith(name), name
                click('back')
                assert rect.evaluate('e=>document.activeElement===e')
    click('switch')
    page.get_by_text('View sample',exact=True).wait_for()
    click('find')
    page.locator('select[name=status]').select_option('completed')
    assert page.locator('.match').count() == 1
    page.locator('.match').click()
    assert page.locator('h1').inner_text().startswith('Money')
    assert page.locator('.card h3').inner_text() == 'Disposable goal'
    assert page.locator('[data-act=finish]').inner_text() == 'Reopen'
    click('backup')
    for ext in ('json','md'):
        with page.expect_download() as result:
            click(ext)
        result.value.save_as(Path(tmp)/('backup.'+ext))
        assert 'Disposable goal' in (Path(tmp)/('backup.'+ext)).read_text()
    click('cancel')
    click('finish')
    page.get_by_text('Complete',exact=True).wait_for()
    click('backup')
    page.locator('input[type=file]').set_input_files(Path(tmp)/'backup.json')
    page.locator('button[type=submit]').click()
    page.get_by_role('button', name='Money',exact=True).click()
    assert page.locator('[data-act=finish]').inner_text() == 'Reopen'
    context.close()
    print('Area clicks, navigation, persistence, exports and JSON restore passed.')
