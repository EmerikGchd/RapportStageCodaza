# Three.js

Version **0.187.0** (licence MIT, voir `LICENSE`), copiée depuis le paquet npm `three`
(`build/three.module.js` et `build/three.core.js`) puis minifiée avec esbuild, sans autre modification.
Le site l'importe en chemin relatif (`vendor/three/three.module.js`) : aucun CDN.

`addons/` : quelques modules de `examples/jsm` de la même version (post-traitement « bloom » :
EffectComposer, RenderPass, UnrealBloomPass, OutputPass et leurs dépendances), copiés tels quels ;
seul l'import `'three'` a été remplacé par le chemin relatif `'../../three.module.js'`.
