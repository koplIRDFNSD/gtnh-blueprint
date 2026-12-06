// NEXUS — HYBRID FRAME / lightweight structural revision.
// Open orbital framework with a central glass core and six industrial pads.
// Declarative JSX only; shared by the browser preview and schematic exporter.

const { Structure, Fill, Block, Hollow, Air } = window.GtnhBlueprint;

const SIZE_X = 192;
const SIZE_Y = 80;
const SIZE_Z = 192;
const CX = 95;
const CZ = 95;
const DECK_Y = 13;
const SPHERE_Y = 40;
const SPHERE_R = 28;

const BLOCK = {
  ring: "minecraft:iron_block@0",
  deck: "minecraft:stone_slab@5",
  platform: "minecraft:stonebrick@0",
  glass: "minecraft:stained_glass@3",
  accent: "minecraft:quartz_block@0",
  light: "minecraft:glowstone@0",
};

const parts = [];
let seq = 0;
const key = (prefix) => `${prefix}-${seq++}`;

function ring(radius, thickness, y, block, prefix) {
  const inner = radius - thickness;
  for (let dz = -radius; dz <= radius; dz++) {
    const outerX = Math.floor(Math.sqrt(radius * radius - dz * dz));
    const innerX = Math.abs(dz) <= inner
      ? Math.floor(Math.sqrt(inner * inner - dz * dz))
      : -1;
    if (innerX < 0) {
      parts.push(<Fill key={key(prefix)} block={block}
        from={[CX - outerX, y, CZ + dz]} to={[CX + outerX, y, CZ + dz]} />);
    } else if (outerX > innerX) {
      parts.push(
        <Fill key={key(prefix)} block={block}
          from={[CX - outerX, y, CZ + dz]} to={[CX - innerX - 1, y, CZ + dz]} />,
        <Fill key={key(prefix)} block={block}
          from={[CX + innerX + 1, y, CZ + dz]} to={[CX + outerX, y, CZ + dz]} />
      );
    }
  }
}

function sphereShell(radius, thickness, centerY, block) {
  const innerRadius = radius - thickness;
  const outerSqMax = radius * radius;
  const innerSqMax = innerRadius * innerRadius;
  for (let dy = -radius; dy <= radius; dy++) {
    const outerSq = outerSqMax - dy * dy;
    const innerSq = innerSqMax - dy * dy;
    if (outerSq <= 0) continue;
    const zLimit = Math.floor(Math.sqrt(outerSq));
    for (let dz = -zLimit; dz <= zLimit; dz++) {
      const outerX = Math.floor(Math.sqrt(Math.max(0, outerSq - dz * dz)));
      const innerX = innerSq > 0 && dz * dz < innerSq
        ? Math.floor(Math.sqrt(Math.max(0, innerSq - dz * dz)))
        : -1;
      if (innerX < 0) {
        parts.push(<Fill key={key("core-glass")} block={block}
          from={[CX - outerX, centerY + dy, CZ + dz]}
          to={[CX + outerX, centerY + dy, CZ + dz]} />);
      } else {
        if (outerX > innerX) {
          parts.push(
            <Fill key={key("core-glass")} block={block}
              from={[CX - outerX, centerY + dy, CZ + dz]}
              to={[CX - innerX - 1, centerY + dy, CZ + dz]} />,
            <Fill key={key("core-glass")} block={block}
              from={[CX + innerX + 1, centerY + dy, CZ + dz]}
              to={[CX + outerX, centerY + dy, CZ + dz]} />
          );
        }
      }
    }
  }
}
function radialWalkway(angle, startRadius, endRadius, y, width, block) {
  const half = Math.floor(width / 2);
  for (let r = startRadius; r <= endRadius; r++) {
    const x = Math.round(CX + Math.cos(angle) * r);
    const z = Math.round(CZ + Math.sin(angle) * r);
    parts.push(<Fill key={key("walkway")} block={block}
      from={[x - half, y, z - half]} to={[x + half, y + 1, z + half]} />);
  }
}

function platform(angle, radius, padRadius, y) {
  const x = Math.round(CX + Math.cos(angle) * radius);
  const z = Math.round(CZ + Math.sin(angle) * radius);
  for (let dz = -padRadius; dz <= padRadius; dz++) {
    const dx = Math.floor(Math.sqrt(padRadius * padRadius - dz * dz));
    parts.push(<Fill key={key("industrial-pad")} block={BLOCK.platform}
      from={[x - dx, y, z + dz]} to={[x + dx, y, z + dz]} />);
  }
  // Small corner markers define the footprint without heavy perimeter walls.
  for (const [ox, oz] of [[-padRadius, -padRadius], [padRadius, -padRadius],
    [-padRadius, padRadius], [padRadius, padRadius]]) {
    parts.push(<Block key={key("pad-marker")} block={BLOCK.accent}
      at={[x + ox, y + 1, z + oz]} />);
  }
}

// 1) A single lightweight orbital ring frames the station.
// No broad lower deck and no separate circular pads.
ring(86, 2, 12, BLOCK.ring, "outer-orbit");

// 3) Restore the original NEXUS sphere silhouette: fuller glass shell,
// eight structural meridians, and three reinforcement belts.
// The surrounding station remains lightweight and column-free.
sphereShell(SPHERE_R, 2, SPHERE_Y, BLOCK.glass);

for (let i = 0; i < 8; i++) {
  const angle = (Math.PI * 2 * i) / 8;
  for (let dy = -SPHERE_R + 1; dy < SPHERE_R; dy++) {
    const sliceR = Math.sqrt(SPHERE_R * SPHERE_R - dy * dy);
    const x = Math.round(CX + Math.cos(angle) * sliceR);
    const z = Math.round(CZ + Math.sin(angle) * sliceR);
    parts.push(<Fill key={key("core-meridian")} block={BLOCK.ring}
      from={[x - 1, SPHERE_Y + dy, z - 1]}
      to={[x + 1, SPHERE_Y + dy, z + 1]} />);
  }
}

