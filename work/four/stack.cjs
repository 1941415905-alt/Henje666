const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge'});try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true});
 p.setDefaultTimeout(5400);
 let errors=[];p.on('pageerror',e=>{if(!errors.length) console.error(e);errors.push(e.message)});
 await p.addInitScript(()=>{window.posts=[];let recv;window.chrome.webview={addEventListener:(id,cb)=>recv=cb,postMessage:d=>{posts.push(d);if(d.action==='init')recv({data:{items:[{id:'widget',name:'示例'}]}})}}});
 await p.goto(require('url').pathToFileURL(require('path').resolve('app.html')).href);
 const wait=t=>p.waitForTimeout(t),check=()=>p.evaluate(()=>check4()),room=()=>p.evaluate(()=>roomTest()),snap=f=>p.screenshot({path:f+'.jpg'}),key=k=>p.keyboard.press(k),click=s=>p.click(s);
 await wait(1100);let init=await check();console.log(JSON.stringify(init));await snap('full');
 async function drag(a,b){await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(b.x,b.y,{steps:9});await wait(100);await p.mouse.up();await wait(370)}
 let list=(await room()).icons;
 await drag(list[0].xy,list[2].xy);await wait(1300);
 let pos=(await room()).icons.map(a=>a.pos);console.log('叠放',JSON.stringify(pos));
 await p.reload();await wait(1150);console.log('重启叠放',JSON.stringify((await room()).icons.map(a=>a.pos)),'错误',errors.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
