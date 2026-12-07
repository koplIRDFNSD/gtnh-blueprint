// IRON CITADEL — THE CONFLUENCE
// Complete architectural rebuild around the unchanged floating ME sphere and plinth.
// GTNH 2.9.0 / Minecraft 1.7.10. 128 x 72 x 128.
// A unified river-city: one civic spine, four connected industrial districts,
// broad low silhouettes, courtyards, covered galleries and real machine halls.

const { Structure, Fill, Stairs, Door } = window.GtnhBlueprint;
const SIZE = [128, 72, 128];

const M = {
  stone: "minecraft:stone@0",
  brick: "minecraft:stonebrick@0",
  moss: "minecraft:stonebrick@1",
  cracked: "minecraft:stonebrick@2",
  chiseled: "minecraft:stonebrick@3",
  slab: "minecraft:stone_slab@5",
  cobble: "minecraft:cobblestone@0",
  mossCobble: "minecraft:mossy_cobblestone@0",
  glassBlue: "minecraft:stained_glass@3",
  glassPurple: "minecraft:stained_glass@10",
  glassLilac: "minecraft:stained_glass@2",
  glow: "minecraft:glowstone@0",
  darkOak: "minecraft:planks@5",
  darkLog: "minecraft:log2@1",
  darkLeaves: "minecraft:leaves2@1",
  water: "minecraft:water@0",
  stair: "minecraft:stone_brick_stairs@0",
  darkStair: "minecraft:dark_oak_stairs@0",
  door: "minecraft:wooden_door@0",
  fence: "minecraft:fence@0"
};

const vox = new Map();
const stairRuns = [];
const doorRuns = [];
const key = (x,y,z) => x + "," + y + "," + z;
function put(x,y,z,mat) {
  if (x<0 || x>=128 || y<0 || y>=72 || z<0 || z>=128) return;
  vox.set(key(x,y,z),mat);
}
function box(x1,y1,z1,x2,y2,z2,mat) {
  const ax=Math.min(x1,x2), bx=Math.max(x1,x2);
  const ay=Math.min(y1,y2), by=Math.max(y1,y2);
  const az=Math.min(z1,z2), bz=Math.max(z1,z2);
  for(let y=ay;y<=by;y++) for(let z=az;z<=bz;z++) for(let x=ax;x<=bx;x++) put(x,y,z,mat);
}
function ellipse(cx,cz,rx,rz,rotation=0,rough=0) {
  const out=[], c=Math.cos(rotation), s=Math.sin(rotation);
  for(let z=Math.floor(cz-rz-2);z<=Math.ceil(cz+rz+2);z++)
    for(let x=Math.floor(cx-rx-2);x<=Math.ceil(cx+rx+2);x++) {
      const dx=x-cx,dz=z-cz,u=dx*c+dz*s,v=-dx*s+dz*c;
      const a=Math.atan2(v/rz,u/rx), wobble=1+rough*(Math.sin(a*3+0.7)+0.55*Math.cos(a*5-0.4));
      if((u*u)/(rx*rx)+(v*v)/(rz*rz)<=wobble*wobble) out.push([x,z]);
    }
  return out;
}
function has(set,x,z) { return set.has(x+","+z); }
function setOf(points) { return new Set(points.map(p=>p[0]+","+p[1])); }

// ── Terrain and river basin ───────────────────────────────────────────
// A broad natural island with a gently raised central plateau; no square plinth.
const island = ellipse(63.5,63.5,55,53,0.12,0.045);
for(const [x,z] of island) {
  put(x,0,z,((x+z)%17===0)?M.mossCobble:M.cobble);
  put(x,1,z,M.stone);
}
for(const [cx,cz,r,y,mat,phase] of [
  [63,63,51,2,M.stone,0.1],
  [63,63,46,3,M.brick,0.7],
  [63,63,40,4,M.stone,1.3]
]) {
  for(let z=cz-r-1;z<=cz+r+1;z++) for(let x=cx-r-1;x<=cx+r+1;x++) {
    const dx=x-cx,dz=z-cz,a=Math.atan2(dz,dx),rr=Math.sqrt(dx*dx+dz*dz);
    const edge=r+1.3*Math.sin(a*3+phase)+0.7*Math.cos(a*5-phase);
    if(rr<=edge && rr>=r-2.6 && Math.abs(Math.sin(a*2+phase))>0.10) put(x,y,z,mat);
  }
}

