// Happy-path check + screenshots. Usage: node scripts/e2e.cjs [baseUrl]
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.argv[2] || 'http://localhost:4173/';
const OUT = path.join(__dirname, '..', 'screenshots');
const host = new URL(BASE).host;

const sizes = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'desktop', width: 1280, height: 800 },
];

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  for (const s of sizes) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 2, hasTouch: s.name === 'phone' });
    const page = await ctx.newPage();
    const external = [];
    page.on('request', (r) => { if (new URL(r.url()).host !== host) external.push(r.url()); });
    page.on('pageerror', (e) => problems.push(`${s.name} pageerror: ${e.message}`));
    const shot = async (n) => {
      await page.waitForTimeout(350);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (sw > 0) problems.push(`${s.name} ${n}: horizontal overflow ${sw}px`);
      if (s.name === 'phone') {
        const small = await page.evaluate(() => [...document.querySelectorAll('button, a[href]:not([href="#main"]), input:not([type=checkbox])')]
          .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 44 && getComputedStyle(e).visibility !== 'hidden'; })
          .map((e) => `${e.tagName}:${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30)}(${Math.round(e.getBoundingClientRect().height)})`));
        if (small.length) problems.push(`${s.name} ${n}: small tap targets ${small.join(', ')}`);
      }
      await page.screenshot({ path: path.join(OUT, `${s.name}-${n}.png`), fullPage: s.name !== 'phone' });
    };

    await page.goto(BASE);
    await page.waitForSelector('text=Start the demo');
    await shot('01-landing');
    await page.click('text=Start the demo');
    await page.waitForSelector('text=Fix 3 items to submit', { exact: false });
    if (!(await page.isDisabled('button:has-text("Submit application")'))) problems.push('submit should be disabled');
    await shot('02-apply-initial');

    await page.click('button:has-text("Re-attest now")');
    await shot('03-modal-reattest');
    await page.check('input[type=checkbox]');
    await page.click('[role=dialog] button:has-text("Confirm")');
    await page.waitForSelector('text=Fix 2 items');

    await page.click('button:has-text("Upload new")');
    await page.click('text=Use sample certificate');
    await page.waitForSelector('text=Reading document...');
    await page.waitForSelector('text=Certificate accepted');
    await page.click('[role=dialog] button:has-text("Done")');
    await page.waitForSelector('text=Fix 1 item to');

    await page.click('button:has-text("Add ID")');
    await page.fill('#medicaid-id', '123');
    await page.click('[role=dialog] button:has-text("Save")');
    await page.waitForSelector('text=Enter 8 to 12 digits');
    await shot('04-modal-medicaid-error');
    await page.fill('#medicaid-id', '200123456');
    await page.click('[role=dialog] button:has-text("Save")');
    await page.waitForSelector('text=All checks passed. Ready to submit.');
    await shot('05-apply-ready');
    await page.click('button:has-text("Submit application")');
    await page.waitForSelector('text=Submitted complete on first try');
    await page.waitForSelector('text=Day 1 of 19');
    await shot('06-tracker-day1');
    await page.waitForTimeout(3300);

    const next = 'button:visible:has-text("Next day")';
    let guard = 0;
    while (await page.locator('button:visible:has-text("See the analyst view")').count() === 0 && guard++ < 20) {
      if (await page.locator('button:has-text("Sign now")').count()) {
        if (!(await page.locator('text=Waiting on: you').count())) problems.push('amber waiting pill missing');
        await shot('07-tracker-day4-todo');
        await page.click('button:has-text("Sign now")');
      }
      await page.click(next);
      if (await page.locator('text=Day 10 of 19').count()) await shot('08-tracker-day10');
    }
    await page.waitForSelector('text=can see members from today');
    await shot('09-tracker-final');
    await page.click('button:visible:has-text("See the analyst view")');
    await page.waitForSelector('text=Exceptions only, sorted by days left');
    await shot('10-console');

    // Decide all four files.
    for (let i = 0; i < 4; i++) {
      if (s.name === 'phone') {
        await page.locator('ul li button').first().click();
        await page.waitForSelector('[role=dialog]');
        if (i === 0) await shot('11-console-sheet');
        await page.locator('[role=dialog] button.bg-orange').first().click();
      } else {
        await page.locator('section button.bg-orange:visible').first().click();
      }
      await page.waitForTimeout(300);
      if (i === 0) await shot('12-console-after-one');
    }
    await page.waitForSelector('text=Queue clear. Nice work.');
    const exc = await page.locator('text=Exceptions that need you').locator('..').locator('p').first().textContent();
    if (exc.trim() !== '21') problems.push(`exceptions counter ${exc}`);
    await shot('13-console-clear');

    // Direct open of tracker shows Day 10; group persona.
    const p2 = await ctx.newPage();
    await p2.goto(BASE + '#/tracker');
    await p2.waitForSelector('text=Day 10 of 19');
    await p2.click('role=radio[name="Joining a group"]');
    await p2.waitForSelector('text=Day 1 of 11');
    await p2.waitForTimeout(400);
    await p2.screenshot({ path: path.join(OUT, `${s.name}-14-tracker-group.png`), fullPage: true });
    await p2.goto(BASE + '#/console');
    await p2.waitForSelector('text=Selected file', { state: s.name === 'phone' ? 'attached' : 'visible' });

    if (external.length) problems.push(`${s.name} external requests: ${external.join(' ')}`);
    await ctx.close();
  }
  await browser.close();
  console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'ALL CHECKS PASSED');
})().catch((e) => { console.error(e); process.exit(1); });
