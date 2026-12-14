# 게임 전체 홍보 영상 (약 2분 30초)

QR 화면 → 타이틀 → 출근 → 7개 임무(장 카드 + 게임 장면·자막) → 임명장 → QR 마무리 순서예요.

1. `python3 patch.py ../../../index.html $V/site/index.html` — 녹화용 사본(three.js 로컬 경로, 미니게임 상태를 읽는 `__S` 고리). 원본은 그대로예요. three.js는 `$V/site/three`에 두고 `python3 -m http.server 8765`
2. `node record.js $V/F` — 장면 19개 녹화 (장면만 골라: `node record.js $V/F golf,bio`). 4개로 나눠 동시에 돌리면 빨라요
3. `python3 -c "import qrcode; qrcode.make('https://thehada0011-hub.github.io/hei-game/').save('$V/cards/qr.png')"` — QR 그림 (qr.html, qr_end.html 옆에 둬요)
4. `python3 compose.py full.mp4` — `timeline.py`의 순서표대로 자르고 자막·배경음악(music/ 다섯 곡을 이어 붙임)을 입혀요
5. `python3 preview.py` — 자막 위치를 한 장으로 미리 보기

물환경조사과 장면 일부는 상위 폴더(`../record.js`)로 녹화한 프레임을 다시 써요.
