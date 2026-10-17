// 16x16-chunk city (256x256): irregular road grid, subdivided lots with varied
// spacing, downtown height gradient, plazas, trees. One hollow open-floor
// building per lot. Muted real-city palette: weighted solid facades (concrete,
// terracotta, brick, stone) with dark ground floors and stone lintel bands,
// per district. Declarative only (no state/effects) so headless export works.

const { Structure, Fill, Hollow, Pillar, Stairs, Slab, Block, Door, Air } =
  window.GtnhBlueprint;

const CHUNKS = 16;
const CHUNK = 16;
const SIZE = CHUNKS * CHUNK; // 256
const SIZE_H = 24;

const DOOR = "minecraft:wooden_door@0";
const GLOW = "minecraft:glowstone@0";
const LEAVES = "minecraft:leaves@4"; // acacia
const TRUNK = "minecraft:log2@0"; // oak
const GRASS = "minecraft:grass@0";

// Facade palette per district, keyed by Chebyshev distance from center.
// facade: weighted pool of wall materials; base: ground-floor color;
// roof/window trim: per district as before.
const TRIM = [
  {
    // core: glass-and-steel towers
    roofSlab: "minecraft:stone_slab@7", // quartz slab
    window: "minecraft:stained_glass_pane@3", // light blue
    facade: [["minecraft:quartz_block@0", 3], ["minecraft:stained_hardened_clay@0", 2], ["minecraft:stained_hardened_clay@8", 2], ["minecraft:iron_block@0", 1], ["minecraft:stonebrick@0", 1]],
    base: "minecraft:stained_hardened_clay@15", // black terracotta base
    band: "minecraft:stone_slab@7",
  },
  {
    // mid: mixed masonry
    roofSlab: "minecraft:stone_slab@5", // stone brick slab
    window: "minecraft:stained_glass_pane@7", // gray
    facade: [["minecraft:stonebrick@0", 3], ["minecraft:stained_hardened_clay@8", 2], ["minecraft:stained_hardened_clay@7", 1], ["minecraft:brick_block@0", 2]],
    base: "minecraft:stonebrick@0",
    band: "minecraft:stone_slab@5",
  },
  {
    // outer: brick apartments
    roofSlab: "minecraft:stone_slab@1", // sandstone slab
    window: "minecraft:stained_glass_pane@15", // black
    facade: [["minecraft:brick_block@0", 3], ["minecraft:hardened_clay@0", 2], ["minecraft:stained_hardened_clay@14", 1], ["minecraft:stained_hardened_clay@12", 1]],
    base: "minecraft:stonebrick@0",
    band: "minecraft:stone_slab@1",
  },
  {
    // edge: stucco and timber suburb
    roofSlab: "minecraft:wooden_slab@1", // spruce slab
    window: "minecraft:glass_pane@0",
    facade: [["minecraft:hardened_clay@0", 3], ["minecraft:stained_hardened_clay@8", 2], ["minecraft:stained_hardened_clay@12", 1], ["minecraft:planks@1", 2]],
    base: "minecraft:cobblestone@0",
    band: "minecraft:wooden_slab@1",
  },
];

