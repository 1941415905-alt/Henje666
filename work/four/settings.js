document.body.insertAdjacentHTML('beforeend',`
<style>
#prefs5{position:fixed;right:var(--edge);bottom:calc(var(--edge) + 54px);z-index:15;padding:9px 13px;border-radius:20px;color:#623f29}
#config5{width:min(380px,90vw);max-height:85vh;overflow:auto;padding:22px;background:#fff7e9;color:#593825;user-select:none}
#config5 label{display:flex;align-items:center;justify-content:space-between;font-size:14px;min-height:31px}
#config5 input{accent-color:#b55b32;width:52%}
#config5 input[type=checkbox]{width:18px;height:18px}
#config5 h3{font-size:15px;margin:16px 0 5px;border-top:1px solid #ecdac5;padding-top:12px}
#config5 button{padding:9px 18px;background:#81472d;color:white;border-radius:22px;margin-top:12px}
</style>
<button id="prefs5" class="glass">设置</button>
<dialog id="config5"><h2>小屋设置</h2>
<label>主屏壁纸模式<input id="wall" type="checkbox"></label>
<label>登录 Windows 时启动<input id="startup" type="checkbox"></label>
<small>桌面文件自动收入衣柜，关闭壁纸模式即可恢复桌面。全屏应用运行时自动暂停壁纸。</small>
<label>帧率上限<select id="fps5"><option>15</option><option>30</option><option>60</option></select></label>
<h3>灯光 · 在天气面板开灯</h3>
<div id="light5"></div><h3>环境音与动作音量</h3><div id="sound5"></div>
<button id="done5">完成</button></dialog>`);
const config5=$('#config5');
$('#prefs5').onclick=()=>config5.showModal();
$('#done5').onclick=()=>config5.close();
config5.onkeydown=e=>e.stopPropagation();
function save5(){
 localStorage.setItem('sunny5',JSON.stringify(prefs));
 sky.dirty=true;
 for(const key of ['rain','wind'])if(noise5[key])noise5[key].gain.setTargetAtTime(prefs[key]/350,audio5.currentTime,.1)
}
$('#fps5').value=prefs.fps;
$('#fps5').onchange=e=>{prefs.fps=+e.target.value;save5()};
for(const [key,name] of Object.entries({power:'灯光亮度',hue:'灯光颜色',warm:'冷色 → 暖色',pulse:'呼吸氛围灯',rain:'雨声',wind:'风声',bird:'鸟鸣',cat:'摸猫叫声',step:'猫咪脚步',door:'衣柜门',tap:'点击'})){
 const label=document.createElement('label'),input=document.createElement('input');
 label.textContent=name;
 input.type=key==='hue'?'color':'range';
 input.max=key==='power'?200:100;
 input.value=prefs[key];
 input.oninput=()=>{prefs[key]=key==='hue'?input.value:+input.value;save5()};
 input.onchange=()=>effect5(key);
 label.append(input);
 $(['power','hue','warm','pulse'].includes(key)?'#light5':'#sound5').append(label)
}
for(const key of ['wall','startup'])$('#'+key).onchange=e=>send(key,e.target.checked?'on':'off');
function applyDesktop5(d){
 if(typeof d.wall!=='boolean')return;
 $('#wall').checked=d.wall;$('#startup').checked=d.startup;
 if(d.settings&&!config5.open)config5.showModal();
 if(window.roomHalted!==d.halt){
  window.roomHalted=d.halt;
  if(audio5)d.halt?audio5.suspend():audio5.resume()
 }
}
let audio5;
const noise5={};
function start5(){
 if(audio5)return;
 const a=audio5=new AudioContext();
 const buffer=a.createBuffer(1,a.sampleRate*4,a.sampleRate),samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 for(const key of ['rain','wind']){
  const source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=noise5[key]=a.createGain();
  source.buffer=buffer;source.loop=true;
  filter.type=key==='rain'?'highpass':'lowpass';
  filter.frequency.value=key==='rain'?2200:390;
  gain.gain.value=prefs[key]/350;
  source.connect(filter).connect(gain).connect(a.destination);source.start()
 }
}
function effect5(key){
 const spec={cat:[490,820,360,.48],step:[143,91,60,.075],door:[175,285,146,.29],tap:[660,520,340,.055],bird:[1700,3100,2200,.22]}[key];
 if(!spec||!audio5||!prefs[key]||window.roomHalted)return;
 const a=audio5,t=a.currentTime,o=a.createOscillator(),g=a.createGain(),[x,y,z,len]=spec;
 o.type=key==='cat'||key==='door'?'triangle':'sine';
 o.frequency.setValueAtTime(x,t).linearRampToValueAtTime(y,t+len*.45).linearRampToValueAtTime(z,t+len);
 g.gain.setValueAtTime(0,t).linearRampToValueAtTime(prefs[key]/500,t+.015).exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(a.destination);o.start();o.stop(t+len)
}
window.addEventListener('pointerdown',()=>{start5();effect5('tap')},true);
setInterval(()=>effect5('bird'),5900);
