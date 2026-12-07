// IRON CITADEL — PHASE 1: fortified perimeter and site infrastructure
// GTNH 2.9.0 | 128 x 16 x 128
// Palette: obsidian / nether brick / iron / black glass / blue glass / glowstone.
// Coordinates: x west->east, y up, z north->south. South gate faces the exterior.

const { Structure, Fill, Hollow, Pillar, Slab, Block, Door } = window.GtnhBlueprint;
const W = 128, H = 16, L = 128;

const OBS = "minecraft:obsidian@0";
const DARK = "minecraft:nether_brick@0";
const IRON = "minecraft:iron_block@0";
const BLACK_GLASS = "minecraft:stained_glass@15";
const BLUE_GLASS = "minecraft:stained_glass@11";
const BLUE_LAMP = "minecraft:glowstone@0";
const FLOOR = "minecraft:stonebrick@0";
const DARK_SLAB = "minecraft:stone_slab@6";

const parts = [];
let n = 0;
const fill = (block, from, to) => parts.push(<Fill key={"f"+(n++)} block={block} from={from} to={to} />);
const hollow = (block, from, to) => parts.push(<Hollow key={"h"+(n++)} block={block} from={from} to={to} noFloor noCeiling />);
const pillar = (block, at, to) => parts.push(<Pillar key={"p"+(n++)} block={block} at={at} to={to} axis="y" />);
const slab = (block, at, to) => parts.push(<Slab key={"s"+(n++)} block={block} at={at} to={to} />);
const block = (material, at) => parts.push(<Block key={"b"+(n++)} block={material} at={at} />);
const door = (material, at, facing) => parts.push(<Door key={"d"+(n++)} block={material} at={at} facing={facing} />);

// ── Road system: north/south and east/west access lanes plus central ring ──
// The central 38x38 factory footprint remains completely clear.
fill(FLOOR, [60,0,14], [67,0,39]);
fill(FLOOR, [60,0,88], [67,0,113]);
fill(FLOOR, [14,0,60], [39,0,67]);
fill(FLOOR, [88,0,60], [113,0,67]);
fill(FLOOR, [40,0,40], [87,0,43]);
fill(FLOOR, [40,0,84], [87,0,87]);
fill(FLOOR, [40,0,44], [43,0,83]);
fill(FLOOR, [84,0,44], [87,0,83]);

// Blue inlaid route markers: two narrow lines on the main approaches.
fill(BLUE_GLASS, [63,0,14], [64,0,39]);
fill(BLUE_GLASS, [63,0,88], [64,0,113]);
fill(BLUE_GLASS, [14,0,63], [39,0,64]);
fill(BLUE_GLASS, [88,0,63], [113,0,64]);

// ── Main perimeter foundations and wall runs ──
fill(OBS, [2,0,2], [125,0,4]);
fill(OBS, [2,0,123], [125,0,125]);
fill(OBS, [2,0,5], [4,0,122]);
fill(OBS, [123,0,5], [125,0,122]);

// North wall: between corner and midpoint towers.
fill(DARK, [14,1,2], [57,7,4]);
fill(DARK, [70,1,2], [113,7,4]);
fill(IRON, [14,8,2], [57,8,4]);
fill(IRON, [70,8,2], [113,8,4]);
slab(DARK_SLAB, [14,9,2], [57,9,4]);
slab(DARK_SLAB, [70,9,2], [113,9,4]);

// West and east walls.
fill(DARK, [2,1,14], [4,7,57]);
fill(DARK, [2,1,70], [4,7,113]);
fill(IRON, [2,8,14], [4,8,57]);
fill(IRON, [2,8,70], [4,8,113]);
slab(DARK_SLAB, [2,9,14], [4,9,57]);
slab(DARK_SLAB, [2,9,70], [4,9,113]);

fill(DARK, [123,1,14], [125,7,57]);
fill(DARK, [123,1,70], [125,7,113]);
fill(IRON, [123,8,14], [125,8,57]);
fill(IRON, [123,8,70], [125,8,113]);
slab(DARK_SLAB, [123,9,14], [125,9,57]);
slab(DARK_SLAB, [123,9,70], [125,9,113]);

// South wall leaves a centered 8-block passage for the gatehouse.
fill(DARK, [14,1,123], [51,7,125]);
fill(DARK, [76,1,123], [113,7,125]);
fill(IRON, [14,8,123], [51,8,125]);
fill(IRON, [76,8,123], [113,8,125]);
slab(DARK_SLAB, [14,9,123], [51,9,125]);
slab(DARK_SLAB, [76,9,123], [113,9,125]);

// Wall rhythm: reinforced vertical piers and blue observation slits.
for (let x=18; x<=114; x+=12) {
  if (x<58 || x>69) {
    fill(IRON, [x,1,2], [x,8,4]);
    fill(BLUE_GLASS, [x,4,4], [x,6,4]);
    fill(IRON, [x,1,123], [x,8,125]);
    fill(BLUE_GLASS, [x,4,123], [x,6,123]);
  }
}
for (let z=18; z<=114; z+=12) {
  if (z<58 || z>69) {
    fill(IRON, [2,1,z], [4,8,z]);
    fill(BLUE_GLASS, [4,4,z], [4,6,z]);
    fill(IRON, [123,1,z], [125,8,z]);
    fill(BLUE_GLASS, [123,4,z], [123,6,z]);
  }
}

