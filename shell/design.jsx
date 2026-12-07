// IRON CITADEL — PHASE 1: FOUNDATION + FORTIFIED PERIMETER
// GTNH 2.9.0 / Minecraft 1.7.10
// Footprint: 128 x 128 blocks. North = -Z. Main gate faces south (+Z).
// Palette: black industrial fortress, stone foundations, steel accents, warm-white lighting.
// Phase 1 intentionally builds the site, perimeter, watchtowers, gatehouse and access road.
// Interior production buildings are reserved for later phases.

const { Structure, Fill } = window.GtnhBlueprint;
const W = 128, H = 24, L = 128;

const palette = [
  "minecraft:stonebrick@0",                  // 0 structural foundation
  "minecraft:stained_hardened_clay@15",      // 1 black armour / wall skin
  "minecraft:nether_brick@0",               // 2 dark industrial masonry
  "minecraft:iron_block@0",                  // 3 steel ribs and trim
  "minecraft:stained_glass@15",              // 4 dark glazing
  "minecraft:glowstone@0",                   // 5 spawn-control lighting
  "minecraft:quartz_block@0",                // 6 pale technical trim
  "minecraft:stonebrick@1"                   // 7 weathered foundation detail
];

const parts = [];
let serial = 0;
function box(x1,y1,z1,x2,y2,z2,mat) {
  const minX=Math.min(x1,x2), maxX=Math.max(x1,x2);
  const minY=Math.min(y1,y2), maxY=Math.max(y1,y2);
  const minZ=Math.min(z1,z2), maxZ=Math.max(z1,z2);
  parts.push({x1:minX,y1:minY,z1:minZ,x2:maxX,y2:maxY,z2:maxZ,mat});
}
function lineX(x1,x2,y,z1,z2,mat) { box(x1,y,z1,x2,y,z2,mat); }
function wallX(x1,x2,z,y1,y2,mat) { box(x1,y1,z,x2,y2,z,mat); }
function wallZ(x,y1,y2,z1,z2,mat) { box(x,y1,z1,x,y2,z2,mat); }

// ── Continuous level foundation ──────────────────────────────────────
box(2,0,2,125,0,125,0);
box(3,0,3,124,0,124,2);

// ── Main perimeter: 3-block-thick dark wall, 9 blocks high ────────────
// North wall
box(2,1,2,125,9,4,1);
box(2,1,2,125,2,4,2);
// West wall
box(2,1,2,4,9,125,1);
box(2,1,2,4,2,125,2);
// East wall
box(123,1,2,125,9,125,1);
box(123,1,2,125,2,125,2);
// South wall is split around the central gate opening (X 56..71).
box(2,1,122,55,9,125,1);
box(72,1,122,125,9,125,1);
box(2,1,122,55,2,125,2);
box(72,1,122,125,2,125,2);

// Steel wall ribs and upper coping
for(let p=22;p<=108;p+=12) {
  wallZ(p,3,9,3,4,3);
  wallZ(p,3,9,123,124,3);
  wallX(3,4,p,3,9,3);
  wallX(123,124,p,3,9,3);
}
box(5,10,2,122,10,4,2);
box(2,10,5,4,10,122,2);
box(123,10,5,125,10,122,2);
box(5,10,123,55,10,125,2);
box(72,10,123,122,10,125,2);

// Battlements: repeated merlons make the wall read as a fortress, not a fence.
for(let p=6;p<=120;p+=6) {
  box(p,11,2,p+2,12,4,1);
  box(2,11,p,4,12,p+2,1);
  box(123,11,p,125,12,p+2,1);
  if(p+2<55 || p>72) box(p,11,122,p+2,12,125,1);
}

