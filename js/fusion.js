// Regroupe les objets fixes par matière : des centaines de pièces deviennent quelques appels de dessin.

import * as THREE from "../vendor/three/three.module.js";

const fixe = (o, racine) => {
  if (!o.isMesh || o.isInstancedMesh || !o.visible) return false;
  for (let p = o; p && p !== racine; p = p.parent) if (p.userData.mobile || p.userData.anim) return false;
  return true;
};

// `tranche` : profondeur (en mètres, selon z) d'un paquet, pour ne pas dessiner tout le couloir d'un coup.
export function fusionner(racine, tranche = 0) {
  racine.updateMatrixWorld(true);
  const inverse = racine.matrixWorld.clone().invert(), paquets = new Map(), centre = new THREE.Vector3();
  racine.traverse((o) => {
    if (!fixe(o, racine)) return;
    const mat = new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld);
    o.geometry.computeBoundingSphere();
    centre.copy(o.geometry.boundingSphere.center).applyMatrix4(mat);
    const cle = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, tranche ? Math.floor(centre.z / tranche) : 0].join();
    if (!paquets.has(cle)) paquets.set(cle, []);
    paquets.get(cle).push({ o, mat });
  });
  for (const lot of paquets.values()) {
    if (lot.length < 2) continue;
    let total = 0, indices = 0;
    for (const { o } of lot) {
      total += o.geometry.attributes.position.count;
      indices += o.geometry.index?.count ?? o.geometry.attributes.position.count;
    }
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2), idx = new Uint32Array(indices);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let k = 0, q = 0;
    for (const { o, mat } of lot) {
      const { position: P, normal: N, uv: U } = o.geometry.attributes, I = o.geometry.index;
      nm.getNormalMatrix(mat);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(mat).toArray(pos, (k + i) * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, (k + i) * 3);
        if (U) { uv[(k + i) * 2] = U.getX(i); uv[(k + i) * 2 + 1] = U.getY(i); }
      }
      const c = I?.count ?? P.count;
      for (let i = 0; i < c; i++) idx[q++] = k + (I ? I.getX(i) : i);
      k += P.count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const { o } = lot[0], f = new THREE.Mesh(geo, o.material);
    Object.assign(f, { castShadow: o.castShadow, receiveShadow: o.receiveShadow, renderOrder: o.renderOrder });
    for (const { o } of lot) o.parent.remove(o);
    racine.add(f);
  }
  return racine;
}
