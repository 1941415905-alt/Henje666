using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows.Forms;

public sealed partial class Room {
    static readonly string[] Targets={"desk","closet","phone","game","record","books","window","bedLamp","deskLamp","drawer","docs","cloud","web","pics"};
    static readonly string[] Documents={".pdf",".txt",".rtf",".docx",".doc",".xls",".xlsx",".ppt",".pptx",".md",".csv",".png",".jpg",".jpeg",".odt",".ods",".epub"};
    class Choice {
        public string kind {get;set;}
        public string file {get;set;}
        public Choice(){}
    }
    Dictionary<string,Choice> bindings=new Dictionary<string,Choice>();
    string BindFile {get{return Path.Combine(data,"objects-v4.json");}}
    void ReadBindings(){
        if(File.Exists(BindFile)){
            try{bindings=json.Deserialize<Dictionary<string,Choice>>(File.ReadAllText(BindFile,Encoding.UTF8))??new Dictionary<string,Choice>();}
            catch{MessageBox.Show("物品配置读取失败。请先备份 objects-v4.json。");}
        }
    }
    static string FindLink(params string[] names){
        var places=new[]{Environment.SpecialFolder.CommonDesktopDirectory,Environment.SpecialFolder.DesktopDirectory,Environment.SpecialFolder.CommonPrograms,Environment.SpecialFolder.Programs};
        foreach(string name in names)foreach(var s in places){
            string folder=Environment.GetFolderPath(s);if(String.IsNullOrEmpty(folder))continue;
            string p=Path.Combine(folder,name+".lnk");
            if(LocalApp(p))return p;
        }
        return null;
    }
    static string DefaultFile(string key){
        switch(key){
            case "phone":return FindLink("微信","WeChat","Weixin",@"微信\微信",@"WeChat\WeChat");
            case "game":return FindLink("Steam",@"Steam\Steam");
            case "web":return FindLink("Google Chrome","Microsoft Edge","Firefox");
            case "cloud":return Environment.GetEnvironmentVariable("OneDrive")??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),"OneDrive");
            case "docs":case "pics":return Place(key);
            default:return null;
        }
    }
    static bool ValidChoice(string kind,string file){
        if(String.IsNullOrEmpty(file)||file.Length<3||!Char.IsLetter(file[0])||file[1]!=':'||file[2]!='\\'||file.IndexOf(':',2)>=0)return false;
        if(new DriveInfo(file.Substring(0,3)).DriveType==DriveType.Network)return false;
        if(kind=="doc")return File.Exists(file)&&Documents.Contains(Path.GetExtension(file).ToLowerInvariant());
        if(kind=="folder")return Directory.Exists(file);
        return kind=="app"&&LocalApp(file);
    }
    void ShowBindings(string message){
        var names=new Dictionary<string,string>();
        foreach(var a in bindings)if(Targets.Contains(a.Key)&&a.Value!=null)names[a.Key]=Path.GetFileName(a.Value.file)??a.Value.file;
        var defaults=new Dictionary<string,string>();
        foreach(var k in new[]{"phone","game","web","cloud"}){
            string path=DefaultFile(k);
            if(!String.IsNullOrEmpty(path)&&(File.Exists(path)||Directory.Exists(path)))defaults[k]=Path.GetFileNameWithoutExtension(path);
        }
        browser.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {bindings=names,defaults=defaults,message=message}));
    }
    void SetBinding(string key,string kind,string path){
        if(!Targets.Contains(key))return;
        var copy=new Dictionary<string,Choice>(bindings);
        if(kind=="reset"){copy.Remove(key);}
        else{
            if(!ValidChoice(kind,path)){Notify("请选本地快捷方式、应用、文档或文件夹",false);return;}
            copy[key]=new Choice{kind=kind,file=path};
        }
        string temp=BindFile+".tmp";
        File.WriteAllText(temp,json.Serialize(copy),new UTF8Encoding(false));
        if(File.Exists(BindFile))File.Replace(temp,BindFile,null);else File.Move(temp,BindFile);
        bindings=copy;ShowBindings(kind=="reset"?"已恢复默认功能":"已绑定，下次点击就能打开");
    }
    void SelectBinding(string key,string kind){
        if(!Targets.Contains(key)||busy)return;
        busy=true;
        BeginInvoke((Action)(()=>{
            try{
                if(kind=="folder"){
                    using(var d=new FolderBrowserDialog()){
                        d.Description="选择要打开的本机文件夹";d.ShowNewFolderButton=false;
                        if(d.ShowDialog(this)==DialogResult.OK)SetBinding(key,kind,d.SelectedPath);
                    }
                }else{
                    using(var d=new OpenFileDialog()){
                        d.Title=kind=="doc"?"为书籍或物品选择文档":"选择受信任的程序或快捷方式";
                        d.Filter=kind=="doc"?"本地文档和图片|"+String.Join(";",Documents.Select(ext=>"*"+ext)):"应用程序和快捷方式|*.exe;*.lnk";
                        d.DereferenceLinks=false;d.RestoreDirectory=true;d.InitialDirectory=Place(kind=="doc"?"docs":"home");
                        if(d.ShowDialog(this)==DialogResult.OK)SetBinding(key,kind,d.FileName);
                    }
                }
            }catch{Notify("绑定失败，请检查文件是否可用。",false);}
            finally{busy=false;}
        }));
    }
    void InvokeTarget(string key){
        if(!Targets.Contains(key))return;
        Choice link;
        if(bindings.TryGetValue(key,out link)){
            if(link==null||!ValidChoice(link.kind,link.file)){Notify("找不到绑定目标，请右键重新选择",false);return;}
            StartItem(link.file,link.kind=="app");return;
        }
        string file=DefaultFile(key);
        if(!String.IsNullOrEmpty(file)&&(File.Exists(file)||Directory.Exists(file))){
            StartItem(file,File.Exists(file));return;
        }
        SelectBinding(key,key=="books"?"doc":key=="drawer"||key=="cloud"?"folder":"app");
    }
}
