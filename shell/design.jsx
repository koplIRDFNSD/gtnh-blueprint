// ICHIGO KUROSAKI — BANKAI: large-format voxel character sculpture
// GTNH 2.9.0 | 112 x 176 x 112 | face points toward -Z.
// Geometry is voxel-rasterized from smooth 3D volumes, then merged into cuboids.
// This avoids the crude stair-stepped rods and stacked boxes of the earlier draft.

const { Structure, Fill } = window.GtnhBlueprint;
const W=112, H=176, L=112;
const palette = [
  "minecraft:air@0",                         // 0 unused / transparent
  "minecraft:stonebrick@0",                  // 1 base stone
  "minecraft:stonebrick@2",                  // 2 cracked stone
  "minecraft:quartz_block@0",                // 3 ivory trim
  "minecraft:wool@15",                       // 4 deep black
  "minecraft:stained_hardened_clay@15",      // 5 robe black
  "minecraft:wool@8",                        // 6 charcoal
  "minecraft:stained_hardened_clay@7",       // 7 muted grey
  "minecraft:hardened_clay@0",               // 8 skin
  "minecraft:stained_hardened_clay@8",       // 9 skin shadow
  "minecraft:wool@0",                        // 10 skin highlight / white
  "minecraft:wool@1",                        // 11 vivid orange hair
  "minecraft:stained_hardened_clay@1",       // 12 deep orange hair
  "minecraft:stained_hardened_clay@14",      // 13 red accents
  "minecraft:wool@14",                       // 14 crimson sash
  "minecraft:iron_block@0",                  // 15 steel
  "minecraft:stone@0"                        // 16 blade grey edge
];
const V=new Uint8Array(W*H*L);
const idx=(x,y,z)=>x+W*(z+L*y);
function paint(x,y,z,m) {
  x=Math.round(x); y=Math.round(y); z=Math.round(z);
  if(x>=0&&x<W&&y>=0&&y<H&&z>=0&&z<L) V[idx(x,y,z)]=m;
}
function ell(cx,cy,cz,rx,ry,rz,m) {
  const x0=Math.max(0,Math.floor(cx-rx-1)), x1=Math.min(W-1,Math.ceil(cx+rx+1));
  const y0=Math.max(0,Math.floor(cy-ry-1)), y1=Math.min(H-1,Math.ceil(cy+ry+1));
  const z0=Math.max(0,Math.floor(cz-rz-1)), z1=Math.min(L-1,Math.ceil(cz+rz+1));
  for(let y=y0;y<=y1;y++) for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++) {
    const q=((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2;
    if(q<=1) paint(x,y,z,m);
  }
}
function capsule(a,b,r,m,rEnd=r) {
  const minX=Math.max(0,Math.floor(Math.min(a[0],b[0])-Math.max(r,rEnd)-1));
  const maxX=Math.min(W-1,Math.ceil(Math.max(a[0],b[0])+Math.max(r,rEnd)+1));
  const minY=Math.max(0,Math.floor(Math.min(a[1],b[1])-Math.max(r,rEnd)-1));
  const maxY=Math.min(H-1,Math.ceil(Math.max(a[1],b[1])+Math.max(r,rEnd)+1));
  const minZ=Math.max(0,Math.floor(Math.min(a[2],b[2])-Math.max(r,rEnd)-1));
  const maxZ=Math.min(L-1,Math.ceil(Math.max(a[2],b[2])+Math.max(r,rEnd)+1));
  const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2], vv=vx*vx+vy*vy+vz*vz;
  for(let y=minY;y<=maxY;y++) for(let z=minZ;z<=maxZ;z++) for(let x=minX;x<=maxX;x++) {
    let t=vv?((x-a[0])*vx+(y-a[1])*vy+(z-a[2])*vz)/vv:0;
    t=Math.max(0,Math.min(1,t));
    const dx=x-(a[0]+vx*t),dy=y-(a[1]+vy*t),dz=z-(a[2]+vz*t);
    const rr=r+(rEnd-r)*t;
    if(dx*dx+dy*dy+dz*dz<=rr*rr) paint(x,y,z,m);
  }
}
function taperedSkirt(cx,cz,y0,y1,rx0,rz0,rx1,rz1,m) {
  for(let y=y0;y<=y1;y++) {
    const t=(y-y0)/(y1-y0);
    const rx=rx0+(rx1-rx0)*t, rz=rz0+(rz1-rz0)*t;
    for(let z=Math.floor(cz-rz);z<=Math.ceil(cz+rz);z++)
      for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)
        if(((x-cx)/rx)**2+((z-cz)/rz)**2<=1) paint(x,y,z,m);
  }
}

