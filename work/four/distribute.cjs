const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
fs.mkdirSync('src',{recursive:true});
const write=(f,c)=>fs.writeFileSync('src/'+f,c);
for(const file of ['interaction.js','pet.js','world.js','bindings.cs','panel.css','panel.js','panel.html','hills.png','room.ico','land-prompt.md','help.txt'])write(file,fs.readFileSync(file));
write('Room.cs',read('Room.cs').replace(/^.*\b(TestOnly|SetupTest)\b.*$/gm,''));
write('room.js',read('room.js').replace('./cannon/dist/cannon-es.js','cannon-es').replaceAll('./three/examples/','three/examples/'));
write('preview.html',read('preview.html').split('<script>')[0].replace(/<main[\s\S]*?<\/main>/,'<main></main>'));
write('three-license.txt',read('../three/LICENSE'));
write('cannon-license.txt',read('../cannon/LICENSE'));
write('build.cjs',read('build.cjs').replace("let page=", "require('esbuild').buildSync({stdin:{contents:['room','interaction','panel','pet','world'].map(n=>read(n+'.js')).join('\\n'),resolveDir:__dirname},bundle:true,format:'iife',minify:true,outfile:'bundle.js'});\nlet page=").replace('../three/LICENSE','three-license.txt').replace('../cannon/LICENSE','cannon-license.txt'));
write('package.json',JSON.stringify({name:'sunny-room',version:'4.0.0',private:true,scripts:{build:'node build.cjs'},dependencies:{three:'0.180.0','cannon-es':'0.20.0'},devDependencies:{esbuild:'0.25.12'}},null,2));
write('compile.ps1',"\ufeff"+read('compile.ps1').replace('param([switch]$Test)','').replace(/\$out=if.*/,"$out='release'").replaceAll('../wv/','wv/').replace(/if\(\$Test\).*/,''));
for(const file of ['lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt']){
 fs.mkdirSync('src/wv/'+require('path').dirname(file),{recursive:true});write('wv/'+file,fs.readFileSync('../wv/'+file))
}
write('README.md','# 晴窗小屋 4.0\n\n普通使用请直接解压 Windows 成品包。此处供继续开发。\n\n## 在 Windows x64 编译\n\n安装 Node.js 和 npm 后，在源码目录依次执行 npm install、npm run build、.\\compile.ps1。前两步生成 app.html，最后一步使用 .NET Framework 自带的 C# 编译器生成 release 目录下的程序。\n\n- Room.cs 提供本机文件夹、程序选择、快捷方式保存和启动。仅在实际运行程序时可用。\n- room.js、interaction.js、panel.js 分别控制模型、物理交互和两个新面板，构建时按顺序拼接。\n- preview.html 是界面模板，panel.html 和 panel.css 是弹窗与样式。build.cjs 将其与场景代码、窗景资源合并到同一页。\n- wv 目录含 Microsoft.Web.WebView2 1.0.3650.58 所需的运行库与许可文件。需系统已安装 WebView2 运行时。\n- 便签保存在当前用户的浏览器数据目录，入口与快捷方式独立保存。详见 help.txt。\n');


