// Headless export: renders shell/design.jsx the same way the preview does, but
// under Node, and writes the .schematic. No browser needed.
//
// Run:  node shell/export.mjs [out/name.schematic] [--worldedit] [--name X]
//
// How it works: Babel compiles design.jsx (env+react presets, CommonJS
// output). The library bundle imports the real `react` package under Node, so
// we drive React's internals with a minimal custom dispatcher (readContext
// routes to the active Structure collector; the other hooks are one-shot
// stubs). The real placement components then record ops exactly as in the
// browser; buildGrid() -> Grid.toSchematic() turns them into the file.
// Unknown block references surface as problems from buildGrid and fail the run.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import url from "node:url";
import React from "../library/node_modules/react/index.js";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const args = process.argv.slice(2);
const worldedit = args.includes("--worldedit");
const nameIdx = args.indexOf("--name");
const forcedName = nameIdx >= 0 ? args[nameIdx + 1] : undefined;
const outfile = args[0] && !args[0].startsWith("--")
  ? path.resolve(args[0])
  : path.join(root, "out", "design.schematic");

// --- Babel (vendored UMD; needs module==undefined so it installs globalThis.Babel)
global.window = global;
global.self = global;
global.module = undefined;
await import("./babel.min.js");
const Babel = globalThis.Babel;

// --- Minimal React dispatcher for headless rendering.
const RENDERING = { collector: null };
const dispatcher = {
  readContext(ctx) { return RENDERING.collector ?? ctx._currentValue; },
  useContext(ctx) { return dispatcher.readContext(ctx); },
  useRef(init) { return { current: init }; },
  useCallback(fn) { return fn; },
  useMemo(fn) { return fn(); },
  useState(init) { return [typeof init === "function" ? init() : init, () => {}]; },
  useReducer(_reducer, init) { return [init, () => {}]; },
  useEffect() {}, useLayoutEffect() {}, useImperativeHandle() {}, useDebugValue() {},
};
const internals = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
internals.ReactCurrentDispatcher.current = dispatcher;

// The IIFE bundle resolves react/jsx-runtime through a window.React fallback
// (esbuild global-react plugin); under Node there is no window. The stub must
// cover everything the library imports from "react" at module scope
// (createContext for StructureContext) plus JSX-runtime needs (Fragment).
const stubCreateContext = (defaultValue) => ({
  $$odContext: true, defaultValue, _currentValue: defaultValue, Provider: () => null,
});
global.window = {
  React: {
    Fragment: React.Fragment,
    createElement: React.createElement,
    createContext: stubCreateContext,
    useContext: dispatcher.useContext,
  },
};

// dist/index.js imports the react package (same copy as above); its hook calls
// run through our dispatcher when we execute components. But the bundle also
// references `react` through esbuild's global-react plugin in the IIFE build —
// for the ESM build used here, `react` resolves to this same package, so the
// dispatcher hook covers it. Nothing else needed: see the `import ... as lib` below.

const withCollector = (collector, fn) => {
  const prev = RENDERING.collector;
  RENDERING.collector = collector;
  try { return fn(); } finally { RENDERING.collector = prev; }
};

// Depth-first walk of a real React element tree, executing component functions.
function walk(el, collector) {
  if (el == null || typeof el === "boolean" || typeof el === "string" || typeof el === "number") return;
  if (Array.isArray(el)) { el.forEach(k => walk(k, collector)); return; }
  if (!el.props) return; // not a React element
  const { type, props } = el;
  if (type === lib.Structure) {
    const fresh = { ops: [], problems: [] };
    withCollector(fresh, () => walk(props.children, collector));
    structures.push({ name: props.name, size: props.size, ...fresh });
    return;
  }
  if (typeof type === "function") {
    const out = type({ ...props, children: props.children });
    walk(out, collector);
    return;
  }
  if (props.children) walk(props.children, collector);
}

const structures = [];
let lib;

async function main() {
  lib = await import(pathToFileURL(path.join(root, "library/dist/index.js")).href);

  const src = readFileSync(path.join(here, "design.jsx"), "utf8");
  const code = Babel.transform(src, { filename: "design.jsx", presets: [["env", { modules: "commonjs" }], "react"] }).code;
  const mod = { exports: {} };
  new Function("React", "window", "module", "exports", code)(React, { GtnhBlueprint: lib }, mod, mod.exports);
  const Default = mod.exports.default || mod.exports;
  if (typeof Default !== "function") throw new Error("design.jsx must default-export a function component");

  withCollector(null, () => walk(Default({}), null));
  if (!structures.length) throw new Error("no <Structure> found in design.jsx");

  let failures = 0;
  for (const s of structures) {
    const name = forcedName || s.name || "design";
    const grid = lib.buildGrid(s.size, s.ops);
    const problems = [...new Set([...s.problems, ...grid.problems.map(p => p.message)])];
    if (problems.length) {
      failures++;
      console.error(`⚠ ${name}:`);
      for (const p of problems) console.error(`  - ${p}`);
      continue;
    }
    const bytes = await grid.toSchematic({ worldedit });
    const file = worldedit
      ? outfile.replace(/\.schematic$/, "") + "_worldedit.schematic"
      : outfile;
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, bytes);
    console.log(`OK  ${file}  ${grid.count} blocks${grid.partCount ? ` · ${grid.partCount} microblocks` : ""} · ${s.size[0]}x${s.size[1]}x${s.size[2]}`);
    for (const m of grid.materials().slice(0, 8)) console.log(`    ${String(m.count).padStart(6)}  ${m.display}`);
  }
  if (failures) process.exitCode = 1;
}

main().catch(err => { console.error(err.stack || err.message); process.exit(1); });