// ── Monumental plinth: stepped stone, bright reveal bands, corner studs ──
ell(56,5,56,31,5,31,1);
ell(56,9,56,28,2,28,2);
ell(56,11,56,25,1,25,3);
ell(56,13,56,22,2,22,1);
for(let a=0;a<16;a++){
  const t=a*Math.PI/8;
  ell(56+25*Math.cos(t),11,56+25*Math.sin(t),1,1,1,15);
}

// ── Feet and legs: separated stance, sandals, sculpted shin and knee volumes ──
ell(43,17,47,7,3,10,4); ell(69,17,47,7,3,10,4);
ell(43,18,44,5,2,7,6); ell(69,18,44,5,2,7,6);
capsule([39,19,41],[47,19,51],1,10);
capsule([65,19,41],[73,19,51],1,10);
capsule([43,21,48],[42,43,51],5,5,4);
capsule([69,21,48],[70,43,51],5,4,4);
ell(42,44,51,6,6,6,5); ell(70,44,51,6,6,6,4);
capsule([42,47,51],[40,67,53],4,5,4);
capsule([70,47,51],[72,67,53],4,4,4);
capsule([39,26,45],[40,61,45],1,6);
capsule([45,27,45],[44,61,45],1,6);
capsule([67,27,45],[68,61,45],1,6);
capsule([73,26,45],[72,61,45],1,6);

// ── Flowing split hakama / robe skirt, with real volume around both legs ──
taperedSkirt(56,57,34,79,12,10,23,16,5);
ell(56,39,57,20,7,15,4);
ell(56,47,57,19,5,14,5);
// Split front opening exposes the two trouser legs.
for(let y=35;y<=76;y++){
  const t=(y-35)/41, half=Math.round(2+7*t);
  for(let x=56-half;x<=56+half;x++) for(let z=38;z<=43;z++) paint(x,y,z,0);
}
// Long diagonal cloth folds and layered hem highlights.
capsule([37,73,40],[43,39,39],1,6,0);
capsule([46,75,40],[48,39,39],1,6,0);
capsule([66,75,40],[64,39,39],1,6,0);
capsule([75,72,41],[69,39,39],1,6,0);
capsule([34,39,56],[28,18,61],3,5,1);
capsule([78,39,56],[84,18,61],3,4,1);
capsule([30,20,61],[27,14,63],2,6,0);
capsule([82,20,61],[85,14,63],2,6,0);

// ── Torso and shoulders: layered shihakusho with a strong V silhouette ──
ell(56,91,55,14,19,11,5);
ell(56,105,55,20,9,12,5);
ell(56,82,55,14,8,11,4);
capsule([42,106,54],[70,106,54],8,5);
capsule([47,96,43],[55,84,42],2,6);
capsule([65,96,43],[57,84,42],2,6);
capsule([46,101,43],[55,91,42],1,3);
capsule([66,101,43],[57,91,42],1,3);
// Chest seam and robe folds.
capsule([42,102,43],[53,88,42],1,6);
capsule([70,102,43],[59,88,42],1,6);
capsule([48,85,43],[47,73,43],1,6);
capsule([64,85,43],[65,73,43],1,6);

// ── Sleeves and arms: asymmetrical pose, one hand low, sword arm raised ──
ell(39,105,56,10,10,11,5);
capsule([39,105,56],[31,91,55],7,5,5);
capsule([31,91,55],[28,79,49],5,4,3);
ell(27,76,47,4,5,4,8);
ell(73,105,56,10,10,11,5);
capsule([73,105,56],[80,112,58],7,5,5);
capsule([80,112,58],[82,122,56],5,4,3);
ell(83,125,55,4,5,4,8);

// ── Obi: vivid red wrapped sash, knot and long ribbon ──
capsule([41,80,43],[71,80,43],3,14);
capsule([42,84,43],[70,84,43],1,13);
ell(69,81,44,5,4,3,13);
capsule([69,79,44],[77,65,48],2,14,1);
capsule([72,80,44],[80,68,49],1,10,1);

// ── Neck and head: jaw, cheekbones, ears, facial planes ──
capsule([56,108,54],[56,119,53],6,8,5);
ell(56,132,52,10,14,8,8);
ell(45,132,53,2,4,3,8); ell(67,132,53,2,4,3,8);
ell(56,122,48,7,4,5,9);
ell(56,135,45,9,8,5,8);
// Face plane is toward -Z. Nose bridge and chin.
capsule([56,129,40],[56,121,41],1,8,2);
ell(56,119,43,3,2,2,9);
capsule([51,117,41],[61,117,41],1,9);
// Eyes with angular brows, dark irises and tiny highlights.
capsule([48,133,40],[53,133,39],1,4);
capsule([59,133,39],[64,133,40],1,4);
ell(50,132,38,1,1,1,10); ell(62,132,38,1,1,1,10);
capsule([47,136,40],[53,137,39],1,4);
capsule([59,137,39],[65,136,40],1,4);
capsule([53,124,40],[59,124,40],1,9);

