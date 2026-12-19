// Génère rapport-stage-emerik-guichard.pdf à partir de print.html (npm run pdf).
// 1. sert le dépôt en local ; 2. ouvre print.html dans Chromium (Playwright) ;
// 3. calcule la page de début de chaque partie ; 4. remplit le sommaire ; 5. imprime.

import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import http from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const racine = resolve(fileURLToPath(new URL("..", import.meta.url)));
const { meta } = await import(new URL("../content/rapport.js", import.meta.url));
const sortie = join(racine, meta.pdf);

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png",
};
const serveur = http.createServer(async (req, res) => {
  const chemin = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  try {
    const corps = await readFile(join(racine, chemin));
    res.writeHead(200, { "content-type": TYPES[extname(chemin)] || "application/octet-stream" });
    res.end(corps);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => serveur.listen(0, "127.0.0.1", r));
const adresse = `http://127.0.0.1:${serveur.address().port}/print.html`;

const navigateur = await chromium.launch();
try {
  const page = await navigateur.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  await page.goto(adresse);
  await page.waitForFunction(() => window.rapportPret === true, null, { timeout: 30000 });
  await page.emulateMedia({ media: "print" });

  const options = { printBackground: true, preferCSSPageSize: true, tagged: true, outline: true };
  const nbPages = async () => (await PDFDocument.load(await page.pdf(options))).getPageCount();

  // Page de début de chaque partie : nombre de pages du document arrêté juste avant elle, plus un.
  const ids = await page.evaluate(() => window.sectionsImprimees());
  const pages = {};
  for (const id of ids) {
    await page.evaluate((x) => window.tronquerAvant(x), id);
    pages[id] = (await nbPages()) + 1;
  }
  await page.evaluate(() => window.tronquerAvant(null));
  await page.evaluate((p) => window.remplirSommaire(p), pages);

  const pdf = await PDFDocument.load(await page.pdf(options));
  pdf.setTitle(`${meta.titre} : ${meta.sousTitre}`);
  pdf.setAuthor(`${meta.auteur.prenom} ${meta.auteur.nom}`);
  pdf.setSubject(`${meta.formation}, ${meta.entreprise}, ${meta.dates.texte}`);
  pdf.setLanguage("fr-FR");
  pdf.setCreator("print.html (npm run pdf)");
  await writeFile(sortie, await pdf.save());

  if (erreurs.length) console.warn("Erreurs dans la page :\n" + erreurs.join("\n"));
  console.log(`${meta.pdf} : ${pdf.getPageCount()} pages`);
  console.log(Object.entries(pages).map(([id, p]) => `  ${id.padEnd(16)} p. ${p}`).join("\n"));
} finally {
  await navigateur.close();
  serveur.close();
}
