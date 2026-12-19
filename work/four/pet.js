
// 小橘的身体、四肢和表情用独立关节，朝向为局部正 Z。
const cat=group(scene,-1.792,.91,.51),spine=group(cat),skull=group(spine),bodyFur=group(spine);
const orange=mat(0xf29a46,{roughness:.81}),rust=0xc46329,whiteFur=0xfff0d4,whisker=0xffedd0;
const brownEye=0x40232a,padPink=0xfa9c8a;
const catTarget={key:'cat',label:'小橘',anchor:V()};
const catShadow=shade(scene,0,0,0,1.45,1.15,.58);
const catCollider=new C.Body({mass:0,type:C.Body.KINEMATIC,shape:new C.Sphere(.255)});
world.addBody(catCollider);
const ribs=ball(bodyFur,orange,0,0,-.064,.256,.25,.389);
ball(bodyFur,whiteFur,0,-.054,.154,.192,.206,.186);
for(let i=0;i<4;i++){
 const z=-.304+.106*i;
 const y=.247*Math.sqrt(1-((z+.064)/.39)**2);
 const pts=[];for(let j=-5;j<=5;j++){
  const a=j*.211;
  pts.push([.255*y/.248*Math.sin(a),y*Math.cos(a),z+Math.sin(j*.6)*.009])
 }
 path(bodyFur,rust,.019,pts);
}


