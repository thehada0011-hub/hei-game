const {chromium}=require('playwright'),fs=require('fs');const [,,mode,a,b,from=0,to=1e9]=process.argv;
(async()=>{const br=await chromium.launch({args:['--allow-file-access-from-files']});const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('PE',e.message));await p.goto('file:///home/user/vid/intro/deck.html');await p.waitForTimeout(1200);
const T=await p.evaluate(()=>[TOTAL,SCN]);if(mode==='info'){console.log(JSON.stringify(T))}
else if(mode==='pv'){fs.mkdirSync('/tmp/t/pv',{recursive:true});for(const t of a.split(',')){await p.evaluate(t=>setT(t),+t);await p.waitForTimeout(80);await p.screenshot({path:`/tmp/t/pv/${t.padStart(5,'0')}.jpg`,type:'jpeg',quality:90})}}
else{const n=Math.round(T[0]*30);for(let i=+a;i<n;i+=+b){if(i<+from||i>=+to)continue;await p.evaluate(t=>setT(t),i/30);await p.screenshot({path:`/home/user/vid/O/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:95})}}
await br.close()})();
