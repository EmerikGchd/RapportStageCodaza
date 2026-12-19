// Pilote du site : choix 3D / version simple, plan, clavier, panneaux.

import data from "../content/rapport.js";
import { rendreSalle, numeroSalle, enLigne, echapper } from "./render.js";

const { meta, salles } = data;
const dernier = salles.length - 1;
const $ = (id) => document.getElementById(id);
const html = document.documentElement;

const equipe = await fetch("content/team.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
const ctx = { ...data, equipe };

// ------------------------------------------------------------------ capacités
const webgl = (() => {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
})();
const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
const preference = (() => {
  try { return localStorage.getItem("rapport-mode"); } catch { return null; }
})();

// ------------------------------------------------------------------ éléments communs
const nom = `${meta.auteur.prenom} ${meta.auteur.nom}`;
$("btn-pdf").href = meta.pdf;
if (meta.logo) {
  const img = Object.assign(new Image(), { src: meta.logo, alt: "", height: 32 });
  img.onerror = () => img.remove();
  document.querySelector(".marque").prepend(img);
}
$("btn-pdf").title = "Télécharger le rapport en PDF";
const libelleSalle = (i) => {
  const num = numeroSalle(salles, i);
  return `${num ? num + " · " : ""}${salles[i].plaque}`;
};

// Plan (toujours disponible).
$("plan-liste").innerHTML = salles
  .map(
    (s, i) => `<li><button type="button" data-index="${i}">
      <span class="plan-num">${numeroSalle(salles, i) || "◆"}</span>
      <span class="plan-nom">${enLigne(s.plaque)}</span>
      <span class="plan-titre">${enLigne(s.titre)}</span></button></li>`
  )
  .join("");
const plan = $("plan");
$("btn-plan").addEventListener("click", () => plan.showModal());
$("btn-plan-fermer").addEventListener("click", () => plan.close());
plan.addEventListener("click", (e) => {
  if (e.target === plan) return plan.close(); // clic sur le fond
  const b = e.target.closest("button[data-index]");
  if (!b) return;
  plan.close();
  aller(Number(b.dataset.index));
});

// Liens internes vers une salle (schémas, compétences…).
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-salle]");
  if (!a) return;
  const i = salles.findIndex((s) => s.id === a.dataset.salle);
  if (i < 0) return;
  e.preventDefault();
  aller(i);
});

let mode = null;
let aller = () => {};

// ------------------------------------------------------------------ version simple
let simpleConstruite = false;
function construireSimple() {
  if (simpleConstruite) return;
  simpleConstruite = true;
  const hall = salles[0];
  const sommaire = salles
    .slice(1)
    .map((s, j) => `<li><a href="#${s.id}"><span class="plan-num">${numeroSalle(salles, j + 1) || "◆"}</span> ${enLigne(s.plaque)} <span class="sommaire-titre">${enLigne(s.titre)}</span></a></li>`)
    .join("");
  $("simple").innerHTML = `
    <section class="simple-hero">
      <p class="surtitre">${enLigne(meta.titre)} · BTS SIO SLAM</p>
      <h1>${enLigne(meta.titreSite)}</h1>
      <p class="accroche">${enLigne(hall.accroche)}</p>
      <p class="hero-infos">${enLigne(nom)} · ${enLigne(meta.entreprise)}, ${enLigne(meta.entrepriseDescription)} · ${enLigne(meta.dates.texte)}</p>
      <p class="hero-actions"><a class="bouton bouton-principal" href="${echapper(meta.pdf)}" download>Télécharger le PDF</a>${webgl ? '<button type="button" class="bouton bouton-secondaire" data-mode="3d">Visiter en 3D</button>' : ""}</p>
    </section>
    <nav class="sommaire" aria-labelledby="sommaire-titre">
      <h2 id="sommaire-titre">Sommaire</h2>
      <ol>${sommaire}</ol>
      <p class="sommaire-pdf"><a href="${echapper(meta.pdf)}" download>↓ Le rapport complet en PDF</a></p>
    </nav>
    ${salles.map((s) => `<section class="simple-salle" id="${s.id}">${rendreSalle(s, ctx)}</section>`).join("")}
    <footer class="simple-pied"><p>${enLigne(nom)} · ${enLigne(meta.formation)} · ${enLigne(meta.etablissement)}</p></footer>`;
  $("simple").querySelector("[data-mode]")?.addEventListener("click", () => changerMode("3d", true));
}

function aller2D(i) {
  const cible = i === 0 ? $("simple") : $(salles[i].id);
  cible?.scrollIntoView({ behavior: mouvementReduit ? "auto" : "smooth" });
  history.replaceState(null, "", "#" + salles[i].id);
}

// ------------------------------------------------------------------ version 3D
let scene = null;
let pilote3D = null;

