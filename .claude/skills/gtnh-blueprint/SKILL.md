---
name: gtnh-blueprint
description: Design GregTech: New Horizons (GTNH) buildings with real pack blocks and export them as Schematica/WorldEdit .schematic files. Use when the user wants to design, build, iterate on, or export a Minecraft/GTNH building, base, tower, villa, factory shell, or similar structure with the gtnh-blueprint design system.
---

# GTNH Blueprint design skill

Iterate on a building design in the browser viewer; export one final
`.schematic`. One rule governs everything: **placement components go inside
`<Structure name size>`**, children apply in order, later ones overwrite
earlier ones.

## Setup (first run in a clone)

```sh
cd library && npm ci && npm run build && cd ..
node shell/dev-server.mjs   # keep running; serves http://127.0.0.1:7777/
```

If `library/dist/gtnh-blueprint.js` already exists, the build step can be
skipped. The dev server stays up across the whole session.

## The loop

1. Read the API docs before writing any design (cheap, on-demand, do it once
   per session): `library/README.md` (components, coordinates, gable-roof and
   window recipes, palette) and `library/.design-sync/conventions.md` (the
   rules). Component-specific semantics live in
   `library/.design-sync/docs/<Name>.md`.
2. Edit **`shell/design.jsx`** only — it default-exports the design component
   and references `window.GtnhBlueprint` (`Structure`, `Fill`, `Hollow`, `Air`,
   `Block`, `Stairs`, `Slab`, `Pillar`, `Door`, `Torch`, `Strip`, `Corner`,
   `ArchShape`, `Gradient`, `Palette`).
3. Save → the open browser tab re-renders automatically (hot reload, ~1s).
   Do not export per iteration.
4. User reviews the 3D view and asks for changes; repeat 2–3.
5. Final design only: `node shell/export.mjs out/<name>.schematic`
   (`--worldedit` for the WorldEdit variant). Exit code 0 + material list =
   success; exit 1 + problem list (unknown blocks, out-of-bounds coordinates)
   = fix and re-run.
6. No-browser feedback: the exporter's printed material list is ground truth
   for block counts; unknown block references fail the run.

## Ground rules for designs

- `block` is `"registry:name@meta"` (e.g. `"minecraft:stonebrick@0"`). Never
  hand-add direction bits — `<Stairs facing>`, `<Slab top>`, `<Pillar axis>`,
  `<Door facing hingeRight>`, `<Torch on>` work them out.
- Build order: foundation `Fill` → walls `Hollow ... noFloor noCeiling` →
  openings `Air` → windows/doors → trim (`Strip`/`Corner` in the *air* beside
  what they outline) → roof.
- Unknown block references render magenta in the viewer and fail the export;
  check names against the catalog (`library/README.md` palette section).
- Headless export supports declarative designs only (no React state/effects in
  `design.jsx`).

## Windows notes

- `npm test` at the repo root fails on cmd (`>/dev/null`); if tests are needed,
  run `node examples/m1-hut.mjs`, `node test/roundtrip.mjs`,
  `node test/architecture.mjs`, `node test/gradient.mjs` individually.
- Run everything from the repo root; outputs go to `out/`.