// A meandering moat-like river with variable width and irregular banks.
const river=new Set(), banks=new Set();
for(let i=0;i<2200;i++) {
  const t=2*Math.PI*i/2200;
  const r=57+2.0*Math.sin(3*t+0.5)+1.4*Math.sin(5*t-0.9);
  const cx=63.5+Math.cos(t)*r, cz=63.5+Math.sin(t)*r*0.91;
  const nx=-Math.cos(t), nz=-Math.sin(t);
  const width=2.2+0.8*(0.5+0.5*Math.sin(4*t+0.8));
  for(let w=-Math.ceil(width);w<=Math.ceil(width);w++) {
    const x=Math.round(cx+nx*w),z=Math.round(cz+nz*w);
    river.add(x+","+z);
  }
  for(let w=-5;w<=5;w++) {
    const x=Math.round(cx+nx*w),z=Math.round(cz+nz*w),k=x+","+z;
    if(!river.has(k)) banks.add(k);
  }
}
for(const k of river) {
  const [x,z]=k.split(",").map(Number);
  put(x,0,z,M.stone); put(x,1,z,M.water);
}
for(const k of banks) {
  const [x,z]=k.split(",").map(Number);
  if(!river.has(k)) put(x,1,z,((x*7+z)%9===0)?M.mossCobble:M.stone);
}

// Four low stone bridges align with the city's principal approach axes.
function bridge(x1,z1,x2,z2,width=5) {
  const n=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
  for(let i=0;i<=n;i++) {
    const t=i/n,x=Math.round(x1+(x2-x1)*t),z=Math.round(z1+(z2-z1)*t);
    const y=2+Math.round(1.5*Math.sin(Math.PI*t));
    for(let w=-Math.floor(width/2);w<=Math.floor(width/2);w++) {
      const px=x+(Math.abs(x2-x1)>=Math.abs(z2-z1)?0:w);
      const pz=z+(Math.abs(x2-x1)>=Math.abs(z2-z1)?w:0);
      put(px,y,pz,M.brick);
      if(Math.abs(w)===Math.floor(width/2)) put(px,y+1,pz,M.chiseled);
    }
  }
}
bridge(63,5,63,15,7);
bridge(63,112,63,123,7);
bridge(5,63,16,63,7);
bridge(111,63,123,63,7);

// Ring helper retained for the protected ME plinth geometry.
function terraceRing(cx,cz,outer,inner,y,mat,phase=0) {
  for(let z=cz-outer-1;z<=cz+outer+1;z++) for(let x=cx-outer-1;x<=cx+outer+1;x++) {
    const dx=x-cx,dz=z-cz,r=Math.sqrt(dx*dx+dz*dz),a=Math.atan2(dz,dx);
    const wav=1.5*Math.sin(3*a+phase)+0.8*Math.sin(7*a-phase);
    if(r<=outer+wav && r>=inner+wav*0.35) {
      const gap=(Math.abs(Math.atan2(Math.sin(a-phase),Math.cos(a-phase)))<0.16) ||
                (Math.abs(Math.atan2(Math.sin(a-2.25),Math.cos(a-2.25)))<0.12);
      if(!gap) put(x,y,z,mat);
    }
  }
}

