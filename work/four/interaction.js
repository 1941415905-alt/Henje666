
batch(fixed);batch(rear);batch(side);
let modePanel='',doorAmount=0,clickObject=null,hot=null;
const targets=[
 {key:'desk',label:'小电脑',box:new T.Box3(V(.322,1.166,-3.015),V(1.626,2.281,-2.193)),anchor:V(.978,2.331,-2.28)},
 {key:'closet',label:'软件衣柜',box:new T.Box3(V(-4.305,.021,-3.235),V(-2.336,2.797,-2.01)),anchor:V(-3.32,2.85,-2.16)}
];
function objectAt(x,y){
 const r=ray(x,y);
 if(petPick(r))return catTarget;
 let obj=null,d=Infinity;
 for(const t of targets){
 if(t.key==='window'&&!side.visible)continue;
 const q=r.intersectBox(t.box,V());if(q&&r.origin.distanceTo(q)<d){d=r.origin.distanceTo(q);obj=t}
 }
 return obj
}
const dustPositions=new Float32Array(3*64),dustShape=new T.BufferGeometry();
const dustSeed=Array.from({length:64},()=>[rand(),rand(),rand()]);
dustShape.setAttribute('position',new T.BufferAttribute(dustPositions,3));
const dust=new T.Points(dustShape,new T.PointsMaterial({size:2.75,color:0xfff6b1,transparent:true,opacity:.55,map:soft,depthWrite:false,blending:T.AdditiveBlending}));
dust.frustumCulled=false;scene.add(dust);
function breeze(t){
 dust.visible=side.visible&&blend<.98&&sky.weather==='sun';
 if(!dust.visible)return;
 dust.material.opacity=(1-blend)*.73;dust.material.size=gl.getPixelRatio()*2.35*Math.sqrt(view[2]);
 dustSeed.forEach(([s,h,q],i)=>{
   const a=t*(.23+q*.3)+i;
   dustPositions[i*3]=-4.42+3.62*s+.136*Math.sin(a);
   dustPositions[i*3+1]=1.33+1.91*h-.43*s+.112*Math.cos(a*.81);
   dustPositions[i*3+2]=-1.1+3.75*q+.072*Math.cos(a)
 });
 dustShape.attributes.position.needsUpdate=true
}
const hemi=new T.HemisphereLight(0xfff5ee,0xffcea1,1.6);
const rim=new T.DirectionalLight(0xfff0de,1.06);rim.position.set(4,6,7);
const sun=new T.DirectionalLight(0xffe1a3,2.6);sun.position.set(-8,5,3.4);
const deskGlow=new T.PointLight(0xffbd7d,0,5.1,1.7),bedGlow=new T.PointLight(0xffc181,0,4.9,1.6);
deskGlow.position.set(2.28,3.24,-1.163);bedGlow.position.set(-2.28,2.32,1.423);
scene.add(hemi,rim,sun,deskGlow,bedGlow);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-6.6,right:6.6,top:6.6,bottom:-6.6,near:.2,far:24});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00027;sun.shadow.normalBias=.012;
const tint=(o,a,b,t)=>o.color.copy(new T.Color(a)).lerp(new T.Color(b),t);
let blend=-1,mode='auto',dark=0,lastClock='',timer;
const sky={weather:'sun',lamps:[null,null],dirty:true};
try{const s=JSON.parse(localStorage.getItem('sunny.sky.4'));if(s){mode=s.mode;sky.weather=s.weather;sky.lamps=s.lamps}}catch{}
const modes=[...document.querySelectorAll('[data-mode]')],spots=[...document.querySelectorAll('[data-spot]')];
function tell(t,ms=2650){
 clearTimeout(timer);$('#tip').textContent=t;$('#tip').classList.add('show');
 timer=setTimeout(()=>$('#tip').classList.remove('show'),ms);
}
function clock(){
 const d=new Date(),h=d.getHours();
 dark=mode==='dusk'?.48:mode==='auto'?dayShade(h+d.getMinutes()/60):Number(mode==='night');
 root.classList.toggle('night',dark===1);
 root.classList.toggle('dusk',dark===.48);
 root.classList.toggle('overcast',sky.weather!=='sun'&&dark===0);
 const time=String(h).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 if(lastClock!==time){$('time').textContent=time;lastClock=time}
 $('#period').textContent=dark===1?'夜晚':dark?(mode==='auto'&&h<12?'日出':'黄昏'):'白天';modes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
}
function light(t){
 if(blend===t&&!sky.dirty)return;blend=t;sky.dirty=false;
 hemi.intensity=mix(1.44,.67,t);tint(hemi,0xfff9ed,0x899bfc,t);
 hemi.groundColor.set(0xffc497).lerp(new T.Color(0x925b57),t);
 rim.intensity=mix(1.03,.57,t);tint(rim,0xfff6e6,0x99b6ff,t);
 sun.intensity=mix(2.83,1.85,t);tint(sun,0xffebbf,0x669cff,t);
 const dusk=Math.max(0,1-Math.abs(t-.48)*2.1),rain=sky.weather==='rain',snowing=sky.weather==='snow';
 sun.color.lerp(new T.Color(0xff842e),dusk);
 hemi.color.lerp(new T.Color(0xffb376),dusk*.74);
 if(rain||snowing){sun.intensity*=rain?.31:.61;hemi.color.lerp(new T.Color(0x9bb9ea),.46);rim.color.lerp(new T.Color(0x99c5ee),.27)}
 views[0].material.color.set(rain?0x91b4d9:snowing?0xcbe4ff:0xffffff).lerp(new T.Color(0xff8949),dusk);
 views[1].material.opacity=t*(1-.55*dusk);
 views[1].material.color.set(0xffffff).lerp(new T.Color(0xff9b72),dusk);
 const lights=sky.lamps.map(v=>(v===null?t:Number(v))*prefs.power/100);
 const tint5=new T.Color(prefs.hue).lerp(new T.Color(prefs.warm>50?0xff913d:0x87bdff),Math.abs(prefs.warm-50)/65);
 for(const lamp of [...lampLights,deskGlow,bedGlow])lamp.color.copy(tint5);
 for(const bulb of bulbs)bulb.emissive.copy(tint5);
 for(let i=0;i<2;i++){const v=lights[i];bulbs[i].emissiveIntensity=.025+1.76*v;lampLights[i].intensity=(i?4.1:2.98)*v;halos[i].material.opacity=v*.39}
 deskGlow.intensity=3.67*lights[1];bedGlow.intensity=1.72*lights[0]
}
clock();light(dark);setInterval(clock,1000);document.addEventListener('visibilitychange',clock);
modes.forEach(b=>b.onclick=()=>chooseTime(b.dataset.mode));
const presets={full:[.68,.47,1,0,1.777,0],desk:[.31,.283,1.89,1.32,1.704,-2.43],bed:[1.125,.49,1.88,-2.19,.959,.43]};
let view=[...presets.full],spot='full',anim=null,aspect,extent,baseExtent;
const pick=new T.Raycaster();
function ray(x,y){pick.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam);return pick.ray}
function screenPos(a){const p=V(a.x,a.y,a.z).project(cam);return {x:(p.x+1)*innerWidth*.5,y:(1-p.y)*innerHeight*.5}}
function camera(){
 const [a,b,s,x,y,z]=view,v=V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
 const span=(Math.abs(Math.sin(a))*9.97+Math.abs(Math.cos(a))*6.96)*Math.sin(b)+4.18*Math.cos(b);
 extent=Math.max(baseExtent,span+.126);
 cam.position.copy(v).multiplyScalar(30).add(V(x,y,z));cam.lookAt(x,y,z);
 cam.left=-extent*aspect/(2*s);cam.right=-cam.left;cam.top=extent/(2*s);cam.bottom=-cam.top;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 let A=v.x>-.025,B=v.z>-.025;if(A!==side.visible||B!==rear.visible)shadows();side.visible=A;rear.visible=B;
 $('#value').textContent=Math.round(s*100)+'%';$('#less').disabled=s<=.58;$('#more').disabled=s>=4;
 root.classList.toggle('zoom',s>1.05||Math.abs(a-.68)>.3);
 spots.forEach(b=>b.setAttribute('aria-pressed',spot===b.dataset.spot));
}
function resize(){
 aspect=innerWidth/innerHeight;baseExtent=Math.max(9.31,12.95/aspect);
 gl.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(4300000/(innerWidth*innerHeight))));
 gl.setSize(innerWidth,innerHeight);camera();shadows()
}
resize();window.addEventListener('resize',resize);
function focus(name){
 stopTracking();
 const dest=[...presets[name]];dest[0]+=tau*Math.round((view[0]-dest[0])/tau);
 anim={from:[...view],dest,t:performance.now()};spot=name
}
spots.forEach(b=>b.onclick=()=>focus(b.dataset.spot));
function manual(){anim=null;spot='';stopTracking()}
function zoom(k,x=innerWidth/2,y=innerHeight/2){
 manual();const before=ray(x,y).origin.clone();view[2]=clamp(view[2]*k,.58,4);camera();
 const shift=before.sub(ray(x,y).origin);slide(shift)
}
function slide(v){
 view[3]=clamp(view[3]+v.x,-5,5);view[4]=clamp(view[4]+v.y,-.4,4.35);view[5]=clamp(view[5]+v.z,-3.6,3.6);camera()
}
$('#more').onclick=()=>zoom(1.21);$('#less').onclick=()=>zoom(1/1.21);$('#value').onclick=()=>focus('full');
$('#wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{tell('请按 F11 进入全屏')}};
$('#clean').onclick=$('#restore').onclick=()=>{root.classList.toggle('hide');resize()};
$('#keys').onclick=()=>$('dialog').showModal();$('dialog button').onclick=()=>$('dialog').close();
stage.addEventListener('wheel',e=>{e.preventDefault();if(!drag)zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?15:1),-160,160)*(e.ctrlKey?.009:.00143)),e.clientX,e.clientY)},{passive:false});
stage.oncontextmenu=e=>e.preventDefault();
stage.ondblclick=e=>{
 if(modePanel||petActive())return;
 const item=hit(e.clientX,e.clientY);
 if(item){launchBlock(item);return}
 if(!objectAt(e.clientX,e.clientY))focus('full')
};
function hit(x,y){
 ray(x,y);const hit=pick.intersectObjects(icons.map(i=>i.shell),false)[0];
 return hit?icons.find(i=>i.shell===hit.object):null
}
let drag=null,hovered=null;
function hover(item,obj=null){
 if(hovered===item&&hot===obj)return;
 if(hovered)hovered.m.emissive.set(0);
 hot=obj;hovered=item;$('#name').hidden=!item&&!obj;stage.style.cursor=item?'grab':obj?'pointer':'';
 if(obj){$('#name').textContent=obj.key==='cat'?'小橘 · 轻点摸摸，拖动抱起':describeTarget(obj)}
 if(item){item.m.emissive.set(0x463220);$('#name').textContent=item.title+' · 双击打开'}
}
function onTop(x,z,ceiling=10){
 let y=0;
 for(const b of surfaces)if(b.y<=ceiling&&Math.abs(b.x-x)<=b.w/2+.005&&Math.abs(b.z-z)<=b.d/2+.005)y=Math.max(y,b.y);
 return y
}
function grab(item,x,y){
 const b=item.body;b.wakeUp();b.fixedRotation=true;b.updateMassProperties();b.angularVelocity.setZero();b.velocity.setZero();
 const uv=screenPos(b.position);
 drag={item,startX:x,startY:y,dx:uv.x-x,dy:uv.y-y,target:V().copy(b.position),moved:false,last:0};
 hover(null)
}
function place(x,y){
 const a=drag;if(!a.moved&&Math.hypot(x-a.startX,y-a.startY)<4)return;
 a.moved=true;a.last=performance.now();const r=ray(x+a.dx,y+a.dy);
 a.store=overCloset(x,y);showBin(a.store);
 ray(x,y);
 const beneath=pick.intersectObjects(icons.filter(i=>i!==a.item).map(i=>i.shell),false)[0];
 a.base=!a.store&&beneath&&icons.find(i=>i.shell===beneath.object);
 if(a.base){
  const o=a.base.body;o.updateAABB();
  a.target.set(o.position.x,o.aabb.upperBound.y+.51,o.position.z);
  bin.textContent='松手叠放 · '+a.base.title;
  return
 }
 ray(x+a.dx,y+a.dy);
 let best=Infinity,dest;
 for(let f of surfaces){
  const t=(f.y+.46-r.origin.y)/r.direction.y;if(t>=best)continue;
  const v=r.at(t,V());if(Math.abs(v.x-f.x)<=f.w/2+.13&&Math.abs(v.z-f.z)<=f.d/2+.12){dest=v;best=t}
 }
 if(!dest)dest=r.at((.49-r.origin.y)/r.direction.y,V());
 dest.x=clamp(dest.x,-4.43,4.43);dest.z=clamp(dest.z,-2.91,2.98);
 if(dest.x+dest.z>5.66){let u=(dest.x+dest.z-5.66)/2;dest.x-=u;dest.z-=u}
 if(!side.visible||!rear.visible)dest.y=Math.max(dest.y,.55);
 a.target.copy(dest);
}
function release(){
 hideBin();if(!drag)return;const b=drag.item.body;
 b.fixedRotation=false;b.updateMassProperties();b.wakeUp();
 if(!drag.moved||performance.now()-drag.last>100)b.velocity.setZero();
 else{b.velocity.scale(.53,b.velocity);if(b.velocity.length()>5)b.velocity.scale(5/b.velocity.length(),b.velocity)}
 drag=null
}
function drive(){
 if(!drag||!drag.moved)return;
 const b=drag.item.body,p=b.position,d=drag.target;
 const dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);
 let above=d.y,clearance=0;
 if(dist>.17){
  above=Math.max(above,Math.min(3.91,onTop(p.x,p.z)+.59));
  for(let i=1;i<7;i++){
   const s=i/7;above=Math.max(above,onTop(p.x+dx*s,p.z+dz*s)+.554)
  }
  for(const other of icons){
   if(other===drag.item)continue;
   const v=other.body.position;
   const u=clamp(((v.x-p.x)*dx+(v.z-p.z)*dz)/(dist*dist),0,1);
   if(Math.hypot(v.x-p.x-u*dx,v.z-p.z-u*dz)>.88||Math.hypot(v.x-p.x,v.z-p.z)<.32&&v.y>p.y)continue;
   other.body.updateAABB();
   clearance=Math.max(clearance,other.body.aabb.upperBound.y+.572)
  }
  above=Math.max(above,clearance)
 }
 const sp=clearance>p.y+.059?0:Math.min(23,13/(dist+.001));
 b.velocity.set(dx*sp,clamp((above-p.y)*24,-9,10),dz*sp);
 b.wakeUp()
}
const touches=new Map();
let action='',dist0=0,rightPick=null;
function fingers(){let [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
stage.onpointerdown=e=>{
 if(e.button>2||modePanel)return;
 if(petDown(e))return;
 clickObject=null;
 stage.setPointerCapture(e.pointerId);stage.classList.add('drag');stage.style.cursor='grabbing';anim=null;
 const x=e.clientX,y=e.clientY;touches.set(e.pointerId,{x,y});
 rightPick=e.button===2?{x,y,item:hit(x,y),object:objectAt(x,y)}:null;
 if(touches.size>1){release();if(action==='lift')dropKitten();dist0=fingers();action='pinch';return}
 let h=e.button===0&&!e.shiftKey?hit(x,y):null;
 if(!h&&e.button===0&&!e.shiftKey){const t=objectAt(x,y);if(t)clickObject={t,x,y}}
 if(h){grab(h,x,y);action='icon';stage.style.cursor='grabbing'}
 else{action=e.button!==0||e.shiftKey?'move':'orbit';hover(null)}
};
stage.onpointermove=e=>{
 const x=e.clientX,y=e.clientY,last=touches.get(e.pointerId);
 if(!modePanel)petCursor(x,y);
 if(!last&&playMode){hover(null);return}
 if(last&&rightPick){
  if(Math.hypot(x-rightPick.x,y-rightPick.y)<6)return;
  rightPick=null
 }
 if(action==='lift'||heldFromBar)return;
 if(!last){if(!drag&&!modePanel){const item=hit(x,y);hover(item,item?null:objectAt(x,y))}return}
 if(clickObject){
  if(Math.hypot(x-clickObject.x,y-clickObject.y)<6)return;
  if(clickObject.t.key==='cat'){clickObject=null;action='lift';liftKitten(false);petCursor(x,y);return}
  clickObject=null
 }
 touches.set(e.pointerId,{x,y});let dx=x-last.x,dy=y-last.y;
 if(action==='pinch'&&touches.size===2){let n=fingers();zoom(n/dist0);dist0=n;return}
 if(drag){place(x,y);return}
 if(action==='orbit'){
  manual();view[0]-=dx*.007;view[1]=clamp(view[1]+dy*.005,.112,1.474);camera()
 }else if(action==='move'){
  manual();slide(ray(last.x,last.y).origin.clone().sub(ray(x,y).origin))
 }
};
function finish(e){
 if(!touches.delete(e.pointerId))return;
 if(action==='lift')dropKitten();
 const storeIt=e.type==='pointerup'&&drag?.moved&&overCloset(e.clientX,e.clientY)?drag.item:null;
 const stacking=!storeIt&&e.type==='pointerup'&&drag?.base?drag:null;
 release();action='';stage.classList.remove('drag');stage.style.cursor='';
 if(storeIt){storeBlock(storeIt);return}
 if(stacking){
  const base=stacking.base.body,b=stacking.item.body;
  base.updateAABB();
  b.position.set(base.position.x,base.aabb.upperBound.y+.391,base.position.z);
  b.quaternion.set(0,0,0,1);b.velocity.setZero();b.angularVelocity.setZero();b.aabbNeedsUpdate=true;
  b.wakeUp();saveLayout(true);return
 }
 if(rightPick&&e.type==='pointerup'){contextFor(rightPick);rightPick=null;return}
 const btn=clickObject;clickObject=null;
 if(btn&&e.type==='pointerup'&&Math.hypot(e.clientX-btn.x,e.clientY-btn.y)<6){
   if(btn.t.key==='cat')strokeKitten();else activateObject(btn.t.key)
 }
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=finish;
stage.onpointerleave=()=>hover(null);
window.onblur=()=>{release();if(action==='lift'||heldFromBar)dropKitten();touches.clear();action='';hover(null);stage.style.cursor='';stage.classList.remove('drag')};
$('#reset').onclick=()=>{release();restoreAll();saveLayout(true);tell('房间图标已归位，柜内物品保持不变')};
document.addEventListener('keydown',e=>{
 if(!$('#roomPanel').hidden){if(e.key==='Escape'){closeTools();return}if(e.target.closest('#roomPanel'))return}
 if(e.key==='Escape'&&pendingPull){cancelPull();return}
 if(modePanel){if(e.key==='Escape'){e.preventDefault();closePanel()}return}
 if(e.ctrlKey||e.altKey||e.metaKey||$('dialog').open)return;
 const k=e.key.toLowerCase();
 if(k==='p')toggleKittenMenu();
 if(k==='escape')dismissKitten();
 if(k==='c')openPanel('desk');if(k==='w')openPanel('closet');
 if(['0','1','2','3'].includes(k))focus(['full','full','bed','desk'][+k]);
 if(k==='+'||k==='=')$('#more').click();if(k==='-')$('#less').click();
 if(k==='f')$('#wide').click();if(k==='h')$('#clean').click();if(k==='r')$('#reset').click();
 if(k==='escape')root.classList.remove('hide')
});
function step(){
 drive();world.step(1/100);
 for(let {body:b} of icons){
 if(b.position.y<-.58||Math.abs(b.position.x)>6||Math.abs(b.position.z)>4.55||!Number.isFinite(b.position.x)){restoreAll();break}
 if(b.velocity.length()>14)b.velocity.scale(14/b.velocity.length(),b.velocity);
 if(b.angularVelocity.length()>18)b.angularVelocity.scale(18/b.angularVelocity.length(),b.angularVelocity);
 }
}
let prev=performance.now(),acc=0,elapsed=0;
function render(now){
 requestAnimationFrame(render);
 const ms=now-prev;if(ms<1000/prefs.fps-1||window.roomHalted||document.hidden)return;
 const doorTarget=Number(modePanel==='closet');
 const changed=!!(drag||anim||doorAmount!==doorTarget||blend!==dark||icons.some(o=>o.body.sleepState!==C.Body.SLEEPING));
 if(!changed&&ms<31)return;
 const dt=Math.min(ms*.001,.06);prev=now;elapsed+=dt;
 if(doorAmount===0&&doorTarget)effect5("door");
 if(doorAmount!==doorTarget){
  doorAmount+=clamp(doorTarget-doorAmount,-dt*1.61,dt*1.61);
  const k=doorAmount**2*(3-2*doorAmount);
  panels.forEach(o=>o.pivot.rotation.y=k*o.i*1.946);
  cabinetLight.intensity=k*1.57;
 }
 if(hot){const q=screenPos(hot.anchor);$('#name').style.left=clamp(q.x,88,innerWidth-88)+'px';$('#name').style.top=Math.max(q.y-16,43)+'px'}
 light(blend+clamp(dark-blend,-dt*1.3,dt*1.3));
 if(anim){
 const u=clamp((now-anim.t)/670,0,1);view=anim.from.map((a,i)=>mix(a,anim.dest[i],u*u*(3-2*u)));
 if(u===1)anim=null;camera();
 }
 updateKitten(dt,elapsed);
 acc+=dt;while(acc>=.01){step();acc-=.01}
 for(let it of icons){
  const {node,body:b,mark}=it;node.position.copy(b.position);node.quaternion.copy(b.quaternion);
  const p=node.position,Y=onTop(p.x,p.z,p.y-.115);
  mark.position.set(p.x,Y+.009,p.z);mark.material.opacity=.53/(1+3*Math.max(0,p.y-Y-.32));
  if(it===hovered){const q=screenPos(p);$('#name').style.left=clamp(q.x,66,innerWidth-66)+'px';$('#name').style.top=Math.max(q.y-.55*innerHeight*view[2]/extent,46)+'px'}
 }
 if(changed)shadows();
 animateRoom(dt,elapsed);
 breeze(elapsed);
 ambient5.intensity=prefs.pulse/50*(1+.32*Math.sin(elapsed*1.3));ambient5.color.set(prefs.hue);
 gl.render(scene,cam)
}
requestAnimationFrame(render);
tell('点小橘摸摸它  ·  拖动抱起  ·  按 P 打开陪伴菜单',4600);
