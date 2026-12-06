import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER ERROR:', msg.text(), msg.location().url);
    }
  });
  
  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0', timeout: 10000 });
    // Click the submit button on the login form
    await page.click('button[type="submit"]');
    // Wait for navigation or network
    await new Promise(r => setTimeout(r, 2000));
    
    const content = await page.evaluate(() => {
      const root = document.getElementById('root');
      return root ? root.innerHTML.substring(0, 1000) : 'NO ROOT';
    });
    console.log('App content preview after login:', content);
  } catch (err) {
    console.log('Navigation error:', err);
  }
  await browser.close();
})();
