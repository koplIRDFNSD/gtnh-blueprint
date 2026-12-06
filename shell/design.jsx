// NEXUS FRAME — first structural pass for GTNH 2.9.0.
// Declarative only: the browser preview and headless schematic exporter use
// the same placement tree. Coordinates are local to the 192x80x192 structure.

const { Structure, Fill, Pillar, Block } = window.GtnhBlueprint;

const SIZE_X = 192;
const SIZE_Y = 80;
const SIZE_Z = 192;
const CX = 95;
const CZ = 95;
const DECK_Y = 8;
const SPHERE_Y = 40;
const SPHERE_R = 28;

const BLOCK = {
  foundation: "minecraft:stonebrick@0",
  deck: "minecraft:stone_slab@5",
  frame: "minecraft:iron_block@0",
  glass: "minecraft:stained_glass@3",
  light: "minecraft:glowstone@0",
  accent: "minecraft:quartz_block@0",
};

const parts = [];
let seq = 0;
const key = (prefix) => `${prefix}-${seq++}`;

function disk(radius, y, block, prefix) {
  for (let dz = -radius; dz <= radius; dz++) {
    const dx = Math.floor(Math.sqrt(radius * radius - dz * dz));
    parts.push(
      <Fill key={key(prefix)} block={block}
        from={[CX - dx, y, CZ + dz]} to={[CX + dx, y, CZ + dz]} />
    );
  }
}

function ring(radius, thickness, y, block, prefix) {
  const inner = radius - thickness;
  for (let dz = -radius; dz <= radius; dz++) {
    const outerX = Math.floor(Math.sqrt(radius * radius - dz * dz));
    const innerX = Math.abs(dz) <= inner
      ? Math.floor(Math.sqrt(inner * inner - dz * dz))
      : -1;
    if (innerX < 0) {
      parts.push(
        <Fill key={key(prefix)} block={block}
          from={[CX - outerX, y, CZ + dz]} to={[CX + outerX, y, CZ + dz]} />
      );
    } else {
      if (outerX > innerX) {
        parts.push(
          <Fill key={key(prefix)} block={block}
            from={[CX - outerX, y, CZ + dz]} to={[CX - innerX - 1, y, CZ + dz]} />
        );
        parts.push(
          <Fill key={key(prefix)} block={block}
            from={[CX + innerX + 1, y, CZ + dz]} to={[CX + outerX, y, CZ + dz]} />
        );
      }
    }
  }
}

function sphereShell(radius, thickness, centerY, block) {
  const innerR = radius - thickness;
  for (let dy = -radius; dy <= radius; dy++) {
    const outerSq = radius * radius - dy * dy;
    const innerSq = innerR * innerR - dy * dy;
    if (outerSq <= 0) continue;
    const outerR = Math.sqrt(outerSq);
    const innerSlice = innerSq > 0 ? Math.sqrt(innerSq) : -1;
    const zLimit = Math.floor(outerR);
    for (let dz = -zLimit; dz <= zLimit; dz++) {
      const outerX = Math.floor(Math.sqrt(Math.max(0, outerSq - dz * dz)));
      const innerX = innerSlice >= 0 && Math.abs(dz) <= innerSlice
        ? Math.floor(Math.sqrt(Math.max(0, innerSq - dz * dz)))
        : -1;
      const z = CZ + dz;
      const y = centerY + dy;
      if (innerX < 0) {
        parts.push(
          <Fill key={key("sphere-glass")} block={block}
            from={[CX - outerX, y, z]} to={[CX + outerX, y, z]} />
        );
      } else {
        if (outerX > innerX) {
          parts.push(
            <Fill key={key("sphere-glass")} block={block}
              from={[CX - outerX, y, z]} to={[CX - innerX - 1, y, z]} />
          );
          parts.push(
            <Fill key={key("sphere-glass")} block={block}
              from={[CX + innerX + 1, y, z]} to={[CX + outerX, y, z]} />
          );
        }
      }
    }
  }
}

function sphereMeridians(radius, centerY, count, block) {
  for (let a = 0; a < count; a++) {
    const angle = (Math.PI * 2 * a) / count;
    for (let dy = -radius + 1; dy < radius; dy++) {
      const ringR = Math.sqrt(radius * radius - dy * dy);
      const x = Math.round(CX + Math.cos(angle) * ringR);
      const z = Math.round(CZ + Math.sin(angle) * ringR);
      const y = centerY + dy;
      parts.push(
        <Fill key={key("sphere-rib")} block={block}
          from={[x - 1, y, z - 1]} to={[x + 1, y, z + 1]} />
      );
    }
  }
}

function radialArm(angle, fromRadius, toRadius, y, width, block) {
  const half = Math.floor(width / 2);
  for (let r = fromRadius; r <= toRadius; r += 3) {
    const x = Math.round(CX + Math.cos(angle) * r);
    const z = Math.round(CZ + Math.sin(angle) * r);
    parts.push(
      <Fill key={key("radial-arm")} block={block}
        from={[x - half, y, z - half]} to={[x + half, y + 2, z + half]} />
    );
  }
}

