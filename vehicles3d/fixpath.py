import json, subprocess, math, itertools
from tour import path, FPS
fr=path(); N=len(fr); STEP=3
seg=[]; 
from tour import SEGS
for si,(t0,t1,*_ ) in enumerate(SEGS): seg += [si]*int((t1-t0)*FPS)
samples=list(range(0,N,STEP))
off={i:[0.0,0.0,0.0] for i in samples}
def cur(i):  # cam of frame i with interpolated offsets
    a=i//STEP*STEP; b=min(a+STEP,N-1); 
    if b not in off: b=a
    u=(i-a)/max(1,(b-a)) if b!=a else 0
    if seg[a]!=seg[b]: u=0
    o=[off[a][k]*(1-u)+off[b][k]*u for k in range(3)]
    return [fr[i]['cam'][k]+o[k] for k in range(3)]
def scan(items):
    json.dump(items,open('scan_in.json','w')); subprocess.run(['node','scan.mjs','scan_in.json','scan_out.json'],check=True,stdout=subprocess.DEVNULL); return json.load(open('scan_out.json'))
def bad(r): return r['hit'] or r['card'] or r['wall']<1.0
def smooth():
    for si in set(seg[i] for i in samples):
        idx=[i for i in samples if seg[i]==si]
        new={}
        for p,i in enumerate(idx):
            acc=[0,0,0];w=0
            for q in range(max(0,p-1),min(len(idx),p+2)):
                ww=math.exp(-((q-p)**2)/2.0); w+=ww
                for k in range(3): acc[k]+=off[idx[q]][k]*ww
            new[i]=[a/w for a in acc]
        off.update(new)
for it in range(10):
    items=[{"t":fr[i]['t'],"x":2000,"cams":[cur(i)],"look":fr[i]['look']} for i in samples]
    r=scan(items); fl=[samples[j] for j in range(len(samples)) if bad(r[j][0])]
    print('iter',it,'flagged',len(fl),flush=True)
    if not fl: break
    cands=[(dx,dy,dz) for dx in (-3,-2,-1.2,-0.6,0,0.6,1.2,2,3) for dz in (-3,-2,-1.2,-0.6,0,0.6,1.2,2,3) for dy in (0,0.3,0.7,1.2,1.8)]
    cands.sort(key=lambda c: c[0]**2+c[1]**2+c[2]**2)
    items=[]
    for i in fl:
        c0=cur(i); items.append({"t":fr[i]['t'],"x":2000,"cams":[[c0[0]+c[0],c0[1]+c[1],c0[2]+c[2]] for c in cands],"look":fr[i]['look']})
    rr=scan(items)
    for n,i in enumerate(fl):
        c0=cur(i); pick=None
        for ci,c in enumerate(cands):
            if not bad(rr[n][ci]): pick=c;break
        if pick:
            for k in range(3): off[i][k]+=pick[k]
        else: print('no fix',fr[i]['t'])
    smooth()
final=[cur(i) for i in range(N)]
out=[dict(fr[i],cam=final[i]) for i in range(N)]
json.dump(out,open('tour_fixed.json','w')); print('saved',N)
