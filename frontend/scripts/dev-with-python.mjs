import { spawn } from "node:child_process";

const pythonCommand = process.platform === "win32" ? "python" : "python3";
const python = spawn(pythonCommand, ["../backend/server/assistant.py"], {
  stdio: "inherit",
  env: { ...process.env, GUIAVITAL_ASSISTANT_PORT: process.env.GUIAVITAL_ASSISTANT_PORT || "8001" },
  shell: process.platform === "win32",
});

const vite = spawn("vite", process.argv.slice(2), {
  stdio: "inherit",
  shell: process.platform === "win32",
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  python.kill("SIGTERM");
  vite.kill("SIGTERM");
  setTimeout(() => process.exit(code), 250);
}

python.on("error", () => shutdown(1));
vite.on("error", () => shutdown(1));
vite.on("exit", (code, signal) => shutdown(code ?? (signal ? 1 : 0)));
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
