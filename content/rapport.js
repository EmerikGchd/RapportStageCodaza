// ---------------------------------------------------------------------------
// Rapport de stage d'Emerik Guichard : SOURCE UNIQUE du contenu.
// Lu par le site 3D (index.html) ET par la version imprimable (print.html).
// Rien de ce texte n'est dupliqué ailleurs : pour corriger le rapport, on corrige ici.
//
// Sources : dépôt Acquisition_Auto (README, docs/, code, historique git : 203 commits
// du 9 au 27/11/2026) et consignes d'Emerik. Toute information manquante est
// marquée [À COMPLÉTER : …]. Confidentialité : aucun nom de prospect, aucune
// adresse email, aucun numéro, aucune clé, aucun identifiant de compte.
//
// Format des blocs (voir js/render.js) :
//   texte        { type, contenu }                 **gras** et `code` acceptés
//   intertitre   { type, texte }
//   liste        { type, titre?, items: [] }
//   chiffres     { type, items: [{ valeur, libelle }] }
//   etapes       { type, items: [{ titre, dates, texte }] }
//   schema       { type, ref: "pipeline" | "organigramme" | "cascade" }
//   exemple      { type, titre, lignes: [[cle, valeur]], note }
//   encadre      { type, titre?, contenu }
//   pannes       { type, items: [{ titre, date, probleme, cause, solution, lecon }] }
//   competences  { type, blocs: [{ bloc, intitule, items: [{ competence, realisation, salle }] }] }
//   telechargement { type }
// ---------------------------------------------------------------------------

export const meta = {
  titre: "Rapport de stage",
  sousTitre: "Acquisition_Auto : la prospection automatisée de Codaza",
  titreSite: "Dans les couloirs de Codaza",
  auteur: { prenom: "Emerik", nom: "Guichard" },
  formation: "BTS SIO, option SLAM (Solutions logicielles et applications métiers), 2e année",
  etablissement: "Lycée George Brassens",
  etablissementVille: "Rive-de-Gier",
  session: "2027",
  entreprise: "Codaza",
  entrepriseDescription: "agence digitale, Saint-Étienne",
  dates: { debut: "2026-11-09", fin: "2026-11-27", texte: "du 9 au 27 novembre 2026" },
  tuteur: { prenom: "Nicolas", role: "fondateur de Codaza" },
  pdf: "rapport-stage-emerik-guichard.pdf",
  logo: "assets/logo_codaza.svg",
  depot: "Acquisition_Auto (dépôt privé)",
};

// Données du schéma du pipeline (salle « machines »), réutilisées par le site et le PDF.
export const pipeline = {
  stockage: { id: "sheet", label: "Google Sheet", detail: "base de travail : prospects, prospects_avec_site, settings, file_envoi, liste_noire, stats" },
  noeuds: [
    { id: "collecte", salle: "collecte", label: "Collecte", outil: "API Google Places (New)", commande: "collect, daily:acquire" },
    { id: "enrichissement", salle: "enrichissement", label: "Enrichissement et score", outil: "API Recherche d'entreprises", commande: "enrich" },
    { id: "verification", salle: "verification", label: "Vérification des sites", outil: "accueil + mentions légales", commande: "check-sites, move-avec-site" },
    { id: "cascade", salle: "cascade", label: "Cascade email", outil: "site → Hunter → Dropcontact → Claude", commande: "enrich:emails, daily:emails" },
    { id: "preaudits", salle: "preaudits", label: "Pré-audits IA", outil: "Claude + gabarits HTML", commande: "audit, daily:preaudits" },
    { id: "envoi", salle: "envoi", label: "Envoi", outil: "SMTP du domaine secondaire", commande: "daily:send, daily:send:tick", enAttente: true },
    { id: "hubspot", salle: "hubspot", label: "Make → HubSpot", outil: "webhook Make, CRM HubSpot", commande: "hubspot:sync" },
    { id: "tableau", salle: "tableau", label: "Tableau de bord", outil: "Google Apps Script", commande: "stats" },
  ],
  liens: [
    ["collecte", "enrichissement"],
    ["enrichissement", "verification"],
    ["verification", "cascade"],
    ["cascade", "preaudits"],
    ["preaudits", "hubspot"],
    ["hubspot", "envoi"],
    ["envoi", "tableau"],
  ],
  runDeNuit: "npm run daily, chaque nuit à 3 h : settings → collecte si le stock baisse → analyse des sites → cascade email → pré-audits → publication → HubSpot → stats. Aucun envoi dans ce run.",
  legende: "Trait plein : en service à la fin du stage. Pointillés : envoi prêt et testé, mais pas encore en production.",
};

// Cascade email (salle « cascade ») : niveaux dans l'ordre d'appel.
export const cascade = [
  { niveau: "Site", detail: "accueil + mentions légales du site vérifié", cout: "gratuit" },
  { niveau: "Hunter", detail: "recherche par domaine", cout: "un crédit si un email est trouvé" },
  { niveau: "Dropcontact", detail: "seulement si Hunter n'a rien trouvé", cout: "crédits plafonnés" },
  { niveau: "Claude", detail: "recherche web, email cité mot pour mot par la source", cout: "≈ 0,12 $ par recherche" },
];

