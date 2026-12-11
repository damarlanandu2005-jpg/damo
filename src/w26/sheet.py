import json,subprocess,sys,os,glob
HERE=os.path.dirname(os.path.abspath(__file__))
from PIL import Image, ImageDraw
shots=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./js/shots.js').shots.map(s=>s.t0)))"],cwd=HERE))
plates=sys.argv[1]; out=sys.argv[2]; frac=float(sys.argv[3]) if len(sys.argv)>3 else 0.65
ts=[a+(b-a)*frac for a,b in zip(shots,shots[1:]+[99.0])]
os.makedirs(out,exist_ok=True)
for f in glob.glob(out+'/s*.jpg'): os.remove(f)
subprocess.check_call(['node',os.path.join(HERE,'js/render.js'),'--plates',plates,'--still',','.join(f'{t:.2f}' for t in ts),out])
files=sorted(glob.glob(out+'/s*.jpg'))
for n in range(0,len(files),15):
    sh=Image.new('RGB',(5*360,3*640),'black'); d=ImageDraw.Draw(sh)
    for i,f in enumerate(files[n:n+15]):
        x,y=(i%5)*360,(i//5)*640
        sh.paste(Image.open(f).resize((360,640)),(x,y)); d.rectangle([x,y,x+70,y+22],fill='black'); d.text((x+4,y+5),f'S{n+i+1} {ts[n+i]:.1f}',fill='white')
    sh.save(f'{out}/sheet{n//15+1}.jpg',quality=88)
print(len(files))