// ── Hair cap and individually swept, tapered spikes ──
ell(56,143,53,12,8,9,12);
ell(56,147,55,11,6,9,11);
ell(56,149,58,8,4,7,12);
// Crown spikes radiate upward and backward; temple locks frame the face.
const hair=[
 [[47,145,50],[39,154,53],4,1],
 [[49,149,50],[45,164,54],4,1],
 [[53,151,50],[52,169,54],4,1],
 [[57,152,50],[60,170,54],4,1],
 [[61,150,51],[68,165,55],4,1],
 [[65,146,52],[76,158,57],4,1],
 [[46,140,51],[36,148,55],3,1],
 [[66,140,51],[77,149,57],3,1],
 [[48,137,47],[39,145,42],3,1],
 [[53,139,46],[50,150,40],3,1],
 [[59,139,46],[63,150,40],3,1],
 [[64,137,47],[73,145,43],3,1],
 [[49,146,59],[41,157,67],3,1],
 [[63,146,59],[71,157,67],3,1],
 [[52,148,61],[49,160,69],3,1],
 [[60,148,61],[64,160,69],3,1]
];
for(const h of hair) capsule(h[0],h[1],h[2],11,1);
capsule([48,141,43],[50,133,39],3,11,1);
capsule([55,143,42],[56,133,38],3,11,1);
capsule([63,141,43],[62,133,39],3,11,1);

// ── Bankai Tensa Zangetsu: long, broad black blade with steel edge ──
// The sword rises behind the right shoulder and above the hair.
capsule([82,125,57],[96,169,72],4,5,2);
capsule([84,126,54],[98,169,69],1,15,0);
capsule([79,126,60],[93,169,75],1,6,0);
// Distinct crossguard and long wrapped hilt.
capsule([76,125,53],[88,121,64],2,4,1);
capsule([78,123,55],[68,110,59],3,13,2);
capsule([77,122,54],[69,112,58],1,6,0);
for(let i=0;i<6;i++) capsule([76-i,121-i,55+i],[77-i,120-i,55+i],1,10,0);
ell(82,125,56,4,4,4,8);

// ── Fine finishing: cuffs, robe piping, hair highlights, blade glint ──
capsule([25,78,45],[30,78,47],1,10);
capsule([79,113,53],[84,116,54],1,10);
capsule([42,76,40],[50,70,40],1,6,0);
capsule([62,70,40],[70,76,40],1,6,0);
capsule([49,151,49],[51,158,51],1,12,0);
capsule([60,151,49],[62,158,51],1,12,0);

// ── Compress voxel field into merged cuboids, dramatically reducing scene nodes ──
const parts=[];
let serial=0;
for(let y=0;y<H;y++) {
  // Runs are merged across adjacent Z rows when their X interval and material match.
  const active=new Map();
  for(let z=0;z<L;z++) {
    const row=new Map();
    let x=0;
    while(x<W) {
      const m=V[idx(x,y,z)];
      if(m===0){x++;continue;}
      const start=x;
      while(x+1<W && V[idx(x+1,y,z)]===m) x++;
      const end=x;
      const key=m+":"+start+":"+end;
      row.set(key,{m,start,end});
      x++;
    }
    for(const [key,run] of active) {
      if(!row.has(key)) {
        parts.push({m:run.m,x0:run.start,x1:run.end,y0:y,y1:y,z0:run.z0,z1:run.z1});
        active.delete(key);
      }
    }
    for(const [key,run] of row) {
      const prev=active.get(key);
      if(prev) prev.z1=z;
      else active.set(key,{...run,z0:z,z1:z});
    }
  }
  for(const run of active.values())
    parts.push({m:run.m,x0:run.start,x1:run.end,y0:y,y1:y,z0:run.z0,z1:run.z1});
}
const blocks=parts.map(p=><Fill key={"voxel-"+(serial++)} block={palette[p.m]} from={[p.x0,p.y0,p.z0]} to={[p.x1,p.y1,p.z1]}/>);
export default function Design() {
  return <Structure name="ICHIGO KUROSAKI — BANKAI / LARGE FORMAT SCULPTURE" size={[W,H,L]} viewHeight={900}>{blocks}</Structure>;
}
