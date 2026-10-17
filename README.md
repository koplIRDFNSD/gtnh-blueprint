# GTNH Blueprint (model-agnostic fork)

A design system that builds **GregTech: New Horizons 2.9** buildings out of real
pack blocks, and exports them as schematics you can print in game. You describe
a building, an AI coding agent of your choice builds it from these components,
you review it in 3D, and you export one final `.schematic` for Schematica or
WorldEdit.

Fork of [philipxjm/gtnh-blueprint](https://github.com/philipxjm/gtnh-blueprint).
The upstream project drives the components through **Claude Design** (claude.ai);
this fork keeps everything upstream built — the block catalog, the components,
the schematic writer — but replaces the closed front end with a **local,
model-agnostic design shell**: any coding agent that can edit a file and run
`node` can drive it. No claude.ai account, no upload step, no vendor lock-in.

## What's in it

Same as upstream:

- **6,360 building blocks** dumped from GTNH 2.9.0-beta-3: stone, wood, glass,
  chisel variants, stairs, slabs, logs, fences, panes, doors, torches. Direction
  metadata (stair facing, log axis, door halves, torch support) is worked out
  for you.
- **Forge Multipart microblocks**: `<Strip>` / `<Corner>` for trim along block
  edges and corners; several can share one block space.
- **All 106 ArchitectureCraft shapes** via `<ArchShape>`: roof tiles, ridges,
  valleys, cornices, columns, capitals, arches, windows, banisters.
- **Colour gradients**: `<Gradient>` fills walls/towers/floors stepping between
  waypoint blocks, matched in CIELAB space, seeded and repeatable.
- **`<Structure>`**: the 3D view with layer slider, material list, and export
  buttons.

What the fork adds is the front end (below). The original Claude Design sync
(`library/.design-sync/`, `/design-sync`) is still included and still works if
you have Claude Code + a Claude Design account — it's just no longer required.

## Requirements

- Node 22 and git. That's it — the preview runs in your normal browser, and
  React/Babel are vendored into `shell/` so it works offline.

## Quick start

```sh
git clone <this fork>
cd gtnh-blueprint/library
npm ci
npm run build        # emits dist/index.js and dist/gtnh-blueprint.js
cd ..

node shell/dev-server.mjs   # → http://127.0.0.1:7777/
```

Open http://127.0.0.1:7777/ and you'll see the default design rendered in 3D
with the material list underneath.

## Designing

Edit **`shell/design.jsx`** and save — the browser re-renders within a second
or two. There is exactly one rule: placement components (`Block`, `Fill`,
`Hollow`, `Air`, `Stairs`, `Slab`, `Pillar`, `Door`, `Torch`, `Strip`,
`Corner`, `ArchShape`, `Gradient`) go inside a `<Structure name size>` element.
Children apply in order and later ones overwrite earlier ones, so build big
shapes first, then carve openings (`Air`), then windows/doors/trim/roof.

A `block` reference is `"registry:name@meta"`, e.g. `"minecraft:stonebrick@0"`
or `"chisel:marble@1"`. Never add direction bits to the meta yourself —
`<Stairs facing>`, `<Pillar axis>`, `<Door facing>` etc. handle that.

Example prompt to give your agent (same style as upstream):

> A two-storey marble villa, 13x9, with an ArchitectureCraft brick gable roof
> and ridge, dark oak window frames with glass, and black glass windows on the
> ground floor outlined in white Lapis Caelestis strips.

Iterate in the viewer until you're happy. **Export only the final design** —
that's the point of the loop.

## Exporting

Two ways, same result:

- **In the browser**: the **Export .schematic** button on every `Structure`
  (plus **Export WorldEdit** and **Copy blueprint**).
- **Headless, no browser** (what an agent will use):

  ```sh
  node shell/export.mjs out/my-villa.schematic        # Schematica format
  node shell/export.mjs out/my-villa --worldedit      # worldedit-gtnh format
  ```

  The exporter re-renders `design.jsx` under Node, prints the material list,
  and exits non-zero with a problem list if anything is wrong (unknown block
  references, coordinates outside `size`). Fix and re-run until it's clean.

Then, in game:

- **Schematica** (ships with GTNH): put the file in `.minecraft/schematics/`,
  load it, build along the hologram. Upstream's
  [Schematica fork](https://github.com/philipxjm/Schematica/tree/microblock-printer)
  also prints microblocks and ArchitectureCraft shapes (microblock printing is
  tested in game; shape printing is new).
- **WorldEdit**: put the `*_worldedit.schematic` in the server's
  `config/worldedit/schematics/`, then `//schem load <name>_worldedit` and
  `//paste`.
- **Matter Manipulator**: upstream's
  [MatterManipulator fork](https://github.com/philipxjm/MatterManipulator/tree/schematic-import)
  imports a `.schematic` server-side via `/mmschematic`.

Microblocks export into the schematic's tile entities: stock Schematica shows
them in the hologram but its printer skips them — place those by hand.

## Using a coding agent as the designer

The shell was built for this, and the fork ships the context wiring so you
don't re-brief the agent every session. The wiring is **harness-agnostic**:
one skill document, several auto-trigger paths.

The single source of instructions is
[`.claude/skills/gtnh-blueprint/SKILL.md`](.claude/skills/gtnh-blueprint/SKILL.md)
— plain markdown, readable by anything. How each harness picks it up:

| Harness | Mechanism | What you do |
|---|---|---|
| Claude Code | `.claude/skills/` auto-discovery; description always in context, body loads on matching prompt | Nothing — "design a GTNH tower" invokes it |
| OMP (this workstation's harness) | Same skill installed in the OMP memory root (`skills/gtnh-blueprint-design/`); the system prompt lists it | Nothing — skill is pre-installed; or point the agent at the repo copy |
| Codex, Cursor, opencode, Amp, OpenDesign, … | Auto-load `AGENTS.md` from the repo root — it condenses the loop and points at the skill | Nothing, once inside the repo |
| Anything else | Tell the agent once: "follow `.claude/skills/gtnh-blueprint/SKILL.md`" | One sentence, once |

Per-session context cost is small by design: ~60 tokens (skill description)
for Claude Code, ~150 tokens (`AGENTS.md`) for the AGENTS.md-reading tools.
The ~10 KB of component docs (`library/README.md`,
`.design-sync/conventions.md`, `docs/*.md`) are read **from disk on demand**
while authoring — never injected up front. That mirrors what upstream Claude
Design does (it injects the same docs into the design session's system
prompt automatically), except the injection point here is a file on disk,
which every harness can read.

One-time setup, then: `node shell/dev-server.mjs` (server stays up), and
prompt like this:

> A two-storey marble villa, 13x9, with an ArchitectureCraft brick gable roof
> and ridge, dark oak window frames with glass, and black glass windows on the
> ground floor outlined in white Lapis Caelestis strips.

The agent edits `shell/design.jsx`, the browser shows the iteration, and
export happens once at the end via `node shell/export.mjs
out/<name>.schematic` — the material list and exit code give the agent
feedback without a browser.

Constraints worth knowing:

- The headless exporter supports **declarative** designs only — React
  `useState`/effects in `design.jsx` throw under export (they're fine in the
  browser preview, but designs that round-trip are stateless anyway).
- ≤255 distinct block types per `.schematic` (library limit).
- The 3D camera looks from above south-east; details on north/west-facing
  interior walls are hidden in the preview.

## Other pack versions

The catalog is GTNH 2.9.0-beta-3. For another version: build the `dumper/`
client mod (`./gradlew build`), run `/blueprintdump` in that instance, then
`node scripts/build-catalog.mjs <dump dir>` and
`node scripts/build-architecture.mjs` in `library/`, rebuild, and restart the
shell. Details in the upstream README.

## Repo layout

| Path | What |
|---|---|
| `library/` | React component library (`src/`), its build, and `.design-sync/` (upstream's config, component docs and preview cards) |
| `library/src/generated/` | Block catalog, texture atlas and ArchitectureCraft models generated from the pack |
| `shell/` | **This fork:** the local design shell — `dev-server.mjs`, `design.jsx`, `main.jsx`, `index.html`, headless `export.mjs`, vendored React/Babel, `AGENT.md` |
| `.claude/skills/gtnh-blueprint/` | **This fork:** agent skill (harness-agnostic markdown) so the design loop auto-invokes from a plain "design me X" prompt |
| `AGENTS.md` | **This fork:** root pointer for agents that auto-read it (Codex, Cursor, opencode, OpenDesign, …) |
| `dumper/` | BlueprintDump client mod: `/blueprintdump` writes every block, its metadata and textures to `blueprint-dump.zip` |
| `tools/` | Node scripts: Schematica → WorldEdit converter, schematic splitting, basement filling |
| `test/` | Round-trip tests for the schematic writer, microblocks and ArchitectureCraft |
| `examples/` | A small test hut written straight to a schematic |

## Changes vs upstream

- `library/build.mjs`: also emits `dist/gtnh-blueprint.js`, a standalone IIFE
  bundle that reads `window.React` / `window.ReactDOM` instead of bundling its
  own React (bundling a second React breaks hooks at render time).
- `library/src/index.ts`: additionally exports `buildGrid` for the headless
  exporter.
- `shell/`: everything new — see above.
- `.claude/skills/gtnh-blueprint/SKILL.md` + `AGENTS.md`: agent context wiring
  so the design loop auto-invokes instead of being re-explained each session.
  Same skill installed in the OMP memory root (`skills/gtnh-blueprint-design/`)
  for OMP sessions outside the repo.
- `shell/AGENT.md`: notes `npm test` at the repo root fails on Windows cmd
  (the `>/dev/null` in the script); run `node examples/m1-hut.mjs`,
  `node test/roundtrip.mjs`, `node test/architecture.mjs` and
  `node test/gradient.mjs` individually — all four must pass.

## Credits

All of the actual engineering — the block dump, the component library, the
schematic format work, the game-side forks — is
[philipxjm/gtnh-blueprint](https://github.com/philipxjm/gtnh-blueprint). This
fork only swaps the proprietary front end for a local one. The block textures
and data come from the mods in GT New Horizons and belong to their authors
under each mod's licence.
