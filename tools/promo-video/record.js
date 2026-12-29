// 물환경조사과 홍보 영상용 게임 장면 녹화: 가상 시계로 1/30초씩 진행하며 한 장씩 찍어요
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const OUT=process.argv[2]||'/home/user/vid/frames', ONLY=(process.argv[3]||'').split(',').filter(Boolean), TEST=!!process.env.TEST;
const W=1280,H=720,DSF=+(process.env.DSF||1.5);
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let p; const tick=(n=1)=>p.evaluate(n=>{ for(let i=0;i<n;i++) __tick(); },n);
  const ev=s=>p.evaluate(s=>__ev(s),s);
  async function open(){ if(p) await p.close(); p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:DSF});
  p.on('pageerror',e=>console.log('PE',e.message));
  await p.addInitScript({path:__dirname+'/clock.js'});
  await p.addInitScript(()=>{ try{ localStorage.clear(); }catch(e){} });
  await p.goto(process.env.URL||'http://localhost:8765/index.html');
  for(let i=0;i<40;i++){ await tick(); await p.waitForTimeout(60); }
  await p.waitForFunction(()=>window.__GLB||true); await p.waitForTimeout(1500); await tick(5);
  await p.fill('#nm','하늘'); await p.click('#enter'); await tick(5); await p.click('#introOk'); await tick(3);
  await ev("nextLine(); G.lock=false; bgmStop&&bgmStop()").catch(()=>{});
  await ev("G.lock=false; $('#dialog').style.display='none'; dq=[];"); }
  let scene='', fi=0;
  async function shot(){ fi++; if(TEST&&fi%15!==1) return; await p.screenshot({path:path.join(OUT,scene,String(fi).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92}); }
  async function rec(n,each){ for(let i=0;i<n;i++){ if(each) await each(i); await tick(); await shot(); } }
  async function hold(n){ for(let i=0;i<n;i++){ await tick(); } }
  async function start(name){ await open(); scene=name; fi=0; fs.mkdirSync(path.join(OUT,name),{recursive:true}); for(const f of fs.readdirSync(path.join(OUT,name))) fs.unlinkSync(path.join(OUT,name,f)); console.log('scene',name); }
  const want=n=>!ONLY.length||ONLY.includes(n);

  // 1) 주차장: 물환경조사과 차량으로 걸어가 올라타요
  if(want('car')){ await start('car');
    await ev("setStep(1); const c=car.position; player.g.position.set(c.x-1,0,c.z+11); G.yaw=0; player.g.rotation.y=Math.PI; camPos.set(c.x-1,6,c.z+21);");
    await hold(20);
    await p.keyboard.down('KeyW'); await rec(48); await p.keyboard.up('KeyW');
    await rec(6); await ev("board(car)"); await rec(14); }

  // 2) 운전: 강을 따라 동쪽 다리로 달리며 장비를 챙겨요
  if(want('drive')){ await start('drive');
    await ev("if(!G.driving){ setStep(1); board(car); } car.position.set(70,0,ROAD_Z+2); car.rotation.y=Math.PI/2; G.yaw=-Math.PI/2; camPos.set(60,6,ROAD_Z+2); toast('',1);");
    await hold(15); await p.keyboard.down('KeyW'); await rec(100); await p.keyboard.up('KeyW'); }

  // 3) 다리 위에서 강물 채취
  if(want('sample')){ await start('sample');
    await ev("if(G.driving) getOff(); setStep(3); focusSample(()=>{});"); await hold(10);
    await rec(15);
    const cy=H*0.5; await p.mouse.move(W*0.5,cy); await p.mouse.down();
    await rec(25,async i=>{ await p.mouse.move(W*0.5,cy+(i+1)*268/25); });
    await p.mouse.up(); await rec(18);
    for(let k=0;k<90;k++){ const free=await ev("const hx=0.12; __fish.every(q=>Math.abs(q.f.position.x-hx)>1.6)"); if(free) break; await rec(1); }
    await ev("$('#fgo').click()"); await rec(60); }

  // 4) 실험실: 용존산소(BOD) 측정
  if(want('lab')){ await start('lab');
    await ev("const o=FOC; focusBOD(()=>{});"); await hold(10); await rec(10);
    const bx=await ev("JSON.stringify(null)"); // 병 위치는 화면 가운데쯤
    await p.mouse.click(W*0.5,H*0.62); await rec(66);
    await ev("$('#fgo').click()"); await rec(40); }

  // 5) 물놀이터 판정: 적합 → 아이들이 뛰어놀아요
  if(want('judge')){ await start('judge');
    await ev("if(G.driving) getOff(); player.g.position.set(P.play[0],0,P.play[1]+5); G.yaw=0; camPos.set(P.play[0],6,P.play[1]+15); setStep(19); setPlay('bad'); focusCatch=n=>n(); const R=Math.random; Math.random=()=>0.9; playTest(ok=>{ setPlay('ok'); setStep(20); toast('적합! 아이들이 물놀이터로 달려가요.',3200); }); Math.random=R;");
    await hold(5);
    await ev("const C=G.playCase; document.querySelector(`.opt[data-v=\"${C.cl}\"]`).click()"); await hold(3);
    for(let i=0;i<100;i++) await tick(); await ev("$('#ok').click()"); await hold(3); await ev("$('#ok').click()"); await hold(5);
    await rec(30); await ev("document.querySelector('.opt[data-o=\"1\"]').click()"); await rec(75); }
  await b.close(); })();
