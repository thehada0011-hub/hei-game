# 게임 소개 영상 (2분, 발표형 화면)

위에는 단계 표시줄, 왼쪽에는 제목과 설명, 오른쪽에는 휴대폰 속 게임 화면이 나오는 영상이에요. 작업 폴더는 `/home/user/vid`예요.

1. `prepare.sh`: 녹화용 게임 사본(`site/`)과 글꼴 준비. 이어서 `python3 patch.py <index.html> site/index.html`, `site/`에서 `python3 -m http.server 8765`
2. `node record.js P <장면,...>`: 휴대폰 크기로 장면 녹화 (map, move, drive, start, sample, climb, haul, veg, gc, cert, tour1, tour3)
3. `W=1100 H=620 DSF=1 TEST=1 NOUI=1 node record.js N <장면>`: 업무 카드 그림. 잘라서 `TH/<이름>.jpg`로 저장
4. `python3 data.py`, 그다음 `deck.html`을 `intro/`에, QR 그림을 `intro/qr.png`에 넣고 `node render.js full 0 1` (`pv 10,20`은 미리보기). 그림은 `O/`에 쌓여요
5. ffmpeg로 30fps로 붙이고 음악(4 → 1 → 0번 곡)을 2초씩 겹쳐 넣어요

문구와 장면 길이는 `deck.html`에서 바꿔요.
