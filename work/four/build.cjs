const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
let page=read('preview.html').split('<script>')[0].replace('昼夜预览','三维卧室').replace(/<main[\s\S]*?<\/main>/,'<main id="stage" aria-label="拖动旋转，右键移动，滚轮缩放，拖动彩色图标"></main>')
 .replace('</style>',`
#stage{cursor:grab}#stage canvas{display:block;touch-action:none;position:relative}
#stage.drag{cursor:grabbing}
#reset{padding:0 12px}
#name{position:fixed;pointer-events:none;border-radius:20px;font-size:13px;padding:7px 13px;background:#281a12df;color:white;box-shadow:0 4px 12px #36281028;transform:translate(-50%,-100%);white-space:nowrap}
#keys{font-size:13px;bottom:var(--edge);right:var(--edge);width:41px;height:41px;justify-content:center}
dialog{border:1px solid var(--halo);padding:24px 28px;border-radius:26px;box-shadow:0 14px 42px #20130345;background:var(--panel);color:var(--ink);backdrop-filter:blur(25px);width:min(90%,375px);font-size:14px}
dialog::backdrop{background:#24190f48}dialog h2{margin:0 0 18px;font-size:20px}dialog p{display:flex;justify-content:space-between;margin:12px 0;gap:12px}dialog small{color:var(--sub);line-height:1.7;display:block;border-top:1px solid var(--line);padding-top:14px}dialog button{width:100%;padding:9px;margin-top:18px;background:var(--accent);color:var(--on)}
@media(max-width:810px){#keys{bottom:80px}#reset span{display:none}#reset{padding:0 8px}}
@media(max-width:480px){#wide,#wideSep{display:none}}
@media(max-width:365px){#clean{display:none}}
</style>`)
 .replace(' <span class="v"></span>',` <button id="reset" title="把四枚图标放回搁板（R）" aria-label="图标归位"><svg viewBox="0 0 24 24"><path d="M3 5v6h6M3.2 11a9 9 0 1 1 2.2 7"/></svg><span>图标归位</span></button><span class="v"></span>`);
page+=`<div id="name" hidden></div><button id="keys" class="glass" title="操作说明" aria-label="操作说明"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3.1 3.1 0 1 1 4.7 2.7q-1.7.8-1.7 2.3M12 17v.1"/></svg></button>
<dialog><h2>晴窗小屋 · 操作指南</h2><p><b>旋转、平移、缩放</b>左拖、右拖、滚轮</p><p><b>小橘、电脑、衣柜</b>P、C、W</p><p><b>物品设置</b>右键单击物品</p><p><b>打开软件</b>双击房间里的方块</p><p><b>房间图标归位</b>R</p><p><b>全景、床边、书桌</b>1、2、3</p><p><b>全屏、隐藏控件</b>F、H</p><small>从衣柜拖出软件，放到已有方块上即可互换。房间内两个方块可叠放，拖回衣柜即可收纳。陪小橘玩时，鼠标在家具上稍停即可引导它跳过去。按 Esc 结束追逐。点窗户换天气，点唱片机选音乐。</small><button>回到小屋</button></dialog>
<script>window.onerror=function(msg){const t=document.getElementById('tip');t.textContent=/webgl/i.test(msg)?'请开启硬件加速再试':'小屋遇到错误，请关闭后重新打开';t.className='show'};<\/script>`;
page=page.replace('</style>', read('panel.css')+'\n</style>');
page+=read('panel.html');
page+='\n<!--\n'+read('../three/LICENSE')+'\n'+read('../cannon/LICENSE')+'\n-->\n';
page+='<script>'+read('bundle.js').replaceAll('</script','<\\/script').replace('HILLS_ASSET',()=>fs.readFileSync('hills.png').toString('base64'))+'</script></html>';
fs.writeFileSync('app.html',page);
