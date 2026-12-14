#!/bin/bash
# 녹화용 게임 사본을 만들어요: three.js를 로컬로 두고, 녹화 스크립트가 쓰는 디버그 고리(__ev, __fish)를 붙여요. 원본 index.html은 건드리지 않아요.
set -e; V=${V:-/home/user/vid}; R=$(cd "$(dirname "$0")/../.." && pwd)
mkdir -p $V/site && cd $V && npm pack three@0.160.0 -q && mkdir -p three && tar xzf three-0.160.0.tgz -C three
cp $R/index.html $R/*.glb $R/*.glb.js site/ && cp -r three/package site/three
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.160.0/#/three/#g' site/index.html
python3 - <<'PY'
s=open('site/index.html').read()
s=s.replace("window.__G=G;","window.__ev=s=>eval(s); window.__G=G;",1)
s=s.replace("const fish=[0,1].map(","const fish=window.__fish=[0,1].map(",1)
open('site/index.html','w').write(s)
PY
# 한글 글꼴(Pretendard)
npm pack pretendard@1.3.9 -q && mkdir -p pt ~/.fonts && tar xzf pretendard-1.3.9.tgz -C pt && cp pt/package/dist/public/static/Pretendard-*.otf ~/.fonts/ && fc-cache -f
echo "이제: (cd $V/site && python3 -m http.server 8765 &)"
