# 녹화용 사본에만 넣는 상태 엿보기 고리. 원본 index.html은 그대로예요.
import sys
src,dst=sys.argv[1],sys.argv[2]; s=open(src).read()
s=s.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/','/three/')
R=[("window.__G=G;","window.__ev=s=>eval(s); window.__G=G;"),
 ("const fish=[0,1].map(","const fish=window.__fish=[0,1].map("),
 ("let t=0,last=performance.now(),alive=true,fill=0,miss=0,cur=-1,dirty=false,since=0,until=0,nextAt=0.8,tx=0,ended=false;","@ window.__S=()=>({cur,dirty,until,t,NX,fill,hw:halfW()});"),
 ("let li=0,h=0,st=1,locked=false,t=0,bumps=0,stars=0,alive=true,last=performance.now(),ended=false,gPrev=0,busy=false,pulse=0;","@ window.__S=()=>({st,locked,busy,ended,li,t});"),
 ("let phase='pick',k=0,dig=0,hold=false,miss=0,t=0,alive=true,last=performance.now(),sadT=0,hopT=0,showT=0,popUp=0,lidT=0;","@ window.__S=()=>({phase,k,dig,SP:SP.map(p=>p.x),hw});"),
 ("let phase='height',hgt=0.9,t=0,pt=0,miss=0,bump=0,L=0,alive=true,last=performance.now(),sadT=0,hopT=0,showT=0,kidAt=1.2,shake=0;","@ window.__S=()=>({phase,hgt,PLX,ICX,hw,kids:kids.map(k=>({x:k.x,st:k.st}))});"),
 ("let phase='ice',got=0,t=0,miss=0,alive=true,last=performance.now(),sadT=0,hopT=0,showT=0,incT=0,doorA=0;","@ window.__S=()=>({phase,ICX,INX,hw,N,VOL,got,pts:hits.filter(h=>!h.userData.col.userData.got).map(h=>{ const v=new THREE.Vector3(); h.getWorldPosition(v); v.project(c); return [v.x,v.y]; })});"),
 ("let round=0,miss=0,t=0,alive=true,last=performance.now(),sadT=0,hopT=0,fk=1,fx0=0;","@ window.__S=()=>({round,fk,want,xs:crates.map(c=>[c.x,c.id]),hw:S.hw});"),
 ("let idx=0,phase='blend',bl=0,pt=0,rp=0,peaks=[],bad=false,miss=0,hold=false,t=0,alive=true,last=performance.now(),sadT=0,hopT=0;","@ window.__S=()=>({phase,bad,idx});"),
 ("let phase='dry',pt=0,t=0,showT=0,tries=0,alive=true,last=performance.now(),sadT=0,hopT=0,dryT=0;","@ window.__S=()=>({phase,pt,d,FX0,hw:S.hw});"),
]
for a,b in R:
  n=s.count(a); assert n==1,(n,a[:60])
  s=s.replace(a,a+b[1:] if b.startswith('@') else b)
open(dst,'w').write(s); print('patched')