ball(skull,orange,0,.007,0,.286,.244,.248);
ball(skull,whiteFur,0,-.089,.106,.211,.14,.153);
const ears=[],eyes=[],legs=[],tail=[];
for(const sideSign of [-1,1]){
 const j=sideSign,ear=group(skull,j*.171,.151,-.008); ears.push(ear);
 const wedge=new T.Shape();wedge.moveTo(-.123,-.012);wedge.quadraticCurveTo(-.059,.166,-.016,.194);
 wedge.quadraticCurveTo(.041,.25,.109,.004);wedge.closePath();
 const eg=new T.ExtrudeGeometry(wedge,{depth:.052,bevelSegments:4,bevelThickness:.034,bevelSize:.018,curveSegments:10});
 const outer=add(ear,eg,orange,0,0,-.052);
 const inner=add(ear,new T.ShapeGeometry(wedge),padPink,0,.012,.035);inner.scale.set(.67,.78,1);inner.material.side=T.DoubleSide;
 const eye=group(skull,j*.126,.021,.225);eye.rotation.y=j*.41;
 const under=group(eye),shut=group(eye);eyes.push({under,shut});
 ball(under,brownEye,0,0,0,.044,.057,.019);
 ball(under,0xfff8df,-.012,.023,.017,.014,.014,.006);
 ball(under,0xc78852,.009,-.031,.014,.019,.008,.006);
 path(shut,brownEye,.009,[[-.044,-.006,-.002],[0,-.022,.007],[.045,-.004,-.002]]);
 ball(skull,whiteFur,j*.061,-.066,.208,.09,.062,.06);
 ball(skull,0xf58a59,j*.196,-.044,.172,.039,.018,.013).rotation.y=j*.68;
 for(let k=0;k<3;k++){
  path(skull,whisker,.0038,[[j*.122,-.066-k*.013,.232],[j*.222,-.052-k*.034,.233],[j*.316,-.04-k*.051,.203]])
 }
 path(skull,0x813b2a,.004,[[0,-.082,.268],[j*.026,-.097,.267],[j*.051,-.086,.259]]);
 for(const front of [false,true]){
  const shoulder=group(spine),ankle=group(shoulder,0,-.182,.009),toe=group(ankle,0,-.119,.009);
  ball(shoulder,orange,0,-.072,0,front?.076:.099,.161,front?.083:.106);
  ball(ankle,whiteFur,0,-.044,0,.062,.103,.065);
  ball(toe,whiteFur,0,0,.033,.083,.059,.107);
  ball(toe,padPink,0,-.053,.021,.033,.011,.042);
  legs.push({j,front,shoulder,ankle,toe});
 }
}
for(let s=-1;s<=1;s++)ball(skull,rust,.057*s,.17,.181-Math.abs(s)*.006,.016,.066,.016).rotation.x=-.83;
ball(skull,0x87402f,0,-.049,.27,.027,.019,.012);
const tailRoot=group(spine);
let joint=tailRoot;
for(let i=0;i<12;i++){
 const v=group(joint,0,0,i?-.067:0);joint=v;
 const size=.067+.009*Math.sin(PI*i/11);
 ball(v,i>9?whiteFur:[3,6,9].includes(i)?rust:orange,0,0,-.035,size,size,.086);
 tail.push(v)
}
batch(bodyFur);
const food=group(scene,1.36,.071,1.47);
cyl(food,0xe1794f,0,.091,0,.238,.174,.286);loop(food,cream,0,.169,0,.228,.025);
cyl(food,0x703821,0,.157,0,.204,.009);
const nuggets=[];
for(let i=0;i<21;i++){
 let a=i*2.4,r=.164*Math.sqrt(i/21);
 nuggets.push(ball(food,[0xb36432,0xedaa59,0xc68342][i%3],Math.cos(a)*r,.177+.032*(1-i/21),Math.sin(a)*r,.032,.023,.033))
}
shade(food,0,0,0,.842,.827);
food.visible=false;
const teaser=group(scene),lure=group(teaser);
ball(lure,0xfe564c,0,0,0,.109);
ball(lure,0xffbc49,.044,.014,.053,.052);
for(let j of [-1,1]){
 const v=ball(lure,j===1?0x23baaf:0xfaae50,j*.064,.134,-.045,.043,.146,.022);
 v.rotation.z=-j*.44;v.rotation.x=-.32;
}
path(teaser,0xead2b5,.009,[[0,.08,0],[.172,.52,-.035],[.373,.75,-.044],[.579,.982,-.08]]);
stick(teaser,nut,.026,[.579,.982,-.08],[.944,1.166,-.156],.037);
teaser.visible=false;
const markDrop=add(scene,new T.RingGeometry(.412,.453,42),new T.MeshBasicMaterial({color:0xfff590,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}),0,0,0,false);
markDrop.rotation.x=-PI*.5;markDrop.visible=false;
// 每个姿势使用同一组关节，保留相邻动作间的过渡。
const angleDiff=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x));
const smooth=(x,y,k,dt)=>mix(x,y,1-Math.exp(-dt*k));
let standing=0,stepCycle=0,running=0,rolling=0,blinking=0,stretching=0,eating=0,affection=0,swatPhase=0;
let facing=.68,speedNow=0,inAir=0,landBend=0,lastHeadYaw=0,hopPitch=0;
function kittenPose(dt,t){
 const asleep=state==='sleep'||state==='roll';
 standing=smooth(standing,asleep?0:1,6.3,dt);
 running=smooth(running,clamp(speedNow/1.37,0,1),12,dt);
 stretching=smooth(stretching,state==='stretch'?Math.sin(PI*clamp(age/1.51,0,1)):0,14,dt);
 eating=smooth(eating,state==='eat'?1:0,8,dt);
 affection=smooth(affection,state==='pet'?1:0,10,dt);
 const held=state==='lift',p=standing,s=1-p,h=held?1:0,shake=Math.sin(2.6*t),bob=Math.sin(t*8);
 stepCycle+=speedNow*8.19*dt;
 rolling=state==='roll'?Math.sin(PI*clamp(age/2.06,0,1))**2*2.44:smooth(rolling,0,9,dt);
 const tilt=Math.min(1,Math.abs(rolling)),bend=landBend+stretching;
 const breath=shake*(.009+.004*s);
 cat.rotation.y+=angleDiff(cat.rotation.y,facing)*(1-Math.exp(-dt*11));
 spine.position.y=.231+.148*p+breath+.022*running*Math.sin(stepCycle*2)+tilt*.116-bend*.055+.024*inAir;
 spine.rotation.z=rolling+.032*running*Math.cos(stepCycle);
 spine.rotation.x=.087*s+.37*stretching+.106*eating+hopPitch-.14*h;
 bodyFur.scale.set(1+.102*s,1+breath*1.7-.09*s,1-.126*s);
 const look=state==='watch'?.28*Math.sin(t*1.78):state==='pet'?.136*Math.sin(t*5.3):0;
 lastHeadYaw=smooth(lastHeadYaw,look,6,dt);
 skull.position.set(-.088*s,.191-.172*s-.057*stretching-.221*eating+.049*eating*bob+.043*affection+.018*running*Math.sin(stepCycle*2),.268-.014*s+.059*eating+.038*stretching);
 skull.rotation.set(-.089+.201*s+.39*eating-.26*affection-.25*stretching-.38*h,lastHeadYaw-.168*s,-.156*s+.183*affection*Math.sin(6*t)+.058*Math.sin(2*t)*p);
 blinking=(t%3.93>3.74||t%6.4>6.28||p<.47||affection>.26||eating>.63);
 eyes.forEach(({under,shut})=>{under.visible=!blinking;shut.visible=!!blinking});
 ears.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(-.21-.22*s-.15*affection-.16*Math.max(0,Math.sin(t*3+i))**9);o.rotation.x=-.13+.05*shake});
 for(let {j,front,shoulder,ankle,toe} of legs){
  const cycle=stepCycle+(j===1?PI:0)+(front?0:PI*.83),paw=front&&j===1?swatPhase:0;
  const stride=Math.cos(cycle)*running,up=Math.max(0,Math.sin(cycle))*running;
  let backward=front?-1:1;
  shoulder.position.set(j*(.123+.019*s),-.016+(front?.004:0)+.071*s+.025*up,(front?.173:-.268)+(front?.052:-.04)*s);
  shoulder.rotation.x=backward*(.902*s+.64*inAir+.11*h)+stride*.66-(front?.79*stretching:0)-paw*1.49+.19*landBend;
  shoulder.rotation.z=j*(.051+s*.22+.08*h+.045*stride);
  ankle.rotation.x=(front?.19:-.22)*(up+landBend)+.44*inAir*backward+backward*.064*s;
  toe.rotation.x=-(ankle.rotation.x+shoulder.rotation.x)*.64;
 }
 tailRoot.position.set(0,.019,-.354+.067*s);
 tailRoot.rotation.y=.49*s+.18*shake*p;
 tailRoot.rotation.x=.97*p-.09*s-.4*inAir-1.51*h;
 tail.forEach((v,i)=>{
  v.rotation.y=(i<5?.433:.25)*s+.081*Math.sin(t*2.94-i*.34)*p;
  v.rotation.x=(i<6?.091:-.11)*p+.054*Math.sin(t*2-i*.28)*p-(i===0?.08*s:0);
 });
 catTarget.anchor.copy(cat.position).y+=p*.37+.545;
 cat.updateMatrixWorld(true);
 const c=cat.position;
 const ground=state==='lift'?heldPlace.point.y:zone==='bed'&&state!=='jump'?bedPlace.y:zone==='desk'&&state!=='jump'?deskPlace.y:onTop(c.x,c.z,c.y+.09);
 catShadow.position.set(c.x,Math.min(c.y,ground)+.011,c.z);
 catShadow.material.opacity=.57/(1+Math.abs(c.y-ground)*4);
 catShadow.rotation.z=cat.rotation.y+PI/2;
 catCollider.position.set(c.x,c.y+.232+.079*p,c.z);catCollider.aabbNeedsUpdate=true;
 catCollider.collisionFilterMask=held||state==='jump'?0:-1;
 if(t-lastShade>(asleep&&!rolling?.3:state==='watch'?.09:.024)){shadows();lastShade=t}
}

