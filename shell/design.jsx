// ICHIGO KUROSAKI — BANKAI / refined full-body voxel sculpture
// GTNH 2.9.0 | 48 x 80 x 48 | front faces -Z
// Built from confirmed vanilla/Chisel palette blocks; no decorative placeholder geometry.

const { Structure, Fill, Block } = window.GtnhBlueprint;
const SIZE = [48, 80, 48];
const P = [];
let id = 0;
const B = {
  plinth: "minecraft:stonebrick@0",
  plinthDark: "minecraft:stonebrick@2",
  trim: "minecraft:quartz_block@0",
  black: "minecraft:wool@15",
  blackClay: "minecraft:stained_hardened_clay@15",
  charcoal: "minecraft:wool@8",
  charcoalClay: "minecraft:stained_hardened_clay@7",
  white: "minecraft:wool@0",
  ivory: "minecraft:quartz_block@0",
  skin: "minecraft:hardened_clay@0",
  skinShade: "minecraft:stained_hardened_clay@8",
  skinLight: "minecraft:wool@0",
  orange: "minecraft:wool@1",
  orangeClay: "minecraft:stained_hardened_clay@1",
  orangeDark: "minecraft:stained_hardened_clay@14",
  red: "minecraft:wool@14",
  redDark: "minecraft:stained_hardened_clay@14",
  steel: "minecraft:iron_block@0",
  silver: "minecraft:stone@0"
};
const k = (name) => name + "-" + (id++);
function box(x1,y1,z1,x2,y2,z2,block,name) {
  const a=[Math.min(x1,x2),Math.min(y1,y2),Math.min(z1,z2)];
  const b=[Math.max(x1,x2),Math.max(y1,y2),Math.max(z1,z2)];
  P.push(<Fill key={k(name)} block={block} from={a} to={b}/>);
}
function voxel(x,y,z,block,name) {
  P.push(<Block key={k(name)} block={block} at={[Math.round(x),Math.round(y),Math.round(z)]}/>);
}
function ell(cx,cy,cz,rx,ry,rz,block,name) {
  for(let dy=-ry;dy<=ry;dy++) {
    const fy=1-(dy*dy)/(ry*ry);
    if(fy<0) continue;
    const ax=Math.max(1,Math.floor(rx*Math.sqrt(fy)));
    const az=Math.max(1,Math.floor(rz*Math.sqrt(fy)));
    for(let dz=-az;dz<=az;dz++) {
      const fz=1-(dz*dz)/(az*az);
      if(fz<0) continue;
      const half=Math.floor(ax*Math.sqrt(fz));
      box(cx-half,cy+dy,cz+dz,cx+half,cy+dy,cz+dz,block,name);
    }
  }
}
function rod(a,b,r,block,name) {
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))*2));
  for(let i=0;i<=n;i++) {
    const t=i/n, x=Math.round(a[0]+dx*t), y=Math.round(a[1]+dy*t), z=Math.round(a[2]+dz*t);
    box(x-r,y-r,z-r,x+r,y+r,z+r,block,name);
  }
}
function tapered(cx,cz,y0,y1,rx0,rz0,rx1,rz1,block,name) {
  for(let y=y0;y<=y1;y++) {
    const t=(y-y0)/(y1-y0);
    const rx=Math.max(1,Math.round(rx0+(rx1-rx0)*t));
    const rz=Math.max(1,Math.round(rz0+(rz1-rz0)*t));
    for(let z=cz-rz;z<=cz+rz;z++) {
      const q=1-((z-cz)*(z-cz))/(rz*rz);
      if(q<0) continue;
      const half=Math.floor(rx*Math.sqrt(q));
      box(cx-half,y,z,cx+half,y,z,block,name);
    }
  }
}

// --- Monumental stepped base ---
box(8,0,8,39,1,39,B.plinthDark,"base-lower");
box(6,2,6,41,3,41,B.plinth,"base-main");
box(8,4,8,39,4,39,B.trim,"base-topline");
box(10,5,10,37,5,37,B.plinthDark,"base-inner");
box(13,6,13,34,6,34,B.plinth,"base-stage");
box(15,7,15,32,7,32,B.trim,"base-stage-trim");
box(17,8,17,30,8,30,B.plinthDark,"base-stage-core");
for(let x=14;x<=33;x+=3){ voxel(x,5,9,B.steel,"front-rivet"); voxel(x,5,36,B.steel,"back-rivet"); }
for(let z=14;z<=33;z+=3){ voxel(9,5,z,B.steel,"left-rivet"); voxel(36,5,z,B.steel,"right-rivet"); }

