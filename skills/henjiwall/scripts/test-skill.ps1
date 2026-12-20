$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$skill = Get-Content "$root/SKILL.md" -Raw
if ($skill -notmatch '(?s)^---\r?\nname: henjiwall\r?\ndescription: [^\r\n]+\r?\n---') { throw '技能元数据不完整' }
foreach ($doc in Get-ChildItem $root -Recurse -Filter '*.md') {
    foreach ($link in [regex]::Matches((Get-Content $doc.FullName -Raw), '\]\(([^)]+)\)')) {
        $target = $link.Groups[1].Value
        if ($target -match '^(https?://|#)') { continue }
        if (!(Test-Path -LiteralPath (Join-Path $doc.DirectoryName $target))) { throw "引用不存在 $target" }
    }
}
$sample = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory "$sample/outputs" | Out-Null
$doc = "$sample/outputs/晴窗小屋-项目交接.md"
try {
    if (& "$PSScriptRoot/find-handoff.ps1" -ProjectRoot $sample) { throw '空目录不应命中' }
    New-Item -ItemType File $doc | Out-Null
    if ((& "$PSScriptRoot/find-handoff.ps1" -ProjectRoot $sample) -ne (Get-Item $doc).FullName) { throw '定位失败' }
} finally {
    Remove-Item -LiteralPath $doc -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath "$sample/outputs", $sample
}
