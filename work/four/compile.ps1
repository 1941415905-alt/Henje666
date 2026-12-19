param([switch]$Test)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$out=if($Test){'checks'}else{'../../outputs/晴窗小屋5'}
New-Item -ItemType Directory -Force -Path $out | Out-Null
$files=@('../wv/lib/net462/Microsoft.Web.WebView2.Core.dll','../wv/lib/net462/Microsoft.Web.WebView2.WinForms.dll','../wv/runtimes/win-x64/native/WebView2Loader.dll')
foreach($f in $files){Copy-Item -LiteralPath $f -Destination $out}
Copy-Item -LiteralPath '../wv/LICENSE.txt' -Destination (Join-Path $out 'WebView2-LICENSE.txt')
Copy-Item -LiteralPath '../wv/NOTICE.txt' -Destination (Join-Path $out 'WebView2-NOTICE.txt')
$compiler='C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$obj=@('/nologo','/target:winexe','/platform:x64','/codepage:65001','/optimize+','/r:System.Web.Extensions.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:../wv/lib/net462/Microsoft.Web.WebView2.Core.dll','/r:../wv/lib/net462/Microsoft.Web.WebView2.WinForms.dll','/resource:app.html,room.html','/win32icon:room.ico',"/out:$out/晴窗小屋.exe",'Room.cs','bindings.cs','Desktop.cs')
if($Test){$obj+='Test.cs'}
& $compiler @obj
if ($LASTEXITCODE -ne 0){throw '编译未完成'}