// ── Central ME core: protected original geometry starts here ──────────
// ── Refined ME plinth: layered stonework, no cobble-dominant mass ──
function disc(cx,cz,r,y,mat,rough=0.025) {
  for(const [x,z] of ellipse(cx,cz,r,r,0,rough)) put(x,y,z,mat);
}
disc(63,62,18,18,M.stone,0.02);
disc(63,62,17,19,M.brick,0.02);
terraceRing(63,62,18,15,20,M.cracked,0.6);
disc(63,62,14,21,M.chiseled,0.015);
terraceRing(63,62,13,11,22,M.stone,0.3);
disc(63,62,10,23,M.brick,0.015);
terraceRing(63,62,15,13,19,M.slab,0.3);
// Radial inlays and pale stone ribs break up the heavy masonry.
for(let a=0;a<12;a++) {
  const t=2*Math.PI*a/12;
  for(let r=10;r<=16;r++) {
    const x=Math.round(63+Math.cos(t)*r), z=Math.round(62+Math.sin(t)*r);
    put(x,20,z,(a%3===0)?M.chiseled:M.stone);
  }
}
// Suspended segmented levitation collar beneath the unchanged sphere.
for(let y=24;y<=27;y++) {
  const radius=14-(y-24)*0.8;
  for(const [x,z] of ellipse(63,62,radius,radius,0.1,0.015)) {
    const dx=x-63,dz=z-62,r=Math.sqrt(dx*dx+dz*dz);
    if(r>radius-1.4) put(x,y,z,(y===25 && (x+z)%4===0)?M.glow:(y%2===0?M.chiseled:M.brick));
  }
}
// Detached accent stones are small inlays, not support columns.
for(let a=0;a<16;a++) {
  const t=2*Math.PI*a/16, x=Math.round(63+Math.cos(t)*16), z=Math.round(62+Math.sin(t)*16);
  put(x,25,z,(a%2===0)?M.stone:M.cracked);
  if(a%4===0) put(x,26,z,M.glow);
}

// Spherical shell: voxel-rasterized, radius 13, centered at (63,42,62).
// Segmented purple/lilac/blue glazing with dark stone ribs.
const SC={x:63,y:42,z:62,r:13};
for(let y=SC.y-SC.r;y<=SC.y+SC.r;y++) {
  for(let z=SC.z-SC.r;z<=SC.z+SC.r;z++) {
    let runStart=null, runMat=null, prevX=null;
    for(let x=SC.x-SC.r;x<=SC.x+SC.r;x++) {
      const dx=x-SC.x,dy=y-SC.y,dz=z-SC.z;
      const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
      const shell=d>=11.7 && d<=13.45;
      const doorway=(x>=68&&x<=72&&z>=69&&z<=73&&y>=38&&y<=45);
      if(shell&&!doorway) {
        const az=Math.atan2(dz,dx), el=Math.atan2(dy,Math.sqrt(dx*dx+dz*dz));
        const rib=(Math.abs(Math.sin(az*4))<0.075) || (Math.abs(Math.sin(el*5))<0.065);
        const panel=Math.sin(az*3+el*2);
        const mat=rib?M.brick:(panel>0.38?M.glassPurple:(panel< -0.38?M.glassBlue:M.glassLilac));
        if(runStart===null) { runStart=x; runMat=mat; }
        else if(mat!==runMat || x!==prevX+1) {
          box(runStart,y,z,prevX,y,z,runMat); runStart=x; runMat=mat;
        }
        prevX=x;
      } else if(runStart!==null) {
        box(runStart,y,z,prevX,y,z,runMat); runStart=null; runMat=null; prevX=null;
      }
    }
    if(runStart!==null) box(runStart,y,z,prevX,y,z,runMat);
  }
}
// Internal service deck, radial ribs and a suspended ME control plinth.
disc(63,62,8,40,M.darkOak,0.02);
disc(63,62,5,41,M.brick,0.02);
for(let a=0;a<8;a++) {
  const t=2*Math.PI*a/8;
  const x=Math.round(63+Math.cos(t)*7), z=Math.round(62+Math.sin(t)*7);
  box(x,34,z,x,40,z,M.brick);
  put(x,39,z,M.glow);
}
disc(63,62,3,42,M.glow,0.01);
disc(63,62,2,43,M.darkOak,0.01);

