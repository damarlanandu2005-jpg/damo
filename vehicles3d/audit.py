import json,sys,subprocess
from PIL import Image
# usage: audit.py name 'cam;look;fov' ...   (cam/look as x,y,z)
name=sys.argv[1]; V={}; keys=[]
for i,s in enumerate(sys.argv[2:]):
    c,l,*f=s.split(';'); k=f'v{i}'; keys.append(k)
    V[k]={"x":2000,"cam":[float(t) for t in c.split(',')],"look":[float(t) for t in l.split(',')],"fov":float(f[0]) if f else 62}
json.dump(V,open(f'views_{name}.json','w'))
subprocess.run(['node','stills.mjs',f'views_{name}.json',name],check=True,stdout=subprocess.DEVNULL)
n=len(keys); cols=3 if n>4 else 2; rows=(n+cols-1)//cols; w=640 if cols==3 else 960; h=w*9//16
s=Image.new('RGB',(cols*w,rows*h))
for i,k in enumerate(keys): s.paste(Image.open(f'shots/{name}_{k}.jpg').resize((w,h)),((i%cols)*w,(i//cols)*h))
s.save(f'/tmp/{name}.jpg',quality=86); print('ok',n)
