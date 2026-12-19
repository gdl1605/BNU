// Run with playwright-core in an isolated context; no player profile or game hooks.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const base=process.argv[2]
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
 const errors=[]
 try{
 for(const touch of [false,true]){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:810},isMobile:touch,hasTouch:touch,reducedMotion:touch?'no-preference':'reduce'})
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(10000)
  const wait=sel=>p.waitForSelector(sel),press=k=>p.keyboard.press(k)
  const shot=async n=>{await p.waitForTimeout(320);await p.screenshot({path:'output/'+n+'.jpg',quality:93})}
  await p.goto(base)
  const saved=JSON.stringify({day:1,phase:'case',bond:[1,0],goal:7,clips:[0],studied:[]})
  await p.evaluate(s=>localStorage.setItem('bnu.tape.1',s),saved)
  await p.reload()
  await p.locator('#rehearse').click();await wait('.opponents')
  if(!touch)await shot('practice')
  await p.locator('.opponents button').last().click();await wait('.fight')
  await p.waitForFunction(()=>[...document.querySelectorAll('.mob img,.playerSprite img')].every(i=>i.naturalWidth>0))
  const play=async id=>{
   if(touch){
    const card=p.locator('.commands button').nth(id-1)
    await card.tap()
    assert((await p.innerText('.preview')).includes('再点确认'))
    await card.tap()
   }else await press(String(id))
   await p.waitForFunction(()=>!document.querySelector('.fight.busy'))
  }
  await shot(touch?'phone':'duel')
  await play(3);await wait('.fight.bonus')
  assert((await p.innerText('.foeHud')).includes('179'))
  await play(6);assert((await p.innerText('.foeHud')).includes('113'))
  assert.equal(await p.innerText('.stat strong'),'100')
  await press('l');await wait('.dossier');assert((await p.innerText('.dossier')).includes('打断'))
  await press('Escape');await press('r');await wait('.dossier')
  assert((await p.innerText('.dossier')).includes('陷波'));await press('Escape')
  await play(4);await wait('.intent.heavy');await play(5)
  assert.equal(await p.innerText('.stat strong'),'67')
  await press('Escape');await p.locator('.dossier .red').click()
  await wait('.opponents')
  await p.locator('.opponents button').first().click();await wait('.fight')
  await play(1);await play(4);await play(1)
  await wait('.resultText')
  assert((await p.innerText('.resultText')).includes('收录完成'))
  await shot(touch?'phone-win':'win')
  await p.locator('.resultText button').first().click()
  await wait('.opponents')
  if(!touch){
   await p.locator('.opponents button').nth(1).click();await wait('.fight')
   await shot('radio')
   for(let i=0;i<4;i++)await play(4)
   await wait('.resultText')
   assert((await p.innerText('.resultText')).includes('磁带卡住了'))
   await p.locator('.resultText button').first().click();await wait('.fight')
   assert.equal(await p.innerText('.stat strong'),'100')
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('bnu.tape.1')),saved)
  await p.close()
  console.log(touch?'Touch':'Desktop','PASS practice, break, duet, heavy, guard, log, intel, exit and story save isolation')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
