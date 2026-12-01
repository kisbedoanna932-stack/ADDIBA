import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "www");

const excluded = new Set([
  ".git",
  ".github",
  ".vscode",
  "node_modules",
  "www",
  "android",
  "ios",
  "scripts",
  "package.json",
  "package-lock.json",
  "capacitor.config.ts",
  "capacitor.config.json",
  "README.md"
]);

async function copyWebFiles(source, destination, relative = "") {
  await mkdir(destination, { recursive: true });
  const entries = await readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    const rel = relative ? path.join(relative, entry.name) : entry.name;
    if (!relative && excluded.has(entry.name)) continue;
    if (entry.name === ".DS_Store" || entry.name === "Thumbs.db") continue;

    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyWebFiles(from, to, rel);
    } else if (entry.isFile()) {
      await cp(from, to);
    }
  }
}

await rm(output, { recursive: true, force: true });
await copyWebFiles(root, output);

console.log("ADDIBA : fichiers web copiés dans ./www pour Capacitor.");
