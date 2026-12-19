import * as T from 'three';
import * as C from './cannon/dist/cannon-es.js';
import {RoundedBoxGeometry} from './three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from './three/examples/jsm/utils/BufferGeometryUtils.js';
const $=s=>document.querySelector(s),root=document.documentElement,stage=$('#stage');
const PI=Math.PI, tau=PI*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
let seed=593;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,90);
const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
stage.append(gl.domElement);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
gl.shadowMap.autoUpdate=false;
let shadows=()=>gl.shadowMap.needsUpdate=true;
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const fixed=group(scene),rear=group(scene),side=group(scene),greenery=[],curtains=[];
const cache=new Map(),shapes=new Map();
function tex(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4;return a
}
const grain=tex(1024,512,(c,w,h)=>{
 c.fillStyle='#f8f5ec';c.fillRect(0,0,w,h);
 for(let k=0;k<3000;k++){
 let y=rand()*h,amp=1+rand()*4,dx=rand()*w,len=rand()*w*.7+25;
 c.lineWidth=rand()*1.9+.2;c.strokeStyle=rand()>.55?'rgba(120,59,23,'+rand()*.13+')':'rgba(255,255,255,.45)';
 c.beginPath();for(let x=dx-len;x<dx+len;x+=8)c.lineTo(x,y+Math.sin(x*.008+y*.05)*amp+3*Math.sin(x*.014+y*.03)+rand());c.stroke();
 }
});
const cloth=tex(512,512,(c,w,h)=>{
 c.fillStyle='#f4efe7';c.fillRect(0,0,w,h);for(let j=0;j<512;j+=2){c.fillStyle='rgba(110,71,20,'+(rand()*.12)+')';c.fillRect(j,0,1,h);c.fillRect(0,j,w,1)}
});
const plaid=tex(512,512,(c,w,h)=>{
 c.fillStyle='#fbebc8';c.fillRect(0,0,w,h);
 for(let i=0;i<512;i+=92){for(let [v,a,col] of [[0,48,'#7081509a'],[7,2,'#f5e8c9ad'],[39,2,'#f5e8c9ad'],[56,3,'#af6935a6']]){c.fillStyle=col;c.fillRect(i+v,0,a,h);c.fillRect(0,i+v,w,a)}}
 for(let j=0;j<512;j+=2){c.fillStyle='#fff9e030';c.fillRect(j,0,1,h);c.fillRect(0,j,w,1)}
});
const mat=(col,opts={})=>new T.MeshStandardMaterial({color:col,roughness:.67,...opts});
function paint(c){if(c.isMaterial)return c;if(!cache.has(c))cache.set(c,mat(c));return cache.get(c)}
function wood(c){return mat(c,{map:grain,roughness:.61})}
const oak=wood(0xdda064),maple=wood(0xf3bd80),nut=wood(0xb47440),chest=wood(0xc78a52),trim=wood(0x96572e);
const cream=0xfff1cc,copper=0xb76b38,cafe=0x673c27,ink=0x322535,gold=0xeca541,leaf=0x6a9441;
const linen=mat(0xffefd5,{map:cloth}),olive=mat(0x9eaa6b,{map:cloth}),clay=mat(0xe77a44,{map:cloth});
function add(p,geo,m,x,y,z,cast=true){
 let o=new T.Mesh(geo,paint(m));p.add(o);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;return o
}
function geo(k,make){if(!shapes.has(k))shapes.set(k,make());return shapes.get(k)}
function box(p,m,x,y,z,w,h,d,r=0,n=2){
 let a=geo([w,h,d,r,n].join('/'),()=>r?new RoundedBoxGeometry(w,h,d,n,r):new T.BoxGeometry(w,h,d));
 return add(p,a,m,x,y,z)
}
const sphere=new T.SphereGeometry(1,20,14);
function ball(p,m,x,y,z,a,b=a,c=a){let o=add(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
function cyl(p,m,x,y,z,a,h,b=a,n=32){return add(p,geo('cy'+[a,b,h,n].join(),()=>new T.CylinderGeometry(a,b,h,n),m),m,x,y,z)}
function loop(p,m,x,y,z,r,d,n=48){let o=add(p,new T.TorusGeometry(r,d,7,n),m,x,y,z);o.rotation.x=PI/2;return o}
function path(p,m,r,pts){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(u=>V(...u))),Math.max(9,pts.length*4),r,7,false),m,0,0,0)}
function stick(p,m,r,a,b,r2=r){
 let start=V(...a),end=V(...b),mid=start.clone().lerp(end,.5),dir=end.sub(start);
 let o=cyl(p,m,...mid.toArray(),r2,dir.length(),r,12);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o
}
const soft=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#ffffffb0');g.addColorStop(.78,'#ffffff37');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
function shade(p,x,y,z,w,d,a=.44){
 const o=add(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,color:0x361803,transparent:true,opacity:a,depthWrite:false}),x,y+.007,z,false);
 o.rotation.x=-PI/2;o.receiveShadow=false;return o
}
function batch(p){
 p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),by=new Map();
 p.traverse(o=>{if(!o.isMesh||o.userData.animated||o.material.transparent||o.material.isMeshBasicMaterial)return;
 let k=o.material.uuid+'-'+o.castShadow;if(!by.has(k))by.set(k,[]);by.get(k).push(o)});
 for(const list of by.values()){
 if(list.length<2)continue;
 let gs=list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent();return g});
 const g=mergeGeometries(gs);if(g)add(p,g,list[0].material,0,0,0,list[0].castShadow);
 for(let a of gs)a.dispose()
 }
}
const world=new C.World({gravity:new C.Vec3(0,-13,0),allowSleep:true});
world.solver.iterations=18;world.defaultContactMaterial.friction=.51;world.defaultContactMaterial.restitution=.24;
world.defaultContactMaterial.contactEquationStiffness=1e7;
const surfaces=[];
function solid(x,y,z,w,h,d,land=true,angle=0){
 const body=new C.Body({mass:0,shape:new C.Box(new C.Vec3(w/2,h/2,d/2)),position:new C.Vec3(x,y,z)});
 body.quaternion.setFromEuler(0,angle,0);world.addBody(body);
 if(land)surfaces.push({x,z,w,d,y:y+h/2});return body
}
function block(p,m,x,y,z,w,h,d,r=.03){
 solid(x,y,z,w,h,d);return box(p,m,x,y,z,w,h,d,r)
}
// 地面与开敞的两面墙
function board(m,y,height,outline,bev){
 const f=new T.Shape();outline.forEach(([x,z],i)=>i?f.lineTo(x,-z):f.moveTo(x,-z));f.closePath();
 const a=new T.ExtrudeGeometry(f,{depth:height,bevelEnabled:!!bev,bevelSegments:4,bevelThickness:bev,bevelSize:bev});
 a.rotateX(-PI/2);return add(fixed,a,m,0,y,0)
}
board(nut,-.235,.12,[[-4.97,-3.47],[4.93,-3.47],[4.93,1.36],[2.85,3.43],[-4.97,3.43]],.084);
const planks=[0xf0b37a,0xe7ab6c,0xf3bc84,0xe8a86b,0xedaf71].map(wood);
for(let i=0;i<18;i++){
 let a=-3.4+i*6.8/18,b=a+6.8/18-.004;
 let stop=z=>Math.min(4.9,6.23-z);
 board(planks[Math.floor(rand()*5)],-.036,.035,[[-4.9,a],[stop(a),a],[stop(b),b],[-4.9,b]],0)
}
solid(0,-.17,0,10,.34,7);
solid(0,3,-3.48,10,.0+6,.2,false);solid(0,3,3.5,10,6,.2,false);
solid(-5,3,0,.2,6,7,false);solid(5,3,0,.2,6,7,false);
solid(4,3,2.4,4,6,.18,false,PI/4);
shade(scene,0,-.36,0,15,10,.49);
const plaster=mat(0xffe4c9);
box(rear,plaster,0,1.85,-3.43,9.93,3.77,.17,.07);
box(rear,oak,0,3.78,-3.42,10.06,.135,.23,.057);
box(rear,chest,0,.12,-3.3,9.88,.24,.11,.03);
box(rear,oak,4.92,1.88,-3.42,.16,3.82,.215,.07);
const wc=.78,ww=4.18;
for(const [y,z,h,d] of [[.52,0,1.04,6.86],[3.53,0,.44,6.86],[2.18,-2.37,2.32,2.12],[2.18,3.15,2.32,.57]])box(side,plaster,-4.93,y,z,.16,h,d);
box(side,oak,-4.93,3.78,0,.23,.135,6.98,.052);
box(side,oak,-4.93,1.88,3.38,.215,3.82,.16,.07);
box(side,chest,-4.8,.12,0,.11,.24,6.7,.03);
for(let i=0;i<=6;i++)box(side,oak,-4.82,2.17,wc-ww/2+ww*i/6,.115,2.34,i%3===0?.077:.044,.015);
for(let i=0;i<=3;i++)box(side,oak,-4.81,1.04+2.27*i/3,wc,.13,i%3===0?.105:.047,ww+.15,.015);
box(side,maple,-4.74,1.03,wc,.32,.095,ww+.29,.042);
const atlas=new T.TextureLoader().load('data:image/png;base64,HILLS_ASSET');atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
function picture(night=false,repeat=.99){
 const t=atlas.clone();t.repeat.set(repeat,.493);t.offset.set((1-repeat)/2,night?.003:.504);t.needsUpdate=true;return t
}
let views=[];
for(let i=0;i<2;i++){
 const m=new T.MeshBasicMaterial({map:picture(i),transparent:!!i,opacity:i?0:1});
 const o=add(side,new T.PlaneGeometry(4.47,2.54),m,-4.996+.005*i,2.14,wc,false);o.rotation.y=PI/2;views.push(o)
}
stick(side,nut,.036,[-4.64,3.51,-1.92],[-4.64,3.51,3.34]);
for(let s of [-1,1]){
 const z=wc+s*2.115;
 for(let i=-2;i<=2;i++){
  let zz=z+i*.106;
  let cv=box(side,linen,-4.62+Math.cos(i*2)*.045,1.913,zz,.15,3.105+i*i*.019,.165,.07);
  cv.rotation.x=i*.008;cv.userData.animated=true;cv.geometry=cv.geometry.clone();
  curtains.push({cv,base:cv.geometry.attributes.position.array.slice(),s,i});
  loop(side,maple,-4.64,3.48,zz,.068,.015,20).rotation.x=0
 }
}