// --- Feet, sandals, and separated hakama legs ---
ell(20,10,23,4,2,5,B.blackClay,"left-sandal");
ell(29,10,23,4,2,5,B.blackClay,"right-sandal");
box(17,11,18,23,12,20,B.charcoal,"left-sandal-sole");
box(26,11,18,32,12,20,B.charcoal,"right-sandal-sole");
box(19,12,19,21,13,24,B.white,"left-sandal-strap");
box(28,12,19,30,13,24,B.white,"right-sandal-strap");
tapered(20,24,12,34,3,3,4,4,B.blackClay,"left-hakama-leg");
tapered(29,24,12,34,3,3,4,4,B.black,"right-hakama-leg");
// Angular folds on the front plane of the trousers.
rod([18,16,20],[19,30,20],0,B.charcoal,"left-trouser-fold");
rod([22,15,20],[21,31,20],0,B.charcoal,"left-inner-fold");
rod([28,15,20],[27,31,20],0,B.charcoal,"right-inner-fold");
rod([31,16,20],[30,30,20],0,B.charcoal,"right-trouser-fold");
box(17,33,20,23,34,21,B.black,"left-knee-shadow");
box(26,33,20,32,34,21,B.black,"right-knee-shadow");

// --- Shihakusho torso, shaped shoulders and waist ---
tapered(24,25,32,52,5,4,8,5,B.blackClay,"robe-core");
ell(24,34,25,8,4,5,B.black,"robe-waist-volume");
ell(24,49,25,10,4,5,B.blackClay,"shoulder-mantle");
box(16,35,20,32,38,21,B.black,"waist-overlap");
for(let x=17;x<=30;x+=3) rod([x,35,19],[x+(x<24?1:-1),48,20],0,B.charcoal,"robe-pleat");
rod([17,49,20],[22,40,19],1,B.white,"left-inner-lapel");
rod([31,49,20],[25,39,19],1,B.white,"right-inner-lapel");
rod([19,47,19],[25,40,18],0,B.ivory,"lapel-edge");
rod([29,47,19],[24,40,18],0,B.ivory,"lapel-edge");
box(15,37,19,16,47,20,B.charcoal,"left-chest-shadow");
box(32,37,19,33,47,20,B.charcoal,"right-chest-shadow");

// --- Broad flowing sleeves and forearms ---
ell(14,47,25,5,5,5,B.blackClay,"left-shoulder");
rod([14,47,25],[9,39,24],3,B.blackClay,"left-sleeve-upper");
rod([9,39,24],[7,32,22],2,B.black,"left-sleeve-cuff");
box(5,31,20,10,33,25,B.white,"left-cuff-lining");
rod([7,32,22],[8,27,20],1,B.skin,"left-forearm");
ell(8,25,20,2,2,2,B.skin,"left-hand");
ell(34,47,25,5,5,5,B.blackClay,"right-shoulder");
rod([34,47,25],[38,43,23],3,B.blackClay,"right-sleeve-upper");
rod([38,43,23],[37,39,20],2,B.black,"right-sleeve-cuff");
box(35,38,18,39,40,23,B.white,"right-cuff-lining");
rod([37,39,20],[38,45,17],1,B.skin,"right-forearm");
ell(38,46,17,2,2,2,B.skin,"right-hand");

// --- Red obi sash and long trailing tie ---
box(16,35,19,32,37,20,B.redDark,"obi-shadow");
box(16,36,18,32,38,19,B.red,"obi-front");
box(18,38,18,30,38,19,B.redDark,"obi-top-seam");
rod([30,37,19],[34,29,21],1,B.red,"obi-hanging-tail");
rod([31,36,19],[35,29,21],0,B.white,"obi-tail-highlight");

