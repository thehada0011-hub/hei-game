# 녹화한 프레임을 골라 붙여 홍보 영상을 만들어요: 타이틀 → 5개 장면(자막) → 마무리 화면 + 배경음악
import os, subprocess, shutil, sys
V='/home/user/vid'; OUT=sys.argv[1] if len(sys.argv)>1 else V+'/out.mp4'
MUSIC='/mnt/project-files/music/4-처음곡-세련되게.mp3'
# (장면, [(시작, 끝, 배속)], 자막)
SEGS=[('title',[(1,90,1)],None),
      ('car',[(8,68,1)],'car'),
      ('drive',[(22,100,1)],'drive'),
      ('sample',[(16,58,1.5),(142,205,1)],'sample'),
      ('lab',[(8,116,1.4)],'lab'),
      ('judge',[(1,105,1)],'judge'),
      ('endc',[(1,66,1)],None)]
XF=0.4
tmp=V+'/seg'; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
durs=[]; files=[]
for name,parts,cap in SEGS:
  d=f'{tmp}/{name}'; os.makedirs(d); k=0
  src=V+('/title' if name=='title' else '/endc' if name=='endc' else '/frames/'+name)
  ext='png' if name in('title','endc') else 'jpg'
  for a,b,sp in parts:
    x=a
    while x<=b+1e-6:
      k+=1; os.symlink(f'{src}/{round(x):04d}.{ext}',f'{d}/{k:04d}.{ext}'); x+=sp
  dur=k/30; durs.append(dur); f=f'{tmp}/{name}.mp4'; files.append(f)
  inp=['-framerate','30','-i',f'{d}/%04d.{ext}']
  if cap:
    vf=f"[1:v]format=rgba,fade=in:st=0.15:d=0.3:alpha=1,fade=out:st={dur-0.45:.2f}:d=0.3:alpha=1[c];[0:v][c]overlay=0:0,format=yuv420p"
    cmd=['ffmpeg','-y','-loglevel','error',*inp,'-loop','1','-framerate','30','-t',f'{dur:.3f}','-i',f'{V}/caps/{cap}.png','-filter_complex',vf]
  else: cmd=['ffmpeg','-y','-loglevel','error',*inp,'-vf','scale=1920:1080,format=yuv420p']
  subprocess.run(cmd+['-r','30','-c:v','libx264','-crf','14','-preset','medium','-t',f'{dur:.3f}',f],check=True)
  print(name,round(dur,2))
# 첫 장면과 마지막 장면만 부드럽게 겹치고, 게임 장면끼리는 바로 넘어가요
fc=[]; ins=[]
for f in files: ins+=['-i',f]
n=len(files)
fc+= [f'[{i}:v]settb=1/30,setpts=N/30/TB,fps=30[s{i}]' for i in range(n)]
fc.append('[s1][s2][s3][s4][s5]concat=n=5:v=1:a=0,settb=1/30[mid]')
mid=sum(durs[1:6])
fc.append(f'[s0][mid]xfade=transition=fade:duration={XF}:offset={durs[0]-XF:.3f}[a]')
fc.append(f'[a][s6]xfade=transition=fade:duration={XF}:offset={durs[0]-XF+mid-XF:.3f}[v]')
total=durs[0]+mid+durs[6]-2*XF
fc.append(f'[7:a]atrim=0:{total:.3f},afade=t=in:d=0.3,afade=t=out:st={total-1.4:.3f}:d=1.4,volume=0.9[au]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-i',MUSIC,'-filter_complex',';'.join(fc),'-map','[v]','-map','[au]','-c:v','libx264','-crf','18','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','192k','-t',f'{total:.3f}',OUT],check=True)
print('total',round(total,2),OUT)
