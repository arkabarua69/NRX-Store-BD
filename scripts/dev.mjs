import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const viteBin = path.join(rootDir, "node_modules", "vite", "bin", "vite.js");
const serverEntry = path.join(rootDir, "server", "index.mjs");

const server = spawn(process.execPath, [serverEntry], {
  stdio: "inherit",
  env: process.env,
});

const vite = spawn(process.execPath, [viteBin], {
  stdio: "inherit",
  env: process.env,
});

function shutdown(code = 0) {
  server.kill();
  vite.kill();
  process.exit(code);
}

server.on("exit", (code) => {
  if (code && code !== 0) {
    shutdown(code);
  }
});

vite.on("exit", (code) => {
  shutdown(code || 0);
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