// 地面活动范围与四处家具落点。跨越高差时用有起落速度的跳跃。
const bedPlace=V(-1.792,.91,.51),deskPlace=V(3.645,1.151,-1.787);
const floorPoint=(x,z)=>{
 x=clamp(x,-.205,4.337);z=clamp(z,-.827,2.691);
 if(x+z>5.46){let cut=(x+z-5.46)*.5;x-=cut;z-=cut}
 const dx=x-1.055;
 if(Math.abs(dx)<.964)z=Math.max(z,-.897+Math.sqrt(.965**2-dx**2));
 const v=clamp((1.6-Math.hypot(x-1.16,z-1.32))/.25,0,1);
 return V(x,.008+.063*v,z)
};
const landings={bed:bedPlace,desk:deskPlace,nightstand:V(-3.759,.659,2.37),cabinet:V(-3.23,2.81,-2.627)};
const playNames={floor:'地面',bed:'床',desk:'书桌',nightstand:'床头柜',cabinet:'衣柜顶'};
const playBoxes=[
 ['cabinet',[-4.36,2.53,-3.25],[-2.28,3.11,-2.09]],
 ['nightstand',[-4.55,.39,1.84],[-3.43,.81,2.79]],
 ['bed',[-4.64,.41,-1.09],[-.72,.94,1.73]],
 ['desk',[-1.63,.88,-3.29],[4.36,1.24,-1.414]]
].map(([name,a,b])=>[name,new T.Box3(V(...a),V(...b))]);
const aimCircle=markDrop.clone();aimCircle.material=markDrop.material.clone();aimCircle.material.color.set(0xffeb98);aimCircle.scale.setScalar(.83);scene.add(aimCircle);
let aimedZone='floor',nextAim='floor',aimAge=0;
const pads={bed:floorPoint(-.16,.59),desk:floorPoint(3.58,-.823)};
cat.rotation.y=.68;
let state='sleep',age=0,zone='bed',job='rest',until=13,travel=null,leap=null,route=[],lastShade=0;
let tracking=false,heldFromBar=false,heldPlace={point:bedPlace,zone:'bed'},petTime=0;
let playTime=0,playMode='',floorAim=V(1,.07,1.6),cursorWhen=-100,swatObject=null,swatted=false,petCooldown=0;
let hintFor=0,bubbleEnd=0;
const catMenu=$('#catMenu'),banner=$('#catReaction'),moods={
 sleep:'熟睡中',roll:'翻个身',wake:'睡醒啦',stretch:'伸懒腰',walk:'散步中',watch:'东张西望',jump:'跳跃中',eat:'吃饭中',chase:'追鼠标',toy:'扑羽毛',pet:'呼噜噜',lift:'抱抱中',swat:'拨图标',settle:'落地啦',pounce:'扑一下'
};
let satiety=68,friendship=12;
try{
 const care=JSON.parse(localStorage.getItem('sunny.pet.care')||'null');
 if(care&&Number.isFinite(care.meal)&&Number.isFinite(care.heart)){
  satiety=clamp(care.meal,0,100);friendship=clamp(care.heart,0,100)
 }
}catch{}
let savedScore='';
function scores(heart=0,meal=0){
 satiety=clamp(satiety+meal,0,100);friendship=clamp(friendship+heart,0,100);
 const key=Math.round(satiety)+'/'+friendship;if(key===savedScore)return;savedScore=key;
 for(let [name,val] of [['sat',satiety],['bond',friendship]]){
 const el=$('#'+name);el.textContent=Math.round(val);el.parentElement.style.setProperty('--fill',val+'%')
 }
 try{localStorage.setItem('sunny.pet.care',JSON.stringify({heart:friendship,meal:satiety}))}catch{}
}
scores();
function sayPet(msg,seconds=1.35){
 banner.textContent=msg;banner.hidden=false;bubbleEnd=petTime+seconds;
}
function hintCat(msg,duration=3.6){
 $('#petHint').textContent=msg;hintFor=petTime+duration;
}
const trickList=[
 ['pet','摸摸头','M4 9Q1 2 8 3L12 7 16 3Q23 2 20 9L12 19Z'],
 ['feed','喂食','M2 11H22L19 19H5ZM6 7a3 3 0 0 1 5-2m2 2a3 3 0 0 1 5-2'],
 ['toy','逗猫棒','M4 21 18 4m-8 10Q6 3 20 2Q22 14 10 14Z'],
 ['hold','抱起来','M4 11v6l5 4m11-10v6l-5 4M7 10 6 4l5 2h2l5-2-1 6q0 4-5 4t-5-4'],
 ['chase','追鼠标','M5 3 20 12 13 13 10 20Z'],
 ['bat','拨图标','M3 8 12 3 21 8 12 13ZM3 8v9l9 5 9-5V8m-9 5v9'],
 ['desk','跳上书桌','M3 14h18m-16 1v6m14-6v6M12 11V2L8 6m4-4 4 4'],
 ['roll','翻个身','M3 4v7h7M4 10a8.5 8.5 0 1 1 2 8'],
 ['bed','回床睡觉','M2 19v-13m0 8h20v5M6 14V9h5v5m0-4h7q4 0 4 4'],
 ['wander','自由活动','M13 21Q4 21 4 15q0-5 6-5h4q6 0 6-4t-6-3M9 17l4 4m-4 0h4']
];
for(const [key,name,d] of trickList){
 const b=button($('#tricks'),'',()=>handleTrick(key));b.dataset.trick=key;
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg><span>'+name+'</span>'
}
function trick(k){return document.querySelector('[data-trick="'+k+'"]')}
function syncPetPanel(){
 $('#mood').textContent=moods[state]||'小橘';
 $('#kitty').setAttribute('aria-expanded',String(!catMenu.hidden));
 $('#catZoom').setAttribute('aria-pressed',String(tracking));
 for(const k of ['hold','chase','toy'])trick(k).setAttribute('aria-pressed',String(k==='hold'?state==='lift':playMode===k));
 trick('hold').lastChild.textContent=state==='lift'?'放下来':'抱起来';
 for(const [k,s] of [['chase','追鼠标'],['toy','逗猫棒']])trick(k).lastChild.textContent=playMode===k?'结束游戏':s
}
function toggleKittenMenu(show=catMenu.hidden){
 catMenu.hidden=!show;syncPetPanel();$('#tip').classList.remove('show')
}
$('#kitty').onclick=()=>toggleKittenMenu();
$('#catHide').onclick=()=>dismissKitten();
function petActive(){return !!(playMode||state==='lift')}
function stopTracking(){tracking=false;$('#catZoom').setAttribute('aria-pressed','false')}
$('#catZoom').onclick=()=>{
 if(tracking){focus('full');return}
 if(petActive()){hintCat('先结束追逐或放下小橘，再跟随它。');return}
 tracking=true;anim=null;spot='';syncPetPanel();
};
function petPick(r){
 const ctr=cat.position.clone().add(V(0,.258+.06*standing,0));
 return r.distanceSqToPoint(ctr)<.4**2||r.distanceSqToPoint(skull.getWorldPosition(V()))<.312**2;
}
function transition(key,secs=0){
 state=key;age=0;until=secs;syncPetPanel()
}
function cancelPlay(){
 if(playMode&&gameBounce>0&&!leap)cat.position.copy(landings[zone]||floorPoint(cat.position.x,cat.position.z));
 aimCircle.visible=false;
 $('#pursuit').hidden=true;
 if(playMode||state==='lift')hintCat('轻点摸头，拖动小橘把它抱起来。');
 gameBounce=0;
 playMode='';food.visible=false;teaser.visible=false;swatPhase=0;swatObject=null;swatted=false;
}
function resetTask(){
 cancelPlay();route=[];travel=null;speedNow=0;
 if(state==='lift')dropKitten();
}
function dismissKitten(){
 if(state==='lift')dropKitten();
 if(playMode)startTask('wander');
 stopTracking();toggleKittenMenu(false);banner.hidden=true
}
function strokeKitten(){
 effect5("cat");
 toggleKittenMenu(true);
 if(state==='lift'||state==='jump'){sayPet('等我落地呀');return}
 startTask('pet');scores(2);sayPet('♥  呼噜噜');hintCat('按住小橘可拖到床、床头柜、书桌、衣柜顶或地面。');
}
function petDown(e){
 if(playMode&&e.button===0&&!e.shiftKey){petCursor(e.clientX,e.clientY);return true}
 if(state==='lift'&&heldFromBar){petCursor(e.clientX,e.clientY);dropKitten();return true}
 return false
}
function rayPoint(x,y,h){
 const r=ray(x,y);
 return r.at((h-r.origin.y)/r.direction.y,V())
}
function pickLanding(x,y){
 const r=ray(x,y);let nearest=Infinity,place;
 for(const [name,box] of playBoxes){
  const q=r.intersectBox(box,V());if(!q)continue;
  const dist=q.distanceTo(r.origin);
  if(dist<nearest){nearest=dist;place=name}
 }
 if(place)return {point:landings[place],zone:place};
 const f=rayPoint(x,y,.07);
 return {point:floorPoint(f.x,f.z),zone:'floor'}
}
function petCursor(x,y){
 if(state==='lift'){
  heldPlace=pickLanding(x,y);return
 }
 if(playMode){
  const p=pickLanding(x,y);cursorWhen=petTime;
  if(p.zone!==nextAim){nextAim=p.zone;aimAge=0}
  if(p.zone==='floor')floorAim=p.point
 }
}
function liftKitten(menu){
 stopTracking();cancelPlay();route=[];travel=null;leap=null;speedNow=0;inAir=hopPitch=0;
 heldPlace={point:zone==='floor'?floorPoint(cat.position.x,cat.position.z):landings[zone],zone};
 heldFromBar=menu;transition('lift');hover(null);facing=view[0];
 hintCat(menu?'指向床、床头柜、书桌、衣柜顶或地面，看到圆环后单击放下。':'松开鼠标放下，圆环是落点。',40);
 sayPet('抱起来啦',.85);
}
function dropKitten(){
 if(state!=='lift')return;
 heldFromBar=false;markDrop.visible=false;route=[];travel=null;job='rest';
 leap={start:cat.position.clone(),end:heldPlace.point.clone(),zone:heldPlace.zone,seconds:.42,arc:.13,carried:true};
 transition('jump',.42);hintCat('放下后，它会继续自己活动。',2);scores(1)
}
function handleTrick(key){
 if(state==='lift'){dropKitten();return}
 if(key==='hold'){liftKitten(true);return}
 if(key==='pet'){strokeKitten();return}
 if(key==='toy'||key==='chase'){
  if(playMode===key){startTask('wander');hintCat('游戏结束，小橘去散步了。');return}
  hover(null);focus('full');cursorWhen=-100;playTime=0;aimedZone=nextAim=leap?leap.zone:zone;aimAge=0;
  toggleKittenMenu(false);
 }else if(['bat','desk','feed','bed','wander'].includes(key)&&!tracking&&view[2]>1.25)focus('full');
 startTask(key);
 if(key==='toy'||key==='chase'){$('#pursuit').hidden=false;$('#tip').classList.remove('show')}
}
function facePoint(p){
 const d=p.clone().sub(cat.position);if(d.x*d.x+d.z*d.z>.0007)facing=Math.atan2(d.x,d.z)
}
function moveTo(pt){route.push({kind:'walk',end:pt.clone()})}
function jumpTo(z,end){route.push({kind:'jump',zone:z,end:end.clone()})}
function pathBetween(from,to){
 if(from===to)return;
 const viaBed=z=>z==='nightstand'||z==='cabinet';
 if(viaBed(from)){jumpTo('bed',bedPlace);from='bed'}
 if(from===to)return;
 const main=viaBed(to)?'bed':to;
 if(from!==main){
  if(from!=='floor')jumpTo('floor',pads[from]);
  if(main!=='floor'){moveTo(pads[main]);jumpTo(main,landings[main])}
 }
 if(main!==to)jumpTo(to,landings[to])
}
function startTask(key){
 resetTask();job=key;
 if(key==='chase'||key==='toy')playMode=key;
 const from=leap?leap.zone:zone;
 const to=key==='desk'?'desk':key==='bed'?'bed':['roll','pet','toy','chase'].includes(key)?from:'floor';
 pathBetween(from,to);
 if(key==='feed'){
  food.visible=true;nuggets.forEach(m=>m.visible=true);
  moveTo(floorPoint(.994,.93));sayPet('开饭啦')
 }
 if(key==='wander')moveTo(floorPoint(.43+Math.random()*3.035,.26+Math.random()*1.98));
 if(key==='bat'){
  const item=freeIcon();
  swatObject=item||icons[0];
  if(!swatObject){sayPet('先从衣柜拿出图标吧');job='wander';if(!leap)nextMotion();return}
  if(!item&&drag?.item!==swatObject){
   const b=swatObject.body;
   b.position.set(1.38,1.08,1.61);b.velocity.setZero();b.angularVelocity.setZero();b.quaternion.set(0,0,0,1);
   b.aabbNeedsUpdate=true;b.wakeUp();
   hintCat('地上没有图标，已取下一枚放到地毯。按 R 可以归位。',6)
  }
  moveTo(swatSpot(swatObject))
 }
 if(!leap){
  if(standing<.42&&!['roll','bed','pet'].includes(key))transition('wake',.59);
  else nextMotion()
 }
}
function nextMotion(){
 if(route.length){
  const next=route.shift();
  if(next.kind==='walk'){effect5('step');
   travel=next;transition('walk');facePoint(next.end)
  }else{
   const high=zone==='cabinet'||next.zone==='cabinet';
   leap={...next,start:cat.position.clone(),seconds:high?.96:.675,arc:high?1.405:.77};
   facePoint(leap.end);transition('jump',leap.seconds)
  }
  return
 }
 switch(job){
 case 'pet':facing=view[0];transition('pet',2.12);break;
 case 'bed':facing=.68;autoTurn=true;transition('sleep',16);sayPet('晚安 …');break;
 case 'roll':transition('roll',2.06);break;
 case 'feed':facePoint(food.position);transition('eat',3.3);break;
 case 'toy':case 'chase':transition(job);break;
 case 'bat':prepareSwat();break;
 case 'desk':facing=.39;transition('watch',7);sayPet('登顶啦');break;
 default:facing=view[0];transition('watch',3.8+Math.random()*3.1)
 }
}
function freeIcon(){
 return icons.filter(o=>{
  const p=o.body.position;
  return drag?.item!==o&&p.y<.64&&p.x>-.06&&p.z>.19&&p.x+p.z<5.38&&o.body.velocity.length()<.82
 }).sort((a,b)=>cat.position.distanceTo(a.body.position)-cat.position.distanceTo(b.body.position))[0]
}
function swatSpot(it){
 const p=it.body.position;
 let best,quality=1e6;
 for(let i=0;i<16;i++){
  let x=p.x+.801*Math.sin(i*PI/8),z=p.z+.801*Math.cos(i*PI/8),pt=floorPoint(x,z);
  let cost=pt.distanceTo(cat.position)+15*Math.hypot(pt.x-x,pt.z-z)+(z>p.z?.46:0);
  if(cost<quality){best=pt;quality=cost}
 }
 return best
}
function prepareSwat(){
 if(!swatObject||swatObject===drag?.item||swatObject.body.position.y>1.2){cancelPlay();transition('watch',2.1);return}
 const p=swatObject.body.position;
 if(Math.hypot(cat.position.x-p.x,cat.position.z-p.z)>1.04&&p.z>.15&&p.x>-.05){moveTo(swatSpot(swatObject));nextMotion();return}
 facePoint(V().copy(p));swatted=false;transition('swat',.93)
}
function batIcon(){
 const it=swatObject;
 if(!it||drag?.item===it||swatted)return;
 const b=it.body,u=V().copy(b.position).sub(cat.position);u.y=0;
 if(u.length()>1.06||Math.abs(b.position.y-cat.position.y)>.65)return;
 u.normalize();b.wakeUp();b.applyImpulse(new C.Vec3(u.x*3.05,1.47,u.z*3.05),new C.Vec3(-.114,.19,.08));
 swatted=true;petCooldown=petTime+12;sayPet('啪！');scores(1)
}
function floorStep(dest,dt,velocity){
 const p=cat.position,dx=dest.x-p.x,dz=dest.z-p.z,d=Math.hypot(dx,dz);
 if(d<.042)return true;
 facePoint(dest);
 const f=Math.min(d,velocity*dt)/d;
 let x=p.x+dx*f,z=p.z+dz*f;
 if(z<.07&&((p.x<.88&&dest.x>1.2)||(p.x>1.2&&dest.x<.88)))z=Math.max(z,p.z+.7*dt);
 const next=floorPoint(x,z);
 speedNow=p.distanceTo(next)/dt;p.copy(next);
 return false
}
function tickRoute(dt){
 if(state==='walk'){
  if(floorStep(travel.end,dt,1.62)){
   travel=null;speedNow=0;nextMotion()
  }
 }else if(state==='jump'){
  const f=clamp(age/leap.seconds,0,1),u=clamp((f-.09)/.91,0,1);
  inAir=Math.sin(PI*u);landBend=f<.09?Math.sin(f/.09*PI):0;
  cat.position.lerpVectors(leap.start,leap.end,u);
  cat.position.y+=4*u*(1-u)*leap.arc;
  hopPitch=leap.carried?0:-.37*Math.sin(tau*u);
  if(u>=1){zone=leap.zone;facing=zone==='desk'?.39:zone!=='floor'?.68:facing;leap=null;inAir=0;hopPitch=0;landBend=1;transition('settle',.225)}
 }
}