// Sphere access: a curved, elevated bridge approaches the southeast aperture.
function curvedWalk(points,width,y,mat,rail=true) {
  for(let s=0;s<points.length-1;s++) {
    const [x1,z1]=points[s], [x2,z2]=points[s+1];
    const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
    for(let i=0;i<=len;i++) {
      const t=i/len, x=Math.round(x1+(x2-x1)*t), z=Math.round(z1+(z2-z1)*t);
      const dx=x2-x1,dz=z2-z1, norm=Math.sqrt(dx*dx+dz*dz)||1;
      for(let w=-Math.floor(width/2);w<=Math.floor(width/2);w++) {
        const px=Math.round(x+(-dz/norm)*w), pz=Math.round(z+(dx/norm)*w);
        put(px,y,pz,mat);
        if(rail&&(w===-Math.floor(width/2)||w===Math.floor(width/2))) {
          put(px,y+1,pz,M.cobble);
          if(i%4===0) put(px,y+2,pz,M.darkOak);
        }
      }
    }
  }
}
curvedWalk([[70,71],[74,73],[78,76],[81,80],[80,84]],3,34,M.brick,true);
// Five rising stone steps bridge the 6-block elevation difference into the sphere.
stairRuns.push(
  {x:70,y:35,z:71,facing:"east"},
  {x:71,y:36,z:71,facing:"east"},
  {x:72,y:37,z:72,facing:"south"},
  {x:73,y:38,z:72,facing:"east"},
  {x:74,y:39,z:73,facing:"south"}
);
box(76,31,78,85,33,87,M.cobble);
box(77,34,79,84,34,86,M.darkOak);
for(let x=78;x<=83;x+=2) put(x,35,80,M.glow);

// Curved stair descent from the sphere's access terrace to the central plaza.
for(let i=0;i<32;i++) {
  const a=(i/32)*Math.PI*2;
  const r=10;
  const x=Math.round(63+Math.cos(a)*r), z=Math.round(62+Math.sin(a)*r);
  const y=19+Math.floor(i/4);
  stairRuns.push({x,y,z,facing:["east","south","west","north"][Math.floor((i%8)/2)]});
  if(i%4===0) put(x,y+1,z,M.glow);
}


