import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium, devices, webkit} from 'playwright';

const files = readdirSync('dist',{recursive:true}).map(path=>path.replaceAll('\\','/')).filter(path=>statSync('dist/'+path).isFile());
const corpus = files.filter(path=>path.endsWith('.js')).map(path=>readFileSync('dist/'+path,'utf8')).join('\n');
assert.ok(files.every(path=>/^(index\.html|_headers|sw\.js|manifest\.webmanifest|icons\/[\w-]+\.png|assets\/[\w-]+\.(js|css))$/.test(path)));
assert.doesNotMatch(corpus,/Brand-new game|Progression checkpoint|Add 1,000 spendable Units|infinite-theorem-playtest/);
const mime = {html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'};
let revision = false;
const server = createServer((req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  if(!files.includes(path) || path === '_headers') {res.writeHead(404).end(); return;}
  const body = readFileSync('dist/'+path);
  res.setHeader('Content-Type',mime[path.split('.').at(-1)]);
  res.setHeader('Cache-Control','no-store');
  res.end(revision && path==='sw.js' ? body.toString().replace(/prefix \+ '[a-f0-9]{16}'/,"prefix + 'test-update'") : body);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:'+server.address().port;
try {
  for(const [name,engine,options] of [['Chrome',chromium,{channel:'chrome'}],['mobile WebKit',webkit,{}]]) {
    revision=false;
    const browser=await engine.launch(options);
    try {
      const context=await browser.newContext(name==='mobile WebKit' ? devices['iPhone 13'] : {});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url+'/?dev=1');
      const button=(name)=>page.getByRole('button',{name,exact:true});
      await button('Begin Discovery').click();
      for(let i=0;i<5;i++) await button('Observe · +1 Unit').click();
      await button('Buy 1 · 5 U').click();
      await page.getByText('P = a',{exact:true}).waitFor();
      assert.equal(await button('Developer').count(),0);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      const manifest=await (await context.request.get(url+'/manifest.webmanifest')).json();
      for(const icon of [...manifest.icons,{src:'/icons/apple-touch-icon.png',sizes:'180x180'}]) {
        const response=await context.request.get(url+icon.src);
        assert.equal(response.status(),200);
        const png=await response.body();
        assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes);
      }
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('infinite-theorem:expression:player')));
      assert.equal((await saved()).state.levels.a,1);
      await context.setOffline(true);
      await page.reload();
      await page.getByText('P = a',{exact:true}).waitFor();
      assert.equal((await saved()).state.levels.a,1);
      await context.setOffline(false);
      revision=true;
      await page.evaluate(async ()=>{
        const registration=await navigator.serviceWorker.ready;
        await registration.update();
      });
      await page.waitForFunction(async()=>(await navigator.serviceWorker.ready).waiting?.state==='installed');
      await page.close();
      const after=await context.newPage();
      await after.goto(url);
      await after.getByText('P = a',{exact:true}).waitFor();
      await after.waitForFunction(async()=>(await caches.keys()).some(key=>key === 'infinite-theorem-shell-test-update'));
      const cachesAfter = await after.evaluate(()=>caches.keys());
      assert.deepEqual(cachesAfter.filter(key=>key.startsWith('infinite-theorem-shell-')),['infinite-theorem-shell-test-update']);
      assert.deepEqual(errors,[]);
      console.log(name+': assets, manifest icons, production gating, gameplay, offline reload and save through service worker update passed');
    } finally {await browser.close();}
  }
} finally {await new Promise(resolve=>server.close(resolve));}