// 木作、收纳和灯光
const covers=[0x62794c,0xda7747,0xefd194,0x5e8881,0xf7e6bb,0xc99553];
function books(p,x,y,z,n,s=1){
 for(let i=0;i<n;i++){
 let h=(.4+rand()*.22)*s,w=.097*s,xx=x+i*.109*s;
 box(p,covers[(i+2)%6],xx,y+h/2,z,w,h,.31*s,.013,1);
 box(p,cream,xx,y+h*.8,z+.157*s,w*.7,.017*s,.005);
 box(p,cafe,xx,y+h*.21,z+.157*s,w*.8,.009,.005);
 }}
function basket(p,x,y,z,w,h,d){
 box(p,chest,x,y+h*.5,z,w,h,d,.05);
 for(let i=0;i<8;i++)box(p,i%2?oak:maple,x,y+.04+(h-.08)*i/7,z+d/2,w-.07,.023,.022,.011,1);
 for(let i=1;i<13;i++)box(p,oak,x+w*(i/13-.5),y+h/2,z+d/2+.008,.02,h-.02,.02);
 box(p,maple,x,y+h-.02,z,w+.035,.065,d+.03,.03);
 box(p,trim,x,y+h*.71,z+d*.51+.018,w*.28,.08,.02,.01)
}
function plant(p,x,y,z,s=1,col=cream){
 let f=group(p,x,y,z);f.scale.setScalar(s);
 cyl(f,col,0,.15,0,.19,.3,.147);loop(f,col,0,.288,0,.18,.023);
 cyl(f,cafe,0,.306,0,.158,.012);
 for(let i=0;i<10;i++){
 const a=i*2.4,k=i/11,r=.12+.27*k,h=.99-.54*k;
 const X=Math.cos(a)*r,Z=Math.sin(a)*r;
 stick(f,0x466530,.009,[0,.26,0],[X*.9,h,Z*.9]);
 let l=ball(f,[0x929c33,0x557928,0x88a63a,0x496f35][i%4],X,h,Z,.097,.17,.05);
  l.rotation.order='YXZ';l.rotation.y=PI/2-a;l.rotation.x=.28+1.13*k;
  l.userData.animated=true;greenery.push({l,a:l.rotation.x,g:i*1.31+x,b:l.position.x});
 }
 shade(p,x,y,z,s*.68,s*.62);
}
function drawer(p,x,y,z,w,h,d){
 box(p,nut,x,y+h/2,z,w,h,d,.07);
 for(let i=0;i<3;i++){
 const Y=y+(i+.5)*h/3;box(p,oak,x,Y,z+d/2,w-.055,h/3-.019,.065,.028);
 box(p,trim,x,Y+h*.045,z+d/2+.036,w*.29,.042,.018,.009)
 }}
