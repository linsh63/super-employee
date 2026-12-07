"""Exercise the actual Space editor in Vite without writing demo documents.

Run with a Python environment containing Playwright and a running Vite server:
    python frontend/tests/space_tables_browser.py --base-url http://127.0.0.1:5186
Optional --markdown-file checks a real exported document using the same flow.
"""
import argparse
import json
from pathlib import Path
import re

from playwright.sync_api import sync_playwright


FIXTURE = """## 指标表

| 序号 | 指标类别 | 具体指标 | 目标值 | 当前完成值 | 完成率 | 备注 |
| --- | --- | --- | ---: | ---: | ---: | --- |
| 18 | 付费推广 | ROI | 1:3以上 | 1:3.2 | 106.7% | 超出预期 |
| 19 | 付费推广 | 获客成本 | 50元以内 | 45元 | 111.1% | 成本控制良好 |
| 20 | 文档建设 | 宣传资料数量 | 5份 | 4份 | 80.0% | 第一行<br>第二行 \\| 附注 |
| 考核结果 | 良好 | 签字确认 |  |  |  |  |
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base-url', default='http://127.0.0.1:5186')
    parser.add_argument('--markdown-file', type=Path)
    args = parser.parse_args()
    markdown = args.markdown_file.read_text() if args.markdown_file else FIXTURE
    expected_rows = sum(line.startswith('|') and not re.fullmatch(r'[| :\-]+', line) for line in markdown.splitlines())
    errors, mutations = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1440, 'height': 1000})
        page.on('pageerror', lambda error: errors.append(str(error)))

        def guard(route):
            if route.request.method != 'GET':
                mutations.append(route.request.method + ' ' + route.request.url)
                route.abort()
            else:
                route.continue_()

        page.route('**/api/v1/**', guard)
        page.goto(args.base_url.rstrip('/') + '/login')
        # Reuse Vite's exact optimized React module URLs to avoid duplicate React.
        page.wait_for_function("performance.getEntriesByType('resource').some(x=>/\\/react\\.js\\?/.test(x.name))")
        page.evaluate("""async () => {
            const resources = performance.getEntriesByType('resource').map(x => x.name);
            const reactUrl = resources.find(x => /\\/react\\.js\\?/.test(x));
            const domUrl = resources.find(x => /\\/react-dom_client\\.js\\?/.test(x));
            const [{ default: React }, { default: ReactDOM }, { WysiwygDocEditor }] = await Promise.all([
                import(reactUrl), import(domUrl), import('/src/features/space/WysiwygDocEditor.tsx'),
            ]);
            const host = document.createElement('div');
            host.style.cssText = 'position:fixed;inset:0;z-index:9999;background:var(--se-canvas-bg);padding:40px;overflow:auto';
            host.id = 'editor-test'; document.body.append(host);
            const root = ReactDOM.createRoot(host);
            window.__tableTest = {
                saved: [],
                mount(markdown, locateText = null, readOnly = false) {
                    root.render(React.createElement(WysiwygDocEditor, {
                        key: Math.random(), initialMarkdown: markdown, locateText, readOnly,
                        autoFocus: false, onSaveMarkdown: value => this.saved.push(value),
                    }));
                },
            };
        }""")
        page.evaluate('(markdown)=>window.__tableTest.mount(markdown)', markdown)
        editor = page.locator('#editor-test .tiptap')
        editor.wait_for()
        assert editor.locator('table').count() == 1, 'GFM table lost when loaded into Space editor'
        assert editor.locator('tr').count() == expected_rows
        before = editor.locator('tr').evaluate_all('(rows)=>rows.map(row=>[...row.cells].map(cell=>cell.innerText))')
        assert all(len(row) == 7 for row in before)
        assert page.evaluate('window.__tableTest.saved.length') == 0, 'Opening must not save'

        # Edit inside an actual cell; the complete table must survive autosave/reopen.
        target = editor.locator('td').filter(has_text=re.compile('^成本控制良好$')).first
        target.click()
        page.keyboard.press('End')
        page.keyboard.insert_text('，已核对')
        page.wait_for_function('window.__tableTest.saved.length>0')
        saved = page.evaluate('window.__tableTest.saved.at(-1)')
        assert '| 获客成本 | 50元以内 | 45元 |' in saved, saved
        page.evaluate('(markdown)=>window.__tableTest.mount(markdown)', saved)
        page.wait_for_function("document.querySelector('#editor-test .tiptap').innerText.includes('已核对')")
        after = editor.locator('tr').evaluate_all('(rows)=>rows.map(row=>[...row.cells].map(cell=>cell.innerText))')
        expected = [[cell + '，已核对' if cell == '成本控制良好' else cell for cell in row] for row in before]
        assert after == expected, {'expected': expected, 'actual': after}
        if not args.markdown_file:
            assert editor.locator('th').nth(3).evaluate('el=>el.style.textAlign') == 'right'
            assert '第一行\n第二行 | 附注' in editor.inner_text()

        # The snippet includes Markdown pipe delimiters absent from rendered cells.
        page.evaluate("""(markdown)=>window.__tableTest.mount(markdown,
            '| 19 | 付费推广 | 获客成本 | 50元以内 | 45元 | 111.1% | 成本控制良好，已核对 |')""", saved)
        page.locator('#editor-test .se-locate-flash').wait_for()
        assert '获客成本' in page.locator('#editor-test .se-locate-flash').inner_text()
        count = page.evaluate('window.__tableTest.saved.length')
        page.wait_for_timeout(550)
        assert page.evaluate('window.__tableTest.saved.length') == count, 'Highlighting must not save'
        page.evaluate('(markdown)=>window.__tableTest.mount(markdown,null,true)', saved)
        page.wait_for_function("document.querySelector('#editor-test .tiptap').contentEditable==='false'")
        assert editor.locator('tr').count() == expected_rows
        assert not errors, errors
        assert not mutations, mutations
        print(json.dumps({'passed': True, 'rows': expected_rows, 'columns': 7,
                          'save_and_reopen': True, 'citation_highlight': True,
                          'read_only': True, 'backend_writes': 0, 'page_errors': errors}, ensure_ascii=False))
        browser.close()


if __name__ == '__main__':
    main()
