// IRON CITADEL — THE FLOATING CORE
// Original master composition for GTNH 2.9.0 / Minecraft 1.7.10.
// 128 x 64 x 128. North = -Z. A winding river encloses a terraced island-city.
// The violet/lilac ME sphere is the highest architectural feature.
// All coordinates are local to the schematic origin [0,0,0].

const { Structure, Fill, Stairs, Slab, Pillar, Door } = window.GtnhBlueprint;
const SIZE = [128, 64, 128];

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
  slab: "minecraft:stone_slab@5",
  door: "minecraft:wooden_door@0",
  fence: "minecraft:fence@0"
};

// A voxel map lets later details replace earlier construction cleanly.
// It is compressed into horizontal Fill runs before rendering.
const vox = new Map();
const stairRuns = [];
const doorRuns = [];
const key = (x,y,z) => x + "," + y + "," + z;
function put(x,y,z,mat) {
  if (x<0 || x>=128 || y<0 || y>=64 || z<0 || z>=128) return;
  vox.set(key(x,y,z), mat);
}
function box(x1,y1,z1,x2,y2,z2,mat) {
  const ax=Math.min(x1,x2), bx=Math.max(x1,x2);
  const ay=Math.min(y1,y2), by=Math.max(y1,y2);
  const az=Math.min(z1,z2), bz=Math.max(z1,z2);
  for(let y=ay;y<=by;y++) for(let z=az;z<=bz;z++) for(let x=ax;x<=bx;x++) put(x,y,z,mat);
}
function ellipse(cx,cz,rx,rz,rotation=0,rough=0) {
  const out=[];
  const c=Math.cos(rotation), s=Math.sin(rotation);
  for(let z=Math.floor(cz-rz-2);z<=Math.ceil(cz+rz+2);z++) {
    for(let x=Math.floor(cx-rx-2);x<=Math.ceil(cx+rx+2);x++) {
      const dx=x-cx, dz=z-cz;
      const u=dx*c+dz*s, v=-dx*s+dz*c;
      const a=Math.atan2(v/rz,u/rx);
      const wobble=1+rough*(Math.sin(a*3+0.7)+0.55*Math.cos(a*5-0.4));
      const q=(u*u)/(rx*rx)+(v*v)/(rz*rz);
      if(q<=wobble*wobble) out.push([x,z]);
    }
  }
  return out;
}
function insideSet(points) { return new Set(points.map(p=>p[0]+","+p[1])); }

// ── Island ground: irregular stone terraces rather than a flat plate ──
const island = ellipse(63.5,63.5,52,52,0.12,0.035);
for(const [x,z] of island) {
  put(x,0,z,M.cobble);
  put(x,1,z,M.stone);
}

// Broad, broken terrace rings. Their interrupted arcs preserve organic routes.
function terraceRing(cx,cz,outer,inner,y,mat,phase=0) {
  for(let z=cz-outer-1;z<=cz+outer+1;z++) for(let x=cx-outer-1;x<=cx+outer+1;x++) {
    const dx=x-cx, dz=z-cz, r=Math.sqrt(dx*dx+dz*dz);
    const a=Math.atan2(dz,dx);
    const wav=1.5*Math.sin(3*a+phase)+0.8*Math.sin(7*a-phase);
    if(r<=outer+wav && r>=inner+wav*0.35) {
      // Open several breaks so the rings never read as perfect circles.
      const gap=(Math.abs(Math.atan2(Math.sin(a-phase),Math.cos(a-phase)))<0.16) ||
                (Math.abs(Math.atan2(Math.sin(a-2.25),Math.cos(a-2.25)))<0.12);
      if(!gap) put(x,y,z,mat);
    }
  }
}
terraceRing(63,63,43,39,2,M.cobble,0.2);
terraceRing(63,63,35,32,4,M.brick,1.1);
terraceRing(63,63,26,23,7,M.moss,0.5);

