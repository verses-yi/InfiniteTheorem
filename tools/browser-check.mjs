import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({server:{host:'localhost',port:4174,strictPort:true}});await server.listen();let browser;
try{
 const launchOptions=process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE,headless:true}:process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL,headless:true}:{headless:true};
 browser=await chromium.launch(launchOptions);
 const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const key='infinite-theorem:expression:player';const stored=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await page.goto('http://localhost:4174');await page.getByRole('button',{name:'Begin Discovery'}).click();
 await page.getByText('AVAILABLE UNITS').waitFor();assert.equal(await page.getByRole('button',{name:'Generate one Unit'}).isEnabled(),true);
 assert.equal(await page.getByText('v0.01 (Pre-Alpha)').count(),1);
 for(let i=0;i<5;i++)await page.getByRole('button',{name:'Generate one Unit'}).click();
 assert.equal((await stored()).state.balance,'5000000000');
 await page.getByRole('button',{name:'Buy 1 · 5 Units'}).click();
 assert.equal((await stored()).state.owned.constant,1);
 await page.getByRole('button',{name:/Next Discovery/}).waitFor().catch(()=>{});
 await page.getByRole('button',{name:/upgrades/i}).click();
 assert.equal(await page.getByText('Milestones',{exact:false}).count(),0);
 await page.reload();assert.equal((await stored()).state.owned.constant,1);
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.goto('http://localhost:4174/?dev=1');await page.getByRole('button',{name:'Begin Discovery'}).click();
 await page.getByRole('button',{name:'Developer'}).click();await page.getByRole('heading',{name:/Developer tools/}).waitFor();
 const dev=await page.evaluate(()=>JSON.parse(localStorage.getItem('infinite-theorem:expression:developer')));assert(dev);
 const player=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(player.state.owned.constant,1);
 assert.deepEqual(errors,[]);console.log('Browser checks passed: new game, +1 click, first Constant, V3 save/reload, version label, mobile width and isolated developer save.');
}finally{await browser?.close();await server.close();}
