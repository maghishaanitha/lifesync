const { chromium } = require('playwright-core');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://127.0.0.1:5173';
const SHOTS = 'C:\\Users\\user\\Desktop\\lifesync\\.verify\\shots';

(async () => {
  const browser = await chromium.launch({ executablePath: EDGE, headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const logs = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') logs.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`));

  const routes = ['/', '/daily', '/week', '/ideas', '/missing-page'];
  const widths = [1440, 1024, 768, 390, 360, 320];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of routes) {
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      await page.waitForFunction(() => document.documentElement.classList.contains('fonts-ready'));
      await page.waitForTimeout(650);
      const result = await page.evaluate(() => {
        const doc = document.documentElement;
        const offenders = [];
        for (const el of document.querySelectorAll('body *')) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) continue;
          if (rect.right > window.innerWidth + 1 || rect.left < -1) {
            const style = getComputedStyle(el);
            if (style.position === 'fixed' || style.visibility === 'hidden') continue;
            // Ignore elements clipped by an overflow-hidden ancestor.
            let clipped = false;
            let parent = el.parentElement;
            while (parent) {
              const ps = getComputedStyle(parent);
              if (ps.overflowX === 'hidden' || ps.overflowX === 'clip') {
                clipped = true;
                break;
              }
              parent = parent.parentElement;
            }
            if (!clipped) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} [${Math.round(rect.left)}..${Math.round(rect.right)}]`);
          }
        }
        return {
          title: document.title,
          scrollW: doc.scrollWidth,
          clientW: doc.clientWidth,
          bodyScrollW: document.body.scrollWidth,
          overflow: doc.scrollWidth > doc.clientWidth,
          offenders: offenders.slice(0, 8),
          fonts: document.fonts.status,
          heroFont: document.fonts.check('700 1rem "Bricolage Grotesque"'),
          bodyFont: document.fonts.check('400 1rem "DM Sans"'),
          h1s: document.querySelectorAll('h1').length,
          mainText: document.querySelector('main')?.innerText.slice(0, 120),
        };
      });
      const label = `${route === '/' ? 'home' : route.replace(/\//g, '') || 'home'}-${width}`;
      console.log(JSON.stringify({ label, ...result }));
      if (['/', '/daily', '/week', '/ideas'].includes(route)) {
        await page.screenshot({ path: `${SHOTS}/${label}.png`, fullPage: true });
      }
    }
  }

  console.log('LOGS', JSON.stringify(logs, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