// ── Winding river belt: a closed, irregular watercourse around the city ──
const waterCells=new Set();
const bankCells=new Set();
for(let i=0;i<1800;i++) {
  const t=(Math.PI*2*i)/1800;
  const r=55.0 + 2.5*Math.sin(3*t+0.4) + 1.25*Math.sin(5*t-0.8);
  const cx=63.5 + Math.cos(t)*r;
  const cz=63.5 + Math.sin(t)*(r*0.94);
  const tx=-Math.sin(t), tz=Math.cos(t);
  const nx=-tz, nz=tx;
  for(let w=-3;w<=3;w++) {
    const x=Math.round(cx+nx*w), z=Math.round(cz+nz*w);
    waterCells.add(x+","+z);
  }
  for(let w=-5;w<=5;w+=1) {
    const x=Math.round(cx+nx*w), z=Math.round(cz+nz*w);
    if(!waterCells.has(x+","+z)) bankCells.add(x+","+z);
  }
}
for(const v of waterCells) {
  const p=v.split(",").map(Number);
  put(p[0],0,p[1],M.stone);
  put(p[0],1,p[1],M.water);
}
for(const v of bankCells) {
  const p=v.split(",").map(Number);
  if(!waterCells.has(v)) put(p[0],1,p[1],M.cobble);
}
// Moss and stone irregularities along the water's edge.
for(let i=0;i<waterCells.size;i+=13) {
  const v=Array.from(waterCells)[i];
  if(!v) continue;
  const [x,z]=v.split(",").map(Number);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const k=(x+dx)+","+(z+dz);
    if(bankCells.has(k)) put(x+dx,1,z+dz,M.mossCobble);
  }
}

// ── Four arched crossing causeways over the river ──
function bridgeLine(x1,z1,x2,z2,width=5,baseY=2) {
  const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
  for(let i=0;i<=len;i++) {
    const t=i/len, x=Math.round(x1+(x2-x1)*t), z=Math.round(z1+(z2-z1)*t);
    const arch=Math.round(2*Math.sin(Math.PI*t));
    const y=baseY+arch;
    for(let w=-Math.floor(width/2);w<=Math.floor(width/2);w++) {
      const px=x+(Math.abs(x2-x1)>=Math.abs(z2-z1)?0:w);
      const pz=z+(Math.abs(x2-x1)>=Math.abs(z2-z1)?w:0);
      box(px,y,pz,px,y,pz,M.brick);
      if(w===-Math.floor(width/2)||w===Math.floor(width/2)) {
        put(px,y+1,pz,M.cobble);
        if(i%5===0) put(px,y+2,pz,M.glow);
      }
    }
  }
}
bridgeLine(63,5,63,20,7,2);
bridgeLine(63,107,63,123,7,2);
bridgeLine(5,63,20,63,7,2);
bridgeLine(107,63,123,63,7,2);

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

