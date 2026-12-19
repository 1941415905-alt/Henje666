using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Text;
using System.Threading;
using System.Reflection;
using System.Linq;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

public sealed class Shortcut {
    public string id {get;set;}
    public string name {get;set;}
    public string source {get;set;}
    public bool pinned {get;set;}
}
public sealed class Cmd {
    public string action {get;set;}
    public string id {get;set;}
}
public sealed partial class Room : Form {
    const string Origin = "https://sunny-room.invalid/";
    readonly WebView2 browser = new WebView2();
    readonly string data;
    readonly string config;
    readonly JavaScriptSerializer json = new JavaScriptSerializer(){MaxJsonLength=16777216};
    List<Shortcut> list = new List<Shortcut>();
    readonly Dictionary<string,string> pictures = new Dictionary<string,string>();
    readonly byte[] page;
    bool busy;
    FormWindowState beforeState;
    Rectangle beforeSize;
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr value);
    [DllImport("shell32.dll")] static extern int SHGetKnownFolderPath(ref Guid id, int flags, IntPtr token,out IntPtr result);
    static string Downloads(){
        Guid g=new Guid("374DE290-123F-4565-9164-39C4925E467B");
        IntPtr s; if(SHGetKnownFolderPath(ref g,0,IntPtr.Zero,out s)!=0)return null;
        try{return Marshal.PtrToStringUni(s);}finally{Marshal.FreeCoTaskMem(s);}
    }
    static string Place(string key){
        switch(key){
        case "docs":return Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
        case "down":return Downloads();
        case "home":return Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        case "pics":return Environment.GetFolderPath(Environment.SpecialFolder.MyPictures);
        case "movie":return Environment.GetFolderPath(Environment.SpecialFolder.MyVideos);
        case "music":return Environment.GetFolderPath(Environment.SpecialFolder.MyMusic);
        case "memo":return Path.Combine(Environment.SystemDirectory,"notepad.exe");
        case "paint":return Path.Combine(Environment.SystemDirectory,"mspaint.exe");
        case "calc":return Path.Combine(Environment.SystemDirectory,"calc.exe");
        default:return null;
        }
    }
    static bool LocalApp(string file){
        if(String.IsNullOrWhiteSpace(file)||file.Length<4||!Char.IsLetter(file[0])||file[1]!=':'||file[2]!='\\'||file.IndexOf(':',2)>=0)return false;
        string ext=Path.GetExtension(file).ToLowerInvariant();
        if(ext!=".exe"&&ext!=".lnk")return false;
        return new DriveInfo(file.Substring(0,3)).DriveType!=DriveType.Network && File.Exists(file);
    }
    string LinkPath(Shortcut e){
        Guid id;if(!Guid.TryParseExact(e.id,"N",out id))throw new InvalidDataException();
        return Path.Combine(data,"Links",id.ToString("N")+".lnk");
    }
    string AppPath(Shortcut e){
        if(e.id.StartsWith("desk"))return e.source;
        return String.Equals(Path.GetExtension(e.source),".lnk",StringComparison.OrdinalIgnoreCase)?LinkPath(e):e.source;
    }
    string GetIcon(Shortcut e){
        string encoded;
        if(pictures.TryGetValue(e.id,out encoded))return encoded;
        try{
            var file=AppPath(e);
            if(!LocalApp(file))return null;
            using(var i=Icon.ExtractAssociatedIcon(file))
            using(var bmp=i.ToBitmap())
            using(var ms=new MemoryStream()){
                bmp.Save(ms,System.Drawing.Imaging.ImageFormat.Png);
                encoded="data:image/png;base64,"+Convert.ToBase64String(ms.ToArray());
            }
        }catch{encoded=null;}
        pictures[e.id]=encoded;
        return encoded;
    }
    void LoadItems(){
        if(!File.Exists(config)){list.Clear();return;}
        list=json.Deserialize<List<Shortcut>>(File.ReadAllText(config,Encoding.UTF8));
        if(list==null||list.Any(e=>e==null||e.source==null||String.IsNullOrWhiteSpace(e.name)))throw new InvalidDataException();
        foreach(var e in list)LinkPath(e);
    }
    void SaveItems(){
        string tmp=Path.Combine(data,Guid.NewGuid().ToString("N")+".tmp");
        File.WriteAllText(tmp,json.Serialize(list),new UTF8Encoding(false));
        if(File.Exists(config))File.Replace(tmp,config,null);else File.Move(tmp,config);
    }
    void Notify(string text,bool include){
        if(IsDisposed||browser.CoreWebView2==null)return;
        var items=include?AllItems().Select(a=>new {a.id,a.name,a.pinned,icon=GetIcon(a)}).ToArray():null;
        browser.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {message=text,items=items}));
    }
    void Store(IEnumerable<string> files,bool pin){
        int added=0,skip=0,exists=0;
        foreach(var item in files){
            if(!LocalApp(item)){skip++;continue;}
            string file=Path.GetFullPath(item);
            var existing=list.Find(a=>String.Equals(a.source,file,StringComparison.OrdinalIgnoreCase));
            if(existing!=null){
                if(pin)existing.pinned=true;
                exists++;continue;
            }
            var e=new Shortcut{id=Guid.NewGuid().ToString("N"),name=Path.GetFileNameWithoutExtension(file),source=file,pinned=pin};
            if(String.IsNullOrWhiteSpace(e.name)){skip++;continue;}
            if(Path.GetExtension(file).Equals(".lnk",StringComparison.OrdinalIgnoreCase)){
                File.Copy(file,LinkPath(e),false);
                File.SetAttributes(LinkPath(e),FileAttributes.Normal);
            }
            list.Add(e);added++;
        }
        if(added>0||exists>0)SaveItems();
        var parts=new List<string>();
        if(added>0)parts.Add((pin?"已固定到小电脑 ":"已收纳 ")+added+" 个软件");
        if(exists>0)parts.Add(pin?"已有入口已固定":"已在衣柜中");
        if(skip>0||parts.Count==0)parts.Add("请选择本地 .lnk 快捷方式或 .exe 程序");
        Notify(String.Join(" · ",parts),true);
    }
    void Choose(bool pin){
        using(OpenFileDialog dialog=new OpenFileDialog()){
            dialog.Title="添加你信任的应用或快捷方式";
            dialog.Filter="应用或快捷方式 (*.lnk;*.exe)|*.lnk;*.exe|快捷方式 (*.lnk)|*.lnk|程序 (*.exe)|*.exe";
            dialog.DereferenceLinks=false;dialog.Multiselect=true;dialog.RestoreDirectory=true;
            dialog.CheckFileExists=true;dialog.InitialDirectory=Place("home");
            if(dialog.ShowDialog(this)==DialogResult.OK)Store(dialog.FileNames,pin);
        }
    }
    void StartItem(string file,bool custom){
        if(String.IsNullOrEmpty(file)||(custom?!LocalApp(file):(!Directory.Exists(file)&&!File.Exists(file)))){
            Notify(custom?"入口失效，请从衣柜移除后重新添加":"本机没有找到该文件夹或程序",false);return;
        }
        var start=new ProcessStartInfo(file){UseShellExecute=true};
        if(!Directory.Exists(file))start.WorkingDirectory=Path.GetDirectoryName(file);
        using(var process=Process.Start(start)){}
    }
    void Receive(object sender,CoreWebView2WebMessageReceivedEventArgs e){
        if(e.Source!=Origin||busy)return;
        try{
            var cmd=json.Deserialize<Cmd>(e.WebMessageAsJson);
            if(cmd==null)return;
            switch(cmd.action){
                case "wall":if(browser.CoreWebView2.ContainsFullScreenElement){Notify("请先退出全屏模式",false);return;}Wallpaper(cmd.id=="on");return;
                case "startup":
                    using(var key=Microsoft.Win32.Registry.CurrentUser.CreateSubKey(runKey)){
                        if(cmd.id=="on")key.SetValue(title,command);else key.DeleteValue(title,false);
                    }
                    Report(false);return;
                case "init":InitDesktop();ShowBindings("");Notify("",true);return;
                case "openObject":InvokeTarget(cmd.id);return;
                case "bindApp":SelectBinding(cmd.id,"app");return;
                case "bindDoc":SelectBinding(cmd.id,"doc");return;
                case "bindFolder":SelectBinding(cmd.id,"folder");return;
                case "restoreObject":SetBinding(cmd.id,"reset",null);return;
                case "builtin":
                    string spot=Place(cmd.id);
                    if(cmd.id=="paint"&&!File.Exists(spot)){
                        string explorer=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe");
                        using(var p=Process.Start(new ProcessStartInfo(explorer,@"shell:AppsFolder\Microsoft.Paint_8wekyb3d8bbwe!App"){UseShellExecute=true})){}
                    }else StartItem(spot,false);
                    return;
                case "drop":case "dropPin":
                    Store(e.AdditionalObjects.OfType<CoreWebView2File>().Select(f=>f.Path).ToList(),cmd.action=="dropPin");return;
                case "add":case "addPin":
                    busy=true;
                    BeginInvoke((Action)(()=>{try{Choose(cmd.action=="addPin");}catch{Recover();}finally{busy=false;}}));
                    return;
            }
            var synced=desktop.Find(a=>a.id==cmd.id);
            if(synced!=null){if(cmd.action=="run")StartItem(synced.source,false);return;}
            var item=list.Find(a=>a.id==cmd.id);if(item==null)return;
            switch(cmd.action){
                case "run":StartItem(AppPath(item),true);break;
                case "pin":item.pinned=!item.pinned;SaveItems();Notify(item.pinned?"已固定到小电脑":"已取消固定，软件仍在衣柜里",true);break;
                case "remove":
                    list.Remove(item);SaveItems();pictures.Remove(item.id);
                    try{File.Delete(LinkPath(item));}catch{}
                    Notify("已移除入口，原软件与快捷方式未改动",true);break;
            }
        }catch(System.ComponentModel.Win32Exception){Notify("没有启动成功，请检查目标程序是否仍在原位置",false);}
        catch{Recover();}
    }
    void Recover(){
        try{LoadItems();Notify("未能完成操作，请检查本地文件和保存目录",true);}
        catch{Notify("无法读取衣柜配置，请先备份本地数据",false);}
    }
    public Room(string dir){
        data=dir;config=Path.Combine(data,"wardrobe.json");
        Directory.CreateDirectory(Path.Combine(dir,"Links"));
        LoadItems();ReadBindings();
        using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("room.html"))
        using(var ms=new MemoryStream()){input.CopyTo(ms);page=ms.ToArray();}
        Text="晴窗小屋 5.0";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;MinimumSize=new Size(840,560);
        var screen=Screen.PrimaryScreen.WorkingArea;
        Width=(int)(screen.Width*.84);Height=(int)(screen.Height*.87);
        BackColor=Color.FromArgb(251,222,191);browser.Dock=DockStyle.Fill;
        Controls.Add(browser);Shown+=StartRoom;
    }
    async void StartRoom(object sender,EventArgs args){
        try{
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(data,"Browser"));
            await browser.EnsureCoreWebView2Async(env);
            var core=browser.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled=false;
            core.Settings.AreDevToolsEnabled=false;core.Settings.AreHostObjectsAllowed=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.Settings.IsZoomControlEnabled=false;core.Settings.IsPinchZoomEnabled=false;
            core.Settings.IsStatusBarEnabled=false;core.Settings.IsWebMessageEnabled=true;
            core.Settings.IsGeneralAutofillEnabled=false;core.Settings.IsPasswordAutosaveEnabled=false;
            core.NavigationStarting+=(o,a)=>{if(a.Uri!=Origin)a.Cancel=true;};
            core.NewWindowRequested+=(o,a)=>a.Handled=true;
            core.DownloadStarting+=(o,a)=>a.Cancel=true;
            core.PermissionRequested+=(o,a)=>a.State=CoreWebView2PermissionState.Deny;
            core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            core.WebResourceRequested+=(o,a)=>{
                bool ok=a.Request.Uri==Origin&&a.ResourceContext==CoreWebView2WebResourceContext.Document;
                a.Response=env.CreateWebResourceResponse(new MemoryStream(ok?page:new byte[0],false),ok?200:404,ok?"OK":"Not Found",
                "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src blob:; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'");
            };
            core.ContainsFullScreenElementChanged+=(o,a)=>{
                if(host!=zero)return;
                if(core.ContainsFullScreenElement){
                    beforeState=WindowState;beforeSize=Bounds;
                    var bounds=Screen.FromControl(this).Bounds;
                    WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=bounds;
                }else{FormBorderStyle=FormBorderStyle.Sizable;Bounds=beforeSize;WindowState=beforeState;}
            };
            core.WebMessageReceived+=Receive;
            core.Navigate(Origin);
            TestOnly(core);
        }catch(Exception ex){
            if(IsDisposed)return;
            MessageBox.Show("未能启动窗口。请确认 WebView2 运行时和程序目录中的组件完整。\n"+ex.Message,Text);
            Close();
        }
    }
    partial void TestOnly(CoreWebView2 core);
    [STAThread]
    public static void Main(){
        try{
            SetProcessDpiAwarenessContext(new IntPtr(-4));
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SunnyWindowRoom");
            SetupTest(ref dir);
            using(var single=new Mutex(false,"Local\\SunnyWindowRoom2_"+Path.GetFileName(dir))){
                if(!single.WaitOne(0)){MessageBox.Show("小屋已在运行，请从任务栏打开。");return;}
                try{Application.Run(new Room(dir));}finally{single.ReleaseMutex();}
            }
        }catch(Exception ex){MessageBox.Show("未能载入晴窗小屋。\n"+ex.Message,"晴窗小屋");}
    }
    static partial void SetupTest(ref string dir);
}