// --- Neck, face, ears, jaw, and facial planes (face toward -Z) ---
box(21,51,22,27,55,26,B.skin,"neck");
ell(24,61,24,6,8,5,B.skin,"face");
ell(18,61,24,1,2,2,B.skin,"left-ear");
ell(30,61,24,1,2,2,B.skin,"right-ear");
// Face planes and jaw shadow.
box(20,56,19,28,58,20,B.skinShade,"jaw-shadow");
box(21,58,18,27,65,19,B.skin,"face-front");
box(21,64,18,27,65,19,B.skinLight,"brow-plane");
// Eyes, brows, nose bridge and determined mouth.
box(20,62,17,22,63,18,B.black,"left-eye");
box(26,62,17,28,63,18,B.black,"right-eye");
voxel(21,62,16,B.white,"left-eye-glint");
voxel(27,62,16,B.white,"right-eye-glint");
box(20,64,17,22,65,18,B.blackClay,"left-brow");
box(26,64,17,28,65,18,B.blackClay,"right-brow");
box(23,59,17,24,61,18,B.skinLight,"nose");
box(22,57,17,26,57,18,B.blackClay,"mouth");
box(23,56,17,25,56,18,B.redDark,"lower-lip");

// --- Ichigo's unmistakable layered orange hair ---
ell(24,67,24,7,5,6,B.orangeClay,"hair-under-cap");
ell(24,69,24,7,4,6,B.orange,"hair-crown");
ell(24,70,25,6,3,5,B.orangeDark,"hair-shadow-layer");
// Individual tapered locks fan outward rather than forming a round helmet.
const locks=[
 [[19,68,23],[14,72,25]], [[20,70,22],[17,77,24]],
 [[22,71,22],[21,78,23]], [[24,72,22],[25,79,23]],
 [[26,71,22],[29,78,24]], [[28,69,23],[34,75,25]],
 [[18,66,24],[12,69,27]], [[30,66,24],[36,70,27]],
 [[19,64,20],[15,68,17]], [[22,65,19],[21,70,15]],
 [[26,65,19],[28,70,15]], [[29,64,21],[34,68,18]],
 [[20,68,27],[16,73,31]], [[28,68,27],[33,73,31]]
];
for(const s of locks) rod(s[0],s[1],1,B.orange,"hair-lock");
const fineLocks=[
 [[21,69,21],[19,75,21]], [[24,70,20],[24,77,19]],
 [[27,69,21],[30,75,21]], [[17,66,22],[13,70,22]],
 [[31,66,22],[35,70,22]]
];
for(const s of fineLocks) rod(s[0],s[1],0,B.orangeClay,"hair-highlight");
// Layered fringe over the forehead without obscuring both eyes.
rod([19,68,19],[20,64,17],1,B.orange,"left-fringe");
rod([23,69,18],[23,64,16],1,B.orange,"centre-fringe");
rod([27,68,19],[27,64,17],1,B.orange,"right-fringe");

// --- Bankai Tensa Zangetsu: oversized black blade, silver edge and wrapped grip ---
// Held across the right side, blade rising high behind the head.
rod([38,47,17],[44,76,25],1,B.blackClay,"tensa-blade");
rod([39,48,16],[45,76,24],0,B.steel,"tensa-cutting-edge");
rod([37,48,18],[43,76,26],0,B.charcoal,"tensa-spine-highlight");
// Guard at the base of the blade and long crimson-black hilt.
rod([35,47,15],[41,45,19],1,B.black,"tensa-guard");
rod([36,46,16],[32,39,18],1,B.redDark,"tensa-hilt");
rod([35,45,16],[31,40,18],0,B.red,"tensa-hilt-wrap");
for(let i=0;i<4;i++) voxel(35-i,45-i,16+i,B.white,"hilt-wrap-detail");
// Hand closes around the hilt.
ell(36,46,17,2,2,2,B.skin,"sword-grip-hand");

// --- Split coat tails and back silhouette ---
rod([17,35,29],[13,19,31],2,B.blackClay,"left-coat-tail");
rod([31,35,29],[35,18,31],2,B.blackClay,"right-coat-tail");
rod([14,20,30],[11,12,32],1,B.black,"left-tail-tip");
rod([34,20,30],[38,12,32],1,B.black,"right-tail-tip");
rod([16,29,27],[14,20,29],0,B.charcoal,"left-tail-fold");
rod([32,29,27],[35,20,29],0,B.charcoal,"right-tail-fold");
// A white inner hem flashes between the split coat panels.
rod([19,18,27],[18,12,28],0,B.white,"left-inner-hem");
rod([29,18,27],[32,12,28],0,B.white,"right-inner-hem");

export default function Design() {
  return <Structure name="ICHIGO KUROSAKI — BANKAI / REFINED STATUE" size={SIZE} viewHeight={760}>{P}</Structure>;
}
