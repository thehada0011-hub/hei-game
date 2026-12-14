// 게임 전체 홍보 영상용 장면 녹화. 가상 시계로 1/30초씩 진행하며 한 장씩 찍어요.
// node record.js <출력폴더> [장면,장면...]   (TEST=1 이면 15장마다 한 장만 찍어요)
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const OUT=process.argv[2], ONLY=(process.argv[3]||'').split(',').filter(Boolean), TEST=!!process.env.TEST;
const W=1280,H=720,DSF=+(process.env.DSF||1.5), URL=process.env.URL||'http://localhost:8765/index.html';
let b,p,scene='',fi=0;
const tick=(n=1)=>p.evaluate(n=>{ for(let i=0;i<n;i++) __tick(); },n);
const ev=s=>p.evaluate(s=>__ev(s),s);
const S=()=>p.evaluate(()=>window.__S?__S():null);
const cx=(x,hw)=>(x/hw+1)/2*W;   // 무대의 x 좌표 → 화면 x
async function shot(){ fi++; if(TEST&&fi%15!==1) return; await p.screenshot({path:path.join(OUT,scene,String(fi).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92}); }
async function rec(n,each){ for(let i=0;i<n;i++){ if(each&&await each(i)==='stop'){ return i; } await tick(); await shot(); } return n; }
async function hold(n){ await tick(n); }
async function boot(name){ if(p) await p.close(); p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:DSF});
  p.on('pageerror',e=>console.log('PE',name,e.message));
  await p.addInitScript({path:path.join(__dirname,'..','clock.js')}); await p.addInitScript(()=>{ try{ localStorage.clear(); }catch(e){} });
  await p.goto(URL); for(let i=0;i<40;i++){ await tick(); await p.waitForTimeout(60); } await p.waitForTimeout(1500); await tick(5);
  scene=name; fi=0; const d=path.join(OUT,name); fs.mkdirSync(d,{recursive:true}); for(const f of fs.readdirSync(d)) fs.unlinkSync(path.join(d,f)); console.log('scene',name); }
async function enter(){ await p.fill('#nm','하늘'); await p.click('#enter'); await tick(5); await p.click('#introOk'); await tick(3);
  await ev("G.lock=false; $('#dialog').style.display='none'; dq=[]; G.lock=false;"); await tick(2); }
const pressGo=()=>ev("$('#fgo').onpointerdown&&$('#fgo').onpointerdown({preventDefault(){}})");
const releaseGo=()=>ev("$('#fgo').onpointerup&&$('#fgo').onpointerup({})");
const clickGo=()=>ev("$('#fgo').click()");
const clickAt=(x,y=H*0.62)=>ev(`FOC.cv.onpointerdown&&FOC.cv.onpointerdown({clientX:${x},clientY:${y},pointerId:1,preventDefault(){}})`);
// 걷기·운전 자동 조종: 목표 쪽으로 방향을 돌리고 앞으로 가요
async function travel(target,n,{driving=false}={}){
  await p.keyboard.down('KeyW');
  const r=await rec(n,async()=>{ const d=await ev(`(()=>{ const e=G.driving?drv:player.g, dx=${target[0]}-e.position.x, dz=${target[1]}-e.position.z; const want=Math.atan2(-dx,-dz); G.yaw=lerpAng(G.yaw,want,0.12); return Math.hypot(dx,dz); })()`); if(d<2.5) return 'stop'; });
  await p.keyboard.up('KeyW'); return r; }
const place=(x,z,yaw,cam=1)=>ev(`player.g.position.set(${x},0,${z}); G.yaw=${yaw}; player.g.rotation.y=${yaw}+Math.PI; camPos.set(${x}+Math.sin(${yaw})*10,6,${z}+Math.cos(${yaw})*10);`);

