const prefs={power:100,warm:62,hue:'#ffc481',pulse:20,fps:30,rain:0,wind:0,bird:0,cat:32,step:15,door:22,tap:10};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('sunny5')))}catch{}
const ambient5=new T.PointLight(0xffaa77,0,7);
ambient5.position.set(-2,2,1);
scene.add(ambient5);
function dayShade(h){return Math.min(1,Math.max(0,6.5-h,h-17))}
