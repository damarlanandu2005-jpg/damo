import cv2, sys, json, numpy as np
from rapidocr_onnxruntime import RapidOCR
o=RapidOCR()
def run(p):
    cap=cv2.VideoCapture(p); fps=cap.get(5); n=int(cap.get(7)); H=int(cap.get(4)); step=max(1,int(round(fps*0.25)))
    out=[]; last=None; lastband=None
    for i in range(0,n,step):
        cap.set(1,i); ok,f=cap.read()
        if not ok: break
        band=f[int(H*.60):int(H*.80)]
        small=cv2.resize(cv2.cvtColor(band,cv2.COLOR_BGR2GRAY),(90,50)).astype(int)
        mask=(small>235)
        if lastband is not None and (mask^lastband).mean()<0.004: out.append((i/fps,last)); lastband=mask; continue
        lastband=mask
        r,_=o(band)
        txt=' '.join(x[1] for x in sorted(r,key=lambda x:x[0][0][0])) if r else ''
        last=txt; out.append((i/fps,txt))
    return out
res={}
for p in sys.argv[1:]:
    res[p]=run(p); print(p,len(res[p]),flush=True)
json.dump(res,open('caps_'+sys.argv[1].split('/')[-1]+'.json','w'))