// ── New city plan: four districts joined into one continuous campus ───
// The architecture is deliberately horizontal. No freestanding towers,
// no isolated decorative blocks and no arbitrary building scatter.
//
// Building plans are multi-lobed, irregular pavilions. Each has a machine
// floor, clear aisle, south-facing service entrance, glazed clerestory,
// low stepped roof and attached covered gallery.
function footprint(cx,cz,parts) {
  const cells=new Set();
  for(const p of parts) for(const [x,z] of ellipse(cx+p[0],cz+p[1],p[2],p[3],p[4]||0,0.035))
    cells.add(x+","+z);
  return cells;
}
function pavilion(cfg) {
  const {cx,cz,base,wallH,parts,seed,glass,entrySide="south",roofMat=M.brick}=cfg;
  const cells=footprint(cx,cz,parts), boundary=[];
  for(const k of cells) {
    const [x,z]=k.split(",").map(Number);
    const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>!has(cells,x+dx,z+dz));
    if(edge) boundary.push([x,z]);
    put(x,base,z,((x*5+z+seed)%13===0)?M.slab:M.stone);
    // Warm timber strips divide large halls into practical machine bays.
    if((x-cx)%9===0 && (z-cz)%7===0) put(x,base+1,z,M.darkOak);
  }
  // Internal support piers are placed on a regular structural rhythm,
  // leaving broad uninterrupted floor rectangles between them.
  for(let x=cx-18;x<=cx+18;x+=9) for(let z=cz-14;z<=cz+14;z+=8) {
    if(has(cells,x,z)) {
      for(let y=base+1;y<=base+wallH-1;y++) put(x,y,z,(y%4===0)?M.chiseled:M.brick);
    }
  }
  for(const [x,z] of boundary) {
    const angle=Math.atan2(z-cz,x-cx);
    const isEntry=entrySide==="south" ? (z>cz && Math.abs(x-cx)<=1)
      : entrySide==="north" ? (z<cz && Math.abs(x-cx)<=1)
      : entrySide==="west" ? (x<cx && Math.abs(z-cz)<=1)
      : (x>cx && Math.abs(z-cz)<=1);
    if(isEntry) continue;
    const windowRow=(Math.abs(Math.sin(angle*5+seed))<0.24);
    for(let y=base+1;y<=base+wallH;y++) {
      const band=y-base;
      const isGlass=windowRow && (band===3||band===4||band===5);
      const isStoneRib=((x+z+seed)%11===0);
      put(x,y,z,isGlass?glass:(isStoneRib?M.chiseled:M.brick));
    }
    if((x*3+z+seed)%17===0) {
      put(x,base+1,z,M.cracked); put(x,base+2,z,M.brick);
    }
  }
  // A low, broken roof plane with two raised shoulders; no dome or tower.
  const roofY=base+wallH+1;
  for(const k of cells) {
    const [x,z]=k.split(",").map(Number);
    const dx=x-cx,dz=z-cz;
    const skylight=(Math.abs(dx*0.55-dz*0.35)<1.25 && Math.abs(dx+dz)<34);
    put(x,roofY,z,skylight?(((x+z)%3===0)?M.glassPurple:M.glassBlue):(((x+z+seed)%12===0)?M.slab:roofMat));
    if((x+2*z+seed)%19===0) put(x,roofY+1,z,M.chiseled);
  }
  // A recessed clerestory strip gives each roof a recognizable long profile.
  for(let x=cx-12;x<=cx+12;x+=2) {
    const z=cz+Math.round(Math.sin((x-cx)/5)*2);
    if(has(cells,x,z)) put(x,roofY-1,z,M.glow);
  }
  // Entrance threshold and short ramp are part of the footprint approach.
  const candidates=boundary.filter(([x,z])=>
    entrySide==="south" ? z>cz :
    entrySide==="north" ? z<cz :
    entrySide==="west" ? x<cx : x>cx
  ).sort((a,b)=>{
    if(entrySide==="south") return b[1]-a[1] || Math.abs(a[0]-cx)-Math.abs(b[0]-cx);
    if(entrySide==="north") return a[1]-b[1] || Math.abs(a[0]-cx)-Math.abs(b[0]-cx);
    if(entrySide==="west") return a[0]-b[0] || Math.abs(a[1]-cz)-Math.abs(b[1]-cz);
    return b[0]-a[0] || Math.abs(a[1]-cz)-Math.abs(b[1]-cz);
  });
  const [ex,ez]=candidates[0] || [cx,cz];
  doorRuns.push({x:ex,y:base+1,z:ez,facing:entrySide});
  for(let d=1;d<=5;d++) {
    const px=entrySide==="west"?ex-d:entrySide==="east"?ex+d:ex;
    const pz=entrySide==="north"?ez-d:entrySide==="south"?ez+d:ez;
    put(px,base,pz,M.stone);
  }
  // Deep eaves and perimeter paving visually tie the wings together.
  for(const [x,z] of boundary) if((x+z+seed)%3===0) put(x,roofY+1,z,M.slab);
}
function gallery(points,width=3,y=4) {
  curvedWalk(points,width,y,M.darkOak,false);
  for(const [x,z] of points) {
    put(x,y+1,z,M.brick);
    put(x,y+2,z,M.glassLilac);
  }
}
function stairCourt(x,z,dir="north") {
  // Broad fan-shaped stair court, with stone landings and dark-oak handrails.
  for(let i=0;i<8;i++) {
    const w=8-i, yy=4+Math.floor(i/2);
    for(let j=-w;j<=w;j++) {
      const px=dir==="north"?x+j:x;
      const pz=dir==="north"?z-i:z+j;
      stairRuns.push({x:px,y:yy,z:pz,facing:dir==="north"?"north":(j<0?"west":"east")});
      if(Math.abs(j)===w) put(px,yy+1,pz,M.darkOak);
    }
  }
}

