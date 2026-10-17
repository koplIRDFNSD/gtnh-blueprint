// Standalone IIFE entry for the design shell: exposes the library on
// window.GtnhBlueprint so model-authored design.jsx files can reference it
// without an import step. React is external and loaded before this script.
import * as lib from "./index";
export * from "./index";
export default lib;
