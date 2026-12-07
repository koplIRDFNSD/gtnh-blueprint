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
box(0,0,0,127,0,127,M.stone);
const island = ellipse(63.5,63.5,47,47,0.12,0.035);
for(const [x,z] of island) put(x,1,z,M.stone);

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
  const r=50.0 + 2.5*Math.sin(3*t+0.4) + 1.25*Math.sin(5*t-0.8);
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

// ── Central elevated ME platform and floating sphere ──
function disc(cx,cz,r,y,mat,rough=0.025) {
  for(const [x,z] of ellipse(cx,cz,r,r,0,rough)) put(x,y,z,mat);
}
disc(63,62,18,18,M.cobble,0.02);
disc(63,62,16,19,M.brick,0.02);
terraceRing(63,62,18,15,20,M.moss,0.6);
disc(63,62,12,21,M.brick,0.015);

// Layered levitation ring below the sphere. The open gap is intentional.
for(let y=24;y<=27;y++) {
  const radius=14-(y-24)*0.8;
  for(const [x,z] of ellipse(63,62,radius,radius,0.1,0.015)) {
    const dx=x-63,dz=z-62,r=Math.sqrt(dx*dx+dz*dz);
    if(r>radius-1.4) put(x,y,z,(y===25 && (x+z)%4===0)?M.glow:M.cobble);
  }
}
// Small detached levitation stones, deliberately not structural columns.
for(let a=0;a<16;a++) {
  const t=2*Math.PI*a/16, x=Math.round(63+Math.cos(t)*16), z=Math.round(62+Math.sin(t)*16);
  box(x,25,z,x,27,z,M.moss);
  if(a%2===0) put(x,28,z,M.glow);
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

// ── Organic industrial buildings: irregular elliptical shells, wings and roofs ──
function guild(cx,cz,rx,rz,base,height,rotation,seed,accent=M.glassBlue) {
  const outer=ellipse(cx,cz,rx,rz,rotation,0.055);
  const inner=insideSet(ellipse(cx,cz,rx-2.3,rz-2.3,rotation,0.035));
  // Raised plinth with broken buttress rhythm.
  for(const [x,z] of outer) {
    put(x,base,z,M.cobble);
    if((x+z+seed)%7===0) put(x,base+1,z,M.mossCobble);
  }
  // Hollow walls, varied heights, window bands and stone ribs.
  for(const [x,z] of outer) {
    const k=x+","+z;
    if(inner.has(k)) continue;
    const dx=x-cx,dz=z-cz;
    const ang=Math.atan2(dz,dx);
    const extra=(Math.sin(ang*3+seed)+1)*1.5;
    const wallTop=base+height+Math.floor(extra);
    for(let y=base+1;y<=wallTop;y++) {
      const band=(y-base)%6;
      const rib=(Math.abs(Math.sin(ang*7+seed))<0.12);
      const window=(band>=2&&band<=4&&((Math.floor((ang+Math.PI)*8)+seed)%3===0));
      put(x,y,z,window?accent:(rib?M.cobble:M.brick));
    }
    // Deep buttress feet and stepped stone projections.
    if((x+2*z+seed)%9===0) {
      put(x,base+1,z,M.cobble);
      put(x,base+2,z,M.cobble);
    }
  }
  // Interior floor and a stepped, non-rectangular roof crown.
  for(const [x,z] of ellipse(cx,cz,rx-2.5,rz-2.5,rotation,0.025)) put(x,base+1,z,M.stone);
  for(let tier=0;tier<3;tier++) {
    const pts=ellipse(cx,cz,rx-1-tier*2,rz-1-tier*2,rotation,0.025);
    const edgeSet=insideSet(ellipse(cx,cz,rx-2-tier*2,rz-2-tier*2,rotation,0.02));
    for(const [x,z] of pts) {
      if(!edgeSet.has(x+","+z)) put(x,base+height+4+tier,z,tier===1?M.moss:M.brick);
    }
  }
  // Asymmetric glazed lantern, intentionally lower than the ME sphere.
  for(let y=base+height-1;y<=base+height+3;y++) {
    for(const [x,z] of ellipse(cx+((seed%3)-1)*2,cz-1,4,5,rotation,0.02)) {
      const edge=Math.abs(Math.sqrt(((x-cx)*0.85)**2+((z-cz)*0.85)**2)-4.3)<1.2;
      if(edge) put(x,y,z,(y%2===0)?M.glassBlue:M.glassLilac);
    }
  }
  // Door and illuminated entry apron.
  const ex=Math.round(cx+Math.cos(rotation)*rx), ez=Math.round(cz+Math.sin(rotation)*rz);
  for(let y=base+1;y<=base+3;y++) put(ex,y,ez,M.darkOak);
  for(let d=1;d<=4;d++) {
    const x=Math.round(ex-Math.cos(rotation)*d), z=Math.round(ez-Math.sin(rotation)*d);
    put(x,base,z,M.glow);
  }
  // Buttress spurs make the plan irregular and visually anchored.
  for(let a=0;a<5;a++) {
    const t=rotation+a*1.23+seed*0.17;
    const bx=Math.round(cx+Math.cos(t)*(rx-1)), bz=Math.round(cz+Math.sin(t)*(rz-1));
    for(let y=base+1;y<=base+Math.floor(height*0.68);y++) {
      put(bx,y,bz,M.cobble);
      if(y%3===0) put(bx+1,y,bz,M.moss);
    }
  }
}

// North: research and planning hall, asymmetric three-lobed silhouette.
guild(62,23,17,10,3,12,-0.18,1,M.glassLilac);
guild(45,28,8,7,4,8,0.35,2,M.glassBlue);
// West: ore treatment and metallurgy, larger staggered industrial mass.
guild(27,59,15,18,3,15,0.28,3,M.glassBlue);
guild(39,45,8,10,4,10,-0.45,4,M.glassLilac);
// East: energy works with a taller but still subordinate angular tower hall.
guild(99,57,14,17,3,18,-0.22,5,M.glassLilac);
guild(88,74,8,9,5,10,0.5,6,M.glassBlue);
// South-west: storage and AE2 logistics.
guild(30,94,15,11,3,12,-0.38,7,M.glassBlue);
// South-east: chemical works, separated wings and glass process galleries.
guild(96,94,15,12,3,14,0.32,8,M.glassLilac);

// ── Raised galleries connecting the city without a rigid street grid ──
curvedWalk([[43,54],[47,50],[51,48],[55,45],[58,40]],3,12,M.cobble,true);
curvedWalk([[76,47],[81,44],[85,43],[89,45]],3,13,M.brick,true);
curvedWalk([[43,73],[47,77],[51,80],[56,82]],3,10,M.brick,true);
curvedWalk([[73,82],[78,80],[82,77],[86,74]],3,11,M.cobble,true);
curvedWalk([[45,32],[49,36],[53,39],[58,41]],3,10,M.brick,true);
curvedWalk([[68,40],[73,37],[77,35],[81,34]],3,11,M.cobble,true);

// Secondary ground-level routes: broken, angled segments, not a grid.
function path(points,width,y,mat) {
  for(let s=0;s<points.length-1;s++) {
    const [x1,z1]=points[s], [x2,z2]=points[s+1];
    const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
    for(let i=0;i<=len;i++) {
      const t=i/len, x=Math.round(x1+(x2-x1)*t), z=Math.round(z1+(z2-z1)*t);
      for(let w=-Math.floor(width/2);w<=Math.floor(width/2);w++) {
        const px=x+(Math.abs(x2-x1)>=Math.abs(z2-z1)?0:w);
        const pz=z+(Math.abs(x2-x1)>=Math.abs(z2-z1)?w:0);
        put(px,y,pz,mat);
      }
    }
  }
}
path([[62,82],[56,87],[49,88],[43,84],[39,78]],5,2,M.brick);
path([[81,85],[87,82],[91,77],[93,70]],5,2,M.cobble);
path([[43,43],[38,39],[34,36],[29,38]],4,2,M.brick);
path([[83,39],[88,34],[92,31],[98,32]],4,2,M.cobble);

// ── Curved staircases, switchbacks and stepped garden terraces ──
function stairPath(points,baseY,facing) {
  for(let s=0;s<points.length-1;s++) {
    const [x1,z1]=points[s], [x2,z2]=points[s+1];
    const len=Math.max(Math.abs(x2-x1),Math.abs(z2-z1));
    for(let i=0;i<=len;i++) {
      const t=i/len, x=Math.round(x1+(x2-x1)*t), z=Math.round(z1+(z2-z1)*t);
      stairRuns.push({x,y:baseY+Math.floor(i/3),z,facing});
    }
  }
}
stairPath([[49,48],[47,46],[46,43],[47,40],[50,38]],4,"east");
stairPath([[79,81],[82,79],[83,76],[82,73],[79,71]],3,"west");
stairPath([[37,83],[35,80],[35,77],[37,74]],2,"north");
stairPath([[91,43],[94,41],[95,38],[93,35]],3,"south");

// ── Dark-oak garden terraces, trees and small courtyard groves ──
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
const trees=[[17,34],[20,42],[17,76],[23,83],[39,99],[46,104],[80,103],[108,82],[108,36],[93,18],[36,17],[53,91],[74,91]];
for(const [x,z] of trees) tree(x,z,2,2);
// Low planted beds with stone edging and glowstone markers.
for(const [cx,cz] of [[18,56],[47,94],[79,17],[109,69],[17,94],[109,97]]) {
  for(let z=cz-3;z<=cz+3;z++) for(let x=cx-4;x<=cx+4;x++) {
    const d=((x-cx)/4)**2+((z-cz)/3)**2;
    if(d<=1) put(x,2,z,(d>0.72)?M.mossCobble:M.darkLeaves);
  }
  put(cx,3,cz,M.glow);
}

// ── Architectural lighting: concealed glowstone in stairs, walls and walks ──
for(let x=12;x<=115;x+=7) {
  for(let z=12;z<=115;z+=9) {
    const dx=x-63,dz=z-63;
    if(dx*dx+dz*dz<44*44 && dx*dx+dz*dz>22*22 && (x+z)%3===0) put(x,2,z,M.glow);
  }
}
for(const [x,z] of [[63,44],[47,53],[81,49],[42,78],[85,78],[30,39],[99,35],[30,82],[97,82]]) {
  put(x,5,z,M.glow);
  put(x+1,5,z,M.glow);
}
for(let a=0;a<24;a++) {
  const t=2*Math.PI*a/24, x=Math.round(63+Math.cos(t)*18), z=Math.round(62+Math.sin(t)*18);
  put(x,20,z,M.glow);
}

// ── Main entrance ensemble on the south causeway ──
for(let side of [-1,1]) {
  const cx=63+side*13, cz=108;
  for(let y=2;y<=17;y++) {
    const r=5-Math.floor((y-2)/6);
    for(let z=cz-r;z<=cz+r;z++) for(let x=cx-r;x<=cx+r;x++) {
      const d=Math.abs(x-cx)+Math.abs(z-cz);
      if(d>=r*1.15 && d<=r*2.0) put(x,y,z,(y%5===0)?M.moss:M.brick);
    }
  }
  for(let y=3;y<=15;y+=3) put(cx, y, cz, M.glow);
}
curvedWalk([[63,119],[61,115],[59,111],[58,106]],5,4,M.brick,true);
curvedWalk([[63,107],[66,103],[69,99],[73,96]],5,3,M.cobble,true);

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
    <Structure name="IRON CITADEL — THE FLOATING CORE" size={SIZE} viewHeight={920}>
      {fills}
      {stairs}
    </Structure>
  );
}
