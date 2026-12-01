import numpy as np, scipy.io.wavfile as w, scipy.signal as s, sys
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
fig,axs=plt.subplots(4,2,figsize=(16,12))
for k,v in enumerate(['r1','r2','r3','r4','r5','r6','r7','r8']):
    sr,x=w.read(f'audio/{v}.wav'); x=x.astype(float)/32768
    f,t,S=s.spectrogram(x,sr,nperseg=1024,noverlap=768)
    P=10*np.log10(S+1e-12)
    def band(lo,hi): m=(f>=lo)&(f<hi); return 10*np.log10(S[m].sum(0)+1e-12)
    voice=band(300,3400); low=band(40,250); hi=band(5000,10000)
    # speech activity: voice band within 12dB of its 95th pct
    thr=np.percentile(voice,95)-14; act=voice>thr
    # word-ish onsets: peaks in smoothed voice env
    env=np.convolve(10**(voice/20),np.ones(6)/6,'same'); dt=t[1]-t[0]
    pk,_=s.find_peaks(env,distance=int(0.12/dt),prominence=env.max()*0.08)
    rate=len(pk)/(t[-1])
    # music bed: low band level in frames where voice inactive vs voice active
    bed=np.median(voice[~act]) if (~act).sum()>5 else float('nan')
    print(f"{v}: voiced-frames={act.mean()*100:.0f}% syllable-peaks/s={rate:.1f} voice-band p95={np.percentile(voice,95):.0f}dB, bed-in-gaps={bed:.0f}dB (gap-to-voice {np.percentile(voice,95)-bed:.0f}dB), low-band p50={np.median(low):.0f}dB, hi-band(5-10k) p50={np.median(hi):.0f}dB")
    # transients: sudden >6dB jump in hi band
    d=np.diff(hi); tr=np.where(d>9)[0]
    # collapse
    ev=[]; 
    for i in tr:
        if not ev or t[i]-ev[-1]>0.4: ev.append(t[i])
    print(f"    broadband transients (SFX candidates): {len(ev)} ->", [round(e,1) for e in ev[:25]])
    ax=axs[k//2][k%2]; ax.imshow(P[:int(len(f)*0.5)],origin='lower',aspect='auto',extent=[0,t[-1],0,f[int(len(f)*0.5)]],vmin=-100,vmax=-30,cmap='magma'); ax.set_title(v)
plt.tight_layout(); plt.savefig('sheets/spec.png',dpi=60)
