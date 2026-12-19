const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 const p=await b.newPage({viewport:{width:1366,height:768}})
 const errors=[],base=process.argv[2],phase=process.argv[3]||'local'
 p.setDefaultTimeout(75000)
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,200));console.log(errors.at(-1))}})
 p.on('response',r=>{if(r.status()>=400){console.log(r.url(),r.status());errors.push(r.status())}})
 const shot=async n=>{await p.waitForTimeout(450);await p.screenshot({path:'output/'+phase+'-'+n+'.jpg',quality:88})}
 const click=async s=>await p.locator(s).first().click()
 const key=k=>p.keyboard.press(k)
 const wait=s=>p.waitForSelector(s)
 try{
 await p.goto(base,{waitUntil:'domcontentloaded'})
 await wait('#start button')
 await shot('start');await click('#credit');assert(await p.locator('#credits').innerText().then(s=>s.includes('MIT')));await key('Escape')
 await click('#start button');await wait('.dialog')
 await p.waitForFunction(()=>document.querySelector('.portrait').naturalWidth>0);console.log('opening OK')
 for(let j=0;j<4;j++)await key('e')
 await wait('#quest');await p.waitForTimeout(1200);await shot('field')
 const walk=async()=>{
 await p.keyboard.down('w')
 try{await p.waitForFunction(()=>document.querySelector('#target').classList.contains('near'),null,{timeout:18000})}
 finally{await p.keyboard.up('w')}
 await key('e')
 }
 await walk();await wait('.choices button');await key('2');await key('e');await key('e');await key('m')
 await click('.dest button');await wait('#quest');await walk();await wait('#monitor')
 await click('.recordBtns button:last-child');await key('e');await wait('.wave');await key('2');await key('e');await key('e')
 await wait('.fight');await p.waitForFunction(()=>document.querySelector('.mob img').naturalWidth>0)
 await shot('fight');await key('1');await p.waitForFunction(()=>!document.querySelector('.fight.busy'));await key('4');await p.waitForFunction(()=>!document.querySelector('.fight.busy'));await key('1')
 await wait('.panel .row button');assert((await p.locator('.panel').innerText()).includes('收录完成'))
 assert.deepEqual(errors,[]);console.log('PASS',base,'credits, title, map, movement, recording, first battle')
 }catch(e){console.log(e.message.slice(0,700),await p.evaluate(()=>document.body.innerText.slice(0,320)));await shot('error');process.exitCode=1}
 finally{await b.close()}
})()