const lampLights=[],bulbs=[],halos=[];
function lamp(x,y,z,scale,mush){
 const f=group(fixed,x,y,z);f.scale.setScalar(scale);
 cyl(f,oak,0,.046,0,.195,.087,.19);
 if(!mush) cyl(f,copper,0,.407,0,.035,.72);
 else ball(f,cream,0,.29,0,.145,.3,.145);
 let ht=mush?.55:.8,r=.31;
 let m=mat(mush?0xff9d38:0xffde98,{emissive:0xffaf4f,emissiveIntensity:0});
 const cap=add(f,new T.SphereGeometry(r,28,14,0,tau,0,PI*.52),m,0,ht,0,false);cap.scale.y=.93;
 const base=cyl(f,m,0,ht,0,.308,.052,.302);base.castShadow=false;
 if(mush){for(let j=0;j<9;j++){let a=j*tau/9;ball(f,cream,.28*Math.cos(a),ht+.107,.28*Math.sin(a),.034)}}else cyl(f,oak,0,ht+.296,0,.075,.039);
 bulbs.push(m);let L=new T.PointLight(0xffae50,0,4.7,1.55);scene.add(L);L.position.set(x+.184,y+(ht-.075)*scale,z+.212);lampLights.push(L);
 const halo=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,color:0xff9f37,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));halo.position.set(x,y+(ht+.07)*scale,z);halo.scale.setScalar(scale*1.8);halos.push(halo);scene.add(halo);
}
solid(-3.32,1.38,-2.69,1.97,2.76,1.11);
const panels=[],closet=group(scene,-3.32,0,-2.69);
box(closet,nut,0,1.38,-.496,1.97,2.76,.112,.035);
box(closet,nut,0,.342,0,1.97,.684,1.11,.053);
for(const y of [.69,1.314,1.942,2.65])box(closet,maple,0,y,0,1.88,.067,1.105,.022);
for(const x of [-.945,.945])box(closet,chest,x,1.387,0,.094,2.739,1.107,.041);
const cabinetLight=new T.PointLight(0xffcc8a,0,2.66,1.4);
cabinetLight.position.set(0,1.98,1.1);closet.add(cabinetLight);
const cabinetIcons=group(closet);
for(let j=0;j<3;j++){
 let y=.87+j*.625;
 for(let k=0;k<2;k++)box(closet,[olive,clay,linen][(j+k)%3],-.55,y-.081+k*.139,.116,.49,.125,.621,.058,3);
}
box(fixed,maple,-3.32,2.74,-2.68,2.03,.12,1.16,.055);
for(let i of [-1,1]){
 let pivot=group(closet,i*.929,1.668,.581);panels.push({pivot,i});
 box(pivot,oak,-i*.46,0,0,.916,1.963,.105,.041);
 ball(pivot,nut,-i*.823,-.119,.102,.071);
 cyl(pivot,0xeab679,-i*.823,-.119,.068,.043,.068).rotation.x=PI/2;
 box(fixed,oak,-3.32,.383+i*.148,-2.112,1.86,.276,.096,.032);
 box(fixed,trim,-3.32,.383+i*.148,-2.058,.4,.046,.02,.009);
}
basket(fixed,-4.015,2.8,-2.798,.47,.35,.565);plant(fixed,-2.51,2.8,-2.79,.55);
for(let i=0;i<10;i++)ball(fixed,i%2?leaf:0x879f3b,-2.47+Math.sin(i*4)*.07,2.93-i*.081,-2.08+Math.max(0,.12-i*.028)*-.9,.071,.092,.039).rotation.z=Math.sin(i*4)*.59;
shade(fixed,-3.25,0,-2.5,3.02,1.86,.62);
plant(fixed,-4.14,0,-1.54,1.5);
solid(-4.14,.455,-1.54,.45,.91,.44);
solid(-4.015,2.973,-2.798,.47,.35,.565);
solid(-2.51,2.96,-2.79,.235,.32,.23);
block(fixed,oak,-4.01,.325,2.315,1.018,.65,.846,.097);
box(fixed,trim,-4.01,.29,2.735,.864,.42,.015,.007);books(fixed,-4.35,.091,2.69,7,.714);
lamp(-4.306,.65,2.43,.76,true);
solid(-4.306,.984,2.43,.359,.66,.362);
shade(fixed,-4,.0,2.31,1.59,1.44);
// 床具
block(fixed,chest,-2.69,.205,.32,3.86,.346,2.715,.125);
box(fixed,nut,-4.561,.48,.32,.166,.942,2.832,.082);
block(fixed,linen,-2.65,.469,.32,3.67,.332,2.692,.159);
shade(fixed,-2.68,0,.38,6,4.48,.67);
function softbox(m,x,y,z,w,h,d,r,fold){
 const g=new RoundedBoxGeometry(w,h,d,9,r),v=g.attributes.position;
 for(let i=0;i<v.count;i++){
 let u=v.getX(i),t=v.getZ(i),k=v.getY(i);
 let f=Math.sin(t*11+u*2)*.009+Math.cos(t*5-u)*.011+.007*Math.cos(19*u+6*t);
 if(fold)f-=.016*Math.pow(Math.cos(t*6),10);
 v.setY(i,k+f)
 }g.computeVertexNormals();return add(fixed,g,m,x,y,z)
}
softbox(linen,-2.15,.667,.32,2.885,.309,2.823,.152,true);
box(fixed,0xf8d6aa,-2.154,.477,.32,2.886,.102,2.826,.051,4);
softbox(linen,-3.37,.812,.32,.38,.169,2.81,.084,false);
softbox(mat(0xfffffa,{map:plaid}),-1.65,.842,.32,1.229,.099,2.82,.049,false);
solid(-2.15,.72,.32,2.88,.2,2.816);
solid(-1.65,.852,.32,1.22,.074,2.82);
solid(-3.99,.872,.32,.79,.481,2.459);
solid(-3.571,.96,.32,.364,.452,.892);
for(let i=0;i<2;i++){
 const sideZ=.32+(i?1:-1)*1.398;
 box(fixed,olive,-1.65,.654,sideZ,1.224,.417,.093,.046);
 for(let k=0;k<32;k++)cyl(fixed,k%3?cream:0xb4a470,-2.24+k*.038,.421+rand()*.013,sideZ,.01,.12,.013,7);
}
for(let j of [-1,1]){
 const pill=softbox(linen,-3.985,.905,.32+j*.643,.818,.337,1.228,.168,false);pill.rotation.z=-.46;pill.rotation.x=.054*j;
}
softbox(clay,-3.586,.991,.32,.346,.42,.875,.16,false).rotation.z=-.33;
// 织毯、矮书架与拖鞋
const rug=[0xeabd84,0xeec28d,0xf7d7a2,0xdda771];
cyl(fixed,0xe7b270,1.16,.024,1.32,1.48,.048);
for(let i=0;i<37;i++)loop(fixed,rug[(i+Math.floor(i/6))%4],1.16,.049,1.32,.026+i*.04,.022,96);
for(let i=-4;i<=4;i++)solid(1.16,.033,1.32+i*.32,2*Math.sqrt(1.45**2-(i*.32)**2),.066,.32);
shade(fixed,1.16,0,1.32,3.51,3.51,.57);
block(fixed,oak,-2.152,.329,2.934,2.24,.658,.654,.104);
box(fixed,trim,-2.152,.32,3.257,2.032,.489,.015);
books(fixed,-3.045,.081,3.206,8,.802);books(fixed,-2.183,.081,3.206,4,.747);
basket(fixed,-1.498,.088,3.132,.51,.379,.389);
plant(fixed,-2.92,.658,2.961,.61,0xffc062);
solid(-2.92,.85,2.96,.234,.39,.243);
solid(-2.06,.808,2.93,.62,.283,.393);
for(let i=0;i<3;i++)box(fixed,covers[i+1],-2.054,.707+i*.092,2.933,.614,.089,.39,.025).rotation.y=rand()*.18;
shade(fixed,-2.18,0,2.865,3.23,1.19,.54);
for(let j of [0,1]){
 let shoe=group(fixed,-.731+j*.42,.037,2.68-j*.183);shoe.rotation.y=-.246+j*.067;
 box(shoe,olive,0,.02,0,.301,.097,.551,.048);ball(shoe,linen,0,.081,-.107,.166,.132,.168);ball(shoe,0x787c4d,0,.076,-.012,.137,.095,.084);
 shade(shoe,0,-.034,0,.49,.716)
}

