const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true,deviceScaleFactor:1.25});
 p.setDefaultTimeout(5800);
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)});
 await p.goto(require('url').pathToFileURL(require('path').resolve('app.html')).href);
 await p.waitForTimeout(850);
 await p.click('[data-mode=day]');await p.keyboard.press('p');
 await p.click('[data-trick=toy]');await p.waitForTimeout(880);await p.mouse.move(567,161);
 await p.waitForTimeout(5300);console.log(await p.innerText('#chaseStatus'),await p.innerText('#mood'));
 await p.screenshot({path:'live.jpg',quality:94});await p.click('#stopGame');
 await p.keyboard.press('w');await p.waitForTimeout(850);await p.keyboard.press('Escape');
 await p.keyboard.press('c');await p.waitForTimeout(850);await p.fill('#note','测试便签');
 await p.keyboard.press('Escape');await p.reload();await p.waitForTimeout(650);
 console.log('便签',await p.inputValue('#note'),'错误',errors.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
