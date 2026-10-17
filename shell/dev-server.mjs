// Renders shell/design.jsx inside a sandboxed iframe, with hot reload on change.
// Node 22, zero deps: plain http + fs. Run:  node shell/dev-server.mjs
// URL: http://localhost:7777/        Status JSON: /__status
import { createServer } from "node:http";
import { readFile, watch } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");   // repo root
const SHELL = path.join(ROOT, "shell");
const PORT = Number(process.env.PORT) || 7777;

// babel/standalone compiled in the browser keeps the dev-server dependency-free.
// Cached sources; cache-busting on reload keeps the iframe honest.
const sources = new Map(); // url -> { bytes, type, cachedAt }
let revision = 0;
let watcherReady = false;

const WTYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".jsx": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
};

async function load(rel) {
  const abs = path.join(SHELL, rel);
  const bytes = await readFile(abs);
  return { bytes, type: WTYPES[path.extname(abs)] ?? "application/octet-stream" };
}

// Seed the cache; files served after this come from memory until changed.
// react/babel/dist are aliases into node_modules / library/dist (read-only),
// so only shell/-authored files are watched.
const ALIASES = {
  "/gtnh-blueprint.js": path.join(ROOT, "library/dist/gtnh-blueprint.js"),
  "/react.production.min.js": path.join(ROOT, "library/node_modules/react/umd/react.production.min.js"),
  "/react-dom.production.min.js": path.join(ROOT, "library/node_modules/react-dom/umd/react-dom.production.min.js"),
  "/babel.min.js": path.join(SHELL, "babel.min.js"),
};
for (const f of ["index.html", "main.jsx", "design.jsx"]) {
  sources.set("/" + f, await load(f));
}
for (const [urlPath] of Object.entries(ALIASES)) {
  sources.set(urlPath, null); // served fresh from disk per request
}

// fs.promises.watch is an async iterator (no .on() in Node 22). One poll
// task consumes it for the process lifetime.
(async () => {
  try {
    for await (const { filename } of watch(SHELL, { persistent: false })) {
      if (!filename) continue;
      const rel = "/" + String(filename).replace(/\\/g, "/");
      if (!sources.has(rel)) continue;
      try {
        sources.set(rel, await load(rel.slice(1)));
        revision++;
        console.log(`[reload] ${rel} (rev ${revision})`);
      } catch (err) {
        console.error(`[reload-failed] ${rel}: ${err.message} (serving previous version)`);
      }
    }
  } catch (err) {
    console.error(`[watcher] ${err.message}`);
  }
})();
watcherReady = true;

createServer(async (req, res) => {
  const url = req.url.split("?")[0];

  if (url === "/__status") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: watcherReady, revision, servedFiles: [...sources.keys()] }));
    return;
  }

  const lookup = url === "/" ? "/index.html" : url;
  const entry = ALIASES[lookup]
    ? { bytes: await readFile(ALIASES[lookup]), type: "text/javascript; charset=utf-8" }
    : sources.get(lookup) ?? sources.get("/" + lookup.replace(/^\//, ""));
  if (!entry) { res.writeHead(404); res.end("not found"); return; }

  // ?r=<rev> cache-busts the babel-compiled design module after a change.
  const cache = url === "/design.jsx" || url.endsWith(".js") ? `, must-revalidate` : "";
  res.writeHead(200, {
    "content-type": entry.type,
    "cache-control": `no-store${cache}`,
  });
  res.end(entry.bytes);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`serving on http://127.0.0.1:${PORT}/ (rev ${revision})`);
});
