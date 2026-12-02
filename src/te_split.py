"""Split a one-take Telugu (or any) voice file into per-line regions using pauses + akshara counts.
python te_split.py <te_script.txt> <voice.mp3> <regions.json>   (line N of the script = English line N)"""
import re, subprocess, json, itertools, sys
T=[l.strip() for l in open(sys.argv[1],encoding='utf8') if l.strip() and not l.startswith('#')]
def ak(s):
    n=0; prev_vir=False
    for ch in s:
        o=ord(ch)
        if 0x0C05<=o<=0x0C14 or 0x0C15<=o<=0x0C39 or 0x0C58<=o<=0x0C5A:
            if not prev_vir: n+=1
        prev_vir=(o==0x0C4D)
    return n
W=[ak(t) for t in T]; print(W, sum(W))
out=subprocess.run(['ffmpeg','-i',sys.argv[2],'-af','silencedetect=noise=%s:d=%s'%(__import__('os').environ.get('NOISE','-40dB'),__import__('os').environ.get('MINSIL','0.15')),'-f','null','-'],capture_output=True,text=True).stderr
v=[float(m) for m in re.findall(r'silence_(?:start|end): ([\d.]+)',out)]
st=v[0::2]; en=v[1::2]
D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',sys.argv[2]],capture_output=True,text=True).stdout)
# speech start after first silence? first silence_start may be 0 absent: treat
gaps=list(zip(st,en))
# remove leading/trailing silence from candidate boundaries
lead=gaps[0][1] if gaps[0][0]<0.05 else 0.0
tail=gaps[-1][0] if gaps[-1][1]>D-0.1 else D
cands=[(s,e) for s,e in gaps if s>lead+0.2 and e<tail-0.2]
print('lead',lead,'tail',tail,'cands',len(cands))
tot=sum(W); cum=list(itertools.accumulate(W))[:-1]
speech=lambda t: t-lead-sum(min(e,t)-s for s,e in gaps if s>=lead and s<t)  # speech time up to t
S=speech(tail)
tgt=[c/tot*S for c in cum]
import numpy as np
n=len(cands); K=len(tgt)
INF=1e9
dp=np.full((K+1,n+1),INF); bk={}
dp[0][0]=0
sp=[speech(s) for s,e in cands]
for k in range(1,K+1):
    for j in range(1,n+1):
        cost=(sp[j-1]-tgt[k-1])**2 - 4*(cands[j-1][1]-cands[j-1][0])  # prefer long pauses
        for i in range(k-1,j):
            if dp[k-1][i]<INF and dp[k-1][i]+cost<dp[k][j]:
                dp[k][j]=dp[k-1][i]+cost; bk[(k,j)]=i
j=int(np.argmin(dp[K][1:]))+1; sel=[]
k=K
while k>0:
    sel.append(j-1); j=bk[(k,j)]; k-=1
sel=sel[::-1]
b=[lead]+[ (cands[i][0]+cands[i][1])/2 for i in sel]+[tail]
# per-line speech region: from (prev gap end) to (gap start)
regs=[]
for k in range(len(T)):
    s=lead if k==0 else cands[sel[k-1]][1]
    e=tail if k==len(T)-1 else cands[sel[k]][0]
    regs.append((round(s,3),round(e,3)))
for k,(r,w) in enumerate(zip(regs,W),1): print(k,r,round(r[1]-r[0],2),w, round((r[1]-r[0])/w,3))
json.dump(regs,open(sys.argv[3],'w'))
