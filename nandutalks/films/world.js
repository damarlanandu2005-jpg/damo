// A Mani-cast character standing in a three.js world: drawn live on a flat card that turns to the camera.
import * as THREE from 'three';
import {drawMani} from '../../assets3d/nandu/draw.js';
import {wear} from '../../assets3d/nandu/cast.js';

export const PX = 1.4 / 2400;             // sheet pixels -> world units (an adult is about 1.4 tall)
const CARD = 3600, FOOT = 220;            // card size and the margin under the feet, in sheet pixels
const blobTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(30,10,30,.55)'); g.addColorStop(1, 'rgba(30,10,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

export function maniActor(who, outfit, {res = 900, tint = '#ffffff'} = {}) {
  const sp = wear(who, outfit);
  const cv = document.createElement('canvas'); cv.width = cv.height = res; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const group = new THREE.Group(), size = CARD * PX;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.04, toneMapped: false, fog: false, color: tint}));
  card.position.y = size / 2 - FOOT * PX; group.add(card);
  card.castShadow = true; card.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.6, side: THREE.DoubleSide});
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * (sp.height ?? 1), 0.4 * (sp.height ?? 1)), new THREE.MeshBasicMaterial({map: blobTex(), transparent: true, depthWrite: false}));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; group.add(blob);
  let hands = null;
  return {
    group, spec: sp,
    // where a hand is in the world (after update)
    hand(S, forward = 0.04) { const h = hands?.[S] ?? [0, -700], v = new THREE.Vector3(h[0] * PX * (sp.height ?? 1), -h[1] * PX * (sp.height ?? 1), forward); return v.applyAxisAngle(new THREE.Vector3(0, 1, 0), group.rotation.y).add(group.position); },
    update(pose, t, camera) {
      const k = res / CARD; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, res, res); c.setTransform(k, 0, 0, k, res / 2, (CARD - FOOT) * k);
      const J = drawMani(c, sp, pose, t, {ground: false}); hands = {L: J.handL, R: J.handR}; tex.needsUpdate = true;
      group.rotation.y = Math.atan2(camera.position.x - group.position.x, camera.position.z - group.position.z);
    },
  };
}
