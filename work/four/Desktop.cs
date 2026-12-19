using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Microsoft.Win32;

public sealed partial class Room {
    [DllImport("user32.dll")] static extern IntPtr FindWindowEx(IntPtr parent,IntPtr after,string cls,string title);
    [DllImport("user32.dll")] static extern IntPtr SetParent(IntPtr child,IntPtr parent);
    [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr child);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int index);
    [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h,int index,int value);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr z,int x,int y,int w,int height,int flags);
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out Rectangle rect);
    [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr h,ref Point p);
    static readonly IntPtr zero=IntPtr.Zero;
    static IntPtr DesktopHost(){
        foreach(string cls in new[]{"Progman","WorkerW"}){
            IntPtr h=zero;
            while((h=FindWindowEx(zero,h,cls,null))!=zero)
                if(FindWindowEx(h,zero,"SHELLDLL_DefView",null)!=zero)return h;
        }
        return zero;
    }
    Rectangle normal;
    int style;
    IntPtr host;
    bool paused;
    NotifyIcon tray;
    Timer poll=new Timer{Interval=1250};
    const string runKey=@"Software\Microsoft\Windows\CurrentVersion\Run";
    const string title="晴窗小屋";
    string command {get{return "\""+Application.ExecutablePath+"\"";}}
    string wallFile {get{return Path.Combine(data,"wall.mode");}}
    bool startup {get{return (string)Registry.GetValue(@"HKEY_CURRENT_USER\"+runKey,title,null)==command;}}
    void Wallpaper(bool on){
        if(on && host==zero){
            var target=DesktopHost();
            if(target==zero){Notify("找不到桌面层，已保留窗口",false);return;}
            WindowState=FormWindowState.Normal;
            normal=Bounds;
            style=GetWindowLong(Handle,-16);
            SetWindowLong(Handle,-16,(style&~0x00cf0000)|0x40000000);
            SetParent(Handle,target);
            if(GetParent(Handle)!=target){
                SetWindowLong(Handle,-16,style);
                Notify("桌面嵌入失败，保留窗口",false);return;
            }
            host=target;
            var r=Screen.PrimaryScreen.Bounds;
            Point p=r.Location;
            ScreenToClient(host,ref p);
            if(!SetWindowPos(Handle,zero,p.X,p.Y,r.Width,r.Height,0x70)){
                Wallpaper(false);Notify("桌面尺寸设置失败",false);return;
            }
        }else if(!on && host!=zero){
            SetParent(Handle,zero);
            SetWindowLong(Handle,-16,style);
            host=zero;
            SetWindowPos(Handle,zero,normal.X,normal.Y,normal.Width,normal.Height,0x60);
            Activate();
        }
        if(on)File.WriteAllText(wallFile,"1");else File.Delete(wallFile);
        paused=false;
        Report(false);
    }
    List<Shortcut> desktop=new List<Shortcut>();
    IEnumerable<Shortcut> AllItems(){return list.Concat(desktop.Where(d=>!list.Any(a=>String.Equals(a.source,d.source,StringComparison.OrdinalIgnoreCase))));}
    static Shortcut DesktopEntry(string file){
        using(var hash=System.Security.Cryptography.SHA256.Create()){
            var bytes=hash.ComputeHash(System.Text.Encoding.UTF8.GetBytes(file.ToUpperInvariant()));
            return new Shortcut{source=file,id="desk"+BitConverter.ToString(bytes,0,16).Replace("-",""),name=Path.GetFileName(file)};
        }
    }
    bool Scan(params string[] dirs){
        var paths=dirs.Where(Directory.Exists).SelectMany(d=>Directory.GetFileSystemEntries(d))
            .Where(f=>(File.GetAttributes(f)&(FileAttributes.Hidden|FileAttributes.System))==0)
            .Distinct(StringComparer.OrdinalIgnoreCase).OrderBy(f=>f).ToArray();
        if(paths.SequenceEqual(desktop.Select(d=>d.source)))return false;
        desktop=paths.Select(DesktopEntry).ToList();
        return true;
    }
    void SyncDesktop(){
        try{
            if(Scan(Place("home"),Environment.GetFolderPath(Environment.SpecialFolder.CommonDesktopDirectory)))Notify("",true);
        }catch(IOException){}catch(UnauthorizedAccessException){}
    }
    bool lastPause;
    void Report(bool settings){
        Rectangle r;
        var h=GetForegroundWindow();
        var b=Screen.PrimaryScreen.Bounds;
        // 原生 RECT 的后两个字段为右边界和下边界。
        lastPause=paused||(host!=zero&&h!=zero&&h!=Handle&&h!=host&&h!=FindWindowEx(zero,zero,"Progman",null)&&GetWindowRect(h,out r)
            &&r.X<=b.Left&&r.Y<=b.Top&&r.Width>=b.Right&&r.Height>=b.Bottom
            &&FindWindowEx(h,zero,"SHELLDLL_DefView",null)==zero);
        browser.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {wall=host!=zero,startup,settings,halt=lastPause}));
    }
    partial void IsTest(ref bool testing);
    void InitDesktop(){
        bool testing=false;IsTest(ref testing);
        if(testing||tray!=null)return;
        var menu=new ContextMenuStrip();
        menu.Items.Add("暂停 / 继续",null,(s,e)=>{paused=!paused;Report(false);});
        menu.Items.Add("设置",null,(s,e)=>{if(host==zero){WindowState=FormWindowState.Normal;Activate();}Report(true);});
        menu.Items.Add("恢复桌面并打开窗口",null,(s,e)=>Wallpaper(false));
        menu.Items.Add("退出小屋",null,(s,e)=>Close());
        tray=new NotifyIcon{Text=title,Icon=Icon,ContextMenuStrip=menu,Visible=true};
        FormClosed+=(s,e)=>{poll.Dispose();tray.Dispose();menu.Dispose();};
        SyncDesktop();
        Wallpaper(File.Exists(wallFile));
        poll.Tick+=(s,e)=>{SyncDesktop();Report(false);};
        poll.Start();
    }
}
