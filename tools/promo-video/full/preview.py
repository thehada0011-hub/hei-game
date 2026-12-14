# 자막 위치 미리보기: 장면마다 가운데 프레임에 자막을 얹어 한 장으로 모아요
import os,sys,subprocess,urllib.parse
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from timeline import TL
from PIL import Image
V='/home/user/vid'; ims=[]
for s in TL:
  if s['kind']!='game' or not s['cap']: continue
  src=V+'/F/'+s['src'] if os.path.isdir(V+'/F/'+s['src']) else V+'/frames/'+s['src']
  if not os.path.isdir(src): continue
  fs=sorted(os.listdir(src))
  if not fs: continue
  a,b,_=s['parts'][-1]; b=b or len(fs); f=f'{src}/{(a+b)//2:04d}.jpg'
  cp=f'/tmp/cap_{s["src"]}.png'; q=urllib.parse.urlencode({'n':s['cap'][0],'t':s['cap'][1],'y':s['y'] or 910})
  subprocess.run(['node','-e',f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1920,height:1080}}}});await p.goto('file://{V}/cards/cap.html?{q}');await p.waitForTimeout(300);await p.screenshot({{path:'{cp}',omitBackground:true}});await b.close();}})()"],check=True)
  im=Image.open(f).convert('RGBA'); im.alpha_composite(Image.open(cp)); ims.append(im.convert('RGB').resize((480,270)))
W=Image.new('RGB',(480*4,270*((len(ims)+3)//4)))
for i,im in enumerate(ims): W.paste(im,((i%4)*480,(i//4)*270))
W.save('/tmp/preview.jpg'); print(len(ims))