// ── Six principal watchtowers: four corners, north, west and east midpoints ──
const towers = [
  [2,2,12], [114,2,12], [2,114,12], [114,114,12],
  [58,2,12], [2,58,12], [114,58,12]
];
for (const [tx,tz,sz] of towers) {
  fill(OBS, [tx,0,tz], [tx+sz-1,0,tz+sz-1]);
  hollow(DARK, [tx,1,tz], [tx+sz-1,8,tz+sz-1]);
  // Armoured corners and a steel belt.
  for (const [dx,dz] of [[0,0],[sz-1,0],[0,sz-1],[sz-1,sz-1]]) {
    pillar(IRON, [tx+dx,1,tz+dz], [tx+dx,8,tz+dz]);
  }
  fill(IRON, [tx+1,7,tz+1], [tx+sz-2,7,tz+sz-2]);
  // Blue observation glazing on the outward-facing sides.
  fill(BLUE_GLASS, [tx+4,4,tz], [tx+sz-5,6,tz]);
  fill(BLUE_GLASS, [tx+4,4,tz+sz-1], [tx+sz-5,6,tz+sz-1]);
  fill(BLUE_GLASS, [tx,4,tz+4], [tx,6,tz+sz-5]);
  fill(BLUE_GLASS, [tx+sz-1,4,tz+4], [tx+sz-1,6,tz+sz-5]);
  // Lower-slab roof cap prevents a full-block spawn surface.
  slab(DARK_SLAB, [tx,9,tz], [tx+sz-1,9,tz+sz-1]);
  fill(BLUE_LAMP, [tx+5,8,tz+5], [tx+6,8,tz+6]);
}

// ── South gatehouse: two fortified wings and a raised lintel over the passage ──
for (const gx of [52,68]) {
  fill(OBS, [gx,0,112], [gx+7,0,125]);
  hollow(DARK, [gx,1,112], [gx+7,8,125]);
  pillar(IRON, [gx,1,112], [gx,8,112]);
  pillar(IRON, [gx+7,1,112], [gx+7,8,112]);
  pillar(IRON, [gx,1,125], [gx,8,125]);
  pillar(IRON, [gx+7,1,125], [gx+7,8,125]);
  fill(BLUE_GLASS, [gx+2,4,112], [gx+5,6,112]);
  fill(BLUE_GLASS, [gx+2,4,125], [gx+5,6,125]);
  slab(DARK_SLAB, [gx,9,112], [gx+7,9,125]);
  fill(BLUE_LAMP, [gx+3,8,118], [gx+4,8,119]);
}
// Eight-wide gate throat; a two-block iron pedestrian door is protected by iron-bar sidelights.
fill(OBS, [60,0,112], [67,0,125]);
fill("minecraft:iron_bars@0", [60,1,123], [62,6,123]);
fill("minecraft:iron_bars@0", [65,1,123], [67,6,123]);
door("minecraft:iron_door@0", [63,1,123], "north");
door("minecraft:iron_door@0", [64,1,123], "north");
fill(DARK, [60,7,112], [67,8,125]);
fill(IRON, [60,9,112], [67,9,125]);
slab(DARK_SLAB, [60,10,112], [67,10,125]);
// Blue guide lights on the inside of the gateway.
fill(BLUE_LAMP, [60,5,121], [60,6,121]);
fill(BLUE_LAMP, [67,5,121], [67,6,121]);

// Two secondary south-side towers flank the gate approach.
for (const [tx,tz] of [[30,114],[88,114]]) {
  fill(OBS, [tx,0,tz], [tx+10,0,tz+10]);
  hollow(DARK, [tx,1,tz], [tx+10,8,tz+10]);
  for (const [dx,dz] of [[0,0],[10,0],[0,10],[10,10]]) {
    pillar(IRON, [tx+dx,1,tz+dz], [tx+dx,8,tz+dz]);
  }
  fill(BLUE_GLASS, [tx+4,4,tz], [tx+6,6,tz]);
  fill(BLUE_GLASS, [tx+4,4,tz+10], [tx+6,6,tz+10]);
  slab(DARK_SLAB, [tx,9,tz], [tx+10,9,tz+10]);
  fill(BLUE_LAMP, [tx+4,8,tz+4], [tx+6,8,tz+6]);
}

// ── Perimeter inset lighting: glowstone markers at regular intervals ──
for (let x=20; x<=110; x+=10) {
  fill(BLUE_LAMP, [x,5,5], [x+1,6,5]);
  fill(BLUE_LAMP, [x,5,122], [x+1,6,122]);
}
for (let z=20; z<=110; z+=10) {
  fill(BLUE_LAMP, [5,5,z], [5,6,z+1]);
  fill(BLUE_LAMP, [122,5,z], [122,6,z+1]);
}

// ── Yard lighting grid: temporary modular poles, removable as buildings rise ──
for (let x=16; x<=112; x+=12) {
  for (let z=16; z<=112; z+=12) {
    // Keep the central 38x38 factory footprint free of poles.
    if (x>=44 && x<=83 && z>=44 && z<=83) continue;
    fill(OBS, [x-1,0,z-1], [x+1,0,z+1]);
    pillar(IRON, [x,1,z], [x,6,z]);
    fill(BLUE_GLASS, [x-1,4,z], [x+1,5,z]);
    fill(BLUE_LAMP, [x-1,7,z-1], [x+1,7,z+1]);
  }
}

// ── Reserved central factory footprint: corner markers only ──
for (const [cx,cz] of [[45,45],[79,45],[45,79],[79,79]]) {
  fill(IRON, [cx,0,cz], [cx+3,0,cz+3]);
  fill(BLUE_GLASS, [cx+1,1,cz+1], [cx+2,2,cz+2]);
}

// ── Entry forecourt: a short approach apron outside the gate ──
fill(FLOOR, [56,0,126], [71,0,127]);
fill(BLUE_GLASS, [63,0,126], [64,0,127]);

export default function Design() {
  return <Structure name="IRON CITADEL — PHASE 1 / FORTIFIED PERIMETER" size={[W,H,L]} viewHeight={900}>{parts}</Structure>;
}
