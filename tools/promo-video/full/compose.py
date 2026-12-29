# 게임 전체 홍보 영상 편집: QR → 타이틀 → 출근 → 7개 임무(장 카드 + 게임 장면·자막) → 임명장 → 마무리(QR)
import os, subprocess, shutil, json, sys, urllib.parse
V='/home/user/vid'; F=V+'/F'; OLD=V+'/frames'; OUT=sys.argv[1] if len(sys.argv)>1 else V+'/full.mp4'
HERE=os.path.dirname(os.path.abspath(__file__)); CARDS=V+'/cards'
MUSIC=[f'/mnt/project-files/music/{m}' for m in ['4-처음곡-세련되게.mp3','1-산책.mp3','2-탐험.mp3','3-실험실.mp3','0-처음곡.mp3']]
sys.path.insert(0,HERE); from timeline import TL
tmp=V+'/seg2'; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
def frames_dir(src): return F+'/'+src if os.path.isdir(F+'/'+src) else OLD+'/'+src
def render_html(html,query,out,n):
  subprocess.run(['node',HERE+'/cards.js',html,query,out,str(n)],check=True)
def render_cap(n,t,y,out):
  q=urllib.parse.urlencode({'n':n,'t':t,'y':y or 910})
  subprocess.run(['node','-e',f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1920,height:1080}}}});await p.goto('file://{CARDS}/cap.html?{q}');await p.waitForTimeout(300);await p.screenshot({{path:'{out}',omitBackground:true}});await b.close();}})()"""],check=True)
files=[]; total=0
for i,s in enumerate(TL):
  d=f'{tmp}/{i:02d}'; os.makedirs(d); f=f'{tmp}/{i:02d}.mp4'
  if s['kind']=='card':
    n=round(s['dur']*30); q={k:s[k] for k in ['h1','sub','tag','org'] if s.get(k)}; 
    if s.get('fs'): q['fs']=s['fs']
    q['bg']='file://'+s['bg']
    render_html(CARDS+'/'+s.get('html','card2.html'),urllib.parse.urlencode(q),d,n)
    cmd=['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{d}/%04d.png','-vf','format=yuv420p']; dur=n/30
  elif s['kind']=='html':
    n=round(s['dur']*30); render_html(s['html'],'',d,n); cmd=['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{d}/%04d.png','-vf','format=yuv420p']; dur=n/30
  else:
    src=frames_dir(s['src']); k=0
    for a,b,sp in s['parts']:
      if b is None: b=len([x for x in os.listdir(src) if x.endswith('.jpg')])
      x=a
      while x<=b+1e-6:
        k+=1; os.symlink(f'{src}/{round(x):04d}.jpg',f'{d}/{k:04d}.jpg'); x+=sp
    dur=k/30; cmd=['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{d}/%04d.jpg']
    if s['cap']:
      cp=f'{d}/cap.png'; render_cap(s['cap'][0],s['cap'][1],s['y'],cp)
      cmd+=['-loop','1','-framerate','30','-t',f'{dur:.3f}','-i',cp,'-filter_complex',f"[1:v]format=rgba,fade=in:st=0.15:d=0.3:alpha=1,fade=out:st={max(0.5,dur-0.45):.2f}:d=0.3:alpha=1[c];[0:v]scale=1920:1080[b];[b][c]overlay=0:0,format=yuv420p"]
    else: cmd+=['-vf','scale=1920:1080,format=yuv420p']
  subprocess.run(cmd+['-r','30','-c:v','libx264','-crf','15','-preset','fast','-t',f'{dur:.3f}',f],check=True)
  files.append(f); total+=dur; print(i,s.get('src') or s.get('h1') or s.get('html','').split('/')[-1],round(dur,2),'→',round(total,1),flush=True)
open(tmp+'/list.txt','w').write(''.join(f"file '{f}'\n" for f in files))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',tmp+'/list.txt','-c','copy',tmp+'/video.mp4'],check=True)
# 음악: 곡을 2초씩 겹쳐 이어 붙이고 영상 길이에 맞춰 끝을 줄여요
ins=[]; 
for m in MUSIC: ins+=['-i',m]
fc=''; prev='[0:a]'
for i in range(1,len(MUSIC)):
  fc+=f'{prev}[{i}:a]acrossfade=d=2:c1=tri:c2=tri[m{i}];'; prev=f'[m{i}]'
fc+=f'{prev}atrim=0:{total:.3f},afade=t=in:d=0.5,afade=t=out:st={total-2.5:.3f}:d=2.5,volume=0.9[au]'
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',fc,'-map','[au]','-c:a','aac','-b:a','192k',tmp+'/music.m4a'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp+'/video.mp4','-i',tmp+'/music.m4a','-map','0:v','-map','1:a','-vf','fade=t=out:st=%.3f:d=0.8'%(total-0.8),'-c:v','libx264','-crf','19','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','copy','-shortest',OUT],check=True)
print('total',round(total,2),OUT)