// 4) Original equatorial and upper/lower collar arrangement.
ring(30, 2, SPHERE_Y, BLOCK.ring, "core-equator");
ring(22, 2, SPHERE_Y - 19, BLOCK.accent, "core-lower-collar");
ring(22, 2, SPHERE_Y + 19, BLOCK.accent, "core-upper-collar");

// Internal lighting stays restrained.
for (let i = 0; i < 8; i++) {
  const angle = (Math.PI * 2 * i) / 8;
  const x = Math.round(CX + Math.cos(angle) * 12);
  const z = Math.round(CZ + Math.sin(angle) * 12);
  parts.push(<Block key={key("core-light")} block={BLOCK.light}
    at={[x, SPHERE_Y, z]} />);
}


// 5) Four enclosed radial transit tunnels grow directly out of the sphere.
// Each tunnel is a hollow shell: floor, roof and side walls only, with a
// 9x9 clear interior. Glass bands break up the metal walls.
// Portals are cut through the sphere shell and the far end caps are opened
// for future industrial halls.

function addTunnelEastWest(fromX, toX, entrySide, prefix) {
  const z0 = CZ - 5;
  const z1 = CZ + 5;
  parts.push(<Hollow key={key(prefix)} block={BLOCK.ring}
    from={[fromX, SPHERE_Y - 5, z0]}
    to={[toX, SPHERE_Y + 5, z1]} />);
  // Long side windows; the roof, floor and structural corners remain metal.
  const a = Math.min(fromX, toX) + 10;
  const b = Math.max(fromX, toX) - 10;
  parts.push(
    <Fill key={key(prefix + "-glass-a")} block={BLOCK.glass}
      from={[a, SPHERE_Y - 2, z0]} to={[b, SPHERE_Y + 2, z0]} />,
    <Fill key={key(prefix + "-glass-b")} block={BLOCK.glass}
      from={[a, SPHERE_Y - 2, z1]} to={[b, SPHERE_Y + 2, z1]} />
  );
  // Open the connection into the sphere and the future expansion end.
  if (entrySide === "east") {
    parts.push(<Air key={key(prefix + "-sphere-port")}
      from={[CX + 23, SPHERE_Y - 4, CZ - 4]}
      to={[CX + 29, SPHERE_Y + 4, CZ + 4]} />);
    parts.push(<Air key={key(prefix + "-terminal")}
      from={[toX - 1, SPHERE_Y - 4, CZ - 4]}
      to={[toX, SPHERE_Y + 4, CZ + 4]} />);
  } else {
    parts.push(<Air key={key(prefix + "-sphere-port")}
      from={[CX - 29, SPHERE_Y - 4, CZ - 4]}
      to={[CX - 23, SPHERE_Y + 4, CZ + 4]} />);
    parts.push(<Air key={key(prefix + "-terminal")}
      from={[fromX, SPHERE_Y - 4, CZ - 4]}
      to={[fromX + 1, SPHERE_Y + 4, CZ + 4]} />);
  }
}

function addTunnelNorthSouth(fromZ, toZ, entrySide, prefix) {
  const x0 = CX - 5;
  const x1 = CX + 5;
  parts.push(<Hollow key={key(prefix)} block={BLOCK.ring}
    from={[x0, SPHERE_Y - 5, fromZ]}
    to={[x1, SPHERE_Y + 5, toZ]} />);
  const a = Math.min(fromZ, toZ) + 10;
  const b = Math.max(fromZ, toZ) - 10;
  parts.push(
    <Fill key={key(prefix + "-glass-a")} block={BLOCK.glass}
      from={[x0, SPHERE_Y - 2, a]} to={[x0, SPHERE_Y + 2, b]} />,
    <Fill key={key(prefix + "-glass-b")} block={BLOCK.glass}
      from={[x1, SPHERE_Y - 2, a]} to={[x1, SPHERE_Y + 2, b]} />
  );
  if (entrySide === "south") {
    parts.push(<Air key={key(prefix + "-sphere-port")}
      from={[CX - 4, SPHERE_Y - 4, CZ + 23]}
      to={[CX + 4, SPHERE_Y + 4, CZ + 29]} />);
    parts.push(<Air key={key(prefix + "-terminal")}
      from={[CX - 4, SPHERE_Y - 4, toZ - 1]}
      to={[CX + 4, SPHERE_Y + 4, toZ]} />);
  } else {
    parts.push(<Air key={key(prefix + "-sphere-port")}
      from={[CX - 4, SPHERE_Y - 4, CZ - 29]}
      to={[CX + 4, SPHERE_Y + 4, CZ - 23]} />);
    parts.push(<Air key={key(prefix + "-terminal")}
      from={[CX - 4, SPHERE_Y - 4, fromZ]}
      to={[CX + 4, SPHERE_Y + 4, fromZ + 1]} />);
  }
}

// East / west and north / south corridors. Their open ends are reserved
// as connection points for the industrial modules designed in later passes.
addTunnelEastWest(119, 178, "east", "east-tunnel");
addTunnelEastWest(12, 71, "west", "west-tunnel");
addTunnelNorthSouth(12, 71, "north", "north-tunnel");
addTunnelNorthSouth(119, 178, "south", "south-tunnel");

export default function Design() {
  return (
    <div style={{ display: "grid", gap: 16, padding: 16 }}>
      <Structure
        name="NEXUS — HYBRID / 192x80x192"
        size={[SIZE_X, SIZE_Y, SIZE_Z]}
        viewHeight={680}
      >
        {parts}
      </Structure>
    </div>
  );
}
