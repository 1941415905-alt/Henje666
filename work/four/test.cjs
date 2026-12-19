const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true});
 p.setDefaultTimeout(5400);
 let errors=[];p.on('pageerror',e=>{if(!errors.length) console.error(e);errors.push(e.message)});
 await p.addInitScript(()=>{window.posts=[];let recv;window.chrome.webview={addEventListener:(id,cb)=>recv=cb,postMessage:d=>{posts.push(d);if(d.action==='init')recv({data:{items:[{id:'widget',name:'示例'}]}})}}});
 await p.goto(require('url').pathToFileURL(require('path').resolve('app.html')).href);
 const wait=t=>p.waitForTimeout(t),check=()=>p.evaluate(()=>check4()),room=()=>p.evaluate(()=>roomTest()),snap=f=>p.screenshot({path:f+'.jpg'}),key=k=>p.keyboard.press(k),click=s=>p.click(s);
 await wait(1100);let init=await check();console.log(JSON.stringify(init));await snap("full");
 await click("#prefs5");
 await p.locator("#light5 input").first().fill("146");
 await p.locator("#fps5").selectOption("60");
 await click("#done5");
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.sunny5).power),146);
 for(let game of ['toy','chase']){
  await key('p');await click('[data-trick="'+game+'"]');await wait(800);
  const goals=(await check()).goals;
  for(const z of 'bed desk nightstand cabinet floor bed nightstand floor desk bed cabinet desk floor nightstand bed floor cabinet nightstand desk cabinet bed'.split(' ')){
   const {x,y}=goals[z];
   await p.mouse.move(x,y);await wait(90);await p.evaluate(()=>stepCat(10));
   const s=await check();console.log(game,z,s.nextAim,s.zone,s.state);
   if(z!==s.zone)console.error(JSON.stringify(await room()));
   if(z==='cabinet'&&game==='chase'&&!require('fs').existsSync('cab4.jpg'))await snap('cab4');
  }
  await click('#stopGame')
 }
 const obj=async(k,button='left')=>{const {x,y}=(await check()).objects.find(o=>o[0]===k)[1];await p.mouse.click(x,y,{button})};
 await obj('phone','right');await snap('phone');await key('Escape');
 for(const k of ['phone','game','books','drawer','bedLamp','deskLamp'])await obj(k);
 console.log('物品',await p.evaluate(()=>posts),(await check()).sky);
 await obj('window');await click('#toolBody button:text-is("下雨")');await wait(200);assert((await check()).rain);
 await click('#toolBody button:text-is("下雪")');await click('#toolBody button:text-is("黄昏")');await wait(800);assert((await check()).snow);await snap('sky');
 await key('Escape');await obj('record');
 let audio=Buffer.alloc(44+80000);audio.write('RIFF');audio.writeUInt32LE(audio.length-8,4);audio.write('WAVEfmt ',8);audio.writeUInt32LE(16,16);audio.writeUInt16LE(1,20);audio.writeUInt16LE(1,22);audio.writeUInt32LE(8000,24);audio.writeUInt32LE(16000,28);audio.writeUInt16LE(2,32);audio.writeUInt16LE(16,34);audio.write('data',36);audio.writeUInt32LE(80000,40);for(let i=0;i<40000;i++)audio.writeInt16LE(Math.sin(i*.17)*500,44+i*2);
 await p.setInputFiles('#loadTrack',{name:'测试.wav',mimeType:'audio/wav',buffer:audio});await wait(500);console.log('唱片',(await check()).disc);await click('#toolBody button:text-is("暂停")');await key('Escape');
 let point=(await room()).icons[0].xy;
 await key('w');await wait(800);await snap('shelf');
 async function drag(a,b){await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:9});await wait(100);await p.mouse.up();await wait(370)}
 const box=await p.locator('#appShelf .tile').first().boundingBox();await drag({x:box.x+25,y:box.y+25},point);
 console.log('交换',(await check()).active,(await check()).stock);await snap('swap');
 const widget=(await room()).icons.at(-1).xy;await p.mouse.dblclick(widget.x,widget.y);await wait(260);console.log('双击',await p.evaluate(()=>posts.at(-1)));
 await drag(widget,init.objects[1][1]);console.log('收纳',(await check()).stock);
 await key('w');await click('.showRoom');await wait(850);await p.reload();await wait(800);
 const end=await check();console.log('恢复',end.sky,end.mode,end.active,end.stock,'错误',errors.length)
 let list=(await room()).icons;
 await drag(list[0].xy,list[2].xy);await wait(1300);
 let pos=(await room()).icons.map(a=>a.pos);console.log('叠放',JSON.stringify(pos));
 await p.reload();await wait(1150);console.log('重启叠放',JSON.stringify((await room()).icons.map(a=>a.pos)),'错误',errors.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