// ── Functional industrial compounds: no decorative freestanding towers ──
// Each cluster is an irregular multi-lobed building with a real floor,
// hollow interior, accessible south-facing door, clerestory glazing and roof deck.
// Open floor areas are deliberately retained for actual GTNH machines and aisles.
function footprint(cx,cz,rx,rz,rotation,wingX,wingZ,wingRx,wingRz,seed) {
  const cells=new Set();
  for(const [x,z] of ellipse(cx,cz,rx,rz,rotation,0.045)) cells.add(x+","+z);
  for(const [x,z] of ellipse(cx+wingX,cz+wingZ,wingRx,wingRz,rotation-0.18,0.055)) cells.add(x+","+z);
  // A small clipped side bay gives each plan a distinct, non-elliptical outline.
  for(const [x,z] of ellipse(cx-wingX*0.55,cz+wingZ*0.7,Math.max(3,Math.floor(rx*0.38)),Math.max(3,Math.floor(rz*0.34)),rotation+0.48,0.06)) {
    if((x+z+seed)%5!==0) cells.add(x+","+z);
  }
  return cells;
}
function compound(cfg) {
  const {cx,cz,rx,rz,base,height,rotation,wingX,wingZ,wingRx,wingRz,seed,glass}=cfg;
  const cells=footprint(cx,cz,rx,rz,rotation,wingX,wingZ,wingRx,wingRz,seed);
  const boundary=[];
  for(const k of cells) {
    const [x,z]=k.split(",").map(Number);
    const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>!cells.has((x+dx)+","+(z+dz)));
    if(edge) boundary.push([x,z]);
    put(x,base,z,((x*3+z+seed)%11===0)?M.slab:M.stone);
  }
  // Irregular perimeter walls. Window slots are inserted into the masonry rhythm.
  for(const [x,z] of boundary) {
    const angle=Math.atan2(z-cz,x-cx);
    const wallTop=base+height+Math.floor(1.5+1.5*Math.sin(angle*3+seed));
    const isEntry=(z>=cz+rz-2 && Math.abs(x-cx)<=1);
    if(isEntry) continue;
    for(let y=base+1;y<=wallTop;y++) {
      const band=(y-base)%7;
      const windowBand=(band===3||band===4) && ((Math.floor((angle+Math.PI)*9)+seed)%4===0);
      const rib=Math.abs(Math.sin(angle*8+seed*0.7))<0.09;
      const mat=windowBand?glass:(rib?M.chiseled:((x+z+y)%13===0?M.cracked:M.brick));
      put(x,y,z,mat);
    }
    // Projecting buttresses: tapered stone feet, not vertical tower stubs.
    if((x*2+z+seed)%8===0) {
      put(x,base+1,z,M.cobble);
      put(x,base+2,z,M.stone);
      put(x,base+3,z,M.brick);
    }
  }
  // Broad, stepped roof terrace with a long broken skylight, not a dome.
  const roofY=base+height+4;
  for(const k of cells) {
    const [x,z]=k.split(",").map(Number);
    const dx=x-cx,dz=z-cz;
    const skylight=(Math.abs(dx*0.72+dz*0.28)<1.15 && Math.abs(dx)<rx-2);
    if(!skylight) put(x,roofY,z,((x+z+seed)%9===0)?M.slab:M.brick);
    else put(x,roofY,z,(Math.abs(dx)%3===0)?M.glassLilac:M.glassBlue);
  }
  // Offset roof shoulders create layered, asymmetrical silhouettes.
  for(const k of cells) {
    const [x,z]=k.split(",").map(Number);
    const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>!cells.has((x+dx)+","+(z+dz)));
    if(edge && (x+2*z+seed)%3===0) put(x,roofY+1,z,M.chiseled);
  }
  // Three structural cross-beams and a usable open machine floor.
  for(let x=cx-rx+4;x<=cx+rx-4;x+=6) {
    for(let z=cz-rz+3;z<=cz+rz-3;z++) {
      if(cells.has(x+","+z) && cells.has(x+1+","+z)) put(x,base+height-1,z,M.darkOak);
    }
  }
  // Real double-door entrance at the south edge; lower landing is lit.
  const doorX=cx, doorZ=cz+rz;
  doorRuns.push({x:doorX,y:base+1,z:doorZ,facing:"south"});
  for(let d=1;d<=4;d++) {
    const x=doorX, z=doorZ+d;
    put(x,base,z,M.stone);
    if(d===1||d===4) put(x,base+1,z,M.glow);
  }
  // Recessed clerestory lanterns illuminate the halls from the roof.
  for(const [x,z] of [[cx-2,cz-2],[cx+2,cz+1],[cx+wingX,cz+wingZ]]) {
    if(cells.has(x+","+z)) {
      put(x,roofY-1,z,M.glow);
      put(x+1,roofY-1,z,M.glow);
    }
  }
}

