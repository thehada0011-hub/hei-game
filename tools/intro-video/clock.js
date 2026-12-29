// 가상 시계: 화면을 한 장씩 찍을 때마다 정확히 1/30초씩만 시간이 흐르게 해요 (렌더링이 느려도 영상은 매끄러워요)
(()=>{ let now=0; const t0=Date.now(); let id=1; const timers=new Map(); let rafs=[];
  performance.now=()=>now; Date.now=()=>t0+now;
  window.setTimeout=(f,ms=0,...a)=>{ const i=id++; timers.set(i,{at:now+Math.max(0,+ms||0),f,a}); return i; };
  window.setInterval=(f,ms=0,...a)=>{ const i=id++; timers.set(i,{at:now+Math.max(1,+ms||1),f,a,every:Math.max(1,+ms||1)}); return i; };
  window.clearTimeout=window.clearInterval=i=>timers.delete(i);
  window.requestAnimationFrame=f=>{ const i=id++; rafs.push([i,f]); return i; };
  window.cancelAnimationFrame=i=>{ rafs=rafs.filter(r=>r[0]!==i); };
  function runTimers(){ for(let guard=0;guard<1000;guard++){ let best=null; for(const [i,t] of timers) if(t.at<=now&&(!best||t.at<best[1].at)) best=[i,t]; if(!best) break; const [i,t]=best;
      if(t.every) t.at+=t.every; else timers.delete(i); try{ typeof t.f==='function'?t.f(...t.a):eval(t.f); }catch(e){ console.error(e); } } }
  window.__tick=(ms=1000/30,sub=1)=>{ for(let s=0;s<sub;s++){ now+=ms/sub; runTimers(); const r=rafs; rafs=[]; for(const [,f] of r){ try{ f(now); }catch(e){ console.error(e); } } } return now; };
})();