async function demarrer3D() {
  const { creerScene } = await import("./scene.js");
  const canvas = $("scene");
  const defilement = $("defilement");
  const hero = $("hero");
  const entrer = $("entrer");
  const panneau = $("panneau");
  const contenu = $("panneau-contenu");
  const barre = $("progression");
  const lieu = $("lieu");

  $("hero-surtitre").textContent = `${meta.titre} · BTS SIO SLAM`;
  $("hero-titre").textContent = meta.titreSite;
  $("hero-accroche").textContent = salles[0].accroche;
  $("hero-infos").textContent = `${nom} · ${meta.entreprise}, ${meta.entrepriseDescription} · ${meta.dates.texte}`;
  // Cartes de chiffres en verre, comme dans le héros de codaza.fr (chiffres de la salle de réunion).
  const chiffresHero = salles.find((s) => s.id === "reunion")?.blocs.find((b) => b.type === "chiffres")?.items.slice(0, 3) ?? [];
  $("hero-chiffres").innerHTML = chiffresHero
    .map((c) => `<li><span class="hero-chiffre-valeur">${enLigne(c.valeur)}</span><span class="hero-chiffre-libelle">${enLigne(c.libelle)}</span></li>`)
    .join("");

  const etat = { k: -1, panneau: false, occupe: false, programme: false };
  const pasDefilement = () => Math.max(320, innerHeight * 0.8);
  const ajusterHauteur = () => (defilement.style.height = `${dernier * pasDefilement() + innerHeight}px`);
  ajusterHauteur();

  scene = await creerScene({
    canvas,
    salles,
    mobile,
    qualiteFixe: new URLSearchParams(location.search).has("qualite-haute"),
    onProgression(s) {
      barre.style.transform = `scaleX(${(s / dernier).toFixed(4)})`;
      const k = Math.round(s);
      if (k !== etat.k) {
        etat.k = k;
        lieu.textContent = k === 0 ? "Hall" : libelleSalle(k);
        $("btn-entrer").textContent = k === dernier ? "Pousser la porte de sortie" : `Entrer : ${libelleSalle(k)}`;
        plan.querySelectorAll("button[data-index]").forEach((b) => b.toggleAttribute("aria-current", Number(b.dataset.index) === k));
      }
      const proche = Math.abs(s - k) < 0.12;
      entrer.hidden = !(proche && k > 0 && !etat.panneau && !etat.occupe);
      const o = Math.max(0, 1 - s / 0.4);
      hero.style.opacity = etat.panneau ? 0 : o;
      hero.style.visibility = o < 0.02 || etat.panneau ? "hidden" : "visible";
      hero.style.transform = `translateY(${(-s * 60).toFixed(1)}px)`;
    },
  });

  // Défilement → position dans le couloir, avec aimantation douce sur les portes.
  let minuterie = 0;
  addEventListener(
    "scroll",
    () => {
      if (etat.panneau) return;
      scene.cible = scrollY / pasDefilement();
      clearTimeout(minuterie);
      if (etat.programme) return;
      minuterie = setTimeout(() => {
        const k = Math.round(scrollY / pasDefilement());
        const y = k * pasDefilement();
        if (Math.abs(scrollY - y) > 2) scrollTo({ top: y, behavior: "smooth" });
      }, 260);
    },
    { passive: true }
  );
  addEventListener("resize", () => {
    ajusterHauteur();
    if (!etat.panneau) scrollTo({ top: Math.round(scene.position) * pasDefilement(), behavior: "instant" });
    if (etat.panneau) scene.decalage = decalagePanneau();
  });

  const arrivee = (k) =>
    new Promise((r) => {
      const t = () => (Math.abs(scene.position - k) < 0.01 ? r() : requestAnimationFrame(t));
      t();
    });
  const positionner = (k) => {
    etat.programme = true;
    scrollTo({ top: k * pasDefilement(), behavior: "instant" });
    scene.cible = k;
    setTimeout(() => (etat.programme = false), 120);
  };
  const decalagePanneau = () => (innerWidth > 900 ? panneau.getBoundingClientRect().width / 2 : 0);

  async function ouvrir(k, { rapide = false } = {}) {
    if (k > 0) await scene.entrer(k, rapide);
    contenu.innerHTML = rendreSalle(salles[k], ctx, { idTitre: "panneau-titre" });
    const prec = $("btn-precedente"), suiv = $("btn-suivante");
    prec.hidden = k === 0;
    suiv.hidden = k === dernier;
    if (k > 0) prec.textContent = `← ${libelleSalle(k - 1)}`;
    if (k < dernier) suiv.textContent = `${libelleSalle(k + 1)} →`;
    etat.panneau = true;
    html.classList.add("en-salle");
    panneau.hidden = false;
    panneau.scrollTop = 0;
    contenu.scrollTop = 0;
    requestAnimationFrame(() => {
      panneau.classList.add("ouvert");
      scene.decalage = decalagePanneau();
    });
    entrer.hidden = true;
    history.replaceState(null, "", "#" + salles[k].id);
    contenu.focus({ preventScroll: true });
  }

  async function fermer({ rapide = false } = {}) {
    if (!etat.panneau) return;
    panneau.classList.remove("ouvert");
    scene.decalage = 0;
    etat.panneau = false;
    html.classList.remove("en-salle");
    setTimeout(() => !etat.panneau && (panneau.hidden = true), 250);
    history.replaceState(null, "", location.pathname + location.search);
    await scene.sortir(rapide);
  }

  async function allerA(k, { entrer: ouvrirSalle = true, instantane = false } = {}) {
    k = Math.max(0, Math.min(dernier, k));
    if (etat.occupe) return;
    etat.occupe = true;
    try {
      if (etat.panneau) await fermer({ rapide: true });
      if (instantane) scene.sauter(k);
      positionner(k);
      await arrivee(k);
      if (ouvrirSalle) await ouvrir(k);
      else $("btn-entrer").focus({ preventScroll: true });
    } finally {
      etat.occupe = false;
      scene.cible = scene.position; // force une mise à jour de l'interface
    }
  }

  $("btn-entrer").addEventListener("click", () => allerA(etat.k));
  $("btn-commencer").addEventListener("click", () => allerA(1, { entrer: false }));
  $("btn-garde").addEventListener("click", () => allerA(0));
  $("btn-fermer").addEventListener("click", async () => {
    await fermer();
    $("btn-entrer").focus({ preventScroll: true });
  });
  $("btn-precedente").addEventListener("click", () => allerA(etat.k - 1));
  $("btn-suivante").addEventListener("click", () => allerA(etat.k + 1));

  addEventListener("keydown", (e) => {
    if (mode !== "3d" || plan.open || e.altKey || e.ctrlKey || e.metaKey) return;
    const surControle = e.target.closest?.("button, a, input, textarea, select");
    if (e.key === "Escape" && etat.panneau) {
      e.preventDefault();
      fermer().then(() => $("btn-entrer").focus({ preventScroll: true }));
      return;
    }
    if (etat.panneau) {
      if (e.key === "ArrowRight" && etat.k < dernier) allerA(etat.k + 1);
      else if (e.key === "ArrowLeft" && etat.k > 0) allerA(etat.k - 1);
      return; // haut/bas : défilement du panneau
    }
    const suivant = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (suivant) {
      e.preventDefault();
      allerA(etat.k + suivant, { entrer: false });
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      allerA(e.key === "Home" ? 0 : dernier, { entrer: false });
    } else if (e.key === "Enter" && !surControle && etat.k > 0) {
      e.preventDefault();
      allerA(etat.k);
    }
  });

  // Pause quand l'onglet est caché.
  document.addEventListener("visibilitychange", () => {
    if (scene) scene.actif = !document.hidden && mode === "3d";
  });

  pilote3D = { allerA };
  await scene.premierRendu;

  // Lien direct vers une salle (#collecte…), au chargement ou plus tard.
  const suivreAncre = (instantane) => {
    const i = salles.findIndex((s) => "#" + s.id === location.hash);
    if (i >= 0 && mode === "3d" && !(etat.panneau && i === etat.k)) allerA(i, { instantane });
  };
  addEventListener("hashchange", () => suivreAncre(false));
  suivreAncre(true);
}

