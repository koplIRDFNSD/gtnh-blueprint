// NEXUS — HYBRID FRAME / lightweight structural revision.
// Open orbital framework with a central glass core and six industrial pads.
// Declarative JSX only; shared by the browser preview and schematic exporter.

const { Structure, Fill, Block } = window.GtnhBlueprint;

const SIZE_X = 192;
const SIZE_Y = 80;
const SIZE_Z = 192;
const CX = 95;
const CZ = 95;
const DECK_Y = 13;
const SPHERE_Y = 40;
const SPHERE_R = 26;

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

// 1) A single thin outer ring replaces the old solid foundation and upper ring.
ring(86, 2, 8, BLOCK.ring, "outer-orbit");
ring(33, 2, DECK_Y, BLOCK.accent, "core-docking-ring");

// 2) Six slim radial walkways connect the core to six independent work pads.
for (let i = 0; i < 6; i++) {
  const angle = (Math.PI * 2 * i) / 6;
  radialWalkway(angle, 31, 65, DECK_Y, 5, BLOCK.deck);
  platform(angle, 69, 11, DECK_Y);
  // Light outer tie-beams connect each pad to the orbital ring.
  radialWalkway(angle, 80, 85, 8, 2, BLOCK.ring);
}

// 3) Central glass core: one-block shell, no bulky external support columns.
sphereShell(SPHERE_R, 1, SPHERE_Y, BLOCK.glass);

// Six narrow meridian traces add structure without thick 3x3 ribs.
for (let i = 0; i < 6; i++) {
  const angle = (Math.PI * 2 * i) / 6;
  for (let dy = -SPHERE_R + 2; dy <= SPHERE_R - 2; dy++) {
    const sliceR = Math.sqrt(SPHERE_R * SPHERE_R - dy * dy);
    const x = Math.round(CX + Math.cos(angle) * sliceR);
    const z = Math.round(CZ + Math.sin(angle) * sliceR);
    parts.push(<Block key={key("core-meridian")} block={BLOCK.ring}
      at={[x, SPHERE_Y + dy, z]} />);
  }
}

// 4) A single equatorial ring and restrained internal lighting.
ring(27, 1, SPHERE_Y, BLOCK.ring, "core-equator");
for (let i = 0; i < 6; i++) {
  const angle = (Math.PI * 2 * i) / 6;
  const x = Math.round(CX + Math.cos(angle) * 10);
  const z = Math.round(CZ + Math.sin(angle) * 10);
  parts.push(<Block key={key("core-light")} block={BLOCK.light}
    at={[x, SPHERE_Y, z]} />);
}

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
