import cv2, numpy as np, json, sys
sc=json.load(open('scenes.json'))
def run(p):
    cap=cv2.VideoCapture(p); fps=cap.get(5); cuts=set(int(round(c*fps)) for c in sc[p]['cuts'])
    prev=None; i=0; res=[]; shot=[]; shots=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        g=cv2.cvtColor(cv2.resize(f,(180,320)),cv2.COLOR_BGR2GRAY)
        if i in cuts:
            if shot: shots.append(shot)
            shot=[]; prev=None
        if prev is not None and i%2==0:
            pts=cv2.goodFeaturesToTrack(prev,300,0.01,6)
            if pts is not None and len(pts)>12:
                nxt,st,_=cv2.calcOpticalFlowPyrLK(prev,g,pts,None)
                st=st.ravel()==1
                if st.sum()>10:
                    M,_=cv2.estimateAffinePartial2D(pts[st],nxt[st],method=cv2.RANSAC,ransacReprojThreshold=1.0)
                    if M is not None:
                        warped=cv2.warpAffine(prev,M,(180,320),borderMode=cv2.BORDER_REPLICATE)
                        d=np.abs(warped.astype(int)-g.astype(int)); d=d[10:-10,10:-10].copy(); d[int(320*.60)-10:int(320*.78)-10,:]=0
                        shot.append((d>25).mean()*100)   # % pixels changed beyond global motion
        if i%2==0 or prev is None: prev=g
        i+=1
    if shot: shots.append(shot)
    shotm=np.array([np.mean(s) for s in shots if len(s)>=4])
    return shotm
for p in sys.argv[1:]:
    s=run(p)
    print(f"{p.split('/')[-1]:14s} local-motion % px changed/frame: median={np.median(s):.2f} mean={s.mean():.2f}  shots with <0.15% (frozen)={np.mean(s<0.15)*100:.0f}%  shots >1%={np.mean(s>1)*100:.0f}%")
