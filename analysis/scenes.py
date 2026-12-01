import cv2, sys, json, numpy as np
def run(path, thr=0.35):
    cap=cv2.VideoCapture(path); fps=cap.get(cv2.CAP_PROP_FPS); n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    prev=None; cuts=[0]; diffs=[]
    i=0
    while True:
        ok,f=cap.read()
        if not ok: break
        s=cv2.resize(f,(72,128)); h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV)
        hist=cv2.calcHist([h],[0,1,2],None,[8,4,4],[0,180,0,256,0,256]); hist=cv2.normalize(hist,hist).flatten()
        if prev is not None:
            d=cv2.compareHist(prev,hist,cv2.HISTCMP_BHATTACHARYYA)
            px=np.abs(s.astype(int)-ps.astype(int)).mean()/255
            diffs.append((i,d,px))
        prev=hist; ps=s; i+=1
    cap.release()
    return fps,i,diffs
out={}
for p in sys.argv[1:]:
    fps,n,diffs=run(p)
    # cut = bhattacharyya high OR pixel-diff high, with min gap 4 frames
    cuts=[]
    for (i,d,px) in diffs:
        if (d>0.38 or px>0.12) and (not cuts or i-cuts[-1]>=4): cuts.append(i)
    t=[0]+[c/fps for c in cuts]+[n/fps]
    shots=[t[k+1]-t[k] for k in range(len(t)-1)]
    out[p]={'fps':fps,'dur':n/fps,'cuts':[round(c/fps,2) for c in cuts],'shots':[round(s,2) for s in shots]}
    a=np.array(shots)
    print(f"{p}: dur={n/fps:.1f}s cuts={len(cuts)} mean_shot={a.mean():.2f} median={np.median(a):.2f} min={a.min():.2f} max={a.max():.2f} cuts/min={len(cuts)/(n/fps)*60:.1f}")
json.dump(out,open('scenes.json','w'))