// NORTH — Research / circuit workshop: smaller, quiet, closest to ME core.
compound({cx:62,cz:20,rx:14,rz:8,base:4,height:9,rotation:-0.08,wingX:10,wingZ:3,wingRx:7,wingRz:5,seed:1,glass:M.glassLilac});
// WEST — Ore receiving and processing: broad irregular hall plus crushing wing.
compound({cx:25,cz:57,rx:12,rz:15,base:3,height:13,rotation:0.14,wingX:9,wingZ:-10,wingRx:7,wingRz:8,seed:3,glass:M.glassBlue});
// EAST — Power plant: generator hall and attached distribution / battery wing.
compound({cx:101,cz:55,rx:12,rz:15,base:3,height:15,rotation:-0.16,wingX:-9,wingZ:10,wingRx:7,wingRz:8,seed:5,glass:M.glassLilac});
// SOUTH-WEST — AE2 storage, crafting and logistics hall with loading annex.
compound({cx:28,cz:96,rx:13,rz:9,base:3,height:10,rotation:-0.1,wingX:10,wingZ:-2,wingRx:7,wingRz:6,seed:7,glass:M.glassBlue});
// SOUTH-EAST — Chemical processing: main hall plus separate reagent wing.
compound({cx:99,cz:96,rx:13,rz:10,base:3,height:12,rotation:0.12,wingX:-10,wingZ:-3,wingRx:7,wingRz:6,seed:9,glass:M.glassLilac});

// ── Circulation: one legible ring route plus curved branches to every hall ──
// Main low-level promenade follows a broken arc around the ME plinth.
curvedWalk([[42,48],[47,42],[54,39],[62,38],[70,39],[78,43],[84,50]],5,4,M.brick,true);
curvedWalk([[84,50],[89,58],[89,67],[84,76]],5,4,M.stone,true);
curvedWalk([[84,76],[77,83],[68,87],[58,87],[49,84],[42,78]],5,4,M.brick,true);
curvedWalk([[42,78],[36,70],[35,61],[37,53],[42,48]],5,4,M.stone,true);

// Short access spurs terminate at the actual cluster entrances.
curvedWalk([[42,48],[37,43],[32,39],[28,35]],3,4,M.stone,true);
curvedWalk([[37,61],[34,62],[31,64],[28,66]],3,4,M.brick,true);
curvedWalk([[84,50],[90,46],[96,43],[101,40]],3,4,M.brick,true);
curvedWalk([[84,76],[88,83],[93,88],[99,86]],3,4,M.stone,true);
curvedWalk([[49,84],[43,91],[36,96],[28,105]],3,4,M.brick,true);

// Functional level changes: broad switchback staircases with intermediate landings.
function stairFlight(points,firstY,facing) {
  for(let s=0;s<points.length-1;s++) {
    const [x1,z1]=points[s], [x2,z2]=points[s+1];
    const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
    for(let i=0;i<=len;i++) {
      const t=i/len, x=Math.round(x1+(x2-x1)*t), z=Math.round(z1+(z2-z1)*t);
      stairRuns.push({x,y:firstY+Math.floor(i/4),z,facing});
    }
  }
}
stairFlight([[49,47],[47,44],[47,41],[50,38]],5,"east");
stairFlight([[79,81],[82,78],[82,75],[79,72]],4,"west");
stairFlight([[39,84],[36,82],[35,79],[37,76]],3,"north");
stairFlight([[90,45],[93,42],[94,39],[92,36]],4,"south");

// Four broad stair approaches connect the city promenade to the elevated ME plinth.
for(let i=0;i<15;i++) {
  stairRuns.push({x:63,y:18-i,z:43-i,facing:"south"});
  stairRuns.push({x:63,y:18-i,z:81+i,facing:"north"});
}
curvedWalk([[63,38],[63,34],[63,29]],3,4,M.stone,true);
curvedWalk([[63,87],[63,91],[63,95]],3,4,M.stone,true);
// A switchback stair climbs from the plinth edge to the fixed sphere-access bridge.
function stairRamp3D(points) {
  for(let s=0;s<points.length-1;s++) {
    const [x1,y1,z1]=points[s], [x2,y2,z2]=points[s+1];
    const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1),Math.abs(y2-y1)*3);
    const facing=Math.abs(x2-x1)>=Math.abs(z2-z1)
      ? (x2>=x1?"east":"west")
      : (z2>=z1?"south":"north");
    for(let i=0;i<=len;i++) {
      const t=i/len;
      const x=Math.round(x1+(x2-x1)*t), y=Math.round(y1+(y2-y1)*t), z=Math.round(z1+(z2-z1)*t);
      stairRuns.push({x,y,z,facing});
    }
  }
}
stairRamp3D([[79,23,70],[84,26,75],[85,29,81],[80,31,85],[75,33,81],[70,34,71]]);

