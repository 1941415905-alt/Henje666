using System;
using System.IO;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
public sealed partial class Room{
    static string root=AppDomain.CurrentDomain.BaseDirectory;
    static void Log(string s){File.AppendAllText(root+"result.log",s+"\n");}
    static partial void SetupTest(ref string dir){dir=root+"Save"+Environment.GetEnvironmentVariable("ROOM_QA");}
    protected override void OnLoad(EventArgs e){base.OnLoad(e);Opacity=0;ShowInTaskbar=false;ClientSize=new Size(1680,1050);}
    void Check(bool ans,string m){if(!ans)throw new Exception("FAIL "+m);Log("通过 "+m);}
    async Task WaitJS(CoreWebView2 core,string expr){
        for(int i=0;i<36;i++){
            if(await core.ExecuteScriptAsync("!!("+expr+")")=="true")return;
            await Task.Delay(150);
        }
        throw new Exception("超时 "+expr+" "+await core.ExecuteScriptAsync("document.getElementById('tip').textContent"));
    }
    partial void TestOnly(CoreWebView2 core){
        core.NavigationCompleted+=async (o,a)=>{
            try{
                await WaitJS(core,"document.querySelector('#stage canvas')&&localStorage.getItem('sunny.room.layout4')");
                Check(LocalApp(DefaultFile("phone"))&&LocalApp(DefaultFile("game")),"微信及 Steam 快捷方式路径");
                string file=root+"unit.lnk";
                if(list.Count==0){
                    Store(new[]{file},false);
                    Check(GetIcon(list[0])!=null,"读取程序图标");
                    File.WriteAllText(root+"paper.txt","示例");
                    SetBinding("books","doc",root+"paper.txt");SetBinding("drawer","folder",root);
                    SetBinding("phone","app",file);
                    await core.ExecuteScriptAsync("document.dispatchEvent(new KeyboardEvent('keydown',{key:'w'}))");
                    await WaitJS(core,"document.querySelector('.showRoom')");
                    await core.ExecuteScriptAsync("document.querySelector('.showRoom').click();document.querySelector('#skyOpen').click();document.querySelector('#toolBody button:nth-child(3)').click()");
                    await WaitJS(core,"JSON.parse(localStorage.getItem('sunny.room.layout4')).length===5");
                    Log("通过 衣柜放到房间");
                }else{
                    Check(bindings.Count==3&&bindings["phone"].file==file,"重启后三个绑定");
                    await WaitJS(core,"JSON.parse(localStorage.getItem('sunny.room.layout4')).some(e=>e.id==='"+list[0].id+"')&&JSON.parse(localStorage.getItem('sunny.sky.4')).weather==='snow'");
                    Log("通过 重启恢复软件方块和下雪");
                }
                await Task.Delay(1300);
                string doc=await core.CallDevToolsProtocolMethodAsync("DOM.getDocument","{}");
                dynamic tree=json.DeserializeObject(doc);
                string res=await core.CallDevToolsProtocolMethodAsync("DOM.querySelector",json.Serialize(new {nodeId=(int)tree["root"]["nodeId"],selector="#loadTrack"}));
                int node=(int)((dynamic)json.DeserializeObject(res))["nodeId"];
                await core.CallDevToolsProtocolMethodAsync("DOM.setFileInputFiles",json.Serialize(new {nodeId=node,files=new[]{root+"sound.wav"}}));
                await WaitJS(core,"document.querySelector('#player').readyState>=2");
                Log("通过 本地音频读取");
                Check(bindings["phone"].file==file,"确认只启动测试程序");
                foreach(var cmd in new[]{"openObject","run"}){
                    string id=cmd=="run"?list[0].id:"phone";
                    DateTime prev=File.GetLastWriteTimeUtc(root+"ran.txt");
                    await core.ExecuteScriptAsync("window.chrome.webview.postMessage({action:'"+cmd+"',id:'"+id+"'})");
                    await Task.Delay(800);
                    Check(File.GetLastWriteTimeUtc(root+"ran.txt")>prev,cmd+" 启动本地测试软件");
                }
                Log("结束");
            }catch(Exception err){Log(err.ToString());}finally{BeginInvoke((Action)Close);}
        };
    }
}