// ------------------------------------------------------------------ bascule
async function changerMode(nouveau, memoriser = false) {
  if (nouveau === "3d" && !webgl) nouveau = "2d";
  mode = nouveau;
  if (memoriser) {
    try { localStorage.setItem("rapport-mode", nouveau); } catch {}
  }
  html.classList.toggle("mode-3d", nouveau === "3d");
  html.classList.toggle("mode-2d", nouveau === "2d");
  const btn = $("btn-mode");
  btn.hidden = !webgl;
  btn.textContent = nouveau === "3d" ? "Version simple" : "Version 3D";
  $("lien-evitement").hidden = nouveau === "2d";

  if (nouveau === "2d") {
    const salleOuverte = salles.findIndex((s) => "#" + s.id === location.hash);
    construireSimple();
    $("vue-3d").hidden = true;
    $("simple").hidden = false;
    if (scene) scene.actif = false;
    $("lieu").textContent = "Version simple";
    $("progression").style.transform = "scaleX(0)";
    aller = aller2D;
    if (salleOuverte > 0) requestAnimationFrame(() => $(salles[salleOuverte].id)?.scrollIntoView());
    else scrollTo({ top: 0, behavior: "instant" });
  } else {
    $("simple").hidden = true;
    $("vue-3d").hidden = false;
    aller = (i) => pilote3D?.allerA(i);
    if (!scene) {
      await demarrer3D();
    } else {
      scene.actif = true;
      scene.redimensionner();
      scrollTo({ top: 0, behavior: "instant" });
      scene.sauter(0);
    }
  }
}

$("btn-mode").addEventListener("click", () => changerMode(mode === "3d" ? "2d" : "3d", true));
$("lien-evitement").addEventListener("click", (e) => {
  e.preventDefault();
  changerMode("2d", true).then(() => $("simple").focus());
});

const initial = webgl && (preference === "3d" || (preference !== "2d" && !mouvementReduit)) ? "3d" : "2d";
try {
  await changerMode(initial);
} catch (err) {
  console.warn("3D indisponible, passage à la version simple.", err);
  await changerMode("2d");
}
html.classList.remove("chargement");