function hash(...xs) {
  let h = 2166136261;
  for (const x of xs) {
    h = Math.imul(h ^ x, 16777619);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const R = (seed, lo, hi) => lo + Math.floor(hash(seed, 1013904223) * (hi - lo + 1));

// Weighted pick from [[block, weight], ...].
function pick(pool, r) {
  let total = 0;
  for (const [, w] of pool) total += w;
  let acc = r * total;
  for (const [b, w] of pool) {
    acc -= w;
    if (acc < 0) return b;
  }
  return pool[pool.length - 1][0];
}

// ---- Irregular road grid ----------------------------------------------------
const vX = [];
for (let i = 0; i < 8; i++) {
  const jitter = i % 2 === 0 ? R(i, -4, 4) : R(i + 50, -4, 4);
  vX.push(i * 32 + Math.max(6, Math.min(24, 16 + jitter)));
}
const vZ = [];
for (let i = 0; i < 8; i++) {
  const jitter = i % 2 === 0 ? R(i + 90, -4, 4) : R(i + 140, -4, 4);
  vZ.push(i * 32 + Math.max(6, Math.min(24, 16 + jitter)));
}
const CX = 127.5;

function Building({ lot, trim, r }) {
  const { bx, bz, w, d, H } = lot;
  const ex = bx + w - 1;
  const ez = bz + d - 1;
  const midX = bx + Math.floor(w / 2);

  const kids = [];
  let k = 0;
  const key = () => `b${bx}-${bz}-${k++}`;

  // Facade: solid, one weighted-pick material; darker ground floor + a stone
  // lintel slab band above the windows (real-city massing).
  const wall = pick(trim.facade, r);
  const groundTop = Math.min(3, H); // dark base band y=1..min(3,H)
  const lintelY = 5; // stone band above the window band (y=3..4)

  for (let y = 1; y <= H; y++) {
    let c = wall;
    if (y <= groundTop) c = trim.base;
    kids.push(<Fill key={key()} block={c} from={[bx, y, bz]} to={[ex, y, bz]} />);
    kids.push(<Fill key={key()} block={c} from={[bx, y, ez]} to={[ex, y, ez]} />);
    if (ez - bz > 1) {
      kids.push(<Fill key={key()} block={c} from={[bx, y, bz + 1]} to={[bx, y, ez - 1]} />);
      kids.push(<Fill key={key()} block={c} from={[ex, y, bz + 1]} to={[ex, y, ez - 1]} />);
    }
  }
  // Lintel band above the first window row on all four walls.
  const band = trim.band;
  kids.push(<Fill key={key()} block={band} from={[bx, lintelY, bz]} to={[ex, lintelY, bz]} />);
  kids.push(<Fill key={key()} block={band} from={[bx, lintelY, ez]} to={[ex, lintelY, ez]} />);
  kids.push(<Fill key={key()} block={band} from={[bx, lintelY, bz + 1]} to={[bx, lintelY, ez - 1]} />);
  kids.push(<Fill key={key()} block={band} from={[ex, lintelY, bz + 1]} to={[ex, lintelY, ez - 1]} />);
  // Door on the south wall, 2 wide, 2 tall.
  const doorZ = ez;
  kids.push(<Air key={key()} from={[midX, 1, doorZ]} to={[midX + 1, 2, doorZ]} />);
  kids.push(<Door key={key()} block={DOOR} at={[midX, 1, doorZ]} facing="north" />);
  // Window band y=3..4, all four walls, skipping door columns.
  kids.push(<Fill key={key()} block={trim.window} from={[bx + 2, 3, bz]} to={[ex - 2, 4, bz]} />);
  kids.push(<Fill key={key()} block={trim.window} from={[bx + 2, 3, doorZ]} to={[midX - 2, 4, doorZ]} />);
  kids.push(<Fill key={key()} block={trim.window} from={[midX + 3, 3, doorZ]} to={[ex - 2, 4, doorZ]} />);
  kids.push(<Fill key={key()} block={trim.window} from={[bx, 3, bz + 2]} to={[bx, 4, ez - 2]} />);
  kids.push(<Fill key={key()} block={trim.window} from={[ex, 3, bz + 2]} to={[ex, 4, ez - 2]} />);
  // Glowstone nooks: four interior ceiling corners.
  for (const [gx, gz] of [[bx + 1, bz + 1], [ex - 1, bz + 1], [bx + 1, ez - 1], [ex - 1, ez - 1]]) {
    kids.push(<Block key={key()} block={GLOW} at={[gx, H, gz]} />);
  }
  // Flat slab roof at H+1.
  kids.push(<Slab key={key()} block={trim.roofSlab} at={[bx, H + 1, bz]} to={[ex, H + 1, ez]} />);
  // Rooftop details.
  const rw = w >= 12 ? 4 : 2;
  const rx = bx + ((w - rw) >> 1);
  const rz = bz + ((d - rw) >> 1);
  if (H >= 12) {
    // Mechanical penthouse in the facade material, own glowstone nooks.
    const ph = Math.min(3, Math.floor(hash(bx, bz, 77) * 3) + 1);
    const phTop = Math.min(H + 1 + ph, SIZE_H - 2);
    kids.push(<Hollow key={key()} block={wall} from={[rx, H + 1, rz]} to={[rx + rw - 1, phTop, rz + rw - 1]} noFloor noCeiling />);
    for (const [gx, gz] of [[rx, rz], [rx + rw - 1, rz + rw - 1]]) {
      kids.push(<Block key={key()} block={GLOW} at={[gx, phTop, gz]} />);
    }
    kids.push(<Slab key={key()} block={trim.roofSlab} at={[rx, phTop + 1, rz]} to={[rx + rw - 1, phTop + 1, rz + rw - 1]} />);
  } else if (H >= 8) {
    // Low parapet in the facade material.
    const yy = H + 2;
    kids.push(<Fill key={key()} block={wall} from={[bx, yy, bz]} to={[ex, yy, bz]} />);
    kids.push(<Fill key={key()} block={wall} from={[bx, yy, ez]} to={[ex, yy, ez]} />);
    kids.push(<Fill key={key()} block={wall} from={[bx, yy, bz + 1]} to={[bx, yy, ez - 1]} />);
    kids.push(<Fill key={key()} block={wall} from={[ex, yy, bz + 1]} to={[ex, yy, ez - 1]} />);
  } else {
    // Small houses: gable roof, ridge along x.
    const top = H + 1;
    const stair = trim.roofSlab === "minecraft:wooden_slab@1" ? "minecraft:spruce_stairs@0" : "minecraft:sandstone_stairs@0";
    for (let s = 0; s < Math.floor(d / 2); s++) {
      kids.push(<Stairs key={key()} block={stair} at={[bx, top + s, bz + s]} to={[ex, top + s, bz + s]} facing="south" />);
      kids.push(<Stairs key={key()} block={stair} at={[bx, top + s, ez - s]} to={[ex, top + s, ez - s]} facing="north" />);
    }
    if (d % 2 === 1) kids.push(<Slab key={key()} block={trim.roofSlab} at={[bx, top + Math.floor(d / 2), bz + Math.floor(d / 2)]} to={[ex, top + Math.floor(d / 2), bz + Math.floor(d / 2)]} />);
  }
  return kids;
}

function Tree({ at }) {
  const [tx, tz] = at;
  const h = R(tx * 31 + tz, 3, 4);
  const kids = [];
  let k = 0;
  const key = () => `t${tx}-${tz}-${k++}`;
  kids.push(<Pillar key={key()} block={TRUNK} at={[tx, 1, tz]} to={[tx, h, tz]} axis="y" />);
  kids.push(<Fill key={key()} block={LEAVES} from={[tx - 2, h - 1, tz - 2]} to={[tx + 2, h - 1, tz + 2]} />);
  kids.push(<Fill key={key()} block={LEAVES} from={[tx - 1, h, tz - 1]} to={[tx + 1, h, tz + 1]} />);
  kids.push(<Block key={key()} block={LEAVES} at={[tx, h + 1, tz]} />);
  return kids;
}

const children = [];

// Ground: gravel base, roads and plazas overwrite it later.
children.push(
  <Fill key="ground" block="minecraft:gravel@0" from={[0, 0, 0]} to={[SIZE - 1, 0, SIZE - 1]} />
);

// Roads: 5-wide gravel strips (3 travel + shoulder).
const roadKids = [];
let rk = 0;
for (const x of vX) {
  roadKids.push(<Fill key={`rx${rk++}`} block="minecraft:gravel@0" from={[x - 1, 0, 0]} to={[x + 1, 0, SIZE - 1]} />);
}
for (const z of vZ) {
  roadKids.push(<Fill key={`rz${rk++}`} block="minecraft:gravel@0" from={[0, 0, z - 1]} to={[SIZE - 1, 0, z + 1]} />);
}
children.push(...roadKids);

// Lots: cell between adjacent roads; plaza if too small; else subdivide.
const seen = new Set();
for (let i = 0; i <= vX.length; i++) {
  for (let j = 0; j <= vZ.length; j++) {
    const x0 = i === 0 ? 0 : vX[i - 1] + 3;
    const x1 = i === vX.length ? SIZE - 1 : vX[i] - 3;
    const z0 = j === 0 ? 0 : vZ[j - 1] + 3;
    const z1 = j === vZ.length ? SIZE - 1 : vZ[j] - 3;
    if (x1 < x0 || z1 < z0) continue;
    if (x1 - x0 + 1 < 12 || z1 - z0 + 1 < 12) {
      // Too small to subdivide: plaza. Grass with trees.
      const seed = i * 17 + j;
      children.push(<Fill key={`pl${i}-${j}`} block={GRASS} from={[x0, 0, z0]} to={[x1, 0, z1]} />);
      const nTrees = Math.max(1, Math.floor(((x1 - x0 + 1) * (z1 - z0 + 1)) / 60));
      for (let t = 0; t < nTrees; t++) {
        const tx = Math.min(SIZE - 3, Math.max(2, x0 + 2 + R(seed, 0, Math.max(0, x1 - x0 - 3))));
        const tz = Math.min(SIZE - 3, Math.max(2, z0 + 2 + R(seed + 500 + t * 13, 0, Math.max(0, z1 - z0 - 3))));
        children.push(...Tree({ at: [tx, tz] }));
      }
      continue;
    }
    const subX = hash(i, j, 3) < 0.45 && x1 - x0 + 1 >= 24 ? 2 : 1;
    const subZ = hash(i, j, 4) < 0.45 && z1 - z0 + 1 >= 24 ? 2 : 1;
    const boundsX = subX === 2 ? [[x0, Math.floor((x0 + x1) / 2) - 1], [Math.floor((x0 + x1) / 2) + 2, x1]] : [[x0, x1]];
    const boundsZ = subZ === 2 ? [[z0, Math.floor((z0 + z1) / 2) - 1], [Math.floor((z0 + z1) / 2) + 2, z1]] : [[z0, z1]];
    for (const [lx0, lx1] of boundsX) {
      for (const [lz0, lz1] of boundsZ) {
        const lotKey = `${lx0}-${lz0}`;
        if (seen.has(lotKey)) continue;
        seen.add(lotKey);
        const lw = lx1 - lx0 + 1;
        const ld = lz1 - lz0 + 1;
        // Footprint 10-14 x 8-16, clamped to the lot.
        let w = 10 + Math.floor(hash(lx0, lz0, 31) * 5); // 10..14
        let d = 8 + Math.floor(hash(lx0, lz0, 32) * 9); // 8..16
        if (w > lw) w = lw;
        if (d > ld) d = ld;
        if (w < 10 || d < 8) {
          // Lot too tight for the spec: plaza.
          children.push(<Fill key={`pl2${lotKey}`} block={GRASS} from={[lx0, 0, lz0]} to={[lx1, 0, lz1]} />);
          const nTrees = Math.max(1, Math.floor((lw * ld) / 60));
          for (let t = 0; t < nTrees; t++) {
            const tx = Math.min(SIZE - 3, Math.max(2, lx0 + R(lx0 * 7 + lz0 + t, 0, Math.max(0, lw - 3))));
            const tz = Math.min(SIZE - 3, Math.max(2, lz0 + R(lx0 * 5 + lz1 + t * 7, 0, Math.max(0, ld - 3))));
            children.push(...Tree({ at: [tx, tz] }));
          }
          continue;
        }
        // Random offset inside leftover space -> varied setback per lot.
        const ox = R(lx0 * 13 + lz0, 0, lw - w);
        const oz = R(lx1 * 7 + lz1, 0, ld - d);
        const bx = lx0 + ox, bz = lz0 + oz;
        const ex = bx + w - 1, ez = bz + d - 1;
        // Height: distance grade + noise, 7-20 interior.
        const cxm = (bx + ex) / 2, czm = (bz + ez) / 2;
        const dist = Math.max(Math.abs(cxm - CX), Math.abs(czm - CX));
        const grad = dist < 48 ? 0 : dist < 88 ? 1 : dist < 120 ? 2 : 3;
        const n = hash(bx, bz, 9);
        let H;
        if (grad === 0) H = 14 + Math.floor(n * 7); // 14..20
        else if (grad === 1) H = 9 + Math.floor(n * 6); // 9..14
        else if (grad === 2) H = 7 + Math.floor(n * 5); // 7..11
        else H = 7 + Math.floor(n * 2); // 7..8
        const trim = TRIM[grad];
        const r = hash(bx, bz, 41); // facade pick
        children.push(...Building({ lot: { bx, bz, w, d, H }, trim, r }));
      }
    }
  }
}

// Trees along the roads every ~11 blocks (skirt spans +-2: stay off the edge).
for (const x of vX) {
  for (let z = 3; z < SIZE - 2; z += 11) {
    if (Math.abs(z % 32 - vZ.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a), 0)) < 4) continue;
    children.push(...Tree({ at: [x - 2, z] }));
    children.push(...Tree({ at: [x + 2, z] }));
  }
}
for (const z of vZ) {
  for (let x = 3; x < SIZE - 2; x += 11) {
    if (Math.abs(x % 32 - vX.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), 0)) < 4) continue;
    children.push(...Tree({ at: [x, z - 2] }));
    children.push(...Tree({ at: [x, z + 2] }));
  }
}

export default function Design() {
  return (
    <div style={{ display: "grid", gap: 16, padding: 16 }}>
      <Structure name="City 16x16 chunks" size={[SIZE, SIZE_H, SIZE]} viewHeight={620}>
        {children}
      </Structure>
    </div>
  );
}