// NORTH-WEST — Ore receiving and primary LV processing.
// A single long foundry with two offset wings: intake/ore sorting and
// crushing/washing. The interior remains open for macerators, furnaces,
// centrifuge and item-buffer rows.
pavilion({
  cx:28,cz:28,base:4,wallH:9,seed:2,glass:M.glassBlue,entrySide:"south",
  parts:[[-3,0,13,9,-0.18],[9,4,8,7,0.28],[-12,5,6,7,0.55]]
});
// EAST — Power district: generator hall, battery room and cable gallery.
// Lower silhouette and a broad service court for later MV/HV expansion.
pavilion({
  cx:99,cz:31,base:4,wallH:10,seed:4,glass:M.glassPurple,entrySide:"south",
  parts:[[0,0,12,10,0.12],[-10,7,7,6,-0.25],[9,-7,7,6,0.35]]
});
// SOUTH-WEST — AE2 logistics quarter: storage, crafting and dispatch.
// Three connected halls wrap a shared loading court; no inaccessible tower.
pavilion({
  cx:29,cz:94,base:4,wallH:8,seed:6,glass:M.glassBlue,entrySide:"north",
  parts:[[0,0,13,9,-0.12],[10,-5,7,6,0.25],[-10,-4,7,6,-0.35]]
});
// SOUTH-EAST — Chemical works: reactor hall, distillation hall and reagent store.
// Separate wings allow fluid routing without crossing the main pedestrian axis.
pavilion({
  cx:99,cz:94,base:4,wallH:9,seed:8,glass:M.glassLilac,entrySide:"north",
  parts:[[0,0,12,9,0.1],[-10,-5,7,6,-0.3],[10,-4,7,6,0.32]]
});
// NORTH-CENTRE — Research and circuit atelier, a low crescent attached to the
// north civic promenade, close to the sphere but not competing with its height.
pavilion({
  cx:63,cz:16,base:4,wallH:7,seed:10,glass:M.glassLilac,entrySide:"south",
  parts:[[0,0,13,6,0],[10,2,6,5,0.45],[-10,2,6,5,-0.45]]
});

// ── Civic spine and continuous covered circulation ───────────────────
// A single sinuous promenade forms a readable loop around the central core.
// Districts connect to it through short galleries rather than isolated paths.
curvedWalk([[24,42],[31,39],[39,39],[47,43],[54,48],[63,50],[72,48],[81,43],[89,39],[98,41]],5,4,M.brick,true);
curvedWalk([[98,41],[104,48],[105,57],[101,65],[95,71]],5,4,M.stone,true);
curvedWalk([[95,71],[88,79],[80,84],[71,86],[62,85],[53,82],[45,78]],5,4,M.brick,true);
curvedWalk([[45,78],[37,72],[31,65],[29,57],[31,49],[37,44]],5,4,M.stone,true);

// Main gallery branches, each ending at an actual district entrance.
gallery([[34,37],[32,33],[30,29],[28,25]],3,4);
gallery([[88,39],[92,35],[96,31],[99,26]],3,4);
gallery([[39,79],[35,84],[31,89],[29,94]],3,4);
gallery([[88,80],[93,85],[97,90],[99,95]],3,4);
gallery([[63,50],[63,43],[63,36],[63,29]],3,4);

// A lower public promenade links all four river crossings to the districts.
curvedWalk([[63,15],[53,18],[44,23],[37,31]],3,3,M.stone,true);
curvedWalk([[63,15],[74,18],[84,23],[91,30]],3,3,M.stone,true);
curvedWalk([[63,112],[52,108],[43,102],[36,96]],3,3,M.stone,true);
curvedWalk([[63,112],[75,108],[85,102],[93,96]],3,3,M.stone,true);

// Curved fan staircases connect the river terraces to the upper civic walk.
stairCourt(63,43,"north");
stairCourt(63,83,"south");

// ── Courtyards, loading yards and landscape ───────────────────────────
// Open paved courts are intentionally left empty for multiblock machines,
// crates, maintenance access and future automation. Trees stay outside halls.
function court(cx,cz,rx,rz,mat=M.stone) {
  for(const [x,z] of ellipse(cx,cz,rx,rz,0.18,0.04)) {
    put(x,4,z,mat);
    if((x+z)%19===0) put(x,4,z,M.slab);
  }
}
court(46,27,8,5,M.stone);
court(81,27,8,5,M.stone);
court(45,96,8,5,M.brick);
court(81,96,8,5,M.brick);
court(63,63,7,5,M.stone);

