import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const output = fileURLToPath(new URL("../dist/client/", import.meta.url));
const worker = await readFile(join(output, "favorites-sw.js"));

async function collect(directory) {
  const entries = await readdir(join(output, directory), { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const path = `${directory}/${entry.name}`;
    return entry.isDirectory() ? collect(path) : [path];
  }));
  return files.flat().sort();
}

const files = await collect("_expo/static");
if (!files.some((file) => file.endsWith(".js"))) {
  throw new Error("Expo web export did not produce a JavaScript bundle");
}
try {
  files.push(...await collect("assets"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const hash = createHash("sha256").update(worker);
for (const file of files) {
  hash.update(file).update(await readFile(join(output, file)));
}
const urls = files.map((file) => `/${file.split("/").map(encodeURIComponent).join("/")}`);
const manifest = { version: hash.digest("hex"), urls };
await writeFile(join(output, "favorites-cache-manifest.json"), JSON.stringify(manifest));
