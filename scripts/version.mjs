// Écrit la version des fichiers dans les pages HTML (npm run version:fichiers, lancé aussi par npm run pdf).
// La version est une empreinte du CSS et du JS : elle ne change que si leur contenu change.

import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const racine = resolve(fileURLToPath(new URL("..", import.meta.url)));
const lister = async (dossier, ext) => (await readdir(`${racine}/${dossier}`, { recursive: true })).filter((f) => f.endsWith(ext)).map((f) => `${dossier}/${f.replaceAll("\\", "/")}`).sort();

const modules = [...(await lister("content", ".js")), ...(await lister("js", ".js")), ...(await lister("vendor", ".js"))];
const styles = [...(await lister("assets", ".css")), ...(await lister("css", ".css"))];
const h = createHash("sha256");
for (const f of [...modules, ...styles]) h.update(f).update(await readFile(`${racine}/${f}`));
const version = h.digest("hex").slice(0, 10);

for (const page of ["index.html", "print.html", "da.html"]) {
  const avant = await readFile(`${racine}/${page}`, "utf8");
  const apres = avant
    .replace(/(href|src)="((?:assets|css|js)\/[^"?]+\.(?:css|js))(?:\?v=[^"]*)?"/g, `$1="$2?v=${version}"`)
    .replace(/\}\)\("[^"]*", \[[^\]]*\]\);/, `})("${version}", ${JSON.stringify(modules)});`);
  if (apres !== avant) await writeFile(`${racine}/${page}`, apres);
}
console.log(`Version des fichiers : ${version}`);