// Long, low retaining walls follow the raised terraces, broken at entrances.
function lowWall(points,height=2) {
  for(let i=0;i<points.length-1;i++) {
    const [x1,z1]=points[i],[x2,z2]=points[i+1],n=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
    for(let j=0;j<=n;j++) {
      const t=j/n,x=Math.round(x1+(x2-x1)*t),z=Math.round(z1+(z2-z1)*t);
      for(let y=2;y<=2+height;y++) put(x,y,z,(y===2+height)?M.chiseled:M.brick);
    }
  }
}
lowWall([[10,42],[16,34],[23,30]],2);
lowWall([[105,28],[113,37],[116,48]],2);
lowWall([[10,83],[18,92],[24,101]],2);
lowWall([[104,101],[113,92],[117,81]],2);

// Trees and planted courts use dark oak; greenery is deliberately sparse.
function tree(x,z,y=3,r=2) {
  for(let h=0;h<4;h++) put(x,y+h,z,M.darkLog);
  for(let dy=-1;dy<=2;dy++) {
    const rr=dy===2?1:r;
    for(let dz=-rr;dz<=rr;dz++) for(let dx=-rr;dx<=rr;dx++)
      if(dx*dx+dz*dz<=rr*rr+1 && !(dx===0&&dz===0&&dy<1)) put(x+dx,y+2+dy,z+dz,M.darkLeaves);
  }
  put(x,y+6,z,M.darkLeaves);
}
for(const [x,z] of [[15,23],[18,34],[15,53],[17,76],[19,91],[42,112],[53,111],[76,111],[87,112],[111,78],[112,55],[111,21],[88,12],[39,12]]) tree(x,z,3,2);
for(const [cx,cz] of [[17,64],[48,17],[80,17],[111,64],[48,111],[80,111]]) {
  for(const [x,z] of ellipse(cx,cz,4,3,0.2,0.02)) {
    put(x,3,z,((x+z)%4===0)?M.moss:M.darkLeaves);
  }
  put(cx,4,cz,M.glow);
}

// Lighting follows edges and entrances; avoid random lamps in machine aisles.
for(const [x,z,y] of [[28,22,14],[99,20,15],[29,100,13],[99,100,14],[63,12,12],[63,108,5],[16,63,4],[111,63,4]]) {
  put(x,y,z,M.glow);
  put(x+1,y,z,M.chiseled);
}
for(let a=0;a<40;a++) {
  const t=2*Math.PI*a/40,x=Math.round(63+Math.cos(t)*43),z=Math.round(63+Math.sin(t)*40);
  if(a%2===0) put(x,3,z,M.glow);
}

// A broad entrance gate integrated into the south bridge, not a tower portal.
for(let x=55;x<=71;x++) {
  put(x,4,111,M.brick);
  if(x===55||x===71) for(let y=5;y<=8;y++) put(x,y,111,(y%2===0)?M.chiseled:M.stone);
}
for(let x=56;x<=70;x++) if(x%2===0) put(x,8,111,M.glow);

// ── Compress voxels into horizontal Fill runs ─────────────────────────
const rows=new Map();
for(const [k,mat] of vox.entries()) {
  const [x,y,z]=k.split(",").map(Number),rk=mat+"|"+y+"|"+z;
  if(!rows.has(rk)) rows.set(rk,[]);
  rows.get(rk).push(x);
}
const fills=[];
let serial=0;
for(const [rk,xs] of rows.entries()) {
  const [mat,ys,zs]=rk.split("|"),y=Number(ys),z=Number(zs);
  xs.sort((a,b)=>a-b);
  let start=xs[0],prev=xs[0];
  for(let i=1;i<=xs.length;i++) {
    const x=xs[i];
    if(x===prev+1) { prev=x; continue; }
    fills.push(<Fill key={"voxel-"+(serial++)} block={mat} from={[start,y,z]} to={[prev,y,z]}/>);
    start=x; prev=x;
  }
}
const stairs=stairRuns.map((s,i)=>
  <Stairs key={"stair-"+i} block={M.stair} at={[s.x,s.y,s.z]} facing={s.facing}/>
);

export default function Design() {
  return (
    <Structure name="IRON CITADEL — THE CONFLUENCE" size={SIZE} viewHeight={1000}>
      {fills}
      {stairs}
      {doorRuns.map((d,i)=><Door key={"door-"+i} block={M.door} at={[d.x,d.y,d.z]} facing={d.facing}/> )}
    </Structure>
  );
}
