# Three.js

Version **0.187.0** (licence MIT, voir `LICENSE`), copiée depuis le paquet npm `three`
(`build/three.module.js` et `build/three.core.js`) puis minifiée avec esbuild, sans autre modification.
Le site l'importe en chemin relatif (`vendor/three/three.module.js`) : aucun CDN.

`addons/` contient `RoundedBoxGeometry.js`, `GLTFLoader.js`, `BufferGeometryUtils.js` et `SkeletonUtils.js`, copiés depuis `examples/jsm`
de la même version ; seul l'import `'three'` a été remplacé par le chemin relatif `'../../three.module.js'`.
