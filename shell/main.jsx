// Host for the preview page: compiles shell/design.jsx in the browser, renders
// it, shows compile/runtime errors in the banner, and hot-reloads when the
// dev-server bumps its revision. Kept JSX-free so it loads as a plain script.
(function () {
  var errBox = document.getElementById("err");
  function fail(msg) {
    errBox.style.display = "block";
    errBox.textContent = msg;
  }
  function clear() {
    errBox.style.display = "none";
    errBox.textContent = "";
  }

  var root = null;
  function render(Default) {
    if (!root) root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(
      React.createElement(Default || function () {
        return React.createElement("div", { style: { color: "#f88", padding: 16 } }, "design.jsx has no default export component");
      })
    );
  }

  function compileAndRender(src) {
    var compiled;
    try {
      compiled = Babel.transform(src, {
        filename: "design.jsx",
        presets: [["env", { modules: "commonjs" }], "react"],
      }).code;
    } catch (err) {
      fail("Babel: " + (err.stack || err.message));
      return;
    }
    clear();
    var module = { exports: {} };
    try {
      new Function("React", "module", "exports", compiled)(React, module, module.exports);
    } catch (err) {
      fail("design.jsx: " + (err.stack || err.message));
      return;
    }
    render(module.exports.default || module.exports);
  }

  var lastRev = -1;
  async function poll() {
    try {
      var st = await (await fetch("/__status")).json();
      if (st.revision !== lastRev) {
        lastRev = st.revision;
        var res = await fetch("design.jsx");
        compileAndRender(await res.text());
      }
    } catch (err) {
      fail("dev-server unreachable: " + err.message);
    }
  }
  poll();
  setInterval(poll, 1000);
})();
