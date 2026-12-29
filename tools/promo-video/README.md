# 과별 홍보 영상 만들기 (물환경조사과)

게임을 헤드리스 Chromium으로 돌리면서 가상 시계(`clock.js`)로 1/30초씩 진행해 한 장씩 찍고, ffmpeg로 붙여 1080p MP4를 만들어요.

1. `bash prepare.sh` — 녹화용 게임 사본(`$V/site`), three.js, Pretendard 글꼴 준비 후 `python3 -m http.server 8765`
2. `node record.js $V/frames` — 장면 녹화 (car, drive, sample, lab, judge). 장면 하나만: `node record.js $V/frames lab`
3. `node cards.js cap caps.json $V/caps` — 단계 자막 그림
4. `node cards.js card $V/frames/car/0030.jpg $V/title 90` — 타이틀 화면 (마무리 화면은 `&h1=…&sub=…&tag=…&fs=120` 추가)
5. `python3 compose.py out.mp4` — 장면 고르기·자막·배경음악(music/4-처음곡-세련되게.mp3) 합치기

다른 과는 `record.js`에 장면 함수를, `caps.json`·`compose.py`의 SEGS에 자막과 구간을 바꾸면 돼요.
