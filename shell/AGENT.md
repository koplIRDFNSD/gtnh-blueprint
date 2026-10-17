# GTNH Blueprint — design shell

Iterate on a building design in a browser, export once at the end. No build step 
beyond the library itself.

## Layout

- `design.jsx` — **the only file you edit.** Default-exports a React component
  wrapping one or more `<Structure>` trees. Uses `window.GtnhBlueprint`
  (`Structure`, `Fill`, `Hollow`, `Air`, `Block`, `Stairs`, `Slab`, `Pillar`,
  `Door`, `Torch`, `Strip`, `Corner`, `ArchShape`, `Gradient`, `Palette`...).
- `index.html` / `main.jsx` — fixed shell. Compiles `design.jsx` in-browser
  with Babel, renders it, shows compile/runtime errors in a red banner, and
  hot-reloads within ~1s of saving.
- `dev-server.mjs` — zero-dep Node static server (port 7777) with a file
  watcher; serves the vendored React/Babel and `library/dist/gtnh-blueprint.js`
  via aliases. Start: `node shell/dev-server.mjs` → http://127.0.0.1:7777/
- `export.mjs` — headless export (no browser): renders `design.jsx` under Node
  and writes the `.schematic`. `--worldedit` for the WorldEdit variant,
  `[file]` to choose the output path.
- `babel.min.js`, `react*.min.js` — vendored; offline-safe.

## The loop (for a coding agent driving this)

1. Start the server once: `node shell/dev-server.mjs` (keep running).
2. Read the API docs before writing any design: `library/README.md`
   (components, coordinates, recipes, palette) and
   `library/.design-sync/conventions.md` (the one rule: placement components
   only inside `<Structure>`; children apply in order, later overwrite
   earlier; `block` is `"registry:name@meta"`; never hand-add direction bits).
3. Edit `shell/design.jsx` → save. The open browser tab re-renders
   automatically. Check the red banner: Babel errors and unknown-block
   warnings surface there (unknown refs also render magenta in the 3D view).
4. Iterate on the design until the user is happy. **Do not export per
   iteration** — the viewer is the review surface; export only the final pick.
5. Final export: `node shell/export.mjs out/<name>.schematic` (add
   `--worldedit` if the target is WorldEdit). Exit code 1 + problem list =
   fix and re-run. Verify with Schematica hologram in game.
6. Optional visual check without a browser: run the exporter and read the
   material list it prints; counts per block are the ground truth.

## Environment notes

- Windows: run commands from the repo root; paths use `out/…`.
- `npm test` at the repo root fails on Windows cmd (`>/dev/null`); run the
  four test files individually (`node examples/m1-hut.mjs`,
  `node test/roundtrip.mjs`, `node test/architecture.mjs`,
  `node test/gradient.mjs`) — all must pass after library changes.
- The exporter supports declarative placement components only. React state/
  effects in `design.jsx` throw by design (stateless designs round-trip
  cleanly between browser preview and headless export).
- Export caps: ≤255 distinct block types per schematic (library limit).
- Microblocks (`Strip`/`Corner`) export into TileEntities; stock Schematica
  shows them in the hologram but its printer skips them — hand-place.
- ArchitectureCraft shape *printing* (Schematica fork / Matter Manipulator
  fork) is upstream-untested; validate small before large.

## Rebuilding the bundle (only after touching `library/`)

```
cd library && npm run build
```
The dev server serves the fresh `dist/gtnh-blueprint.js` on next request.
`library/src/index.ts` additionally exports `buildGrid` (added for the
headless exporter); keep that export if `library/` is ever re-synced upstream.
