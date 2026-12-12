// Run after npm run build. Fulfill the app shell locally without calling live services.
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';

const executablePath = process.env.CHROME_PATH || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(existsSync);
const browser = await chromium.launch({ executablePath });
const base = 'https://example.test/personal-space/';
mkdirSync('.evaluation', { recursive: true });
try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(4000);
    await page.route('**/*', route => {
        const url = route.request().url();
        if (!url.startsWith(base)) return route.abort();
        const file = new URL(url).pathname.split('/').pop() || 'index.html';
        return existsSync('dist/' + file) ? route.fulfill({ path: 'dist/' + file }) : route.abort();
    });
    await page.goto(base);
    await page.locator('#aurora').waitFor();
    await page.waitForFunction(() => !document.getElementById('loading-screen'));
    for (const width of [1440, 1130, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 940 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        await page.screenshot({ path: '.evaluation/aurora-' + width + '.png', fullPage: true });
    }
    await page.click('#au-date');
    await page.click('#au-next');
    await page.keyboard.press('Escape');
    await page.fill('#au-text','保留便签');
    await page.click('#au-start');
    await page.keyboard.press('Control+k');
    await page.fill('#au-query','+ 写笔记');
    await page.press('#au-query','Enter');
    await page.check('#au-items input');
    await page.reload();
    assert.equal(await page.inputValue('#au-text'),'保留便签');
    assert.equal(await page.isChecked('#au-items input'),true);
    assert.equal(await page.textContent('#au-start'),'暂停');
    await page.click('#au-start');
    await page.click('[data-act="immerse"]');
    await page.keyboard.press('Escape');
    await page.click('#aurora nav [data-act="tools"]');
    await page.locator('#au-body textarea').first().fill('(8+4)*3');
    assert.equal(await page.inputValue('#au-body textarea[readonly]'),'36');
    await page.keyboard.press('Escape');
    await page.click('[data-act="theme"]');
    await page.click('[data-color="3"]');
    await page.keyboard.press('Escape');
    await page.click('[data-act="manage"]');
    await page.fill('#au-group input','学习');
    await page.click('#au-group button');
    await page.keyboard.press('Escape');
    await page.click('#au-folders button:last-child');
    await page.click('#au-star [data-act="add"]');
    await page.fill('#shortcut-name','示例');
    await page.fill('#shortcut-url','https://example.org');
    await page.click('#shortcut-form button[type="submit"]');
    assert.equal(await page.getAttribute('#au-links button','aria-label'),'示例');
    await page.reload();
    assert.equal(await page.getAttribute('#aurora','data-palette'),'3');
    await page.click('#aurora nav [data-act="knowledge"]');
    await page.click('#au-body [data-act="cloud"]');
    await page.locator('#cloud-email').waitFor();
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.click('#aurora aside [data-act="classic"]');
    await page.locator('.games-nav-link').waitFor();
    await page.click('#au-return');
    await page.locator('#aurora').waitFor();
    await page.dragAndDrop('#au-memo h2','#au-tasks');
    assert.equal(await page.locator('#au-grid section').nth(2).getAttribute('id'),'au-memo');
    await page.click('[data-act="theme"]');
    await page.selectOption('select[data-width="au-star"]','full');
    await page.keyboard.press('Escape');
    await page.reload();
    assert.equal(await page.getAttribute('#au-star','data-width'),'full');
    assert.equal(await page.locator('#au-grid section').nth(2).getAttribute('id'),'au-memo');
    await page.addInitScript(() => {
        const session = { user: { id: 'test-user', email: 'test@example.test' } };
        const records = {
            notes: [{ id: 'test-note', title: '样例笔记', content: '测试正文', tags: [] }],
            files: [{ id: 'test-file', name: '样例文件.pdf', size_bytes: 1234 }]
        };
        window.supabase = { createClient: () => ({
            auth: { onAuthStateChange() {}, getSession: async () => ({ data: { session } }) },
            from: table => ({
                select() { return this; },
                eq() { return this; },
                maybeSingle: async () => ({data:{}}),
                order: async () => ({data:records[table]})
            })
        }) };
    });
    await page.reload();
    await page.waitForFunction(() => window.spaceLibrary?.search('样例').length === 2);
    await page.keyboard.press('Control+k');
    await page.fill('#au-query', '@测试正文');
    await page.press('#au-query', 'Enter');
    await page.locator('#knowledge-lightbox.active').waitFor();
    assert.equal(await page.inputValue('#knowledge-title'), '样例笔记');
    await page.goBack();
    await page.locator('#knowledge-lightbox').waitFor({state:'hidden'});
    await page.goForward();
    await page.locator('#knowledge-lightbox.active').waitFor();
    await page.keyboard.press('Escape');
    await page.waitForURL(base);
    await page.goto(base + '#/files');
    await page.reload();
    await page.locator('#files-lightbox.active .personal-space-file-name').waitFor();
    assert.equal(await page.textContent('.personal-space-file-name'), '样例文件.pdf');
    await page.click('#close-files');
    await page.waitForURL(base);
    assert.deepEqual(errors,[]);
    console.log('Aurora · 5 widths, tasks, notes, timer, search, tools, theme, groups, login entry and classic desktop passed');
} finally {
    await browser.close();
}