const SC={
  // 시작 화면에서 이름 쓰고 출근
  async start(){ await boot('start'); await rec(25); await p.click('#nm');
    for(const ch of ['하','늘']){ await p.keyboard.type(ch); await rec(8); }
    await rec(15); await p.click('#enter'); await rec(55); await p.click('#introOk'); await rec(40); },
  // 광장: 선배에게 걸어가 임무 고르기
  async select(){ await boot('select'); await enter(); await place(-3,6,0); await hold(15);
    await travel([-3,-6],60); await ev("missionSelect()"); await rec(75); },
  // 물놀이터: 바닥분수 물 받기
  async pcatch(){ await boot('pcatch'); await enter(); await ev("setStep(19); focusCatch(()=>{})"); await hold(5); let last=-1;
    await rec(150,async()=>{ const s=await S(); if(!s) return; if(s.fill>=8) return; if(s.cur>=0&&!s.dirty&&s.t<=s.until&&s.t-last>0.25){ last=s.t; await clickAt(cx(s.NX[s.cur],s.hw)); if(process.env.DBG) console.log("click",s.cur,s.fill,s.t.toFixed(2)); } }); },
  // 대기: 굴뚝 사다리 오르기
  async climb(){ await boot('climb'); await enter(); await ev("setStep(11); focusClimb(()=>{})"); await hold(5); let k=0;
    await rec(110,async i=>{ if(i%6) return; const h=await ev("$('#fhint').textContent"); if(h.includes('안전고리를 걸어요')||h.includes('안전고리를 먼저')) await ev("$('#fsub').click()"); else await clickGo(); }); },
  async haul(){ await boot('haul'); await enter(); await ev("setStep(11); focusHaul(()=>{})"); await hold(5); let rest=0;
    await rec(200,async i=>{ const s=await S(); if(!s||s.ended) return; if(rest>0){ rest--; if(rest===0) await clickGo(); return; } const k=s.t%10, g=k>8.2?2:k>7.1?1:0;
      if(g>=1||s.st<0.2){ if(!s.locked) await ev("$('#fsub').click()"); rest=g===2?10:30; return; } if(i%4===0&&!s.busy) await clickGo(); }); },
  async gauge(){ await boot('gauge'); await enter(); await ev("setStep(11); focusGauge(()=>{})"); await hold(5); let down=false;
    await rec(150,async()=>{ const v=await ev("window.__gv||0"); const want=v<0.5; if(want!==down){ down=want; await (want?pressGo():releaseGo()); } }); },
  async weigh(){ await boot('weigh'); await enter(); await ev("setStep(12); focusWeigh(()=>{})"); await hold(5); await rec(20);
    await ev("document.querySelector('#fopts button[data-k=\"1\"]').click()"); await rec(100,async()=>{ const s=await S(); if(s.phase==='place') return 'stop'; });
    let s=await S(); await clickAt(cx(s.FX0,s.hw)); await rec(72); await clickGo(); await rec(30);
    s=await S(); await ev(`[...document.querySelectorAll('#fopts button')].find(b=>+b.dataset.v===${s.d}).click()`); await rec(60); },
  // 미세먼지: 측정소 흡입구 청소 → TMS 상황실 주의보
  async inlet(){ await boot('inlet'); await enter(); await ev("XM=XMS.d; G.xk='d'; setStep(24); focusInlet(DSTN[0].name,()=>{})"); await hold(5); await rec(15);
    const hw=await ev("Math.tan(17.5*Math.PI/180)*9*camera.aspect"); const xs=[-2.4,-1.6,-0.8,0,0.8,1.6,2.4,-2,-1.2,-0.4,0.4,1.2,2];
    let j=0; await rec(110,async i=>{ if(i%7===0&&j<xs.length) await clickAt(cx(xs[j++],5.045)); }); },
  async tms(){ await boot('tms'); await enter(); await ev("XM=XMS.d; G.xk='d'; setStep(26); focusTMS(()=>{})"); await hold(5); let done=false,after=0;
    await rec(600,async()=>{ if(done){ after++; return after>100?'stop':undefined; } const h=await ev("$('#fhint').textContent"); if(h.includes('지금 발령')){ await clickGo(); done=true; } }); },
  // 산업폐수: 골프장 흙 채취 → 농약 분석
  async golf(){ await boot('golf'); await enter(); await ev("XM=XMS.i; G.xk='i'; setStep(24); focusGolf(XMS.i,()=>{})"); await hold(5); await rec(12);
    let holding=false,endN=0; await rec(330,async()=>{ const s=await S(); if(s.phase==='pick'){ await clickAt(cx(s.SP[s.k],s.hw)); } else if(s.phase==='dig'&&!holding){ holding=true; await pressGo(); } else if(s.phase!=='dig'&&holding){ holding=false; await releaseGo(); } if(s.phase==='done'&&++endN>55) return 'stop'; }); },
  async gc(){ await boot('gc'); await enter(); await ev("G.vegs=null; focusGC(()=>{})"); await hold(5); await gcRun(); },
  async golfgc(){ await boot('golfgc'); await enter(); await ev("XM=XMS.i; G.xk='i'; focusGC(()=>{},GOLF_GC)"); await hold(5); await gcRun(); },
  // 생활환경: 어린이집 부유세균 채취 → 배양·집락 세기
  async bio(){ await boot('bio'); await enter(); await ev("XM=XMS.l; G.xk='l'; setStep(24); focusBio(XMS.l,()=>{})"); await hold(5); await rec(15);
    for(let i=0;i<4;i++){ await ev("document.querySelector('#fopts button[data-k=\"up\"]').click()"); await rec(7); }
    await ev("document.querySelector('#fopts button[data-k=\"ok\"]').click()"); await rec(25);
    let s=await S(); await clickAt(cx(s.PLX,s.hw)); await rec(40,async()=>{ const s=await S(); if(s.phase==='ready') return 'stop'; }); await clickGo(); let endN=0;
    await rec(330,async()=>{ const s=await S(); if(s.phase==='sample'){ const k=s.kids.find(k=>k.st==='come'&&Math.abs(k.x-(-0.25))<1.6); if(k) await clickAt(cx(k.x,s.hw)); } if(s.phase==='ice'){ await clickAt(cx(s.ICX,s.hw)); } if((s.phase==='ice2'||s.phase==='end')&&++endN>55) return 'stop'; }); },
  async biolab(){ await boot('biolab'); await enter(); await ev("XM=XMS.l; G.xk='l'; setStep(28); focusBioLab(()=>{})"); await hold(5); await rec(15);
    let s=await S(); await clickAt(cx(s.ICX,s.hw)); await rec(25); s=await S(); await clickAt(cx(s.INX,s.hw));
    await rec(200,async()=>{ const s=await S(); if(s.phase==='count') return 'stop'; }); await rec(10);
    await rec(200,async i=>{ if(i%4) return; const s=await S(); if(s.phase!=='count') return 'stop'; const q=s.pts[0]; if(q) await clickAt((q[0]+1)/2*W,(1-q[1])/2*H); });
    await rec(40); s=await S(); await ev(`[...document.querySelectorAll('#fopts button')].find(b=>+b.dataset.k===${s.N*1000/s.VOL}).click()`); await rec(35);
    s=await S(); await ev(`document.querySelector('#fopts button[data-k="${s.N*50>800?'bad':'ok'}"]').click()`); await rec(70); },
  // 농산물: 유통센터 수거
  async veg(){ await boot('veg'); await enter(); await ev("XM=XMS.g; G.xk='g'; setStep(24); focusVeg(XMS.g,()=>{})"); await hold(5); await rec(20);
    await rec(130,async i=>{ if(i%12) return; const s=await S(); if(s.round>=3||s.fk<1) return; const id=s.want[s.round], c=s.xs.find(c=>c[1]===id); await clickAt(cx(c[0],s.hw)); }); },
  // 임명장
  async cert(){ await boot('cert'); await enter(); await ev("Object.keys(G.done).forEach(k=>G.done[k]=true); G.cert=true; certCard()"); await hold(3); await rec(120); },
  // 마을 이동 장면들
  async tour1(){ await boot('tour1'); await enter(); await ev("setStep(10); board(car2); car2.position.set(60,0,ROAD_Z-2); car2.rotation.y=Math.PI/2; G.yaw=-Math.PI/2; camPos.set(50,6,ROAD_Z-2)"); await hold(15); await travel([100,13],110); },
  async tour2(){ await boot('tour2'); await enter(); await ev("XM=XMS.i; G.xk='i'; setStep(24); ITEMS_X.forEach(i=>i.g.visible=false); board(carI); carI.position.set(96,0,ROAD_Z-2); carI.rotation.y=Math.PI/2; G.yaw=-Math.PI/2; camPos.set(86,6,ROAD_Z-2); qtCache=null;"); await hold(20); const n=await travel([152,13],95); await travel([158,-40],150-n); },
  async tour3(){ await boot('tour3'); await enter(); await ev("setStep(20); setPlay('ok')"); await place(-56,-39.5,0.6); await hold(15); await travel([-72,-63.5],110); },
};
async function gcRun(){ let holding=false,endN=0;
  await rec(330,async()=>{ const s=await S(); if(s.phase==='next'&&++endN>45) return 'stop'; if(s.phase==='blend'&&!holding){ holding=true; await pressGo(); } if(s.phase!=='blend'&&holding){ holding=false; await releaseGo(); }
    if(s.phase==='judge') await ev(`document.querySelector('#fopts button[data-b="${s.bad?1:0}"]').click()`); }); }

(async()=>{ b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  for(const k of (ONLY.length?ONLY:Object.keys(SC))){ try{ await SC[k](); }catch(e){ console.log('FAIL',k,e.message.split('\n')[0]); } }
  await b.close(); })();
