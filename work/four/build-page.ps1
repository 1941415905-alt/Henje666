param([switch]$DebugRoom)
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    $modules = 'room,preferences,interaction,panel,pet,world,settings'
    if ($DebugRoom) { $modules += ',debug' }
    node -e "const f=require('fs');f.writeFileSync('all.js',process.argv[1].split(',').map(n=>f.readFileSync(n+'.js','utf8')).join('\n').replaceAll('./cannon/','../cannon/').replaceAll('./three/','../three/'))" $modules
    if ($LASTEXITCODE) { throw '拼接失败' }
    & ..\buildtool\esbuild.exe all.js --bundle --alias:three=../three --format=iife --outfile=bundle.js --minify
    if ($LASTEXITCODE) { throw '打包失败' }
    node build.cjs
    if ($LASTEXITCODE) { throw '生成页面失败' }
} finally {
    Pop-Location
}
