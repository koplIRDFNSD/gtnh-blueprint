// ICHIGO KUROSAKI — BANKAI / voxel character statue for GTNH 2.9
// A full-body, three-dimensional interpretation designed for a Schematica preview.
// 64x64 footprint, 64 blocks tall. Front of the figure faces negative Z.

const { Structure, Fill, Block } = window.GtnhBlueprint;
const W=64,H=64,L=64,C=32;
const parts=[];
let seq=0;
const key=(s)=>s+"-"+(seq++);
const B={
  base:"minecraft:stonebrick@0",
  marble:"chisel:marble@0",
  black:"minecraft:wool@15",
  blackClay:"minecraft:stained_hardened_clay@15",
  gray:"minecraft:wool@8",
  silver:"minecraft:iron_block@0",
  white:"minecraft:wool@0",
  skin:"minecraft:stained_hardened_clay@1",
  skinLight:"minecraft:wool@8",
  orange:"minecraft:wool@1",
  orangeClay:"minecraft:stained_hardened_clay@1",
  red:"minecraft:wool@14",
  redClay:"minecraft:stained_hardened_clay@14",
  gold:"minecraft:gold_block@0"
};
function fill(x1,y1,z1,x2,y2,z2,b,t){
  const lo=[Math.min(x1,x2),Math.min(y1,y2),Math.min(z1,z2)];
  const hi=[Math.max(x1,x2),Math.max(y1,y2),Math.max(z1,z2)];
  parts.push(<Fill key={key(t)} block={b} from={lo} to={hi}/>);
}
function put(x,y,z,b,t){parts.push(<Block key={key(t)} block={b} at={[Math.round(x),Math.round(y),Math.round(z)]}/>);}
function ellipsoid(cx,cy,cz,rx,ry,rz,b,t){
  for(let dy=-ry;dy<=ry;dy++){
    const q=1-(dy*dy)/(ry*ry); if(q<=0)continue;
    const rz2=Math.max(1,Math.floor(rz*Math.sqrt(q)));
    const rx2=Math.max(1,Math.floor(rx*Math.sqrt(q)));
    for(let dz=-rz2;dz<=rz2;dz++){
      const qz=1-(dz*dz)/(rz2*rz2); if(qz<=0)continue;
      const half=Math.floor(rx2*Math.sqrt(qz));
      fill(cx-half,cy+dy,cz+dz,cx+half,cy+dy,cz+dz,b,t);
    }
  }
}
function segment(a,b,r,block,t){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const n=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))*2;
  for(let i=0;i<=n;i++){
    const q=n?i/n:0,x=Math.round(a[0]+dx*q),y=Math.round(a[1]+dy*q),z=Math.round(a[2]+dz*q);
    fill(x-r,y-r,z-r,x+r,y+r,z+r,block,t);
  }
}
function taperedBody(cx,z,y0,y1,rx0,rz0,rx1,rz1,b,t){
  for(let y=y0;y<=y1;y++){
    const q=(y-y0)/(y1-y0),rx=Math.max(1,Math.round(rx0+(rx1-rx0)*q)),rz=Math.max(1,Math.round(rz0+(rz1-rz0)*q));
    for(let dz=-rz;dz<=rz;dz++){
      const f=1-(dz*dz)/(rz*rz); if(f<=0)continue;
      const half=Math.floor(rx*Math.sqrt(f));
      fill(cx-half,y,z+dz,cx+half,y,z+dz,b,t);
    }
  }
}
// Layered plinth with a slightly irregular octagonal silhouette.
ellipsoid(C,3,C,13,2,13,B.base,"plinth-foundation");
ellipsoid(C,4,C,11,1,11,B.marble,"plinth-inlay");
for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  put(C+Math.round(12*Math.cos(a)),5,C+Math.round(12*Math.sin(a)),B.gold,"plinth-rivet");
}
// Feet and split hakama trousers. The legs are separated and visibly grounded.
segment([27,7,32],[28,18,32],2,B.blackClay,"left-leg");
segment([37,7,32],[35,18,32],2,B.blackClay,"right-leg");
ellipsoid(27,7,31,3,2,4,B.black,"left-sandal");
ellipsoid(37,7,31,3,2,4,B.black,"right-sandal");
segment([27,9,29],[27,9,33],1,B.white,"left-sandal-strap");
segment([37,9,29],[37,9,33],1,B.white,"right-sandal-strap");
// Flowing robe torso, broader at the shoulders and tapering toward the waist.
taperedBody(C,32,17,36,6,4,9,6,B.blackClay,"shihakusho-torso");
ellipsoid(C,27,32,8,7,6,B.black,"robe-waist-fold");
for(let x=25;x<=39;x+=2)segment([x,19,27],[x+Math.round((x-32)*.18),30,27],0,B.gray,"robe-fold-highlight");
// White inner collar and crossed lapels on the chest.
segment([27,35,26],[32,29,25],1,B.white,"left-collar");
segment([37,35,26],[32,29,25],1,B.white,"right-collar");
segment([29,33,24],[35,28,24],0,B.gray,"lapel-seam");
// Red waist sash wraps across the front.
segment([24,26,26],[39,27,26],1,B.redClay,"obi-front");
segment([37,27,27],[40,20,28],1,B.red,"obi-tail");
// Broad sleeves and arms: left arm relaxed, right arm raised to hold the sword.
segment([25,34,32],[19,27,31],3,B.blackClay,"left-sleeve");
segment([19,27,31],[17,22,28],2,B.black,"left-forearm");
ellipsoid(17,20,27,2,2,2,B.skin,"left-hand");
segment([39,34,32],[43,39,32],3,B.blackClay,"right-sleeve");
segment([43,39,32],[45,43,31],2,B.black,"right-forearm");
ellipsoid(45,44,30,2,2,2,B.skin,"right-hand");
// Neck and head; face points toward the viewer at negative Z.
fill(29,36,29,35,39,34,B.skin,"neck");
ellipsoid(32,44,31,6,7,5,B.skin,"face-volume");
ellipsoid(32,48,31,7,4,6,B.orangeClay,"hair-cap");
ellipsoid(32,50,31,7,3,6,B.orange,"hair-mass");
// Distinctive swept orange spikes around the crown and back of the head.
const spikes=[
 [[27,49,32],[24,56,33]],[[29,51,31],[27,59,32]],[[32,52,31],[32,60,31]],
 [[35,51,31],[38,58,32]],[[38,49,32],[42,55,34]],[[26,47,34],[22,52,37]],
 [[39,46,34],[43,50,38]],[[30,48,36],[28,54,40]],[[34,48,36],[36,54,40]]
];
for(const s of spikes)segment(s[0],s[1],1,B.orange,"spiky-orange-hair");
// Hair fringe leaves the central face readable.
segment([27,47,27],[29,44,25],1,B.orange,"left-fringe");
segment([31,48,26],[32,44,25],1,B.orange,"centre-fringe");
segment([36,47,27],[35,44,25],1,B.orange,"right-fringe");
// Eyes, brows and nose are deliberately high-contrast at statue scale.
put(29,44,25,B.black,"left-eye");put(35,44,25,B.black,"right-eye");
put(29,46,25,B.blackClay,"left-brow");put(35,46,25,B.blackClay,"right-brow");
put(32,42,25,B.skinLight,"nose-highlight");
// Bankai Tensa Zangetsu: long, narrow black blade with a silver cutting edge,
// held diagonally behind the right shoulder and rising above the hair.
segment([45,45,30],[53,57,34],1,B.blackClay,"sword-blade-spine");
segment([44,44,29],[52,56,33],0,B.silver,"sword-cutting-edge");
segment([46,46,31],[54,58,35],0,B.gray,"sword-edge-highlight");
// Crossguard and wrapped hilt.
segment([42,43,28],[48,39,32],1,B.black,"sword-guard");
segment([45,41,31],[52,34,35],1,B.redClay,"sword-hilt");
for(let i=0;i<5;i++)put(46+i,40-i,32+i,B.white,"hilt-wrap");
// A long black coat hem and two split tails create movement around the legs.
segment([25,20,34],[21,12,36],2,B.black,"left-robe-tail");
segment([39,20,34],[43,12,36],2,B.black,"right-robe-tail");
segment([21,12,36],[18,10,37],1,B.gray,"left-tail-edge");
segment([43,12,36],[46,10,37],1,B.gray,"right-tail-edge");
// Subtle red energy accents at the plinth, not a distracting oversized effect.
for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12;
  put(C+Math.round(10*Math.cos(a)),5,C+Math.round(10*Math.sin(a)),B.red,"energy-inlay");
}
export default function Design(){
  return <div style={{display:"grid",gap:16,padding:16}}>
    <Structure name="ICHIGO KUROSAKI — BANKAI / 64x64x64" size={[W,H,L]} viewHeight={720}>{parts}</Structure>
  </div>;
}
