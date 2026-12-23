import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const viteBin = join(appRoot, "node_modules/vite/bin/vite.js");

let building = false;
let queued = false;
let stopped = false;
let timer;
let buildChild;

function runBuild() {
  if (stopped) return;
  if (building) {
    queued = true;
    return;
  }
  building = true;
  buildChild = spawn(process.execPath, [viteBin, "build"], {
    cwd: appRoot,
    stdio: "inherit",
  });
  buildChild.on("exit", (code) => {
    buildChild = undefined;
    building = false;
    if (stopped) return;
    if (queued) {
      queued = false;
      runBuild();
      return;
    }
    if (code !== 0) {
      console.error("[mfe-admin] сборка не удалась, preview продолжает отдавать прошлый бандл");
    }
  });
}

function scheduleBuild() {
  if (stopped) return;
  clearTimeout(timer);
  timer = setTimeout(runBuild, 150);
}

function shutdown() {
  stopped = true;
  clearTimeout(timer);
  buildChild?.kill("SIGTERM");
  preview.kill("SIGTERM");
  process.exit(0);
}

for (const target of ["src", "index.html", "vite.config.ts"]) {
  watch(join(appRoot, target), { recursive: target === "src" }, scheduleBuild);
}

const preview = spawn(
  process.execPath,
  [viteBin, "preview", "--port", "3003", "--strictPort"],
  { cwd: appRoot, stdio: "inherit" },
);

preview.on("exit", (code) => {
  if (!stopped) process.exit(code ?? 0);
});

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

runBuild();