// ── Nine watchtowers: four corners, three side bastions and two gate flanks ───
function tower(x,z,w=13,d=13) {
  const x2=x+w-1, z2=z+d-1;
  // Foundation plinth
  box(x,1,z,x2,2,z2,2);
  box(x+1,2,z+1,x2-1,2,z2-1,0);
  // Four perimeter walls, leaving a hollow interior
  box(x,3,z,x+1,17,z2,1);
  box(x2-1,3,z,x2,17,z2,1);
  box(x+2,3,z,x2-2,17,z+1,1);
  box(x+2,3,z2-1,x2-2,17,z2,1);
  // Steel vertical corner ribs
  box(x,3,z,x,18,z,3); box(x2,3,z,x2,18,z,3);
  box(x,3,z2,x,18,z2,3); box(x2,3,z2,x2,18,z2,3);
  // Upper platform and parapet
  box(x+1,18,z+1,x2-1,18,z2-1,2);
  box(x,19,z,x2,19,z2,1);
  for(let q=x+1;q<=x2-1;q+=3) {
    box(q,20,z,q+1,21,z+1,1);
    box(q,20,z2-1,q+1,21,z2,1);
  }
  for(let q=z+1;q<=z2-1;q+=3) {
    box(x,20,q,x+1,21,q+1,1);
    box(x2-1,20,q,x2,21,q+1,1);
  }
  // Lit crown corners
  box(x+2,19,z+2,x+2,19,z+2,5);
  box(x2-2,19,z+2,x2-2,19,z+2,5);
  box(x+2,19,z2-2,x+2,19,z2-2,5);
  box(x2-2,19,z2-2,x2-2,19,z2-2,5);
  // Narrow dark-glass observation slits on each face
  box(x+6,10,z,x+6,13,z,4);
  box(x+6,10,z2,x+6,13,z2,4);
  box(x,10,z+6,x,13,z+6,4);
  box(x2,10,z+6,x2,13,z+6,4);
}

// Corner towers, joined directly to the perimeter walls
tower(5,5);       // north-west
tower(111,5);     // north-east
tower(5,111);     // south-west
tower(111,111);   // south-east
// Intermediate bastions and gate flanks
tower(57,5);      // north mid-wall
tower(5,57);      // west mid-wall
tower(111,57);    // east mid-wall
tower(32,111);    // south-west gate flank
tower(83,111);    // south-east gate flank

// ── Main southern gatehouse: monumental flanking blocks and overhead arch
// Side gate piers
box(47,1,111,55,14,125,1);
box(72,1,111,80,14,125,1);
box(47,1,111,55,3,125,2);
box(72,1,111,80,3,125,2);
// Steel ribs on the gatehouse faces
box(49,4,110,50,13,111,3);
box(52,4,110,53,13,111,3);
box(74,4,110,75,13,111,3);
box(77,4,110,78,13,111,3);
// Overhead bridge leaves a 10-block-high, 16-block-wide passage
box(47,13,118,80,16,125,2);
box(47,15,117,80,16,117,3);
// Gatehouse crown and illuminated crest
box(45,17,116,82,18,127,1);
box(50,19,118,77,19,125,3);
box(60,20,119,67,20,124,5);
box(57,19,116,70,19,117,6);

// Gate approach road and forecourt
box(59,0,69,68,0,121,2);
box(48,0,91,79,0,110,2);
box(58,0,110,69,0,121,6);

// ── Spawn-control lighting across the open construction yard ─────────
// Glowstone is set flush into the ground plane on a 6-block grid.
// The final build still requires a lighting audit after buildings are added.
for(let x=8;x<=120;x+=6) {
  for(let z=8;z<=120;z+=6) {
    box(x,0,z,x,0,z,5);
  }
}
// Additional inner-wall lights reduce shadows at the perimeter.
for(let p=10;p<=118;p+=6) {
  box(6,0,p,6,0,p,5);
  box(121,0,p,121,0,p,5);
  box(p,0,6,p,0,6,5);
  box(p,0,121,p,0,121,5);
}
// Wall-walk lighting
for(let p=10;p<=118;p+=8) {
  box(p,10,3,p,10,3,5);
  box(3,10,p,3,10,p,5);
  box(124,10,p,124,10,p,5);
  if(p<55 || p>72) box(p,10,124,p,10,124,5);
}

// ── Export Fill cuboids ───────────────────────────────────────────────
const blocks = parts.map(p =>
  <Fill key={"citadel-"+(serial++)}
    block={palette[p.mat]}
    from={[p.x1,p.y1,p.z1]}
    to={[p.x2,p.y2,p.z2]}
  />
);

export default function Design() {
  return (
    <Structure
      name="IRON CITADEL — PHASE 1 / FORTIFIED PERIMETER"
      size={[W,H,L]}
      viewHeight={900}
    >
      {blocks}
    </Structure>
  );
}