export const salles = [
  // -------------------------------------------------------------------------
  {
    id: "hall",
    imprimer: false, // dans le PDF, la page de garde remplace le hall
    plaque: "Hall",
    titre: "Rapport de stage",
    accroche: "Trois semaines chez Codaza pour automatiser la prospection des entreprises locales.",
    blocs: [
      { type: "texte", contenu: "Bienvenue dans les couloirs de Codaza. Chaque porte est une partie de mon rapport : poussez-les dans l'ordre, ou utilisez le plan pour aller directement à une salle." },
      {
        type: "exemple",
        titre: "Page de garde",
        lignes: [
          ["Stagiaire", "Emerik Guichard"],
          ["Formation", "BTS SIO, option SLAM, 2e année"],
          ["Établissement", "Lycée George Brassens"],
          ["Entreprise", "Codaza, agence digitale à Saint-Étienne"],
          ["Dates", "du 9 au 27 novembre 2026 (3 semaines)"],
          ["Tuteur", "Nicolas, fondateur de Codaza"],
          ["Mission", "Acquisition_Auto : prospection automatisée des entreprises locales sans site, ou avec un site faible"],
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "accueil",
    plaque: "Accueil",
    titre: "Codaza, l'agence qui m'a accueilli",
    accroche: "Une agence web stéphanoise : design, développement WordPress et référencement.",
    blocs: [
      { type: "texte", contenu: "Codaza est une agence web basée à Saint-Étienne. Elle conçoit des sites sur mesure pour les TPE, PME, commerces, artisans et groupes multi-sites, avec une approche claire, personnalisée et orientée résultats. Depuis ses locaux stéphanois, l'équipe réunit design, développement WordPress et référencement : le client échange avec un interlocuteur dédié, du premier rendez-vous à la mise en ligne." },
      {
        type: "liste",
        titre: "Les six métiers de l'agence",
        items: [
          "Direction artistique : valoriser la marque",
          "Site web : sites vitrines et sur mesure",
          "Référencement naturel (SEO)",
          "Référencement payant (SEA)",
          "IA & automatisation",
          "Formations au numérique",
        ],
      },
      {
        type: "chiffres",
        items: [
          { valeur: "200+", libelle: "entreprises ont confié leur projet à Codaza (chiffre affiché par l'agence)" },
          { valeur: "5/5", libelle: "note Google (40 avis, relevée le 18/11/2026)" },
          { valeur: "4,7/5", libelle: "note Trustpilot (35 avis, relevée le 18/11/2026)" },
        ],
      },
      { type: "texte", contenu: "Codaza a des locaux à Saint-Étienne et à Paris, et se présente comme une équipe certifiée experte WordPress. Ses valeurs affichées : **sportivité, réactivité, proximité et qualité**. L'équipe compte six personnes sur la page « L'agence » du site." },
      { type: "texte", contenu: "Côté juridique, Codaza est une **SARL** créée le **15 mars 2022**, dont le siège est à Saint-Étienne. Son activité déclarée est la programmation informatique (code NAF 62.01Z), avec 3 à 5 salariés déclarés en 2024 (source : Annuaire des entreprises, consulté le 26/12/2026). Ses cas clients couvrent des secteurs variés : artisanat, immobilier, e-commerce, restauration, industrie, services, sport ou encore médical." },
      { type: "intertitre", texte: "L'organigramme" },
      { type: "schema", ref: "organigramme" },
      { type: "texte", contenu: "Pour ma mission, j'ai surtout travaillé avec **Nicolas**, mon tuteur, qui validait chaque décision ; **Emeric**, avec qui j'ai défini les métiers cibles et les seuils de capacité ; et **Louis**, qui a relu le design des pré-audits. L'agence est aussi le client de l'outil : c'est elle qui l'utilisera pour trouver de nouveaux prospects." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "reunion",
    plaque: "Salle de réunion",
    titre: "La mission : Acquisition_Auto",
    accroche: "Repérer les entreprises locales sans site, préparer un pré-audit personnalisé et un email, puis suivre le prospect dans HubSpot.",
    blocs: [
      { type: "texte", contenu: "Codaza vend des sites web à des entreprises locales. Or beaucoup d'artisans et de restaurants de la Loire ont une fiche Google, parfois très bien notée, mais **pas de site**, ou un site vieillissant. Les trouver, vérifier qu'ils sont actifs, trouver un email professionnel et rédiger un message personnalisé prend un temps considérable à la main. Ma mission : construire un outil qui prépare tout ce travail, de façon automatique mais encadrée. Le principe, posé dès le premier jour : **l'outil prépare, l'humain valide**." },
      { type: "intertitre", texte: "Le cahier des charges" },
      {
        type: "liste",
        items: [
          "**Cibles** : 8 métiers (pisciniste, cuisiniste, paysagiste, restaurant haut de gamme, couvreur, architecte, carreleur, maître d'œuvre), choisis avec Emeric parce qu'ils correspondent aux landing pages de Codaza.",
          "**Zone** : Saint-Étienne pour le premier test, puis 5 villes de la Loire (Saint-Étienne, Roanne, Saint-Chamond, Firminy, Montbrison) et leurs communes rattachées, validées par Nicolas le 10/11.",
          "**Sources** : uniquement des API officielles (Google Places, API Recherche d'entreprises, Sirene). Pas de scraping de Google Maps ni des annuaires.",
          "**RGPD** : prospection B2B sur adresse professionnelle publique, source des données et lien de désinscription dans chaque email, liste noire permanente, conservation 3 ans au plus.",
          "**Envoi** : jamais depuis le domaine principal de l'agence, mais depuis un domaine secondaire configuré avec SPF, DKIM et DMARC.",
          "**Ton** : vouvoiement, jamais « gratuit » ni « offert », aucune promesse chiffrée.",
          "**Sécurité** : clés API dans un fichier `.env`, jamais dans le code ni dans Git.",
        ],
      },
      { type: "intertitre", texte: "Le planning en 7 étapes" },
      {
        type: "etapes",
        items: [
          { titre: "Cadrage, cibles et RGPD", dates: "9 nov.", texte: "Métiers, zone, sources autorisées, page « Cadre RGPD », choix de la stack, dépôt Git. Présentation à Nicolas le soir même." },
          { titre: "Collecte Google Places", dates: "10 – 12 nov.", texte: "Script Text Search par combinaison métier × ville, tri sans site / avec site, dédoublonnage, test sur 1 métier × 1 ville puis 8 × 5." },
          { titre: "Enrichissement et stockage", dates: "12 – 17 nov.", texte: "SIREN, dirigeant, exclusions, capacité A/B/C, score, vérification des sites, cascade email. Terminée le 17/11." },
          { titre: "Génération du pré-audit", dates: "17 – 20 nov.", texte: "Gabarit HTML aux couleurs de Codaza, 3 blocs d'analyse et un bloc agence, textes rédigés par Claude avec garde-fous, version mail." },
          { titre: "Préparation de l'envoi", dates: "20 – 26 nov.", texte: "Modèles de mails, liste noire, file d'envoi, quotas, relances. Fournisseurs refusés, passage au SMTP du domaine." },
          { titre: "Synchronisation HubSpot", dates: "25 – 26 nov.", texte: "Make crée l'entreprise et le contact dans HubSpot avant l'envoi, la nuit." },
          { titre: "Documentation et démo", dates: "26 – 27 nov.", texte: "README, schéma, passation, démo en direct le 27/11." },
        ],
      },
      { type: "texte", contenu: "En parallèle, Nicolas m'a demandé deux « lots » à partir du 23/11 : un **envoi quotidien automatique** encadré (lot 1) et un **run de nuit** avec réglages sans code, statistiques et tableau de bord (lot 2). Le planning a donc bougé, mais les 7 étapes ont toutes été traitées." },
      {
        type: "chiffres",
        items: [
          { valeur: "203", libelle: "commits du 9 au 27/11" },
          { valeur: "83", libelle: "modules JavaScript dans src/" },
          { valeur: "1 067", libelle: "tests automatiques au vert le 27/11, sans appel réseau" },
          { valeur: "40", libelle: "combinaisons métier × ville" },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "machines",
    plaque: "Salle des machines",
    titre: "Vue d'ensemble du pipeline",
    accroche: "De la fiche Google au prospect dans HubSpot : huit briques autour d'un Google Sheet.",
    blocs: [
      { type: "texte", contenu: "Acquisition_Auto est un ensemble de scripts **Node.js** (CommonJS, Node 24), lancés par `npm run …`. Chaque étape lit et écrit dans un **Google Sheet**, qui sert de base de travail : Nicolas peut tout relire, corriger une ligne à la main ou changer un réglage sans toucher au code. Tout accès au Sheet passe par un seul module (`src/sheets.js`), pour pouvoir changer de stockage plus tard sans réécrire le reste." },
      { type: "schema", ref: "pipeline" },
      {
        type: "liste",
        titre: "Les choix d'architecture",
        items: [
          "**Un script par étape**, relançable seul, avec un mode `--dry-run` (rien n'est écrit ni payé) et souvent un mode `--mock` (données fictives).",
          "**Des caches** pour chaque appel externe (Places, entreprises, sites, emails, notes UI) : on ne paie jamais deux fois la même requête.",
          "**Un run de nuit « juste à temps »** : il ne collecte et ne prépare que ce qui manque aux envois du lendemain, pour ne pas dépenser inutilement.",
          "**Des réglages dans un onglet `settings`** : quotas, plafonds, seuils, villes et métiers se changent dans le Sheet ; une saisie invalide est remplacée par la valeur par défaut, sans faire planter le run.",
          "**Des tests automatiques** (`node --test`) qui n'appellent jamais le réseau : 1 067 au vert à la fin du stage.",
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "collecte",
    plaque: "Collecte",
    titre: "Étape 1 : collecter les fiches Google",
    accroche: "Trouver les entreprises de chaque métier dans chaque ville, et trier celles qui n'ont pas de site.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Constituer une liste propre d'entreprises locales, sans doublon, en séparant celles qui n'ont pas de site de celles qui en ont un." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "Un client de l'API **Google Places (New), Text Search** : pagination (jusqu'à 3 pages de 20 résultats), nouvelles tentatives sur les erreurs 429 et 5xx, cache des réponses brutes.",
          "Un **filtre de zone** par couple code postal + commune, avec les communes rattachées de chaque ville (codes postaux relevés sur geo.api.gouv.fr).",
          "Une **classification du « site »** de la fiche : aucun, réseau social, annuaire, mini-site d'annuaire, ou vrai site.",
          "Les fiches sans site vont dans l'onglet `prospects`, celles avec un vrai site dans `prospects_avec_site` ; une fiche n'est jamais dans les deux (dédoublonnage par `place_id`).",
          "Les fiches écartées (fermées, hors zone, liste noire, doublons) sont listées dans un CSV avec leur motif.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Test d'abord sur **1 métier × 1 ville** (couvreur à Saint-Étienne), 10 résultats vérifiés à la main, avant de lancer les 40 combinaisons.",
          "Zone élargie aux communes rattachées, validée par Nicolas le 10/11 : une fiche d'une commune voisine trouvée par la recherche « paysagiste Saint-Étienne » est gardée.",
          "Garder les fiches avec site, au lieu de les jeter : décision du 10/11, elles serviront plus tard au pré-audit « avec site ».",
          "En mode `--from-cache`, la date de collecte reste celle de la vraie collecte, pour respecter la durée de conservation de 3 ans.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      {
        type: "chiffres",
        items: [
          { valeur: "8 × 5", libelle: "métiers × villes collectés" },
          { valeur: "616", libelle: "fiches dans les deux onglets (17/11)" },
          { valeur: "434", libelle: "dans l'onglet des fiches avec site (16/11)" },
        ],
      },
      { type: "texte", contenu: "Ensuite, la collecte est devenue automatique dans le run de nuit (`daily:acquire`) : elle ne se déclenche que si le stock de prospects envoyables passe sous un seuil (5 jours d'envoi par défaut), au plus 3 combinaisons par nuit." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "enrichissement",
    plaque: "Enrichissement",
    titre: "Étape 2 : enrichir, exclure et noter",
    accroche: "Relier chaque fiche Google à une entreprise réelle, écarter celles qu'il ne faut pas contacter, et prioriser les autres.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Pour chaque fiche : trouver son **SIREN**, son dirigeant, savoir si elle est active, l'exclure si besoin, puis lui donner une **capacité** (A, B ou C) et un **score de priorité**." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "Un client de l'**API Recherche d'entreprises** (recherche-entreprises.api.gouv.fr), avec respect du débit et cache.",
          "Un **rapprochement fiche Google → SIREN** en cascade de requêtes : nom brut, partie avant un séparateur, nom sans mots du métier ni forme juridique ; vérification par code postal, numéro et voie, puis départage par code NAF pour les noms d'un seul mot. Résultat : `certain`, `probable` ou `aucun`.",
          "Les **exclusions** : entreprise fermée, opposée à la prospection commerciale (exclusion stricte), chaîne ou franchise (liste validée par Nicolas), structure publique, liste noire. Les lignes exclues passent au statut « exclu » et sont surlignées en rouge dans le Sheet.",
          "La **capacité A/B/C** et le **score** sur 100, recalculables depuis le cache après un changement de seuil (`enrich:recalculer-capacite`).",
          "Les fiches sans email mais avec téléphone passent en statut « appel » : elles sont à contacter par téléphone.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions avec Nicolas (réunion du 13/11)" },
      {
        type: "liste",
        items: [
          "**Un score à trois niveaux plutôt qu'un filtre** : A (comptes récents publiés, CA et résultat au-dessus des seuils), B (pas de comptes, mais salariés, RGE, ou plus de 3 ans d'existence avec beaucoup d'avis), C (capacité incertaine). Un prospect C n'est pas jeté : le premier échange téléphonique sert à qualifier le budget.",
          "Comptes de plus de 2 ans ignorés ; jamais de montant écrit dans le Sheet ; le niveau de capacité sert à trier, **jamais à argumenter** auprès du prospect.",
          "Poids du score validés : avis Google (jusqu'à 25 points), note (15, comptée seulement à partir de 3 avis), ancienneté (15), métier (10), capacité (A 30, B 20, C 5).",
          "Redressement judiciaire : hors du périmètre du MVP (pas de source BODACC), noté dans les limites connues.",
        ],
      },
      {
        type: "exemple",
        titre: "Exemple de fiche enrichie (fictive)",
        lignes: [
          ["Entreprise", "Couvreur X, Saint-Chamond"],
          ["Fiche Google", "23 avis, note 4,6, pas de site"],
          ["Rapprochement SIREN", "certain (adresse identique)"],
          ["Ancienneté", "8 ans"],
          ["Capacité", "B (pas de comptes publiés, plus de 3 ans et beaucoup d'avis)"],
          ["Score", "18 (avis) + 15 (note) + 10 (ancienneté) + 10 (métier) + 20 (capacité B) = 73"],
          ["Statut", "nouveau"],
        ],
        note: "Valeurs d'illustration calculées avec les vrais poids du score ; l'entreprise n'existe pas.",
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "L'étape 3 du planning a été terminée le 17/11 : base dédoublonnée, contrôle du Sheet sans bloquant, 139 fiches passées en « appel » (fiches avec téléphone mais sans email). Les seuils de capacité (CA minimal, résultat, « beaucoup d'avis ») ont des valeurs provisoires dans l'onglet `settings`. À la fin du stage, ils restaient à finaliser avec Emeric." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "verification",
    plaque: "Vérification des sites",
    titre: "Étape 3 : retrouver les sites cachés",
    accroche: "Une entreprise « sans site » sur Google en a parfois un. Avant de lui écrire qu'elle n'en a pas, il faut vérifier.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Éviter l'erreur la plus gênante : envoyer un pré-audit « vous n'avez pas de site » à une entreprise qui en a un, simplement non renseigné sur sa fiche Google." },
      { type: "intertitre", texte: "Ce que j'ai fait : `check-sites`" },
      {
        type: "liste",
        items: [
          "**Deviner des noms de domaine** à partir du nom de la fiche (jusqu'à 8 variantes) : minuscules, sans accents, ponctuation ni forme juridique ; version collée et version avec tirets ; avec puis sans le mot du métier ; en `.fr` et `.com`.",
          "**DNS d'abord** : un domaine qui n'existe pas est écarté sans aucune requête HTTP.",
          "Lecture d'**au plus 2 pages** : l'accueil, puis les mentions légales si l'accueil a un lien vers elles. `robots.txt` lu avant toute page, une requête à la fois, pause d'une seconde, User-Agent qui identifie l'outil.",
          "Un **verdict avec sa preuve** dans la colonne `site_verdict` : `confirmé` (SIREN ou téléphone de la fiche trouvé sur le site), `probable` (adresse, ou nom + code postal), `domaine_sans_site`, `indéterminé`, `injoignable` ou `non lié`.",
          "`move-avec-site` déplace ensuite les fiches confirmées vers l'onglet des fiches avec site.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "C'est la **seule exception** au « pas de scraping » : validée par Nicolas le 10/11 (DNS + titre), puis le 13/11 (lecture de l'accueil et des mentions légales). Elle reste derrière un interrupteur dans la configuration.",
          "Le « Oui » automatique (fiche déplacée sans relecture) n'est donné que pour un verdict `confirmé` : décision du 13/11. Les autres verdicts restent un simple signal pour Nicolas.",
          "Une **garde réseau** (SSRF) refuse toute adresse IP littérale, `localhost` ou réseau local, y compris en cours de redirection.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "Constat du 17/11 après le run réel et la repasse complète : 55 verdicts écrits dans l'onglet `prospects` et 6 fiches déplacées vers les fiches avec site, qui auraient sinon été traitées comme des entreprises « sans site ». La relecture des premiers « Probable » a aussi fait évoluer les règles (voir la salle des pannes)." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "cascade",
    plaque: "Cascade email",
    titre: "Étape 4 : trouver un email professionnel",
    accroche: "Du moins cher au plus cher, on s'arrête au premier email professionnel trouvé, et on note toujours sa source.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Trouver une adresse **professionnelle publique** pour chaque prospect, en dépensant le moins possible, et pouvoir dire d'où elle vient (obligation RGPD : la source est rappelée dans chaque mail)." },
      { type: "schema", ref: "cascade" },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "**Niveau site** : extraction des emails de l'accueil et des mentions légales, avec de nombreux rejets (préfixes techniques, emails d'hébergeurs, d'agences web ou d'annuaires, contexte « prestataire » des mentions légales, même adresse sur plusieurs sites).",
          "**Hunter**, puis **Dropcontact** seulement si Hunter n'a rien trouvé, avec quotas, cache et liste noire vérifiée.",
          "**Recherche IA** en dernier recours (19/11) : Claude Sonnet avec l'outil de recherche web, 3 recherches au plus par prospect. Un email n'est accepté que s'il est **cité mot pour mot** par la page source, et confirmé par le SIREN ou une lecture de la page ; sinon il reste « à confirmer ».",
          "Des commandes de **décision manuelle** pour accepter ou rejeter un email « à vérifier ».",
          "Puis une version **« juste à temps »** dans le run de nuit (`daily:emails`) : seulement pour le besoin du lendemain, au plus 30 fiches et 10 recherches IA par nuit.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Kaspr, piste du premier cadrage, n'a pas été retenu : Hunter et Dropcontact couvraient le besoin.",
          "Pour la recherche IA, un modèle Opus est refusé : Sonnet suffit et coûte moins cher.",
          "Une adresse personnelle n'est jamais utilisée pour la prospection.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      {
        type: "chiffres",
        items: [
          { valeur: "196", libelle: "emails trouvés au premier run réel (16 – 17/11)" },
          { valeur: "≈ 0,12 $", libelle: "coût mesuré d'une recherche IA" },
          { valeur: "30 / nuit", libelle: "plafond de fiches passées dans la cascade" },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "preaudits",
    plaque: "Pré-audits IA",
    titre: "Étape 5 : générer un pré-audit par prospect",
    accroche: "Une page d'analyse personnalisée, aux couleurs de Codaza, dont les textes sont rédigés par Claude sous surveillance.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Donner au prospect une vraie raison de répondre : une page qui montre sa fiche Google, trois concurrents qui ont un site, et ce que l'absence de site lui fait perdre. Le tout sans dénigrer, sans promettre de chiffres, et sans jamais inventer." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "**Préparation des données** (`audit:prepare`) : indicateurs de la fiche, position par rapport à la moyenne du métier dans la ville (non comparable sous 5 fiches), 3 concurrents du même métier qui ont un site, filtrés par catégorie Google et par mots du métier.",
          "Un **gabarit HTML** autonome (Mustache) qui reprend la direction visuelle de codaza.fr : halo violet, titres deux tons, tuiles en verre dépoli, boutons pilule, formes Codaza en décor.",
          "La **génération des textes** par l'API Claude, en JSON strict, avec un prompt passé de la v1 à la v5 entre le 17 et le 19/11.",
          "Des **garde-fous dans le code** : mots interdits, tutoiement, promesse chiffrée, chiffre absent des données, nom propre inventé, fuite de vocabulaire interne, cuisine inventée pour un restaurant… Un texte refusé est régénéré une seule fois, sinon il passe « à revoir ».",
          "Un bloc fixe **« L'agence Codaza »**, jamais généré par l'IA : présentation, prestations, équipe, engagements, avis, bouton de rendez-vous.",
          "Une **page de relecture** interne, une commande de rejet, puis la **publication** des pages web sur un sous-domaine en `noindex`, vérifiée en HTTPS (code 200 et empreinte sha256 identique).",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Nicolas a fixé le contenu du bloc agence le 18/11 : pas de prix, pas de « gratuit », aucune promesse chiffrée, aucune pression commerciale. Un test automatique le vérifie.",
          "Louis a relu le design les 19 et 20/11 : numéros de section en gras, pastilles d'icônes cerclées d'un contour violet de 2 px, sections plus espacées.",
          "Le modèle par défaut est **Claude Opus**, après une comparaison des trois modèles (voir la salle des idées).",
          "Une variante **« avec site »** (25/11) pour les sites perfectibles : défauts mesurés, observations de la note UI, refonte proposée. Validée par Nicolas le 27/11.",
        ],
      },
      {
        type: "exemple",
        titre: "Structure d'un pré-audit (exemple fictif : Paysagiste Y)",
        lignes: [
          ["En-tête", "« Paysagiste Y, votre présence en ligne » + bouton Prendre rendez-vous"],
          ["01", "Ce que l'absence de site vous fait perdre"],
          ["02", "Vos concurrents ont un site (3 cartes avec capture de l'accueil)"],
          ["03", "Votre fiche Google aujourd'hui : note, avis, photos, horaires, repère par rapport au métier"],
          ["04", "L'agence Codaza : présentation, prestations, équipe, engagements, avis"],
          ["Pied", "source des données, identité de l'agence"],
        ],
        note: "Aucun prospect réel n'est montré dans ce rapport.",
      },
      { type: "intertitre", texte: "Résultat" },
      {
        type: "chiffres",
        items: [
          { valeur: "≈ 0,055 $", libelle: "coût mesuré d'un pré-audit" },
          { valeur: "v1 → v5", libelle: "versions du prompt en 3 jours" },
          { valeur: "< 90 Ko", libelle: "poids de la version mail, testé automatiquement" },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "envoi",
    plaque: "Envoi",
    titre: "Étape 6 : envoyer les mails",
    accroche: "Un envoi quotidien encadré, prêt et testé… et trois fournisseurs avant de trouver le bon canal.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Envoyer chaque jour un nombre limité de premiers mails et de relances, depuis le domaine secondaire, sans jamais écrire à un désinscrit ni deux fois la même chose." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "Des **modèles de mails** (premier mail et deux relances, HTML et texte) : vouvoiement, source des données propre au prospect, identité de l'agence, lien de désinscription signé (HMAC) traité par un scénario Make, bloc de rendez-vous de Nicolas.",
          "Des **contrôles avant envoi** : mots interdits, promesse chiffrée, tutoiement, poids, images hébergées, lien de désinscription présent dans les 6 versions.",
          "`mail:check-domain` : vérifie SPF, DKIM et DMARC du domaine, et bloque l'envoi si quelque chose est faux.",
          "`daily:send` (lot 1, décisions de Nicolas du 23/11) : quotas de 10 premiers mails sans site et 10 avec site, plafond de 60 mails par jour, relances à J+3 et J+7 dans le même fil, liste noire **relue juste avant chaque mail**, vérification MX, journal local en ajout seul qui fait foi, verrou, mode test par défaut.",
          "Le **planning aléatoire** (27/11) : à 7 h 50, une heure est tirée au hasard pour chaque mail entre 8 h 30 et 18 h (sans la pause de midi, 12 minutes d'écart au moins) ; toutes les 10 minutes, `daily:send:tick` envoie les mails dus.",
          "Un **adaptateur SMTP** (nodemailer) et la lecture de la boîte en **IMAP** pour les rebonds et les réponses, derrière une couche neutre `envoiMail.js`.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Brevo, puis Mailjet, puis le SMTP de la boîte du domaine (voir la salle des pannes). Grâce à la couche neutre, changer de fournisseur n'a demandé qu'un nouvel adaptateur.",
          "Montée progressive : 5 premiers mails par jour la 1re semaine, 10 la 2e, au plus 30 mails par heure.",
          "Mail initial allégé le 26/11 : logo et photo du métier seulement, de 438 Ko à 121 Ko.",
          "Le mail initial commence par « Bonjour, » puis directement le pré-audit, sans paragraphe d'introduction : demande de Nicolas du 25/11.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "Test réel du 26/11 : premier mail, relance dans le même fil et alerte interne reçus, copies dans « Envoyés », synchronisation correcte. L'envoi automatique n'a **pas** été activé pendant le stage." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "hubspot",
    plaque: "Make & HubSpot",
    titre: "Étape 7 : synchroniser HubSpot via Make",
    accroche: "Chaque nuit, chaque prospect prêt devient une entreprise (et parfois un contact) dans le CRM de l'agence.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Que l'équipe commerciale retrouve chaque prospect dans **HubSpot**, son CRM, avec son métier, son score, la source de son email et le lien de son pré-audit, **avant** que le premier mail parte (décision de Nicolas du 25/11)." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "`hubspot:sync` envoie un JSON versionné à un **webhook Make** pour chaque fiche du prochain envoi.",
          "Le scénario Make « Contact » cherche l'entreprise (par Place ID, puis SIREN, puis nom + ville, puis domaine), la crée ou la met à jour, crée le contact **seulement si le dirigeant est connu**, ajoute les deux à la liste « Prospect froid », et renvoie leurs identifiants, écrits dans le Sheet.",
          "Un scénario « Installation HubSpot », lancé une fois, crée les propriétés personnalisées préfixées `aa_`.",
          "Un test automatique vérifie la cohérence entre le JSON envoyé et le blueprint exporté de Make.",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Le 26/11 : entreprise toujours, contact seulement avec un dirigeant connu, et sans email personnel sur le contact.",
          "Une pause de 5 secondes entre deux appels : le temps que HubSpot indexe une entreprise tout juste créée, pour que deux fiches au même SIREN donnent une seule entreprise.",
          "Abandon après 3 échecs consécutifs, pour ne pas boucler.",
          "Plan Make **Core** nécessaire : le plan gratuit (2 scénarios, 1 000 opérations par mois) ne suffit pas.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "Essai réel sur les onglets de test : 6 fiches fictives synchronisées, 4 avec contact et 2 sans ; deux fiches au même SIREN ont bien reçu la même entreprise. Il reste à importer les scénarios sur le compte Make de Codaza." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "tableau",
    plaque: "Tableau de bord",
    titre: "Étape 8 : suivre l'activité",
    accroche: "Des chiffres agrégés, mis à jour chaque nuit, lisibles sur ordinateur comme sur téléphone.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Permettre à Nicolas de savoir, sans ouvrir le terminal ni le Sheet, où en est le stock de prospects, ce qui a été écarté et pourquoi, et combien coûte Claude." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "`npm run stats` réécrit les onglets `stats` (chiffres clés et tableaux) et `couts_claude` (coût de chaque appel, grâce à un **point d'entrée unique** pour tous les appels Claude).",
          "Une **web app Google Apps Script** (Google Charts, adaptée au mobile, mode sombre) qui lit l'onglet `stats` en lecture seule.",
          "Une **définition unique du stock envoyable** (`envoyable.js`), partagée par l'alerte, les stats, les pré-audits et l'envoi.",
          "Une **alerte** envoyée à Nicolas quand le stock et la réserve à enrichir sont épuisés, avec les 3 principaux motifs d'écart et une suggestion (« ajouter des villes résoudrait-il le problème ? »).",
        ],
      },
      { type: "intertitre", texte: "Choix techniques et décisions" },
      {
        type: "liste",
        items: [
          "Seuls des chiffres agrégés sont transmis à la page : chaque cellule doit être un nombre, un code, A/B/C ou une date, sinon elle est masquée. Aucune donnée personnelle n'atteint le tableau de bord.",
          "Accès à restreindre au domaine de l'agence lors du transfert sur le compte Codaza.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "Le tableau de bord a révélé un vrai problème : le stock affichait 197 prospects « envoyables » alors qu'un seul l'était réellement (voir la salle des pannes)." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "passation",
    plaque: "Passation",
    titre: "Étape 9 : documenter et transmettre",
    accroche: "Un outil n'est utile que si quelqu'un d'autre peut le faire tourner après mon départ.",
    blocs: [
      { type: "intertitre", texte: "Objectif" },
      { type: "texte", contenu: "Que Codaza puisse installer, comprendre, régler et faire évoluer l'outil sans moi." },
      { type: "intertitre", texte: "Ce que j'ai fait" },
      {
        type: "liste",
        items: [
          "Un **README** en deux parties : un guide de découverte (but, installation, `.env`, onglets, aide-mémoire des commandes, run de nuit, coûts), puis la référence détaillée étape par étape.",
          "Un **schéma** du flux complet (Mermaid), un document de **passation** (ce qui marche, ce qui attend et pourquoi, clés à recréer, checklist d'installation sur le VPS, coûts mensuels estimés, réglages), le **cadrage** et la **TODO** des 7 étapes.",
          "Une **démo en direct** : `npm run demo` déroule une vraie journée de l'outil en 9 étapes sur une nouvelle combinaison ville × métier, avec un budget plafonné à 6 $ et deux mails `[DEMO]` envoyés seulement à l'adresse de test.",
          "Une vérification de sécurité finale : garde réseau étendue aux captures du navigateur, dépendance FTP vulnérable mise à jour (`npm audit` à 0), droits des dossiers de données restreints.",
        ],
      },
      { type: "intertitre", texte: "Résultat" },
      { type: "texte", contenu: "Répétition réelle de la démo le 26/11 : 13 minutes, 2,21 $. Démo présentée à Nicolas le 27/11. Elle s'est déroulée comme prévu, sans aucun problème, et Nicolas a trouvé le résultat très bien. Il restait à brancher l'outil sur les vrais comptes de l'agence, à commencer par son HubSpot." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "idees",
    plaque: "Salle des idées",
    titre: "Ce qui a bien marché, et mes idées",
    accroche: "Les solutions dont je suis le plus content, souvent nées d'un problème concret.",
    blocs: [
      { type: "intertitre", texte: "Retrouver un site à partir du nom de la fiche" },
      { type: "texte", contenu: "Mon idée : quand une fiche Google n'a pas de site, **deviner son domaine à partir de son nom**. Le code (`src/utils/domains.js`) découpe le nom en mots, enlève les accents, la ponctuation et la forme juridique (SARL, SAS, EURL…), puis fabrique au plus 8 variantes : les mots collés et les mots reliés par des tirets, avec puis sans le mot du métier, en `.fr` et en `.com`. Sans le mot du métier, un nom trop court (moins de 6 lettres) ou réduit à un mot courant (« habitat », « jardin »…) est abandonné : `jardin.fr` appartient presque toujours à quelqu'un d'autre. Chaque variante passe d'abord par le DNS, et seules celles qui existent sont lues." },
      { type: "intertitre", texte: "Vérifier sur l'accueil et les mentions légales" },
      { type: "texte", contenu: "Un domaine qui existe n'est pas forcément le bon : un homonyme dans un autre département, un domaine parqué, un annuaire… J'ai donc décidé de chercher sur l'accueil et les **mentions légales** des preuves objectives : le **SIREN** de l'entreprise (vérifié par la clé de Luhn, en ignorant ceux des hébergeurs et agences web) ou son **numéro de téléphone** Google. Seule une de ces deux preuves donne le verdict `confirmé` et le déplacement automatique." },
      { type: "intertitre", texte: "Comparer Haiku, Sonnet et Opus" },
      { type: "texte", contenu: "Plutôt que de choisir le modèle « au feeling », j'ai écrit `audit:compare` : les mêmes fiches passent par Claude Haiku, Sonnet et Opus, avec le même prompt et les mêmes garde-fous, et une page affiche côte à côte, pour chaque modèle, le statut, le nombre de tentatives, les garde-fous déclenchés, le coût et les textes. Le test réel du 18/11 a donné 12 générations sur 12 acceptées du premier coup, et Opus est resté le modèle par défaut des pré-audits. Pour des tâches plus simples, j'ai gardé Sonnet (recherche d'emails, note UI). En relisant la comparaison, j'ai préféré Opus : pour un écart de coût minime avec Sonnet, ses informations et ses choix étaient bien plus pertinents, avec moins d'erreurs." },
      { type: "intertitre", texte: "Une note UI calibrée sur mes propres notes" },
      { type: "texte", contenu: "Pour les sites perfectibles, Claude note le premier écran sur 10 à partir de deux captures (ordinateur 1440 px et téléphone 390 px), selon 5 critères et du point de vue d'un client pressé. Pour savoir si on pouvait s'y fier, j'ai **noté moi-même 15 sites** et comparé. La première grille était trop indulgente ; la v2, plus stricte, est bien plus proche de mes notes. Le seuil retenu : un site noté **5 ou moins** est éligible au pré-audit « avec site »." },
      {
        type: "chiffres",
        items: [
          { valeur: "1,6 → 0,6", libelle: "écart moyen avec mes notes (v1 → v2)" },
          { valeur: "12 / 15", libelle: "sites du même côté du seuil 5 avec la v2 (9 / 15 avec la v1)" },
          { valeur: "252", libelle: "sites notés sur 309 joignables, pour 3,65 $" },
        ],
      },
      { type: "intertitre", texte: "L'éligibilité automatique : au moins 2 défauts réels" },
      { type: "texte", contenu: "Je ne voulais pas d'un pré-audit qui critique un site sur des impressions. `sites:analyse` **mesure** des faits sur l'accueil : HTTPS valide et redirection, balise viewport (mobile), copyright de plus de 3 ans, score mobile PageSpeed sous 50. Un site est éligible s'il a **au moins 2 défauts mesurés**, ou une note UI de 5 ou moins. L'absence de bouton de contact est affichée mais jamais comptée, parce qu'elle est trop souvent un faux positif. Résultat le 26/11 : 183 fiches éligibles." },
      { type: "intertitre", texte: "Deux versions du pré-audit : web et mail" },
      { type: "texte", contenu: "Un mail ne s'affiche pas comme une page web : pas de CSS moderne, pas de SVG, images souvent bloquées. Le même contenu existe donc en deux gabarits : la **page web** (CSS complet, images intégrées, captures des concurrents) et la **version mail** (tableaux de 600 px, CSS en ligne avec juice, images hébergées, moins de 90 Ko, version texte), lisible même images bloquées." },
      { type: "intertitre", texte: "Envoyer à des heures aléatoires" },
      { type: "texte", contenu: "Un lot de 20 mails qui partent à 8 h 00 pile ressemble à un robot, et les fournisseurs de messagerie le remarquent. Le planning tire une heure au hasard pour chaque mail entre 8 h 30 et 18 h, en évitant la pause de midi, avec au moins 12 minutes entre deux mails et 30 mails par heure au plus. Un mail qui échoue est retenté deux fois, puis reporté au jour ouvré suivant." },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "pannes",
    plaque: "Salle des pannes",
    titre: "Mes difficultés, et comment je les ai résolues",
    accroche: "Problème → cause → solution → ce que j'en retiens.",
    blocs: [
      {
        type: "pannes",
        items: [
          {
            titre: "Trois fournisseurs d'envoi avant le bon",
            date: "24 – 26/11",
            probleme: "Le 24/11, après trois mails de test, le compte Brevo passe en « envoi restreint » : plus aucun envoi, et les liens suivis (rendez-vous, désinscription) affichent « This link is temporarily unavailable ». Le 25/11, je migre vers Mailjet (code prêt, 820 tests au vert), mais Mailjet refuse l'ouverture du compte.",
            cause: "Brevo et Mailjet refusent tous les deux la prospection à froid dans leurs conditions d'utilisation. L'état « restreint » n'était même pas lisible par l'API de Brevo.",
            solution: "Le 26/11, décision avec Nicolas de geler l'envoi, puis passage au **SMTP de la boîte du domaine secondaire** : adaptateur nodemailer, lecture IMAP des rebonds et réponses, montée progressive, test réel réussi le jour même. La couche neutre `envoiMail.js` a permis de changer de fournisseur sans toucher au reste.",
            lecon: "Vérifier les conditions d'utilisation d'un service **avant** d'écrire le code qui en dépend, et isoler toute dépendance externe derrière une interface.",
          },
          {
            titre: "Le tri partiel qui a désaligné le Sheet",
            date: "16/11",
            probleme: "Après un tri dans l'onglet des fiches avec site, les valeurs de certaines colonnes ne correspondaient plus à la bonne entreprise : environ 320 lignes étaient désalignées, et la réévaluation des exclusions listait 285 lignes « à revoir » sur 434.",
            cause: "Le tri avait été fait sur une **plage partielle** (filtre A1:AF, sans les dernières colonnes) : une partie de chaque ligne a bougé, pas le reste.",
            solution: "`sheet:repair` remet les colonnes calculées en accord avec le cache, sans aucune requête. Puis, en prévention : `sheet:check` (lecture seule) recalcule ce que chaque ligne devrait contenir, un **contrôle bloquant avant chaque écriture**, un filtre étendu automatiquement à tout l'onglet, et la règle documentée « jamais de tri sur une plage partielle, utiliser les vues filtrées ».",
            lecon: "Un tableur partagé n'est pas une base de données : il faut des contrôles d'intégrité automatiques, et des caches qui permettent de reconstruire les données.",
          },
          {
            titre: "Cinq « Probable », cinq erreurs",
            date: "16/11",
            probleme: "En relisant les sites marqués « Probable » par la première version de `check-sites`, j'ai constaté que les 5 étaient faux : un annuaire, des restaurants à l'étranger ou à Paris, une marque de vêtements, un site généré.",
            cause: "Le verdict `indéterminé` (page lisible, aucun élément pour ou contre) donnait aussi « Probable » : l'absence de preuve était traitée comme un indice.",
            solution: "Règles affinées : seul `probable` (adresse, ou nom + code postal) donne « Probable » ; nouveaux cas `non lié` (autre département, téléphone étranger, site en langue étrangère) ; nouvelle valeur **« Rejeté »**, posée par Nicolas, qui protège la ligne et empêche de reproposer l'URL. Fixtures de test tirées des 5 cas réels.",
            lecon: "Relire les résultats réels, même peu nombreux, avant de faire confiance à une règle. Et ne jamais confondre « aucune preuve contre » avec « une preuve pour ».",
          },
          {
            titre: "L'outil interne de recherche de données",
            date: "16/11",
            probleme: "Nous voulions compléter le contact du dirigeant (email et téléphone) avec un outil interne de recherche de données. J'ai codé la brique en mode simulé, avec des garde-fous : liste blanche des paramètres envoyés, rapprochement sur la commune, arrêt du run si la réponse contenait un champ sensible.",
            cause: "En avançant, il est apparu que la source de ces données n'était pas une API officielle, ce qui sortait du cadre fixé au cadrage.",
            solution: "Retrait complet de la brique le jour même (4 commits annulés, colonnes supprimées), et retour à la cascade email sur des sources publiques. Le cache correspondant a été supprimé à la fin du stage.",
            lecon: "La conformité passe avant la fonctionnalité : savoir abandonner une piste, même déjà codée, quand la source n'est pas sûre.",
          },
          {
            titre: "Un périmètre qui bouge",
            date: "9 – 27/11",
            probleme: "La base devait être Supabase (9/11), puis un Google Sheet avec HubSpot comme cible (10/11). L'étape 5 a été conçue avec Make et HubSpot (20/11), recentrée sur Brevo seul en supprimant Make, HubSpot et l'hébergement (23/11), puis Make et HubSpot sont revenus avec l'envoi automatique (25/11).",
            cause: "Les besoins se sont précisés en voyant l'outil fonctionner, et les contraintes extérieures (fournisseurs d'envoi, plan Make) ont imposé des choix.",
            solution: "Une architecture en couches : un seul module d'accès au Sheet, une couche d'envoi neutre, des interrupteurs dans la configuration. À chaque changement, j'ai documenté la décision avec sa date dans la TODO et le README, et gardé l'historique dans Git.",
            lecon: "Écrire du code facile à supprimer est aussi important qu'écrire du code facile à ajouter. Dater chaque décision évite de refaire les mêmes débats.",
          },
          {
            titre: "197 prospects envoyables… ou un seul",
            date: "24/11",
            probleme: "Le tableau de bord affichait 197 prospects prêts, alors que l'envoi ne pouvait en traiter qu'un.",
            cause: "Le stock et l'envoi avaient chacun leur propre liste de critères, écrite à deux endroits.",
            solution: "Une **définition unique**, `src/envoyable.js`, utilisée par le stock, l'alerte, les pré-audits, les stats et l'envoi ; en cas d'écart entre deux règles, la plus stricte a été gardée.",
            lecon: "Une règle métier doit exister à un seul endroit du code.",
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "competences",
    plaque: "Compétences",
    titre: "Les compétences du BTS SIO mises en œuvre",
    accroche: "Chaque compétence du référentiel, reliée à une réalisation précise du stage.",
    blocs: [
      {
        type: "competences",
        blocs: [
          {
            bloc: "Bloc 1",
            intitule: "Support et mise à disposition de services informatiques",
            items: [
              { competence: "Gérer le patrimoine informatique", realisation: "Inventaire des services et des clés à recréer pour Codaza, dépendances à jour (`npm audit` à 0), checklist d'installation sur le VPS.", salle: "passation" },
              { competence: "Répondre aux incidents et aux demandes d'assistance et d'évolution", realisation: "Incident du tri partiel (`sheet:repair`, `sheet:check`), correctif de la démo du 26/11, faux positifs de la cascade email corrigés après le run réel.", salle: "pannes" },
              { competence: "Développer la présence en ligne de l'organisation", realisation: "Pré-audits aux couleurs de Codaza publiés sur un sous-domaine en `noindex`, bloc « L'agence Codaza », bouton de rendez-vous avec UTM.", salle: "preaudits" },
              { competence: "Travailler en mode projet", realisation: "Planning en 7 étapes, TODO tenue à jour, réunions de validation avec Nicolas, deux lots en parallèle, 203 commits datés.", salle: "reunion" },
              { competence: "Mettre à disposition des utilisateurs un service informatique", realisation: "Run de nuit par cron, réglages dans l'onglet `settings`, tableau de bord Apps Script, démo en direct.", salle: "tableau" },
              { competence: "Organiser son développement professionnel", realisation: "Prise en main de l'API Claude, de Make, de HubSpot et des règles de délivrabilité (SPF, DKIM, DMARC) ; veille sur la prospection B2B et la CNIL.", salle: "bureau" },
            ],
          },
          {
            bloc: "Bloc 2 (SLAM)",
            intitule: "Conception et développement d'applications",
            items: [
              { competence: "Concevoir et développer une solution applicative", realisation: "Architecture Node.js en modules (83 fichiers), clients d'API (Places, Recherche d'entreprises, Hunter, Dropcontact, Claude), gabarits Mustache, adaptateurs d'envoi.", salle: "machines" },
              { competence: "Assurer la maintenance corrective ou évolutive d'une solution applicative", realisation: "Règles de `check-sites` affinées après relecture, prompt v1 → v5, migration Brevo → Mailjet → SMTP, 1 067 tests automatiques.", salle: "verification" },
              { competence: "Gérer les données", realisation: "Modèle de données du Sheet (onglets, colonnes, statuts), rapprochement SIREN, liste noire permanente, caches, conservation 3 ans, contrôle d'intégrité.", salle: "enrichissement" },
            ],
          },
        ],
      },
      { type: "encadre", titre: "Et la cybersécurité ?", contenu: "Sans être évaluée ici, elle a été présente tout le stage : secrets dans `.env` uniquement, garde contre les requêtes vers le réseau local (SSRF), lien de désinscription signé par HMAC, données minimales envoyées aux API, droits restreints sur les dossiers de données." },
      { type: "texte", contenu: "[À COMPLÉTER : vérifie l'intitulé exact des compétences avec la grille de ton établissement, et ajoute les numéros de fiche de réalisation si ton lycée les demande]" },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "bureau",
    plaque: "Bureau",
    titre: "Bilan et suite du projet",
    accroche: "Ce que ce stage m'a appris, et ce qui attend l'outil.",
    blocs: [
      { type: "intertitre", texte: "Bilan professionnel" },
      { type: "texte", contenu: "En trois semaines, j'ai conçu et livré un outil complet, de la collecte des données à la synchronisation avec le CRM, utilisé dans un vrai contexte d'agence. J'ai appris à travailler avec des API payantes en maîtrisant les coûts (caches, dry-run, plafonds), à faire valider chaque choix sensible par mon tuteur, et à respecter un cadre juridique (RGPD, CNIL) qui a souvent orienté l'architecture. J'ai aussi appris à intégrer un modèle d'IA dans un programme de façon fiable : prompt versionné, sortie en JSON strict, garde-fous dans le code, mesure des coûts et étalonnage." },
      { type: "intertitre", texte: "Bilan personnel" },
      { type: "texte", contenu: "Ce qui m'a le plus plu, c'est l'**autonomie** qu'on m'a laissée, et surtout l'ambiance au sein de Codaza." },
      { type: "texte", contenu: "Le moment le plus dur a été celui où les choses ont cessé de marcher alors que le temps devenait serré, avec les refus de Brevo puis de Mailjet (voir la salle des pannes)." },
      { type: "texte", contenu: "Ma plus grande fierté, c'est que l'outil soit fonctionnel, et que nous ayons pu améliorer l'idée de base, en la complexifiant un peu, pour obtenir des résultats plus précis." },
      { type: "texte", contenu: "Ce stage m'a aussi ouvert les yeux et conforté dans mon **projet entrepreneurial**. Après mon BTS, je veux continuer à développer mes propres projets, avec l'objectif de travailler un jour à mon compte, dans ma propre entreprise." },
      { type: "intertitre", texte: "Une passation sécurisée" },
      {
        type: "liste",
        items: [
          "Le `.env`, les identifiants du compte de service et le dossier de données ne sont **pas dans Git** : ils sont remis à part, dans une **archive 7z chiffrée**, le mot de passe étant envoyé par un autre canal.",
          "Rien de personnel dans le `.env` : chaque clé créée sur un compte personnel est à recréer sur un compte Codaza, puis à révoquer.",
          "Les adresses de test personnelles sont à remplacer par des adresses internes, et les droits des fichiers sont restreints au seul propriétaire.",
        ],
      },
      { type: "intertitre", texte: "La suite du projet" },
      {
        type: "liste",
        items: [
          "**Migration sur le serveur de Codaza** : installation, cron de nuit, puis retrait du cron de mon VPS le même jour, pour qu'un seul run touche le Sheet.",
          "Import des scénarios Make sur le compte de l'agence (plan Core) et redéploiement du tableau de bord.",
          "Certificat HTTPS du sous-domaine des pré-audits, puis premiers envois avec la montée progressive.",
          "Seuils de capacité à finaliser avec Emeric ; suivi des ouvertures et des clics à repenser (le SMTP ne les mesure pas).",
          "Depuis la fin du stage : Codaza a repris le projet le 17 décembre 2026. Je n'en connais pas encore l'avancement ; je ferai le point lors du séminaire organisé par l'agence le 13 janvier 2027.",
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    id: "sortie",
    titreImprime: "Remerciements", // titre utilisé dans le PDF
    plaque: "Sortie",
    titre: "Merci de votre visite",
    accroche: "Le rapport complet, en version imprimable.",
    blocs: [
      { type: "telechargement" },
      { type: "intertitre", texte: "Remerciements" },
      { type: "texte", contenu: "Je remercie **Nicolas**, mon tuteur, pour sa confiance, sa disponibilité et ses décisions toujours claires ; **Emeric**, pour son aide sur les métiers cibles et la capacité des prospects ; **Louis**, pour ses retours précis sur le design des pré-audits ; et toute l'équipe de Codaza pour son accueil." },
    ],
  },
];

export default { meta, pipeline, cascade, salles };