// A real lower approach joins the south bridge to the central promenade.
curvedWalk([[63,119],[62,113],[61,107],[63,101],[66,95],[68,89]],5,3,M.brick,true);
curvedWalk([[68,89],[67,85],[65,82],[63,78]],5,4,M.stone,true);

// Sphere access: preserve the sphere itself; provide a clear public gallery route.
// The existing curved bridge and aperture remain in place.
// ── Landscaped courts and service yards; planting stays outside machine bays ──
function tree(x,z,y=2,r=2) {
  for(let h=0;h<4;h++) put(x,y+h,z,M.darkLog);
  for(let dy=-1;dy<=2;dy++) {
    const rr=dy===2?1:r;
    for(let dz=-rr;dz<=rr;dz++) for(let dx=-rr;dx<=rr;dx++) {
      if(dx*dx+dz*dz<=rr*rr+1 && !(dx===0&&dz===0&&dy<1)) put(x+dx,y+2+dy,z+dz,M.darkLeaves);
    }
  }
  put(x,y+6,z,M.darkLeaves);
}
const trees=[[17,31],[19,40],[16,73],[21,82],[42,104],[50,107],[77,105],[110,80],[111,35],[92,15],[36,14],[52,91],[75,92]];
for(const [x,z] of trees) tree(x,z,2,2);
for(const [cx,cz] of [[17,53],[47,96],[80,15],[111,68],[17,94],[111,99]]) {
  for(let z=cz-3;z<=cz+3;z++) for(let x=cx-4;x<=cx+4;x++) {
    const d=((x-cx)/4)**2+((z-cz)/3)**2;
    if(d<=1) put(x,2,z,(d>0.72)?M.mossCobble:M.darkLeaves);
  }
  put(cx,3,cz,M.glow);
}

// ── Architectural lighting: repeated concealed fixtures, never random floor lamps ──
for(let a=0;a<32;a++) {
  const t=2*Math.PI*a/32, x=Math.round(63+Math.cos(t)*18), z=Math.round(62+Math.sin(t)*18);
  put(x,20,z,(a%4===0)?M.glow:M.chiseled);
}
for(const [x,z,y] of [[42,48,9],[84,50,9],[84,76,8],[42,78,7],[28,35,6],[28,66,5],[101,40,6],[99,86,6],[28,105,6],[63,101,4]]) {
  put(x,y,z,M.glow);
  put(x+1,y,z,M.stone);
}
for(let x=14;x<=114;x+=8) {
  for(let z=14;z<=114;z+=10) {
    const dx=x-63,dz=z-63, r=Math.sqrt(dx*dx+dz*dz);
    if(r>24&&r<43&&(x+z)%4===0) put(x,3,z,M.glow);
  }
}
// Low, broad entrance portal: functional threshold, not ornamental towers.
for(let x=55;x<=71;x++) {
  put(x,5,109,M.brick);
  if(x===55||x===71) {
    for(let y=6;y<=12;y++) put(x,y,109,(y%3===0)?M.chiseled:M.stone);
  }
}
for(let x=56;x<=70;x++) {
  put(x,12,109,M.brick);
  if(x%3===0) put(x,13,109,M.glow);
}
// ── Final voxel compression into Fill components ──
const rows=new Map();
for(const [k,mat] of vox.entries()) {
  const [x,y,z]=k.split(",").map(Number);
  const rk=mat+"|"+y+"|"+z;
  if(!rows.has(rk)) rows.set(rk,[]);
  rows.get(rk).push(x);
}
const fills=[];
let serial=0;
for(const [rk,xs] of rows.entries()) {
  const [mat,ys,zs]=rk.split("|"), y=Number(ys), z=Number(zs);
  xs.sort((a,b)=>a-b);
  let start=xs[0], prev=xs[0];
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
    <Structure name="IRON CITADEL — THE FLOATING CORE" size={SIZE} viewHeight={980}>
      {fills}
      {stairs}
      {doorRuns.map((d,i)=><Door key={"door-"+i} block={M.door} at={[d.x,d.y,d.z]} facing={d.facing}/> )}
    </Structure>
  );
}
