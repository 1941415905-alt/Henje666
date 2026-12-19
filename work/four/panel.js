
// 迷你桌面与衣柜
const shell=$('#panes'),deskWindow=$('#computer'),closetWindow=$('#storage'),bridge=window.chrome?.webview;
let note=$('#note'),entries=[],organizing=false,removing='',prevView,prevSpot,toastClock,dropClock;
const svg=(content,view='0 0 56 48')=>'<svg aria-hidden="true" viewBox="'+view+'">'+content+'</svg>';
const folder=(c,i)=>svg('<path fill="'+c+'" d="M2 10Q2 5 7 5H22L28 11H49Q54 11 54 16V39Q54 44 49 44H7Q2 44 2 39Z"/><rect x="6" y="12" width="44" height="24" rx="4" fill="#ffffe4"/><rect x="1" y="16" width="54" height="28" rx="5" fill="'+c+'"/><rect x="2" y="16" width="52" height="26" rx="4" fill="white" opacity=".2"/><g transform="translate(20 21)" stroke="#fffdf0" stroke-width="1.9" fill="none">'+i+'</g>');
const symbols={
 docs:folder('#f8b03c','<path d="M3 1h8l3 3v11H3Zm3 5h5m-5 4h5"/>'),
 down:folder('#3099d9','<path d="M8 0v10m-4-4 4 4 4-4M1 11v4h14v-4"/>'),
 pics:folder('#eb856a','<rect x="0" y="1" width="16" height="14" rx="2"/><path d="m1 13 5-6 4 5 2-3 4 4"/><circle cx="12" cy="5" r="1"/>'),
 home:folder('#7197ce','<rect y="1" width="16" height="11" rx="2"/><path d="M8 12v3m-4 0h8"/>'),
 music:folder('#9f78d5','<path d="M5 12V4l9-3v9"/><circle cx="3" cy="12" r="2"/><circle cx="12" cy="10" r="2"/>'),
 movie:folder('#5cb49a','<rect x="0" y="2" width="16" height="12" rx="3"/><path d="m6 5 5 3-5 3Z"/>'),
 memo:svg('<rect fill="#51a4df" x="3" y="4" width="42" height="41" rx="10"/><rect x="11" y="8" width="26" height="31" rx="3" fill="#fcf9df"/><path stroke="#6397a3" stroke-width="2" d="M16 16h16M16 22h16M16 28h12"/>','0 0 48 48'),
 calc:svg('<rect x="4" y="2" width="40" height="44" rx="10" fill="#484758"/><rect x="10" y="8" width="28" height="10" rx="3" fill="#caeacd"/>'+Array.from({length:6},(_,i)=>'<circle cx="'+(14+i%3*10)+'" cy="'+(26+Math.floor(i/3)*10)+'" r="3.6" fill="'+(i%3===2?'#ff9745':'#fff6e0')+'"/>').join(''),'0 0 48 48'),
 paint:svg('<rect fill="#fc8f66" x="2" y="3" width="44" height="43" rx="12"/><path fill="#ffefcd" d="M25 7C3 6 1 37 18 40Q24 40 23 34Q21 29 31 30C50 31 41 7 25 7"/><circle fill="#82b4dd" cx="15" cy="19" r="4"/><circle fill="#d47240" cx="26" cy="14" r="4"/><circle fill="#68a871" cx="34" cy="22" r="4"/>','0 0 48 48'),
 closet:svg('<rect x="5" y="3" width="46" height="42" rx="5" fill="#aa6137"/><rect x="8" y="6" width="19" height="29" rx="3" fill="#f4bb75"/><rect x="29" y="6" width="19" height="29" rx="3" fill="#e8a65f"/><circle cx="22" cy="22" r="2" fill="#874324"/><circle cx="34" cy="22" r="2" fill="#874324"/><rect x="8" y="37" width="40" height="5" rx="2" fill="#f4bb75"/>'),
 plus:svg('<rect x="4" y="4" width="40" height="40" rx="11" fill="#688c64"/><path stroke="#fffaf1" stroke-width="4" d="M24 14V34M14 24H34"/>','0 0 48 48'),
 other:svg('<rect x="4" y="4" width="40" height="40" rx="12" fill="#7194a5"/><g fill="#fff9dd"><rect x="13" y="13" width="9" height="9" rx="2"/><rect x="26" y="13" width="9" height="9" rx="2"/><rect x="13" y="26" width="9" height="9" rx="2"/><rect x="26" y="26" width="9" height="9" rx="2"/></g>','0 0 48 48')
};
function drawDesktop(){
 const c=crtTexture.image.getContext('2d'),g=c.createLinearGradient(0,0,0,400);
 g.addColorStop(0,dark?'#273568':'#3e9fcb');g.addColorStop(1,dark?'#bf95a6':'#ffedbb');
 c.fillStyle=g;c.fillRect(0,0,640,400);
 function round(x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}
 round(427,134,92,92,46,'#fff0a4');
 for(let j=0;j<3;j++){
 c.fillStyle=(dark?['#3e4868','#2b3c59','#212f47']:['#428497','#4e927a','#85ac62'])[j];
 c.beginPath();c.moveTo(0,400);
 for(let x=0;x<=640;x+=4)c.lineTo(x,230+48*j+Math.cos(x*.012+j*2.64)*43);
 c.lineTo(640,400);c.fill()
 }
 for(let i=0;i<3;i++){
 let y=37+i*91,col=['#ffac31','#f68d67','#a587ff'][i];round(37,y,37,28,7,col);round(38,y+8,68,40,7,'#fffbe3');round(35,y+15,73,42,6,col)
 }
 c.textAlign='center';c.fillStyle='#fffceb';c.font='bold 94px "Segoe UI"';c.fillText(lastClock,324,119);
 round(145,307,350,74,27,'#fffcdee6');
 ['#60a7ca','#ee8e58','#f6c440','#65a669','#8d7abe'].forEach((col,i)=>{round(166+64*i,319,50,50,14,col);round(178+64*i,331,25,24,6,'#fff2cd')});
 crtTexture.needsUpdate=true;
 $('#pcClock').textContent=lastClock;
 $('#pcDate').textContent=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})
}
drawDesktop();let crtKey=lastClock+dark;
setInterval(()=>{if(crtKey!==lastClock+dark){drawDesktop();crtKey=lastClock+dark}},500);
function notice(msg){
 if(!modePanel){tell(msg);return}
 clearTimeout(toastClock);const el=$('#alertBox');el.textContent=msg;el.hidden=false;toastClock=setTimeout(()=>el.hidden=true,3200)
}
function send(action,id=''){
 if(!bridge){notice('请从晴窗小屋程序打开，才能使用 Windows 功能');return}
 bridge.postMessage({action,id})
}
function switchCamera(key){
 let dest=key==='closet'?[.088,.14,Math.min(2.22,1.59*aspect),-3.32+Math.min(1.12,aspect*.71),1.716,-2.64]:[.27,.25,2.05,1.12,1.762,-2.26];
 dest[0]+=tau*Math.round((view[0]-dest[0])/tau);anim={from:[...view],dest,t:performance.now()}
}
function openPanel(key){
 closeTools();
 dismissKitten();
 if(!modePanel){prevView=[...view];prevSpot=spot}
 clickObject=null;hover(null);release();action='';touches.clear();
 modePanel=key;organizing=false;removing='';
 shell.hidden=false;shell.classList.toggle('closet',key==='closet');
 deskWindow.classList.toggle('current',key==='desk');closetWindow.classList.toggle('current',key==='closet');
 $('#alertBox').hidden=true;$('#tip').classList.remove('show');
 switchCamera(key);renderApps();$('.window.current .closePanel').focus({preventScroll:true})
}
function closePanel(){
 if(!modePanel)return;
 modePanel='';shell.hidden=true;spot=prevSpot;
 anim={from:[...view],dest:prevView,t:performance.now()};shadows()
}
shell.querySelectorAll('.closePanel').forEach(b=>b.onclick=closePanel);
shell.onclick=e=>{if(e.target===shell)closePanel()};
try{note.value=localStorage.getItem('sunny.note.v1')||''}catch{$('#noteState').textContent='读取失败'}
note.oninput=()=>{try{localStorage.setItem('sunny.note.v1',note.value);$('#noteState').textContent='已保存'}catch{$('#noteState').textContent='未能保存'}};
function button(el,txt,fn,cls=''){
 const b=document.createElement('button');b.className=cls;b.type='button';b.textContent=txt;b.onclick=fn;el.append(b);return b
}
function tile(el,key,name,fn,img){
 const b=button(el,'',fn,'tile');b.title=name;
 if(img&&img.startsWith('data:image/png;base64,')){const i=new Image();i.alt='';i.src=img;b.append(i)}
 else b.innerHTML=symbols[key]||symbols.other;
 const t=document.createElement('span');t.textContent=name;b.append(t);return b
}
for(const [id,name] of [['docs','文档'],['down','下载'],['pics','图片'],['home','桌面'],['music','音乐'],['movie','视频']]){
 tile($('#places'),id,name,()=>send('builtin',id))
}
function renderApps(){
 const bar=$('#appbar'),shelf=$('#appShelf');bar.replaceChildren();shelf.replaceChildren();
 for(const [id,name] of [['memo','记事本'],['calc','计算器'],['paint','画图']])tile(bar,id,name,()=>send('builtin',id));
 for(const ent of entries.filter(e=>e.pinned))tile(bar,'other',ent.name,()=>send('run',ent.id),ent.icon);
 tile(bar,'closet','软件衣柜',()=>openPanel('closet'));tile(bar,'plus','添加软件',()=>send('addPin'));
 const stored=stock();
 $('#count').textContent='柜内 '+stored.length+' · 房间 '+icons.length;
 $('#organize').textContent=organizing?'完成':'整理';$('#organize').hidden=!entries.length;
 if(!stored.length&&!organizing){
 const empty=document.createElement('div');empty.className='empty';
 empty.innerHTML=symbols.closet+'<b>把不常用的软件放进来</b><small>拖入快捷方式，或把立体图标拖到衣柜</small>';shelf.append(empty)
 }
 for(const e of organizing?entries:stored){
 let c=document.createElement('div');shelf.append(c);c.className='softItem';
 const tileBtn=tile(c,e.symbol||'other',e.name,()=>{if(Date.now()>=suppressClick)runStored(e)},e.icon);tileBtn.disabled=organizing;
 if(!organizing){
 tileBtn.style.touchAction='none';tileBtn.ondragstart=ev=>ev.preventDefault();
 tileBtn.onpointerdown=ev=>startPull(ev,e);
 button(c,'放到房间',()=>pullByButton(e),'showRoom')
 }
 if(e.pinned){const label=document.createElement('span');label.className='pinned';label.style.pointerEvents='none';label.textContent='已固定';c.append(label)}
 if(organizing){
 const actions=document.createElement('div');actions.className='tools';c.append(actions);
 const block=icons.find(o=>o.key===e.id);
 if(block)button(actions,'收进衣柜',()=>{storeBlock(block);renderApps()});
 if(e.id.startsWith('desk'))continue;
 button(actions,e.pinned?'取消固定':'固定到电脑',()=>send('pin',e.id));
 button(actions,removing===e.id?'确认移除':'移除',()=>{
 if(removing===e.id){send('remove',e.id);removing=''}
 else{removing=e.id;renderApps();notice('再次点击确认，仅移除小屋里的入口')}
 })
 }
 }
}
function loadShelf(){
 const old=cabinetIcons.children.slice();
 for(const o of old){cabinetIcons.remove(o);if(o.userData.pic){o.material.map.dispose();o.material.dispose()}}
 stock().slice(0,9).forEach((e,i)=>{
 const x=-.074+(i%3)*.371,y=2.163-Math.floor(i/3)*.625;
 box(cabinetIcons,[cream,0xe5aa51,0x9bcaac][i%3],x,y,.326,.332,.344,.176,.06);
 const t=logoTexture(e);
 const face=add(cabinetIcons,geo('miniIcon',()=>new T.PlaneGeometry(.267,.267)),new T.MeshBasicMaterial({map:t,transparent:true}),x,y,.417,false);face.userData.pic=true
 });
 shadows()
}
$('#organize').onclick=()=>{organizing=!organizing;removing='';renderApps()};
$('#addSoft').onclick=()=>send('add');
if(bridge){
 bridge.addEventListener('message',e=>{
 const d=e.data; applyDesktop5(d);
 if(d.bindings){links=d.bindings;defaults=d.defaults||{};hot=null;hovered=null;$('#name').hidden=true}
 if(Array.isArray(d.items)){entries=d.items;refreshLayout();renderApps();loadShelf()}
 if(d.message)notice(d.message)
 });
 queueMicrotask(()=>send('init'))
}
function isFiles(e){return [...e.dataTransfer.types].includes('Files')}
document.addEventListener('dragover',e=>{
 e.preventDefault();if(!isFiles(e))return;
 e.dataTransfer.dropEffect='copy';
 if(!modePanel&&objectAt(e.clientX,e.clientY)?.key==='closet')openPanel('closet');
 clearTimeout(dropClock);
 if(modePanel){const p=$('.window.current');p.classList.add('dropHere');dropClock=setTimeout(()=>p.classList.remove('dropHere'),250)}
 else tell('拖到衣柜上收藏软件，或直接松手放进衣柜',800)
});
document.addEventListener('drop',e=>{
 e.preventDefault();if(!isFiles(e))return;
 const files=Array.from(e.dataTransfer.files);if(!files.length)return;
 if(!modePanel)openPanel('closet');
 if(!bridge?.postMessageWithAdditionalObjects){notice('请使用“添加软件”选择本机程序');return}
 try{bridge.postMessageWithAdditionalObjects({action:modePanel==='desk'?'dropPin':'drop'},files)}catch{notice('请改用“添加软件”选择快捷方式')}
});

