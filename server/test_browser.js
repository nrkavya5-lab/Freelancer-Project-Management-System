const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', msg => console.log('CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 30000 });
  const title = await page.title();
  const root = await page.evaluate(() => document.getElementById('root')?.innerHTML?.substring(0, 200));
  console.log('Title:', title);
  console.log('Root HTML:', root);
  await browser.close();
})().catch(e => console.log('ERROR:', e.message));
