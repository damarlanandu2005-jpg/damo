import cv2, numpy as np, json, sys
sc=json.load(open('scenes.json'))
def analyze(p):
    cap=cv2.VideoCapture(p); fps=cap.get(5); n=int(cap.get(7))
    cuts=set(int(round(c*fps)) for c in sc[p]['cuts'])
    prev=None; motion=[]; edge=[]; sat=[]; ncol=[]; zoomish=[]; cap_chg=[]; capprev=None; i=0
    shot_motion=[]; cur=[]; flows=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        f=cv2.resize(f,(360,640)); g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)
        if i%15==0:
            e=cv2.Canny(g,60,160); edge.append(e.mean()/255)
            hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); sat.append(hsv[...,1].mean()/255)
            q=(f//16).reshape(-1,3).astype(np.int32); ncol.append(len(np.unique(q[:,0]*256+q[:,1]*16+q[:,2])))
        # caption band y 62%-76%
        band=g[int(640*.62):int(640*.76)]
        mask=(band>235).astype(np.uint8)
        if capprev is not None: cap_chg.append(np.abs(mask.astype(int)-capprev.astype(int)).mean())
        capprev=mask
        if prev is not None and i not in cuts:
            d=np.abs(g.astype(int)-prev.astype(int)); cur.append(d.mean()); 
            if i%3==0:
                fl=cv2.calcOpticalFlowFarneback(prev,g,None,0.5,2,15,2,5,1.1,0)
                h,w=g.shape; xs,ys=np.meshgrid(np.arange(w)-w/2,np.arange(h)-h/2)
                div=(fl[...,0]*xs+fl[...,1]*ys).mean()/ (xs**2+ys**2).mean()
                flows.append((np.abs(fl).mean(),div))
        if i in cuts and cur: shot_motion.append(np.mean(cur)); cur=[]
        prev=g; i+=1
    if cur: shot_motion.append(np.mean(cur))
    cap.release()
    sm=np.array(shot_motion); fl=np.array(flows)
    cc=np.array(cap_chg); events=(cc>0.02).astype(int); ev=int(((events[1:]-events[:-1])==1).sum())
    return dict(edge=np.mean(edge),sat=np.mean(sat),colors=np.mean(ncol),
        static_shots=float((sm<0.4).mean()), mot=float(np.median(sm)), flow=float(fl[:,0].mean()), zoom=float(np.abs(fl[:,1]).mean()*1000),
        cap_changes_per_s=ev/(n/fps))
for p in sys.argv[1:]:
    r=analyze(p); print(p.split('/')[-1], {k:round(v,3) for k,v in r.items()})