// 工作区
block(fixed,maple,1.34,1.049,-2.332,5.92,.194,1.785,.092);
for(let z of [-2.97,-1.727])cyl(fixed,oak,-1.373,.505,z,.116,.998,.088);
solid(-1.373,.5,-1.73,.21,1,.21,false);
drawer(fixed,3.609,0,-2.33,1.137,.974,1.475);solid(3.609,.49,-2.33,1.17,.98,1.5);
basket(fixed,-.854,.031,-1.969,.782,.673,.772);
solid(-.854,.34,-1.969,.78,.68,.77);
shade(fixed,1.15,0,-2.26,8,3.57,.53);
for(let i=0;i<4;i++){
 let a=tau*i/4+PI/4;
 stick(fixed,oak,.053,[1.055+.396*Math.cos(a),.032,-.897+.396*Math.sin(a)],[1.055+.266*Math.cos(a),.604,-.897+.266*Math.sin(a)],.075)
}
loop(fixed,nut,1.055,.253,-.897,.337,.029);
cyl(fixed,oak,1.055,.555,-.897,.425,.125,.396);ball(fixed,olive,1.055,.635,-.897,.443,.121,.443);
solid(1.055,.37,-.897,.764,.741,.764);shade(fixed,1.055,0,-.897,1.55,1.54);
const table=1.146;
lamp(-1.191,table,-2.818,1.084,false);books(fixed,-.777,table,-2.946,4,1.21);
solid(-1.19,1.702,-2.818,.44,1.11,.481);solid(-.573,1.458,-2.943,.534,.64,.37);
cyl(fixed,0xf9c186,-.907,1.311,-2.363,.127,.331,.114);
for(let i=0;i<6;i++)stick(fixed,covers[i],.019,[-.903,1.28,-2.36],[-.91+rand()*.319-.15,1.59+rand()*.153,-2.48+rand()*.2]);
shade(fixed,-.85,table,-2.63,1.43,.97);
const pc=group(fixed,.978,table,-2.627);
solid(-.907,1.367,-2.363,.238,.434,.23);
box(pc,chest,0,.057,0,1.061,.112,.554,.055);
box(pc,0xffe4b3,0,.593,0,1.308,1.061,.789,.149,5);
box(pc,0x9b7655,0,.676,.347,1.14,.733,.146,.072,4);
const crtTexture=tex(640,400,()=>{});
const screen=new T.MeshBasicMaterial({map:crtTexture});
box(pc,screen,0,.677,.378,1.077,.668,.108,.053,5);
for(let i=0;i<3;i++)box(pc,0xad7046,-.336,.186+.035*i,.395,.354,.018,.017,.008);
ball(pc,leaf,.484,.212,.395,.064,.064,.034);
solid(.978,1.711,-2.627,1.312,1.13,.784);
shade(fixed,.979,table,-2.51,2.127,1.312);
box(fixed,cream,.96,1.201,-1.864,1.272,.108,.496,.05);
for(let j=0;j<4;j++)for(let i=0;i<11;i++){
 if(j==3&&i>=3&&i<7)continue;
 let large=j===3&&i===7;box(fixed,i%10==0?(j==0?0xe48051:0x91a06b):0xfff3d4,.425+.107*i-(large?.214:0),1.27,-2.018+j*.102,large?.52:.096,.061,.094,.022,1)
}
solid(.96,1.218,-1.864,1.27,.15,.497);
const phone=group(fixed,-.185,table,-2.441);phone.rotation.y=.1;
box(phone,cream,0,.079,0,.558,.151,.36,.069);
const cell=group(phone,0,.476,.014);cell.rotation.x=-.215;
box(cell,ink,0,0,0,.413,.774,.088,.043);
box(cell,mat(0x21c365,{emissive:0x069336,emissiveIntensity:.55}),0,0,.031,.376,.737,.043,.02);
box(cell,ink,0,.328,.06,.11,.032,.01);
for(let i=0;i<2;i++){
 let y=.041-.077*i;ball(cell,0xffffff,i*.1-.05,y,.057,.097-.016*i,.08-.017*i,.012);
 for(let j of [-1,1])ball(cell,0x217c3e,i*.1-.05+j*.031,y+.013,.069,.009)
}
solid(-.185,1.59,-2.44,.458,.856,.273);shade(fixed,-.185,table,-2.44,.822,.621);
const turn=group(fixed,2.477,table,-2.564);
box(turn,0xe75f36,0,.137,0,1.108,.258,.874,.073);
box(turn,0x6c4432,0,.269,0,1.036,.079,.799,.038);
box(turn,0xef6b3b,0,.573,-.437,1.094,.836,.102,.05).rotation.x=-.098;
box(turn,0xcc482c,0,.594,-.401,.943,.681,.083,.041).rotation.x=-.098;
box(turn,cream,0,.139,.446,.435,.067,.04,.019);
for(let j of [1,-1])box(turn,0x683930,.367*j,.144,.437,.178,.132,.024,.011);
const disc=group(scene,2.413,1.47,-2.56);
cyl(disc,ink,0,0,0,.384,.036,undefined,60);
for(let r of [.167,.226,.308,.35])loop(disc,0x443544,0,.022,0,r,.004);
cyl(disc,0xf3813c,0,.02,0,.126,.019);
ball(disc,cream,.074,.032,.003,.019,.007,.016);
cyl(disc,cream,0,.047,0,.011,.041);
path(turn,cream,.017,[[.43,.35,-.28],[.433,.393,-.226],[.36,.403,.006],[.288,.4,.09]]);
solid(2.477,1.343,-2.564,1.12,.404,.88);solid(2.477,1.75,-3,1.114,.79,.12);
shade(fixed,2.477,table,-2.53,1.77,1.35);
drawer(fixed,3.776,table,-2.71,.615,.633,.711);solid(3.776,1.46,-2.71,.62,.63,.71);
plant(fixed,3.77,1.78,-2.71,.727,0xfad589);
solid(3.769,2.02,-2.71,.26,.49,.245);
const pad=group(fixed,2.691,1.27,-1.765);pad.rotation.y=-.2;
box(pad,cream,0,0,0,.71,.177,.351,.086);
for(let s of [-1,1]){
 ball(pad,cream,s*.277,-.019,.046,.139,.128,.222).rotation.y=s*.24;
 cyl(pad,ink,.117*s,.105,.062,.052,.055);
}
box(pad,ink,-.259,.105,-.055,.124,.024,.033);box(pad,ink,-.259,.105,-.055,.033,.024,.124);
for(let i=0;i<4;i++)cyl(pad,[gold,leaf,0xd94f34,0x4d9397][i],.256+.055*Math.sin(PI*i/2),.109,-.057+.055*Math.cos(PI*i/2),.025,.043);
solid(2.69,1.255,-1.765,.822,.222,.439);shade(fixed,2.69,table,-1.765,1.06,.67);
block(fixed,oak,.903,2.628,-2.949,3.624,.122,.742,.058);
for(let x of [-.591,2.308])box(rear,nut,x,2.457,-3.239,.095,.24,.141,.044);
box(rear,oak,3.949,2.26,-3.256,1.331,1.39,.106,.053);
for(let i=0;i<8;i++)for(let j=0;j<8;j++)ball(rear,trim,3.416+i*.154,1.728+j*.155,-3.2,.019,.019,.009);
for(let i=0;i<3;i++){
 let photo=group(rear,4.246,1.966+i*.33,-3.142);photo.rotation.z=i%2===0?.096:-.122;
 box(photo,cream,0,0,0,.374,.293,.024);
 add(photo,new T.PlaneGeometry(.327,.21),new T.MeshBasicMaterial({map:picture(i%2,.66)}),0,.016,.016,false);
 ball(photo,0xed8b3d,0,.128,.027,.03);
}
path(rear,cream,.039,[[3.414,2.343,-3.06],[3.43,2.633,-3.05],[3.647,2.767,-3.05],[3.855,2.635,-3.05],[3.863,2.351,-3.06]]);
for(let x of [3.43,3.85])ball(rear,0xefd4ae,x,2.304,-3.042,.098,.174,.125);
// 彩色树脂图标，两面都可辨认
const icons=[],geomIcon=new RoundedBoxGeometry(.723,.724,.366,5,.151);
const initZ=-2.897,initY=3.056;
const snow=mat(0xfffbef,{roughness:.34});
function glyph(p,i){
 if(i===0){
 box(p,snow,0,-.043,.195,.497,.299,.063,.03);
 box(p,snow,-.129,.098,.194,.241,.133,.057,.026);
 box(p,0xffde91,0,-.065,.216,.483,.248,.051,.023);
 }else if(i===1){
 for(const [x,y,r] of [[-.131,-.028,.114],[0,.023,.163],[.146,-.054,.094]])ball(p,snow,x,y,.19,r,r,.044);
 box(p,snow,0,-.092,.201,.333,.086,.062,.028)
 }else if(i===2){
 for(let k=0;k<3;k++){
 const a=k*tau/3+.45;
 add(p,new T.RingGeometry(.114,.252,28,1,a,2.11),[0xe83e31,0x279661,0xffc022][k],0,0,.203);
 }
 cyl(p,snow,0,0,.2,.127,.028).rotation.x=PI/2;
 cyl(p,0x2188fc,0,0,.224,.097,.031).rotation.x=PI/2;
 }else{
 ball(p,snow,.133,.118,.204,.059,.059,.029);
 const f=new T.Shape();f.moveTo(-.243,-.141);f.lineTo(-.079,.098);f.lineTo(.033,-.052);f.lineTo(.095,.009);f.lineTo(.227,-.141);f.closePath();
 add(p,new T.ExtrudeGeometry(f,{depth:.027,bevelSegments:3,bevelSize:.011,bevelThickness:.011}),snow,0,0,.194);
 }}
