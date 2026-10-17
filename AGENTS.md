# AGENTS.md — GTNH Blueprint (model-agnostic fork)

Harness-agnostic agent entry point. Any coding agent that auto-reads this
file (Codex, Cursor, opencode, Amp, OpenDesign, OMP sessions in this repo, …)
gets the design loop from these few lines; everything deeper is read from
disk on demand.

Repo layout: `library/` = React component library + schematic writer;
`shell/` = local design shell (browser preview + headless export); `dumper/`,
`tools/`, `test/`, `examples/` = upstream tooling.

## When the user asks to design or build a GTNH building

Authoritative instructions: **`.claude/skills/gtnh-blueprint/SKILL.md`**
(plain markdown — read it regardless of harness; OMP sessions also have it
installed as memory skill `gtnh-blueprint-design`). The loop, condensed:

1. Dev server: `node shell/dev-server.mjs` must be running (port 7777). If
   `library/dist/gtnh-blueprint.js` is missing, build first:
   `cd library && npm ci && npm run build`.
2. Read `library/README.md` + `library/.design-sync/conventions.md` once
   before authoring; per-component details in `library/.design-sync/docs/`.
3. Iterate by editing `shell/design.jsx` only — it hot-reloads in the
   browser. Do not export per iteration.
4. Export the final design: `node shell/export.mjs out/<name>.schematic`
   (add `--worldedit` for WorldEdit). Exit code + printed problem list =
   feedback; exit 1 means fix and re-run.

Never hand-add block direction bits to `block` metadata; use the shaped
components (`Stairs`, `Slab`, `Pillar`, `Door`, `Torch`). `shell/AGENT.md`
has the full manual.
