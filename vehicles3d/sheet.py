import sys
from PIL import Image
r=sys.argv[1]; names=sys.argv[2].split(','); cols=int(sys.argv[3]) if len(sys.argv)>3 else 2
ims=[Image.open(f'shots/{r}_{n}.jpg').resize((800,450)) for n in names]
rows=(len(ims)+cols-1)//cols; s=Image.new('RGB',(800*cols,450*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*800,(i//cols)*450))
s.save(f'/tmp/{r}_{sys.argv[2].replace(",","")[:6]}.png'); print(f'/tmp/{r}_{sys.argv[2].replace(",","")[:6]}.png')
