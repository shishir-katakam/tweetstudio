// Each edition puts the illustration in its own part of the composition.
// Text, the byline and the author's image remain editable canvas elements.
const grotesque = '"Bricolage Grotesque", Arial, sans-serif';
const humanist = '"Instrument Sans", Arial, sans-serif';
export const editions = [
  {id:"orbit", name:"Orbit", family:"Engraving", title:"Ideas in orbit.", base:"#d3ee4d", color:"#18231c", fontFamily:grotesque, weight:800},
  {id:"afterimage", name:"Afterimage", family:"Overprint", title:"Still in motion.", base:"#ff8d79", color:"#391e2b", fontFamily:"Georgia, serif", weight:600},
  {id:"index-blue", name:"Index Blue", family:"Constructivist", title:"A new order.", base:"#214edc", color:"#fff4dd", fontFamily:humanist, weight:700},
  {id:"soft-focus", name:"Soft Focus", family:"Optical", title:"Room to wonder.", base:"#decdf4", color:"#342143", fontFamily:"Georgia, serif", weight:500},
  {id:"redline", name:"Redline", family:"Oscilloscope", title:"Find the signal.", base:"#212622", color:"#f4ecdb", fontFamily:grotesque, weight:700},
].map(style => ({...style, edition:true}));

const tau = 2 * Math.PI;
function line(c, pts, ink, width) {
  c.beginPath();
  pts.forEach(([x,y], i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.strokeStyle = ink;
  c.lineWidth = width;
  c.stroke();
}
function polygon(c, pts, ink) {
  c.beginPath();
  pts.forEach(([x,y], i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}

// Project a ring of circular cross-sections, then paint each one from back
// to front. The changing line spacing is a result of its actual curvature.
const meridians = [];
for (let i = 0; i < 114; i++) {
  const theta = tau*i/114;
  const points = [];
  for (let j=0; j<=68; j++) {
    const phi=tau*j/68;
    const radius=.64+.30*Math.cos(phi);
    const x=radius*Math.cos(theta), y=radius*Math.sin(theta), z=.30*Math.sin(phi);
    const lifted=.52*y-.854*z;
    points.push([.954*x+.299*lifted, -.299*x+.954*lifted]);
  }
  meridians.push({points, depth:.854*Math.sin(theta), light:.5-.5*Math.cos(theta+.55)});
}
meridians.sort((a,b) => a.depth-b.depth);
function orbit(c) {
  for(const ring of meridians) {
    const t = ring.light;
    const wash = 'rgb('+Math.round(181+39*t)+' '+Math.round(207+32*t)+' '+Math.round(56+32*t)+')';
    polygon(c,ring.points,wash);
    c.strokeStyle="#26341e";
    c.lineWidth=.0068+.0025*(1-t);
    c.stroke();
  }
}
function afterimage(c) {
  // Offset, rotating apertures leave a visible maroon trail around the cutout.
  c.save();
  c.rotate(-.19);
  for(let k=23;k>=0;k--) {
    const shift=k/23;
    c.save();
    c.translate(-.30+shift*.65,.17-shift*.33);
    c.rotate(-.11+shift*.46);
    c.scale(.65,.5);
    c.beginPath();
    c.arc(0,0,1,0,tau);
    c.arc(.08,-.09,.51,0,tau,true);
    c.fillStyle=k===0?"#ffdcac":k%2?"#61243b":"#ee6b67";
    c.fill("evenodd");
    c.strokeStyle="#6c2c38";c.lineWidth=.01;c.stroke();
    c.restore();
  }
  c.restore();
}
function indexBlue(c) {
  // Offset layers expose the side faces of a printed, cantilevered stair.
  for(let k=0;k<9;k++) {
    const x=-.06+k*.032, y=.36-k*.096;
    const face=[[x-.72,y+.035],[x-.10,y-.24],[x+.68,y-.075],[x+.055,y+.22]];
    polygon(c,[face[0],face[3],[face[3][0],face[3][1]+.11],[face[0][0],face[0][1]+.11]],"#92b6f5");
    polygon(c,[face[3],face[2],[face[2][0],face[2][1]+.11],[face[3][0],face[3][1]+.11]],"#102f8a");
    polygon(c,face,"#fff1ce");
    for(let j=1;j<18;j++) {
      const t=j/18;
      line(c,[[face[0][0]+.62*t,face[0][1]-.275*t],[face[3][0]+.625*t,face[3][1]-.295*t]],"#4269bd",.006);
    }
  }
}
function softFocus(c) {
  c.save();
  c.rotate(-.32);
  for(let i=0;i<9;i++) {
    const t=i/8, x=-.53+t*1.06, y=.07*Math.cos(t*tau);
    const g=c.createRadialGradient(x-.13,y-.27,.035,x+.015,y+.035,.58);
    g.addColorStop(0,"#fff0e3");g.addColorStop(.23,"#efbdd6");
    g.addColorStop(.49,"#ad80dd");g.addColorStop(.74,"#7655aa");
    g.addColorStop(.95,"#4f3b80");g.addColorStop(1,"#867cb6");
    c.beginPath();c.ellipse(x,y,.31+.105*Math.sin(t*Math.PI),.52+t*.035,0,0,tau);
    c.fillStyle=g;c.fill();
    c.strokeStyle="rgba(254,246,234,.5)";c.lineWidth=.008;c.stroke();
    c.beginPath();c.ellipse(x-.012,y,.27,.475,0,-2.4,-1.22);
    c.strokeStyle="rgba(255,248,229,.85)";c.lineWidth=.009;c.stroke();
  }
  c.restore();
}
function redline(c) {
  for(let row=0;row<53;row++) {
    const t=row/52, pts=[];
    for(let k=0;k<=112;k++) {
      const u=k/112, x=-.96+1.92*u, d=u-.50-.14*Math.sin(t*3.2);
      const rise=Math.exp(-d*d*25)*(.55+.25*Math.cos(t*6.2))*(.60+.40*Math.cos(d*11+t*3.4));
      pts.push([x+.08*t,.19+t*.40-rise]);
    }
    line(c,pts,row%10===0?"#ffe3b8":row%2?"#ff573f":"#ff8655",row%10===0?.009:.0056);
  }
}
const illustration = {"orbit":orbit,"afterimage":afterimage,"index-blue":indexBlue,"soft-focus":softFocus,"redline":redline};
// A bounded cache rasterizes only static artwork, at the actual output
// resolution. During a reel the same artwork can be reused on every frame.
const plates = new Map();
let cachedPixels = 0;
const maxPixels = 8000000;
function plate(style,width,height) {
  const key=style.id+"-"+width+"x"+height;
  let image=plates.get(key);
  if(image){plates.delete(key);plates.set(key,image);return image;}
  image=document.createElement("canvas");
  image.width=width;image.height=height;
  const c=image.getContext("2d");
  const scale=Math.min(width/2,height/1.3);
  c.translate(width*.5,height*.51);
  c.scale(scale,scale);
  illustration[style.id](c);
  while(plates.size && cachedPixels+width*height>maxPixels){
    const [oldKey,old]=plates.entries().next().value;
    plates.delete(oldKey);cachedPixels-=old.width*old.height;
    old.width=old.height=1;
  }
  if(width*height<=maxPixels){plates.set(key,image);cachedPixels+=width*height;}
  return image;
}

export function splitEdition(body,w,h,maxLength,hasMedia) {
  if(hasMedia) return {textRect:body, artRect:null};
  // Dense points keep the available reading area. The artwork contracts to
  // give the point room, while a short title gets the full-sized print.
  const density=Math.min(1,Math.max(0,(maxLength-110)/480));
  const gap=Math.min(body.w,body.h)*.025;
  if(w/h>1.25) {
    const cut=body.w*(.43-.22*density);
    return {
      textRect:{...body,w:body.w-cut-gap},
      artRect:{x:body.x+body.w-cut, y:body.y, w:cut, h:body.h},
    };
  }
  const cut=body.h*(.54-.33*density);
  return {
    textRect:{...body,h:body.h-cut-gap},
    artRect:{x:body.x+body.w*.018,y:body.y+body.h-cut,w:body.w*.982,h:cut},
  };
}
export function drawEdition(c,style,rect,scaleX,scaleY) {
  if(!rect)return;
  const w=Math.max(1,Math.round(rect.w*scaleX)),h=Math.max(1,Math.round(rect.h*scaleY));
  c.drawImage(plate(style,w,h),rect.x,rect.y,rect.w,rect.h);
}
