const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', args:['--no-sandbox'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1400, height: 1000 });
  await p.goto('file:///C:/Users/YQDSG/.workbuddy/hugo-blog/.cand/sheet.html', { waitUntil:'networkidle0' });
  await p.screenshot({ path:'C:/Users/YQDSG/.workbuddy/hugo-blog/.cand/sheet.png', fullPage:true });
  await b.close();
})();