let roamStep=0,autoTurn=true,gameBounce=0,gameTime=0,autoSwatCheck=0;
function guideKitten(dt,t){
 if(!playMode)return;
 playTime+=dt;
 let toy=playMode==='toy';
 if(cursorWhen<0&&playTime>2.8){
  nextAim='floor';
  floorAim=floorPoint(1.78+1.13*Math.cos(playTime*1.71),1.23+.756*Math.sin(playTime*2.23));
 }
 aimAge+=dt;
 const goal=landings[nextAim]||floorAim;
 aimCircle.visible=true;aimCircle.position.copy(goal);aimCircle.position.y+=.033;
 $('#chaseStatus').textContent=(toy?'逗猫棒':'追鼠标')+' · '+playNames[nextAim];
 teaser.visible=toy;
 if(toy){
  teaser.position.copy(goal);
  if(nextAim!=='floor')teaser.position.add(V(.22,.23,.49));
  teaser.position.y+=.356+.124*Math.sin(5.9*t);lure.rotation.y=Math.sin(t*4.8);
 }
 if(aimAge>.15&&aimedZone!==nextAim){
   aimedZone=nextAim;gameBounce=0;route=[];travel=null;
   const from=leap?leap.zone:zone;
   if(!leap)cat.position.copy(landings[from]||floorPoint(cat.position.x,cat.position.z));
   pathBetween(from,aimedZone);
   if(!leap)nextMotion()
 }
}
function tickPlay(dt,t){
 const toy=state==='toy';
 if(zone!=='floor'){
  facing=.52+.24*Math.sin(t*2.3);
  const a=landings[zone],u=Math.max(0,Math.sin(t*4.1))**2;
  cat.position.copy(a);cat.position.y+=u*.162;swatPhase=u*.89;inAir=u*.39;
  if(petTime>gameTime){sayPet(playNames[zone]+'，抓到了！',.74);gameTime=petTime+4.55;if(toy)scores(1)}
  return
 }
 const d=cat.position.distanceTo(floorAim);facePoint(floorAim);
 if(d>(toy?.53:.22))floorStep(floorAim,dt,Math.min(2.82,d*4.6));
 if((d<.72||toy&&d<1.1)&&petTime>gameTime){
  gameBounce=.42;gameTime=petTime+1.25;
  if(toy){scores(1);sayPet('扑！',.54)}
 }
 if(gameBounce>0){
  gameBounce=Math.max(0,gameBounce-dt);
  const p=Math.sin(PI*gameBounce/.42);
  inAir=.39*p;swatPhase=p*.85;
  const c=cat.position;c.y=floorPoint(c.x,c.z).y+.173*p;
 }
}
function updateKitten(dt,t){
 if(modePanel||$('dialog').open){catCollider.collisionFilterMask=-1;return}
 petTime+=dt;age+=dt;speedNow=0;inAir=0;landBend=0;swatPhase=0;
 guideKitten(dt,t);
 satiety=Math.max(0,satiety-dt/49);scores();
 const a=cat.position;
 if(state==='walk'||state==='jump')tickRoute(dt);
 else if(state==='lift'){
  const goal=heldPlace.point.clone();goal.y+=.74+.03*Math.sin(t*4);
  a.lerp(goal,1-Math.exp(-dt*15));
  markDrop.position.copy(heldPlace.point);markDrop.position.y+=.026;markDrop.visible=true;facing=view[0];
 }else if(state==='toy'||state==='chase')tickPlay(dt,t);
 else if(state==='swat'){
  swatPhase=Math.sin(PI*clamp((age-.24)/.52,0,1));
  if(age>=.454)batIcon();
  if(age>=until){swatObject=null;transition('watch',3.32)}
 }else if(state==='eat'){
  nuggets.forEach((n,i)=>n.visible=i>=age*6.22);
  if(age>=until){food.visible=false;scores(3,29);sayPet('吃饱啦 ♥');facing=view[0];transition('watch',4)}
 }else if(state==='sleep'){
  if(age>until){job='wander';autoTurn=true;transition('wake',.71)}
  else if(age>5.7&&autoTurn){autoTurn=false;job='dream';transition('roll',2.06)}
 }else if(state==='roll'&&age>=until){
  if(job==='dream')transition('sleep',6.1);else{scores(1);transition('wake',.72);job='rest'}
 }else if(state==='wake'&&age>=until)transition('stretch',1.52);
 else if(state==='stretch'&&age>=until){
  if(job==='wander'&&!route.length)startTask('wander');else nextMotion()
 }else if(state==='settle'){
  landBend=1-clamp(age/until,0,1);if(age>=until)nextMotion()
 }else if(state==='pet'&&age>=until)transition('watch',3.62);
 else if(state==='watch'){
  if(petTime>autoSwatCheck&&petTime>petCooldown&&!drag&&zone==='floor'&&age>1.28){
   autoSwatCheck=petTime+1.37;
   const it=freeIcon();if(it&&a.distanceTo(it.body.position)<2.1)startTask('bat')
  }
  if(state==='watch'&&age>until){
    const activity=zone==='desk'?'wander':['wander','desk','wander','bed'][roamStep++%4];
    autoTurn=true;startTask(activity)
  }
 }
 kittenPose(dt,t);
 if(tracking){
  const b=1-Math.exp(-dt*4.2);
  const desired=[.55,.391,2.56,a.x-.45,a.y+.37,a.z];
  view=view.map((v,i)=>i===0?v+angleDiff(v,desired[i])*b:mix(v,desired[i],b));camera()
 }
 if(!banner.hidden){
  const p=screenPos(catTarget.anchor);banner.hidden=petTime>bubbleEnd;
  banner.style.left=clamp(p.x,81,innerWidth-81)+'px';banner.style.top=clamp(p.y-8,53,innerHeight-50)+'px'
 }
 if(hintFor&&petTime>=hintFor){$('#petHint').textContent='轻点摸头，拖动小橘把它抱起来。';hintFor=0}
}
syncPetPanel();kittenPose(.015,0);