function sectorPad(angle, radius, padRadius, y) {
  const x = Math.round(CX + Math.cos(angle) * radius);
  const z = Math.round(CZ + Math.sin(angle) * radius);
  for (let dz = -padRadius; dz <= padRadius; dz++) {
    const dx = Math.floor(Math.sqrt(padRadius * padRadius - dz * dz));
    parts.push(
      <Fill key={key("sector-pad")} block={BLOCK.foundation}
        from={[x - dx, y, z + dz]} to={[x + dx, y, z + dz]} />
    );
  }
  // Raised perimeter rails make each future industrial plot legible.
  const railY = y + 1;
  const r = padRadius;
  parts.push(
    <Fill key={key("pad-rail")} block={BLOCK.frame}
      from={[x - r, railY, z - r]} to={[x + r, railY, z - r]} />,
    <Fill key={key("pad-rail")} block={BLOCK.frame}
      from={[x - r, railY, z + r]} to={[x + r, railY, z + r]} />,
    <Fill key={key("pad-rail")} block={BLOCK.frame}
      from={[x - r, railY, z - r]} to={[x - r, railY, z + r]} />,
    <Fill key={key("pad-rail")} block={BLOCK.frame}
      from={[x + r, railY, z - r]} to={[x + r, railY, z + r]} />
  );
}

// 1) Main circular foundation and a layered perimeter ring.
disk(84, DECK_Y, BLOCK.foundation, "foundation");
disk(81, DECK_Y + 1, BLOCK.deck, "deck-surface");
ring(86, 3, DECK_Y + 2, BLOCK.frame, "outer-ring-lower");
ring(86, 3, 70, BLOCK.frame, "outer-ring-upper");
ring(34, 3, DECK_Y + 2, BLOCK.accent, "core-ring");

// 2) Outer vertical pylons: twelve evenly spaced load-bearing columns.
for (let i = 0; i < 12; i++) {
  const angle = (Math.PI * 2 * i) / 12;
  const x = Math.round(CX + Math.cos(angle) * 83);
  const z = Math.round(CZ + Math.sin(angle) * 83);
  parts.push(
    <Fill key={key("perimeter-pylon")} block={BLOCK.frame}
      from={[x - 2, DECK_Y + 3, z - 2]} to={[x + 2, 69, z + 2]} />
  );
}

// 3) Six radial structural corridors and six future industrial platforms.
for (let i = 0; i < 6; i++) {
  const angle = (Math.PI * 2 * i) / 6;
  radialArm(angle, 31, 70, 13, 9, BLOCK.frame);
  radialArm(angle, 31, 70, 14, 5, BLOCK.deck);
  sectorPad(angle, 65, 13, 15);
}

// 4) Central transparent sphere: two-block-thick cyan glass shell.
sphereShell(SPHERE_R, 2, SPHERE_Y, BLOCK.glass);
sphereMeridians(SPHERE_R, SPHERE_Y, 8, BLOCK.frame);

// 5) Equatorial and polar reinforcement rings around the sphere.
ring(30, 2, SPHERE_Y, BLOCK.frame, "sphere-equator");
ring(22, 2, SPHERE_Y - 19, BLOCK.accent, "sphere-lower-collar");
ring(22, 2, SPHERE_Y + 19, BLOCK.accent, "sphere-upper-collar");

// 6) Internal lighting nodes, placed inside the transparent core.
for (let i = 0; i < 8; i++) {
  const angle = (Math.PI * 2 * i) / 8;
  const x = Math.round(CX + Math.cos(angle) * 12);
  const z = Math.round(CZ + Math.sin(angle) * 12);
  parts.push(
    <Block key={key("core-light")} block={BLOCK.light} at={[x, SPHERE_Y, z]} />
  );
}
parts.push(
  <Fill key={key("core-spine")} block={BLOCK.accent}
    from={[CX - 2, SPHERE_Y - 15, CZ - 2]}
    to={[CX + 2, SPHERE_Y + 15, CZ + 2]} />
);

// 7) Four access bridges connect the central ring to the main radial deck.
for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  for (let r = 28; r <= 36; r++) {
    const x = CX + dx * r;
    const z = CZ + dz * r;
    parts.push(
      <Fill key={key("core-bridge")} block={BLOCK.deck}
        from={[x - (dx === 0 ? 3 : 1), DECK_Y + 2, z - (dz === 0 ? 3 : 1)]}
        to={[x + (dx === 0 ? 3 : 1), DECK_Y + 2, z + (dz === 0 ? 3 : 1)]} />
    );
  }
}

export default function Design() {
  return (
    <div style={{ display: "grid", gap: 16, padding: 16 }}>
      <Structure
        name="NEXUS — FRAME / 192x80x192"
        size={[SIZE_X, SIZE_Y, SIZE_Z]}
        viewHeight={680}
      >
        {parts}
      </Structure>
    </div>
  );
}
