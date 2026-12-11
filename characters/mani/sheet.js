// Draws sheets/cast.jpg (every person) and sheets/costumes.jpg (every outfit): npm i && node sheet.js
const fs=require('fs'), path=require('path'), {createCanvas}=require('@napi-rs/canvas');
require('./rig.js'); const R=globalThis.RIG, here=__dirname;
function sheet(file,title,items,cols){
  const w=360,h=560,rows=Math.ceil(items.length/cols),c=createCanvas(w*cols,h*rows+90),g=c.getContext('2d');
  g.fillStyle='#fdf0dc';g.fillRect(0,0,c.width,c.height);g.fillStyle='#2a1a20';g.textAlign='center';
  g.font='bold 46px sans-serif';g.fillText(title,c.width/2,62);
  items.forEach(([id,outfit,label],i)=>{const x=(i%cols)*w+w/2,y=Math.floor(i/cols)*h+90;
    g.save();g.translate(x,y+h-60);g.scale(h/2900,h/2900);R.paint(g,R.person(id,outfit),R.pose('idle',.5,0),0);g.restore();
    g.fillStyle='#2a1a20';g.font='bold 24px sans-serif';g.fillText(label,x,y+h-16);});
  fs.writeFileSync(path.join(here,'sheets',file),c.toBuffer('image/jpeg',90));
}
sheet('cast.jpg','Cast',Object.entries(R.cast).map(([id,p])=>[id,undefined,`${id} (${p.wear})`]),6);
const female=k=>R.outfits[k].top==='saree'||k==='school_girl';
sheet('costumes.jpg','Costumes',Object.keys(R.outfits).map(k=>[female(k)?'pushpa':'mani',k,k]),6);