for(let i=0;i<4;i++){
 const node=group(scene),m=mat([0xffae18,0x328ff5,0xfff7e7,0xb451da][i],{roughness:.25});
 const shell=add(node,geomIcon,m,0,0,0);
 glyph(node,i);const back=group(node);back.rotation.y=PI;glyph(back,i);
 const body=new C.Body({mass:1,shape:new C.Box(new C.Vec3(.36,.362,.184)),linearDamping:.25,angularDamping:.42,sleepSpeedLimit:.13,sleepTimeLimit:.45});
 world.addBody(body);const mark=shade(scene,0,0,0,1.29,.834);
 icons.push({body,node,m,shell,mark,x:.902+(i-1.5)*.852,title:['文档','云盘','浏览器','相册'][i],key:['docs','cloud','web','pics'][i],builtin:true})
}
function restoreAll(){
 for(let [index,{body:b}] of icons.entries()){
  if(index<4)b.position.set(.902+(index-1.5)*.852,initY,initZ);
  else{let k=index-4;b.position.set(.14+k%4*.974,.61+Math.floor(k/12)*.816,.38+Math.floor(k/4)%3*.937)}
  b.previousPosition.copy(b.position);b.quaternion.set(0,0,0,1);
  b.velocity.setZero();b.angularVelocity.setZero();b.force.setZero();b.torque.setZero();b.aabbNeedsUpdate=true;
  b.fixedRotation=false;b.updateMassProperties();b.wakeUp()
 }shadows()
}
restoreAll();

