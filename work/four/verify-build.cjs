// 在正式页面和 Windows 程序生成后执行，检查打包内容及测试音频。
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.resolve(__dirname, file));
const page = read('app.html');
assert.ok(page.length > 0);
assert.doesNotMatch(page.toString(), /window\.(check4|stepCat|roomTest)|HILLS_ASSET/);
assert.ok(read('../../outputs/晴窗小屋5/晴窗小屋.exe').includes(page), '正式程序内嵌页面与本次构建不符');
const wave = read('checks/sound.wav');
assert.equal(wave.toString('ascii', 0, 4), 'RIFF');
assert.equal(wave.toString('ascii', 8, 12), 'WAVE');
assert.equal(wave.readUInt32LE(4) + 8, wave.length);
console.log('正式页面、程序内嵌资源及测试音频检查通过');
