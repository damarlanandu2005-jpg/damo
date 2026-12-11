# builds src/w26/holds.json (numbers and captions only; the clips stay out of the repo)
import subprocess, json, math, numpy as np, wave
D='/tmp/w26v6'; SR=48000
H=[ # story time, clip, speaker, face, caption
 (13.03,'Akali-esthundhi','mani',None,'ఆకలి ఏస్తుంది!'),
 (17.97,'Em-jaruguthundi-ikkada','nanna','shock','ఏం జరుగుతుంది ఇక్కడ?'),
 (21.97,'What-are-you-talking','nanna','shock','What are you talking?'),
 (63.57,'Arei-arei-enti-ra-edi','nanna','angry','అరేయ్ అరేయ్, ఏంట్రా ఇది!'),
 (74.95,'Entra-counter-isthunav','nanna','angry','ఏంట్రా, కౌంటర్ ఇస్తున్నావ్!'),
 (80.90,'Ohoo-edi-bale-unde','mani',None,'ఓహో, ఇది భలే ఉందే!'),
 (86.48,'Thanks-darling','mani',None,'థాంక్స్ డార్లింగ్!'),
]
out=[]
for t,clip,who,face,cap in H:
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'{D}/snd/{clip}.mp3','-ac','2','-ar',str(SR),'-f','f32le','-']),np.float32).reshape(-1,2)
    m=np.abs(a).max(1); h=480; r=np.array([m[i:i+h].mean() for i in range(0,len(m),h)]); on=np.where(r>r.max()*0.06)[0]
    a=a[max(0,on[0]-3)*h:min(len(a),(on[-1]+10)*h)]
    with wave.open(f'{D}/trim/{clip}.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())
    n=math.ceil((len(a)/SR+0.2)*30); mono=np.abs(a).mean(1); f=SR//30
    env=np.array([np.sqrt(np.mean(mono[i*f:(i+1)*f]**2)) if i*f<len(mono) else 0 for i in range(n)]); env=env/(np.percentile(env,95)+1e-9)
    out.append(dict(t=t,dur=n/30,clip=clip,who=who,face=face,text=cap,env=[round(float(min(1,v))*0.9,2) if v>0.12 else 0 for v in env]))
json.dump(out,open('/home/claude/damo/src/w26/holds.json','w'),ensure_ascii=False,indent=0)
print([(o['clip'],o['dur']) for o in out], 'total', round(sum(o['dur'] for o in out),2))
