# 只读查找项目交接文档。优先使用明确传入的项目根目录。
[CmdletBinding()]
param(
    [string]$ProjectRoot,
    [string[]]$CodexRoots
)
$ErrorActionPreference = 'Stop'
$filename = '晴窗小屋-项目交接.md'
function Find-RoomDocument([string]$Folder) {
    foreach ($part in @("outputs\$filename", $filename)) {
        $candidate = Join-Path $Folder $part
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            (Get-Item -LiteralPath $candidate).FullName
        }
    }
}
if ($ProjectRoot) {
    Find-RoomDocument $ProjectRoot
    return
}
$near = @(Find-RoomDocument (Get-Location).Path)
if ($near.Count) {
    $near
    return
}
if (-not $CodexRoots) {
    $CodexRoots = @()
    if ($env:USERPROFILE) {
        $CodexRoots += Join-Path $env:USERPROFILE 'Documents\Codex'
    }
    $documents = [Environment]::GetFolderPath('MyDocuments')
    if ($documents) {
        $CodexRoots += Join-Path $documents 'Codex'
    }
}
$found = foreach ($base in ($CodexRoots | Sort-Object -Unique)) {
    if (-not $base -or -not (Test-Path -LiteralPath $base -PathType Container)) { continue }
    $escaped = [System.Management.Automation.WildcardPattern]::Escape((Get-Item -LiteralPath $base).FullName)
    foreach ($part in @("*/outputs/$filename", "*/*/outputs/$filename")) {
        Get-Item -Path (Join-Path $escaped $part) -ErrorAction SilentlyContinue |
            Where-Object { -not $_.PSIsContainer } |
            Select-Object -ExpandProperty FullName
    }
}
$found | Sort-Object -Unique
