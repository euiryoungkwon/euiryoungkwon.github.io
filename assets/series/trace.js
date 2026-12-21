// Keep one irregular arrangement while the visitor moves around the page.
const wall = document.createElement('canvas');
wall.setAttribute('aria-hidden', 'true');
wall.style.cssText = 'position:absolute;left:0;top:0;z-index:-1;pointer-events:none';
document.body.style.isolation = 'isolate';
document.body.prepend(wall);
const wash = document.createElement('canvas');
wash.setAttribute('aria-hidden','true');
wash.style.cssText = 'position:absolute;pointer-events:none';
document.body.append(wash);
const series = document.querySelector('.house');
const initialSeed = Math.floor(Math.random() * 4294967296);

function paintWall() {
  const bounds = series.getBoundingClientRect();
  const stack = document.querySelector('.pile');
  const stackLeft = bounds.right + scrollX + innerWidth * .57;
  const w = Math.ceil(stackLeft + stack.offsetWidth + 38);
  const photo = document.querySelector('#panorama > img').getBoundingClientRect();
  const run = Math.min(340, photo.height * .52);
  const h = Math.ceil(Math.max(document.body.offsetHeight, bounds.bottom + scrollY + innerHeight * .06 + stack.offsetHeight + 25));
  stack.style.left = stackLeft + 'px';
  stack.style.top = h - stack.offsetHeight - 25 + 'px';
  const scale = Math.min(devicePixelRatio, 2, 12000 / Math.max(w,h), Math.sqrt(12000000/(w*h)));
  wall.width = Math.round(w*scale);
  wall.height = Math.round(h*scale);
  wall.style.width = w+'px';
  wall.style.height = h+'px';
  const ctx = wall.getContext('2d');
  ctx.scale(scale,scale);
  let seed = initialSeed;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const palette = ['#7f3445','#466984','#997356','#455c6b','#a44753','#6e6559'];

  function scuff(x,y,length,depth,angle,strength) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.fillStyle = palette[Math.floor(random()*palette.length)];
    const bend = (random()-.5)*depth;
    for (let i=0; i<length*3; i++) {
      const t = random();
      const edge = Math.sin(Math.PI*t);
      const v = bend*edge + (random()-.5)*depth*.2;
      const size = depth*edge*(.35+.65*Math.sin(t*13)**2);
      ctx.globalAlpha = strength*random()*.19;
      ctx.fillRect(t*length,v, .4+random()*1.6, -size*random()**2);
      if(random()<.4) {
        ctx.globalAlpha = strength*random()*.11;
        ctx.fillRect(t*length,v-size*random()**3,random()*12,.3+random());
      }
    }
    ctx.restore();
  }

  for(let i=0;i<w*h/82000;i++) {
    const x=random()*w, y=random()*h;
    const angle=(random()<.3 ? Math.PI/2 : 0)+(random()-.5)*.16;
    const strength=.25+random()*.58;
    const length=20+random()**2*160;
    scuff(x,y,length,3+random()*13,angle,strength);
    if(random()<.36) scuff(x+random()*24,y+random()*12,10+random()*40,9+random()*34,angle+.06,strength*.85);
    if(random()<.32) scuff(x+random()*15,y,45+random()*155,1+random()*3,Math.PI/2+.014,strength*.6);
  }
  // Cluster broken pigment around the panorama, with open space between groups.
  const left = photo.left + scrollX, top = photo.top + scrollY;
  const right = left + photo.width, bottom = top + photo.height;
  function residue(x,y) {
    const angle = (random() < .24 ? Math.PI/2 : 0) + (random()-.5)*.27;
    const size = 25+random()**2*110;
    const strength = .38+random()*.47;
    scuff(x-size*.4,y,size,5+random()*16,angle,strength);
    if(random()<.68) scuff(x-12,y+random()*16,9+random()*29,12+random()*26,angle+.08,strength*.72);
    if(random()<.25) scuff(x,y,25+random()*86,1+random()*3,1.57,strength*.62);
    ctx.fillStyle=palette[Math.floor(random()*palette.length)];
    for(let i=0;i<23;i++) {
      ctx.globalAlpha=.05+random()*.32;
      ctx.fillRect(x+(random()-.5)*size*1.4,y+(random()-.5)*random()*64,random()*2,random()*2);
    }
  }
  for(let i=0;i<Math.max(7,photo.height/95);i++) {
    residue(left-(.03+random()**2*.76)*left,top+random()*photo.height);
  }
  for(let i=0;i<photo.width/165;i++) {
    const x=left+random()*photo.width;
    if(random()<.6) residue(x,top-12-random()**2*155);
    else residue(x,bottom+10+random()*.65*(h-bottom));
  }
  for(let i=0;i<photo.height/155;i++) {
    residue(right+random()*90,top+random()*photo.height);
  }
  // Anchor each wash in the bottom edge of IMG_01720, in source pixels.
  const source = document.querySelector('#panorama > img');
  if (!source.naturalWidth) return;
  const unit = photo.width / 2865;
  const washWidth = 370*unit;
  const washScale = Math.min(devicePixelRatio, 2);
  wash.style.left = left+2050*unit+'px';
  wash.style.top = top+695*unit+'px';
  wash.style.width = washWidth+'px';
  wash.style.height = run+48*unit+'px';
  wash.width = Math.ceil(washWidth*washScale);
  wash.height = Math.ceil((run+48*unit)*washScale);
  const pigment = wash.getContext('2d');
  pigment.scale(washScale,washScale);

  function drip(px, edge, length, breadth, drift) {
    const x = (px-2050)*unit;
    const y0 = (edge-695)*unit;
    const width = breadth*unit;
    const start = 22*unit;
    const phase = random()*6;
    // Carry the actual pigment through the edge, fading in inside the painting.
    for (let y=-start; y<length; y+=.6) {
      const t=Math.max(0,y/length);
      const center=x+drift*unit*t+width*t*(.16*Math.sin(t*13+phase)+.06*Math.sin(t*36));
      const radius=width*(.07+.93*(1-t)**1.6)*(.82+.28*random());
      const density=Math.min(1,(y+start)/start)*(1-t**1.4);
      if(t>.65 && random()<t-.62) continue;
      const row=edge-4-Math.floor(t*17+random()*3);
      pigment.globalAlpha=density*(.55+.25*random());
      pigment.drawImage(source,px-breadth,row,breadth*2,2,center-radius,y0+y,2*radius,1);
      for(let j=0;j<6;j++){
        const offset=random()*2-1;
        pigment.globalAlpha=random()*.36*density;
        pigment.drawImage(source,px+offset*breadth,row,1,2,center+offset*radius*1.6,y0+y,.65,1+random()*3);
      }
    }
  }
  drip(2101,725,run*.85,4,-6);
  drip(2106,725,run*.33,1.6,-3);
  drip(2352,732,run,5,3);
  drip(2377,732,run*.63,6,-2);
  ctx.fillStyle='#5b4842';
  for(let i=0;i<w*h/4200;i++) {
    ctx.globalAlpha=.05+random()*.26;
    ctx.fillRect(random()*w, random()*h, .4+random()*1.3,.4+random()*1.8);
  }
}
const wallObserver = new ResizeObserver(paintWall);
wallObserver.observe(document.body);
wallObserver.observe(series);
paintWall();

document.querySelector('#panorama > img').addEventListener('load', paintWall);
