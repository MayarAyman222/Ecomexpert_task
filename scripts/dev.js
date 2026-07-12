import { spawn } from "node:child_process";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createApiServer } from "./api.js";

const apiPort = Number(process.env.API_PORT || 4175);
const apiServer = await createApiServer(apiPort);
const rootDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const reactScriptsPath = join(
  rootDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "react-scripts.cmd" : "react-scripts"
);

console.log(`API running at http://127.0.0.1:${apiPort}/api/bundle`);

/*const reactApp = spawn(reactScriptsPath, ["start"], {
  cwd: rootDir,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: {
    ...process.env,
    BROWSER: process.env.BROWSER || "none",
    HOST: "127.0.0.1",
    PORT: process.env.PORT || "3000"
  }
});*/
const reactApp = spawn(reactScriptsPath, ["start"], {
  cwd: rootDir,
  stdio: "inherit",
  shell: false,
  env: {
    ...process.env,
    BROWSER: process.env.BROWSER || "none",
    HOST: "127.0.0.1",
    PORT: process.env.PORT || "3000"
  }
});

reactApp.on("exit", (code) => {
  apiServer.close(() => process.exit(code ?? 0));
});

function shutdown() {
  reactApp.kill("SIGINT");
  apiServer.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
