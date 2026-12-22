// 게임을 파일 하나로 묶어요: index.html + three.js + 3D 모형 → 우리동네새내기연구원.html
// 사용법: cd tools/single-html && npm install && npm run build
const fs = require('fs'), path = require('path');
const esbuild = require('esbuild');
const root = path.join(__dirname, '..', '..');
const OUT = '우리동네새내기연구원.html';

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function swap(from, to) {
  const n = html.split(from).length - 1;
  if (n !== 1) throw new Error(`index.html에서 바꿀 곳이 ${n}군데예요 (1군데여야 해요): ${from.slice(0, 80)}`);
  html = html.replace(from, () => to);
}
function find(re) {
  const m = html.match(re);
  if (!m) throw new Error('index.html에서 찾지 못했어요: ' + re);
  return m[0];
}

const three = esbuild.buildSync({
  stdin: {
    contents: `export * as THREE from 'three';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';`,
    resolveDir: __dirname,
  },
  bundle: true, minify: true, format: 'iife', globalName: '__THREE_LIB', target: 'es2020', write: false,
}).outputFiles[0].text;

// 게임이 실제로 부르는 모형만 넣어요
const models = [...new Set([...html.matchAll(/load(?:Car|GLB)\('([\w-]+\.glb)'/g)].map(m => m[1]))];
if (!models.length) throw new Error('3D 모형을 찾지 못했어요');
const glb = models.map(f => fs.readFileSync(path.join(root, f + '.js'), 'utf8').trim()).join('\n');

swap(find(/<script type="importmap">.*?<\/script>/s), `<script>${three}</script>\n<script>${glb}</script>`);
swap(find(/import \* as THREE from 'three';\s*import \{ GLTFLoader \}[^\n]*\s*import \{ RoomEnvironment \}[^\n]*/),
  'const { THREE, GLTFLoader, RoomEnvironment } = window.__THREE_LIB;');
// 바깥 파일을 찾지 않고 바로 안에 든 모형을 읽어요
swap('L.load(file,onLoad,undefined,()=>{', '(()=>{');
swap(find(/fetch\(file\.replace\([^\n]*?\.catch\(\(\)=>glbScript\(file\)\)/), 'glbScript(file)');
swap("console.warn('모형 파일이 없어요',file,e)); }); }", "console.warn('모형 파일이 없어요',file,e)); })(); }");
if (/cdn\.jsdelivr/.test(html)) throw new Error('인터넷 주소가 남아 있어요');

fs.writeFileSync(path.join(root, OUT), html);
console.log(OUT, (fs.statSync(path.join(root, OUT)).size / 1e6).toFixed(1) + 'MB', models.join(', '));
