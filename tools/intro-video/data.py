import os,json
V='/home/user/vid/'; N={d:len(os.listdir(V+'P/'+d)) for d in os.listdir(V+'P') if os.path.isdir(V+'P/'+d)}
m=json.load(open(V+'P/map.json')); m['stn']=m['stn2']; 
T=dict(sample=151,pcatch=61,climb=76,inlet=61,golf=121,bio=211,veg=61)
open(V+'intro/data.js','w').write(f"const N={json.dumps(N)},MP={json.dumps(m)},TH={json.dumps({k:'file://'+V+'TH/%s.jpg'%k for k,v in T.items()})},PARTS={{drive:[[1,999]],sample:[[1,999]],veg:[[1,132]],climb:[[1,129]]}};")
