import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
import {createTestingCheckpoint} from '../engine/testing.ts';
import {defaults,encode} from '../src/save.ts';

const port=Number(process.env.LEGACY_UI_PORT??4195),origin=`http://localhost:${port}`,key='infinite-theorem:expression:player';
const server=await createServer({server:{host:'localhost',port,strictPort:true}});await server.listen();let browser;
try{
 const launch=process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE,headless:true}:{headless:true};browser=await chromium.launch(launch);
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const state=createTestingCheckpoint('proof','final-insight');
 const legacy=JSON.parse(encode(state,defaults,true));legacy.version=12;delete legacy.state.linearAlgebraSession.contractMode;delete legacy.state.linearAlgebraSession.contractClaimed;delete legacy.state.linearAlgebraSession.contractGrandfathered;delete legacy.state.linearAlgebraSession.contractReceipt;
 const preserved={proofs:legacy.state.proofs,proof:legacy.state.proof};
 await page.addInitScript(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key,value:legacy});
 await page.goto(origin);
 await page.waitForFunction(key=>{const raw=localStorage.getItem(key);return raw&&JSON.parse(raw).version===13;},key);
 const migrated=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 assert.deepEqual(migrated.state.proofs,preserved.proofs);assert.deepEqual(migrated.state.proof,preserved.proof,'Proof progression must survive schema 12→13');
 assert.equal(migrated.developer,false);assert.equal(migrated.state.unificationSession.endingClaimed,false);assert.equal(migrated.state.unificationSession.titleAwarded,false);
 assert.equal(migrated.state.algebraSession.solutions,0);assert.equal(migrated.state.geometrySession.tesserae,0);assert.equal(migrated.state.seriesSession.marks,20);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'legacy Proof screen fits a phone viewport');assert.equal(errors.length,0,errors.join('\n'));
 await context.close();console.log('Isolated schema-12 Proof-save migration passed: Proof state retained, schema 12 Unification initialized blank, new chapter ledgers remain isolated, 390px viewport fits.');
}finally{if(browser)await browser.close();await server.close();}
