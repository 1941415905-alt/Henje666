
// 物品交互。由宿主只接受预设标识，不把页面文字当成本机命令。
let links={},defaults={},pendingPull=null,suppressClick=0;
const toolsWindow=$('#roomPanel'),toolBox=$('#toolBody'),music=$('#player');
const locations=[
 ['phone','手机',-.185,1.613,-2.44,.49,.95,.352],
 ['game','手柄',2.69,1.265,-1.77,.874,.298,.503],
 ['record','唱片机',2.477,1.424,-2.565,1.147,.591,.908],
 ['record','唱片机',2.477,1.821,-3,1.147,.796,.147],
 ['deskLamp','书桌灯',-1.19,1.759,-2.818,.672,1.25,.684],
 ['bedLamp','床头灯',-4.306,1.014,2.43,.466,.756,.469],
 ['drawer','床头柜',-4.01,.314,2.315,1.05,.678,.86],
 ['books','书籍',-2.16,.348,2.94,2.244,.708,.681],
 ['books','书籍',-2.05,.798,2.939,.681,.26,.455],
 ['books','书籍',-.615,1.474,-2.94,.53,.72,.33],
 ['window','窗户',-4.853,2.16,.78,.145,2.32,4.235]
];
for(const [key,label,x,y,z,w,h,d] of locations){
 const box=new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d));targets.push({key,label,box,anchor:V(x,y+h/2+.04,z)})
}
const basicBlocks=[...icons],blockBank=new Map(icons.map(b=>[b.key,b]));
const knownNames=Object.fromEntries([...targets.map(v=>[v.key,v.label]),...icons.map(b=>[b.key,b.title])]);
const actions={phone:'微信',game:'Steam',record:'播放音乐',desk:'迷你桌面',closet:'收纳软件',books:'选择文档',drawer:'选择文件夹',window:'天气',deskLamp:'切换灯光',bedLamp:'切换灯光',docs:'文档文件夹',cloud:'云盘文件夹',pics:'图片文件夹',web:'浏览器'};
const niceName=k=>links[k]||defaults[k]||actions[k];
function describeTarget(t){return t.label+' · '+niceName(t.key)+'  ｜  右键设置'}
function openTools(name){
 $('#toolName').textContent=name;toolBox.replaceChildren();toolsWindow.hidden=false;hover(null);$('#tip').classList.remove('show')
}
function closeTools(){toolsWindow.hidden=true}
function hint(txt){
 let el=document.createElement('p');el.textContent=txt;toolBox.append(el);return el
}
function row(){
 const r=document.createElement('div');r.className='toolRow';toolBox.append(r);return r
}
function opt(el,title,fn,on=false){
 let b=button(el,title,fn);if(on)b.setAttribute('aria-pressed','true');return b
}
$('#closeTools').onclick=closeTools;
document.addEventListener('pointerdown',e=>{
 if(!toolsWindow.hidden&&!toolsWindow.contains(e.target)&&!e.target.closest('#skyOpen,#nowPlaying'))closeTools()
},true);
function activateObject(key,useDefault=false){
 if(links[key]&&!useDefault){send('openObject',key);return}
 if(key==='desk'||key==='closet'){openPanel(key);return}
 if(key==='record'){musicMenu();return}
 if(key==='window'){weatherMenu();return}
 if(key==='deskLamp'||key==='bedLamp'){
  const i=key==='deskLamp'?1:0;
  sky.lamps[i]=!(sky.lamps[i]??(dark>0));saveSky();tell(knownNames[key]+(sky.lamps[i]?'已打开':'已关闭'));return
 }
 send('openObject',key)
}
function contextFor(p){
 const obj=p.item||p.object;
 if(!obj||obj.key==='cat')return;
 const key=obj.key,external=p.item&&!obj.builtin;
 openTools(p.item?obj.title:obj.label);
 const r=row();
 const localOption=['record','window','deskLamp','bedLamp','desk','closet'].includes(key);
 opt(r,p.item||!localOption?'打开入口':'使用默认功能',()=>{closeTools();p.item?launchBlock(obj):activateObject(key,localOption)},true);
 if(p.item)opt(r,'放回衣柜',()=>{closeTools();storeBlock(obj)});
 if(external){hint('使用衣柜中保存的快捷方式。要更换软件，把衣柜中的另一个图标拖到它上面。');return}
 hint((links[key]?'当前绑定 · ':'默认 · ')+niceName(key));
 const a=row();
 for(const [label,act] of [['选软件','bindApp'],['选文档','bindDoc'],['选文件夹','bindFolder']])opt(a,label,()=>{closeTools();send(act,key)});
 if(links[key])opt(toolBox,'恢复默认功能',()=>{closeTools();send('restoreObject',key)});
 if(key==='deskLamp'||key==='bedLamp')opt(toolBox,'让这盏灯跟随昼夜',()=>{sky.lamps[key==='deskLamp'?1:0]=null;saveSky();closeTools()});
}
function runStored(e){if(e.builtin)activateObject(e.id);else send('run',e.id)}
function launchBlock(b){if(b.builtin)activateObject(b.key);else send('run',b.key)}
function stock(){
 const hidden=basicBlocks.filter(b=>!icons.includes(b)).map((b,i)=>({id:b.key,name:b.title,builtin:true,symbol:({docs:'docs',web:'home',cloud:'down',pics:'pics'})[b.key]}));
 return [...entries.filter(e=>!icons.some(b=>b.key===e.id)),...hidden]
}
function logoTexture(e,bg){
 if(e.icon&&e.icon.startsWith('data:image/png;base64,')){
  const map=new T.TextureLoader().load(e.icon,t=>{
   if(!bg)return;
   try{
    const cv=document.createElement('canvas');cv.width=cv.height=28;const c=cv.getContext('2d',{willReadFrequently:true});
    c.drawImage(t.image,0,0,28,28);const v=c.getImageData(0,0,28,28).data;
    let r=0,g=0,b=0,n=0;
    for(let i=0;i<v.length;i+=4){
     const m=Math.max(v[i],v[i+1],v[i+2]),delta=m-Math.min(v[i],v[i+1],v[i+2]);
     if(v[i+3]<124||delta<34)continue;
     r+=v[i]*delta;g+=v[i+1]*delta;b+=v[i+2]*delta;n+=delta
    }
    if(n)bg.color.setRGB(r/n/255,g/n/255,b/n/255,T.SRGBColorSpace).lerp(new T.Color(0xfff5de),.27)
   }catch{}
  });
  map.colorSpace=T.SRGBColorSpace;return map
 }
 return tex(128,128,c=>{
  c.fillStyle='#68422e';c.font='bold 81px "Microsoft YaHei"';c.textAlign='center';c.fillText((e.name||'软')[0],64,93)
 })
}
function buildBlock(e){
 if(blockBank.has(e.id))return blockBank.get(e.id);
 const node=group(scene),m=mat(0xf5c584,{roughness:.32}),shell=add(node,geomIcon,m,0,0,0);
 const material=new T.MeshBasicMaterial({map:logoTexture(e,m),transparent:true,alphaTest:.06});
 const face=geo('appFace',()=>new T.PlaneGeometry(.486,.486));
 for(const dir of [-1,1])add(node,face,material,0,0,.187*dir,false).rotation.y=dir<0?PI:0;
 const mark=shade(scene,0,0,0,1.29,.834);
 const body=new C.Body({mass:1,shape:new C.Box(new C.Vec3(.36,.362,.184)),linearDamping:.25,angularDamping:.42,sleepSpeedLimit:.13,sleepTimeLimit:.45});
 const item={key:e.id,title:e.name,node,body,mark,m,shell,material};
 blockBank.set(e.id,item);return item
}
function unplug(item){
 const i=icons.indexOf(item);if(i<0)return;
 if(drag?.item===item)release();
 if(hovered===item)hover(null);
 if(swatObject===item){swatObject=null;swatted=true}
 icons.splice(i,1);world.removeBody(item.body);item.node.visible=item.mark.visible=false
}
function placeBlock(e,pos,q=[0,0,0,1]){
 const b=buildBlock(e),o=b.body;
 if(!icons.includes(b)){icons.push(b);world.addBody(o)}
 b.node.visible=b.mark.visible=true;
 o.position.copy(pos);o.previousPosition.copy(pos);o.quaternion.set(...q);o.quaternion.normalize();
 o.velocity.setZero();o.angularVelocity.setZero();o.torque.setZero();o.force.setZero();
 o.aabbNeedsUpdate=true;o.wakeUp();b.node.position.copy(o.position);b.node.quaternion.copy(o.quaternion);
 b.node.updateMatrixWorld(true);shadows()
}
const layoutKey='sunny.room.layout4';
let haveLayout=false,lastSaved='',lastWrite=0;
function saveLayout(force=false){
 if(!haveLayout||(!force&&(drag||pendingPull||performance.now()-lastWrite<650)))return;
 lastWrite=performance.now();
 const s=JSON.stringify(icons.map(b=>({id:b.key,p:b.body.position.toArray().map(n=>+n.toFixed(5)),q:b.body.quaternion.toArray().map(n=>+n.toFixed(6))})));
 if(s===lastSaved)return;
 try{localStorage.setItem(layoutKey,s);lastSaved=s}catch{tell('未能保存图标布局')}
}
function refreshLayout(){
 if(!haveLayout){
 let cfg=null;try{cfg=JSON.parse(localStorage.getItem(layoutKey))}catch{}
 if(Array.isArray(cfg)){
  for(const b of [...icons])unplug(b);
  for(const v of cfg){
   const e=entries.find(a=>a.id===v?.id)||basicBlocks.find(a=>a.key===v?.id)&&{id:v.id};
   if(!e||!Array.isArray(v.p)||v.p.length!==3||!Array.isArray(v.q)||v.q.length!==4||![...v.p,...v.q].every(Number.isFinite))continue;
   if(Math.abs(v.p[0])>5||Math.abs(v.p[2])>3.5||v.p[1]<0||v.p[1]>20)continue;
   placeBlock(e,V(...v.p),v.q)
  }
 }
 haveLayout=true;
 }
 for(const [id,b] of blockBank)if(!b.builtin&&!entries.some(e=>e.id===id)){
  unplug(b);b.material.map.dispose();b.material.dispose();b.m.dispose();scene.remove(b.node,b.mark);b.mark.geometry.dispose();b.mark.material.dispose();blockBank.delete(id)
 }
 saveLayout(true);shadows()
}
if(!bridge)refreshLayout();
window.addEventListener('pagehide',()=>saveLayout(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveLayout(true)});
function storeBlock(b){
 unplug(b);saveLayout(true);loadShelf();shadows();notice(b.title+' 已收进衣柜')
}
const bin=$('#bin'),carry=$('#carry');
function overCloset(x,y){
 const t=targets.find(o=>o.key==='closet');
 return ray(x,y).intersectsBox(t.box)
}
function hideBin(){bin.hidden=true;document.body.classList.remove('storing')}
function showBin(yes){
 const p=screenPos(V(-3.32,2.61,-2.08));bin.hidden=false;
 bin.textContent=yes?'松手收进衣柜':'拖到衣柜收纳';
 bin.classList.toggle('in',yes);bin.style.left=clamp(p.x,81,innerWidth-84)+'px';bin.style.top=clamp(p.y,80,innerHeight-60)+'px';
}
function startPull(ev,e){
 if(ev.button!==0)return;
 pendingPull={e,x:ev.clientX,y:ev.clientY,active:false,pointer:ev.pointerId};
}
function pullByButton(e){
 if(!modePanel)return;
 closePanel();focus('full');
 const pos=freeSlot();
 placeBlock(e,pos);saveLayout(true);loadShelf();tell(e.name+' 已放到房间，双击可启动')
}
function freeSlot(){
 for(let i=0;i<4;i++){
  const p=V(.902+(i-1.5)*.852,initY,initZ);
  if(icons.every(o=>o.node.position.distanceTo(p)>.775))return p
 }
 for(let k=0;k<96;k++){
  const p=V(.22+k%4*.914,.467+Math.floor(k/12)*.766,.48+Math.floor(k/4)%3*.9);
  if(icons.every(o=>o.node.position.distanceTo(p)>.764))return p
 }
 return V(1,2,1.42)
}
function cancelPull(){
 const active=pendingPull?.active;carry.hidden=true;pendingPull=null;
 if(active)openPanel('closet')
}
window.addEventListener('blur',()=>{if(pendingPull)cancelPull();saveLayout(true)});
window.addEventListener('pointercancel',()=>{if(pendingPull)cancelPull()});
window.addEventListener('pointermove',ev=>{
 const d=pendingPull;if(!d||ev.pointerId!==d.pointer)return;
 const x=ev.clientX,y=ev.clientY;
 if(!d.active){
  if(Math.hypot(x-d.x,y-d.y)<9)return;
  d.active=true;suppressClick=Date.now()+330;
  closePanel();anim=null;view=[...presets.full];spot='full';camera();carry.hidden=false;
  try{stage.setPointerCapture(ev.pointerId)}catch{}
 }
 const b=hit(x,y);
 carry.textContent=b?'交换 · '+b.title:overCloset(x,y)?'放回衣柜':'放下 · '+d.e.name;
 carry.style.left=clamp(x,60,innerWidth-75)+'px';carry.style.top=clamp(y-34,40,innerHeight-50)+'px'
},true);
window.addEventListener('pointerup',ev=>{
 const d=pendingPull;if(!d||ev.pointerId!==d.pointer)return;
 if(!d.active){pendingPull=null;return}
 suppressClick=Date.now()+430;ev.preventDefault();ev.stopPropagation();
 const x=ev.clientX,y=ev.clientY,b=hit(x,y);
 if(!b&&overCloset(x,y)){cancelPull();return}
 pendingPull=null;carry.hidden=true;hover(null);
 let p,q;
 if(b){
  p=b.node.position.clone();q=b.body.quaternion.toArray();unplug(b)
 }else{
  const r=ray(x,y);let best=Infinity;
  for(const f of surfaces){
   const t=(f.y+.435-r.origin.y)/r.direction.y;if(t<=0||t>=best)continue;
   const v=r.at(t,V());if(Math.abs(v.x-f.x)<=f.w/2&&Math.abs(v.z-f.z)<=f.d/2){best=t;p=v}
  }
  if(!p||Math.abs(p.x)>4.52||Math.abs(p.z)>3.05||p.x+p.z>5.78)p=freeSlot()
 }
 placeBlock(d.e,p,q);saveLayout(true);loadShelf();
 tell(b?d.e.name+' 已换出，'+b.title+' 已收纳':d.e.name+' 已放下，双击启动')
},true);
// 房间光线与天气
const seasons=[['sun','晴天'],['rain','下雨'],['snow','下雪']];
const dayLabels=[['auto','自动'],['day','白天'],['dusk','黄昏'],['night','夜晚']];
const weatherBtn=button($('#light'),'天气',weatherMenu);
weatherBtn.id='skyOpen';
const tuneBtn=button($('#light'),'♫',musicMenu);tuneBtn.id='nowPlaying';tuneBtn.title='打开唱片机';
$('[data-mode="auto"]').title='按电脑时间，5:30 至 6:30 日出，17 至 18 点日落';
$('#stopGame').onclick=dismissKitten;
function saveSky(){
 sky.dirty=true;clock();
 try{localStorage.setItem('sunny.sky.4',JSON.stringify({mode,weather:sky.weather,lamps:sky.lamps}))}catch{tell('未能保存光线设置')}
}
function chooseTime(next){mode=next;saveSky()}
function weatherMenu(){
 openTools('窗外与灯光');
 const weatherRow=row();
 for(const [key,label] of seasons)opt(weatherRow,label,()=>{sky.weather=key;saveSky();weatherMenu()},sky.weather===key);
 const timeRow=row();
 for(const [key,label] of dayLabels)opt(timeRow,label,()=>{chooseTime(key);weatherMenu()},mode===key);
 hint('自动模式会在 6 点、17 点和 18 点切换光线。');
 for(const [i,name] of ['床头灯','书桌灯'].entries()){
  const r=row();const title=document.createElement('b');title.textContent=name;r.append(title);
  for(const [v,n] of [[null,'随昼夜'],[true,'开'],[false,'关']])opt(r,n,()=>{sky.lamps[i]=v;saveSky();weatherMenu()},sky.lamps[i]===v)
 }
}
const drops=Array.from({length:196},()=>[rand(),rand(),rand()]);
function precipitation(wet){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(drops.length*(wet?6:3)),3));
 const common={color:wet?0xc6e6ff:0xffffff,transparent:true,opacity:wet?.8:.97,depthWrite:false};
 const cloud=wet?new T.LineSegments(g,new T.LineBasicMaterial(common)):new T.Points(g,new T.PointsMaterial({...common,map:soft}));
 cloud.frustumCulled=false;cloud.renderOrder=3;side.add(cloud);return cloud
}
const shower=precipitation(true),flakes=precipitation(false);
function animateRoom(dt,t){
 saveLayout();
 if(!music.paused&&music.readyState>=2)disc.rotation.y=-music.currentTime*PI*10/9;
 shower.visible=sky.weather==='rain';flakes.visible=sky.weather==='snow';
 if(side.visible&&(shower.visible||flakes.visible)){
  const wet=shower.visible,g=wet?shower:flakes,p=g.geometry.attributes.position;
  if(!wet)g.material.size=gl.getPixelRatio()*6*Math.sqrt(view[2]);
  drops.forEach(([a,b,c],i)=>{
   const u=(b+t*(.73+c*.85)*(wet?1:.158))%1,y=3.31-u*2.22;
   const z=-1.23+a*3.96+(wet?u*.155:.147*Math.sin(t*1.5+i));
   if(wet){p.setXYZ(i*2,-4.879,y,z);p.setXYZ(i*2+1,-4.879,y-.09-c*.087,z+.016)}
   else p.setXYZ(i,-4.878,y,z)
  });
  p.needsUpdate=true
 }
 for(const {l,a,g,b} of greenery){
  l.rotation.x=a+.082*Math.sin(t*1.76+g);l.position.x=b+.017*Math.sin(t*1.42+g*.45)
 }
 if(side.visible)for(const {cv,base,s,i} of curtains){
  const attr=cv.geometry.attributes.position,buf=attr.array;
  for(let j=0;j<base.length;j+=3){
   const f=Math.max(0,.5-base[j+1]/3.16),phase=t*1.9-f*2.4+s+i*.16;
   buf[j]=base[j]+f*f*(.112+.109*Math.sin(phase));
   buf[j+2]=base[j+2]+f*.058*Math.cos(phase*.7)
  }
  attr.needsUpdate=true
 }
}
// 音乐只使用这次由用户选中的本地文件。
const tracks=$('#loadTrack');
let songs=[],songIndex=0,soundURL='',seeker=null,reading=null;
function listen(){
 music.play().catch(e=>{if(e.name!=='AbortError')tell('未能播放，请选择可用的 MP3 或 WAV 文件')})
}
function selectSong(i){
 songIndex=(i+songs.length)%songs.length;
 if(soundURL)URL.revokeObjectURL(soundURL);
 soundURL=URL.createObjectURL(songs[songIndex]);music.src=soundURL;listen()
}
tracks.onchange=()=>{
 if(!tracks.files.length)return;
 songs=Array.from(tracks.files);tracks.value='';selectSong(0);musicMenu()
};
function clockText(t){return Math.floor(t/60)+'∶'+String(Math.floor(t%60)).padStart(2,'0')}
function updateProgress(){
 if(!seeker||!seeker.isConnected)return;
 const d=Number.isFinite(music.duration)?music.duration:0;
 seeker.value=d?music.currentTime/d*1000:0;
 reading.textContent=clockText(music.currentTime)+' / '+clockText(d)
}
function slider(description,initial,fn){
 const s=document.createElement('input');s.type='range';s.max=1000;s.value=initial;
 s.setAttribute('aria-label',description);s.oninput=()=>fn(+s.value/1000);toolBox.append(s);return s
}
function musicMenu(){
 openTools('唱片机');
 if(!songs.length)hint('选择电脑里的音乐，可一次选多首。关闭小屋后歌单清空。');
 else{
  hint((songIndex+1)+' / '+songs.length+'　'+songs[songIndex].name);
  seeker=slider('播放位置',0,n=>{if(Number.isFinite(music.duration))music.currentTime=music.duration*n});
  reading=hint('');updateProgress();
  const r=row();
  opt(r,'上一首',()=>{selectSong(songIndex-1);musicMenu()});
  opt(r,music.paused?'播放':'暂停',()=>music.paused?listen():music.pause(),!music.paused);
  opt(r,'下一首',()=>{selectSong(songIndex+1);musicMenu()});
  hint('音量');slider('音量',music.volume*1000,n=>{music.volume=n})
 }
 opt(row(),songs.length?'更换歌单':'选择本地音乐',()=>tracks.click(),!songs.length);
}
for(const ev of ['play','pause'])music.addEventListener(ev,()=>{
 tuneBtn.setAttribute('aria-pressed',String(!music.paused));tuneBtn.title=music.paused?'打开唱片机':'正在播放 · '+songs[songIndex]?.name;
 if(!toolsWindow.hidden&&$('#toolName').textContent==='唱片机')musicMenu()
});
music.ontimeupdate=music.onloadedmetadata=updateProgress;
music.onended=()=>{if(songIndex+1<songs.length)selectSong(songIndex+1)};
music.onerror=()=>tell('这首音乐无法读取，请换一首试试');
