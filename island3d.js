import * as THREE from 'three';
import {
  COLONY_BUILDINGS, MYTHIC_BUILDINGS, SOVEREIGN_BUILDINGS, SPACE_BUILDINGS, state,
  colonyBuildingCost, getColonySummary, pendingColonyGold, collectColonyGold, buyColonyBuilding,
  diamondCost, saveState, addGold, isMythicUnlocked, mythicBuildingCost, buyMythicBuilding,
  getMythicSummary, pendingMythicDiamonds, collectMythicDiamonds,
  sakuraMaxedCount, isSovereignUnlocked, sovereignBuildingCost, buySovereignBuilding,
  getSovereignSummary, goldPerDiamondRate, tradeGoldForDiamonds,
  isSpaceUnlocked, spaceBuildingCost, buySpaceBuilding, getSpaceSummary
} from './economy.js?v=21';
import { sfx } from './sfx.js?v=1';
import { openGuildHallCutscene } from './story.js?v=12';
import { PLANETS, JOINT_PLANET, ALL_PLANETS, EMPIRE_NAME, openHivePlanet, disposeHivePlanet, getPlanetSummary, getJointUnlockStatus, getWarState, tickGalacticWar } from './hive_planet.js?v=3';

let islandRenderer = null;
let islandRaf = null;
let currentIsland = 'sakura';

export function disposeIsland() {
  if (islandRaf) { cancelAnimationFrame(islandRaf); islandRaf = null; }
  if (islandRenderer) { islandRenderer.dispose(); islandRenderer = null; }
  disposeHivePlanet();
}

function makeToonGradient() {
  const data = new Uint8Array([108,112,135,255, 168,172,192,255, 224,228,242,255, 255,255,255,255]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;
  return tex;
}

function makeGrassTexture(mode = 'sakura') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = mode === 'celestial' ? '#2e2b7a' : mode === 'sovereign' ? '#065f46' : '#2dd65b';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 550; i++) {
    ctx.fillStyle = mode === 'celestial'
      ? (Math.random() < 0.5 ? 'rgba(56,189,248,0.38)' : 'rgba(217,70,239,0.32)')
      : mode === 'sovereign'
      ? (Math.random() < 0.5 ? 'rgba(253,224,71,0.35)' : 'rgba(16,185,129,0.45)')
      : (Math.random() < 0.65 ? 'rgba(22,163,74,0.45)' : 'rgba(134,239,172,0.5)');
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 8);
  }
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = mode === 'celestial' ? '#fde047' : mode === 'sovereign' ? '#fef08a' : (Math.random() < 0.5 ? '#ff99cc' : '#fef08a');
    ctx.beginPath(); ctx.arc(Math.random() * 256, Math.random() * 256, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(7, 7); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofTileTexture(hexStr) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d'); ctx.fillStyle = hexStr; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3;
  for (let y = 0; y < 128; y += 16) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke();
    for (let x = (y % 32 === 0 ? 0 : 8); x < 128; x += 16) { ctx.beginPath(); ctx.arc(x, y + 8, 8, 0, Math.PI); ctx.stroke(); }
  }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, 2); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShojiTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fef08a'; ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.strokeRect(2, 2, 60, 60);
  for (let i = 16; i < 64; i += 16) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 64); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(64, i); ctx.stroke(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function makeSkyDome(topHex, midHex, botHex) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 256;
  const ctx = c.getContext('2d'), g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, topHex); g.addColorStop(0.55, midHex); g.addColorStop(1, botHex);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function makeCurvedRoofGeo(radius = 0.85, height = 0.5) {
  return new THREE.LatheGeometry([
    new THREE.Vector2(0.01, height), new THREE.Vector2(radius * 0.25, height * 0.72),
    new THREE.Vector2(radius * 0.58, height * 0.34), new THREE.Vector2(radius * 0.9, height * 0.08),
    new THREE.Vector2(radius * 1.08, height * 0.14), new THREE.Vector2(radius * 0.95, 0)
  ], 4);
}

const INK_MAT = new THREE.MeshBasicMaterial({ color: 0x161c33, side: THREE.BackSide });

function islandHeight(x, z, mode = 'sakura') {
  if (mode === 'space') return 0.2;
  const r = Math.hypot(x, z), ang = Math.atan2(z, x);
  if (mode === 'celestial' || mode === 'sovereign') {
    const coastR = (mode === 'sovereign' ? 9.4 : 8.8) + Math.sin(ang * 4) * 0.65;
    if (r > coastR + 1.2) return -2.2;
    const t = Math.max(0, Math.min(1, (coastR + 0.9 - r) / 2.6));
    return -1.8 + (t * t * (3 - 2 * t)) * 2.55 + Math.cos(x * 0.38) * Math.sin(z * 0.38) * 0.12;
  }
  const coastR = 9.6 + Math.sin(ang * 3 + 0.5) * 0.85 + Math.cos(ang * 5 - 0.8) * 0.45;
  if (r > coastR + 1.8) return -1.3;
  const t = Math.max(0, Math.min(1, (coastR + 1.4 - r) / 3.4));
  let h = -1.2 + (t * t * (3 - 2 * t)) * 2.05;
  if (r < coastR - 1.2) h += Math.sin(x * 0.35) * Math.cos(z * 0.35) * 0.15;
  const mDist = Math.hypot(x - 0.5, z + 7.8);
  if (mDist < 4.8) { const mt = 1 - mDist / 4.8; h += mt * mt * 3.3; }
  return h;
}

function makeSakuraTree(toonGrad, scale = 1, mode = 'sakura') {
  const g = new THREE.Group();
  const isCel = mode === 'celestial', isSov = mode === 'sovereign';
  const trunkMat = new THREE.MeshToonMaterial({ color: isCel ? 0x312e81 : isSov ? 0x78350f : 0x5c3324, gradientMap: toonGrad });
  const c1 = new THREE.MeshToonMaterial({ color: isCel ? 0x38bdf8 : isSov ? 0xfde047 : 0xff7eb9, emissive: isCel ? 0x0284c7 : isSov ? 0xd97706 : 0x000000, emissiveIntensity: (isCel || isSov) ? 0.45 : 0, gradientMap: toonGrad });
  const c2 = new THREE.MeshToonMaterial({ color: isCel ? 0xe879f9 : isSov ? 0x10b981 : 0xffb8dc, emissive: isCel ? 0xa21caf : 0x000000, emissiveIntensity: isCel ? 0.45 : 0, gradientMap: toonGrad });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.17, 1.25, 8), trunkMat); trunk.position.y = 0.62; trunk.rotation.z = 0.08; trunk.castShadow = true;
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.65, 6), trunkMat); branch.position.set(-0.22, 0.95, 0.08); branch.rotation.z = 0.65;
  g.add(trunk, branch);
  const crown = new THREE.Group(); crown.position.set(0.06, 1.32, 0); crown.name = 'sway';
  [[0,0.25,0,0.58,c1],[-0.4,0.04,0.22,0.44,c2],[0.42,0.08,-0.18,0.46,c2],[0.1,0.14,0.38,0.4,c1],[-0.15,0.35,-0.25,0.38,c2]].forEach(([x,y,z,r,m]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), m); puff.position.set(x, y, z); puff.castShadow = true; crown.add(puff);
  });
  g.add(crown); g.scale.setScalar(scale); return g;
}

function makeToriiGate(toonGrad) {
  const g = new THREE.Group();
  const red = new THREE.MeshToonMaterial({ color: 0xff2a3c, gradientMap: toonGrad }), dark = new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: toonGrad });
  [-0.58, 0.58].forEach((x) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.75, 10), red); p.position.set(x, 0.88, 0); p.castShadow = true; g.add(p);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.24, 10), dark); foot.position.set(x, 0.12, 0); g.add(foot);
  });
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), red); lower.position.y = 1.38;
  const topRed = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.15, 0.2), red); topRed.position.y = 1.72;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.1, 0.26), dark); topCap.position.y = 1.83;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.08), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.6 })); plaque.position.set(0, 1.54, 0.06);
  g.add(lower, topRed, topCap, plaque); return g;
}

function makeAnimeCloud() {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
  [[0,0,0,1.6],[-1.3,-0.15,0.2,1.1],[1.4,-0.1,-0.15,1.2],[0.3,0.45,0.2,1.0]].forEach(([x,y,z,r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), m); p.position.set(x, y, z); p.scale.set(1.2, 0.62, 0.9); g.add(p);
  });
  return g;
}

// 20 SAKURA BUILDINGS — 100% UNIQUE LEVEL 1–5 ARCHITECTURAL UPGRADES & BESPOKE ANIMATIONS!
function buildAnimeStructure(id, lvl, toonGrad, shojiTex, roofRedTex, roofBlueTex, roofGoldTex, windowMats) {
  const g = new THREE.Group();
  const toon = (c, em = 0x000000, ei = 0.55, map = null) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad, map, emissive: em, emissiveIntensity: em ? ei : 0 });
  const metal = (c, em = 0x000000, ei = 0.4) => new THREE.MeshPhysicalMaterial({ color: c, emissive: em, emissiveIntensity: em ? ei : 0, metalness: 0.78, roughness: 0.18, clearcoat: 0.5 });
  const winMat = new THREE.MeshStandardMaterial({ map: shojiTex, emissive: 0xffbe0b, emissiveIntensity: 0.48, roughness: 0.22 });
  windowMats.push(winMat);
  const redRoof = toon(0xffffff, 0x000000, 0, roofRedTex), blueRoof = toon(0xffffff, 0x000000, 0, roofBlueTex), goldRoof = toon(0xffffff, 0xf59e0b, 0.35, roofGoldTex);

  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, outline = false) => {
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = true; mesh.receiveShadow = true;
    if (outline) { const ink = new THREE.Mesh(geo, INK_MAT); ink.scale.setScalar(1.036); mesh.add(ink); }
    g.add(mesh); return mesh;
  };
  add(new THREE.CylinderGeometry(1.05, 1.2, 0.24, 16), toon(0x94a3b8), 0, 0.04, 0);

  switch (id) {
    case 'camp':
      add(new THREE.ConeGeometry(0.5, 0.76, 5), toon(0xff9f0a), -0.35, 0.56, -0.05, 0, 0.4, 0, true);
      add(new THREE.TorusGeometry(0.22, 0.05, 6, 10), toon(0x64748b), 0.34, 0.2, 0.24, Math.PI / 2);
      add(new THREE.ConeGeometry(0.16, 0.4, 7), toon(0xff5500, 0xff5500, 1.25), 0.34, 0.38, 0.24).name = 'pulse';
      if (lvl >= 2) add(new THREE.ConeGeometry(0.42, 0.65, 5), toon(0x38bdf8), 0.44, 0.5, -0.38, 0, 1.1, 0, true);
      if (lvl >= 3) { add(new THREE.CylinderGeometry(0.05, 0.06, 1.2, 8), toon(0x78350f), -0.68, 0.76, 0.45); add(new THREE.BoxGeometry(0.4, 0.24, 0.04), toon(0xef4444), -0.48, 1.18, 0.45).name = 'swing'; }
      if (lvl >= 4) { add(new THREE.BoxGeometry(0.55, 0.42, 0.55), toon(0xb45309), -0.05, 0.38, -0.62, 0, 0, 0, true); add(makeCurvedRoofGeo(0.5, 0.28), redRoof, -0.05, 0.6, -0.62, 0, Math.PI / 4); }
      if (lvl >= 5) { const f = add(new THREE.OctahedronGeometry(0.2, 0), toon(0xfde047, 0xff5500, 1.5), 0.34, 1.15, 0.24); f.name = 'bob'; }
      break;
    case 'lumber':
      add(new THREE.BoxGeometry(1.06, 0.66, 0.8), toon(0x92400e), -0.05, 0.5, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(0.92, 0.46), redRoof, -0.05, 0.84, 0, 0, Math.PI / 4, 0, true);
      add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), metal(0xe2e8f0), 0.56, 0.48, 0.1, 0, 0, Math.PI / 2).name = 'spinX';
      if (lvl >= 2) add(new THREE.TorusGeometry(0.38, 0.06, 8, 14), toon(0x78350f), -0.66, 0.52, 0, 0, Math.PI / 2).name = 'spinX';
      if (lvl >= 3) { for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.08, 0.08, 0.72, 8), toon(0xb45309), -0.28 + i * 0.18, 0.26, 0.64, 0, 0, Math.PI / 2); }
      if (lvl >= 4) { const cr = new THREE.Group(); cr.position.set(0.55, 1.25, -0.35); cr.name = 'swing'; cr.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), toon(0xf59e0b))); g.add(cr); add(new THREE.CylinderGeometry(0.07, 0.09, 1.15, 8), toon(0x78350f), 0.55, 0.72, -0.35); }
      if (lvl >= 5) add(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18), metal(0xfde047, 0xf59e0b, 0.8), 0.56, 0.92, -0.1, 0, 0, Math.PI / 2).name = 'spinX';
      break;
    case 'water':
      [[-0.26,-0.26],[0.26,-0.26],[-0.26,0.26],[0.26,0.26]].forEach(([x,z]) => add(new THREE.CylinderGeometry(0.055,0.07,1.0,8), toon(0x78350f), x, 0.66, z));
      add(new THREE.CylinderGeometry(0.46, 0.46, 0.66, 16), toon(0x0284c7), 0, 1.38, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(0.6, 0.4), blueRoof, 0, 1.72, 0, 0, Math.PI / 4, 0, true);
      if (lvl >= 2) { add(new THREE.CylinderGeometry(0.28, 0.3, 0.28, 12), toon(0x64748b), 0.55, 0.3, 0.45); add(new THREE.SphereGeometry(0.18, 10, 10), toon(0x38bdf8, 0x00e5ff, 0.9), 0.55, 0.54, 0.45).name = 'bob'; }
      if (lvl >= 3) { add(new THREE.CylinderGeometry(0.32, 0.32, 0.52, 14), toon(0x0ea5e9), -0.68, 0.82, 0.15, 0, 0, 0, true); add(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 8), metal(0x94a3b8), -0.35, 1.12, 0.15, 0, 0, Math.PI / 2); }
      if (lvl >= 4) add(new THREE.TorusGeometry(0.62, 0.05, 8, 22), metal(0x38bdf8, 0x00e5ff, 0.8), 0, 1.38, 0, Math.PI / 2).name = 'spinY';
      if (lvl >= 5) add(new THREE.ConeGeometry(0.28, 0.85, 12), toon(0x7dd3fc, 0x38bdf8, 1.2), 0, 2.42, 0).name = 'pulse';
      break;
    case 'cottages':
      add(new THREE.BoxGeometry(0.72, 0.56, 0.62), toon(0xfffbeb), -0.26, 0.46, 0.1, 0, 0, 0, true);
      add(makeCurvedRoofGeo(0.64, 0.42), redRoof, -0.26, 0.74, 0.1, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(0.24, 0.22, 0.05), winMat, -0.26, 0.48, 0.42);
      if (lvl >= 2) { add(new THREE.BoxGeometry(0.56, 0.46, 0.54), toon(0xfef3c7), 0.48, 0.4, -0.2, 0, 0, 0, true); add(makeCurvedRoofGeo(0.52, 0.34), blueRoof, 0.48, 0.64, -0.2, 0, Math.PI / 4); }
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.16, 0.65, 0.16), toon(0x64748b), -0.5, 0.96, -0.1); add(new THREE.SphereGeometry(0.14, 8, 8), toon(0xe2e8f0), -0.5, 1.44, -0.1).name = 'bob'; }
      if (lvl >= 4) { add(new THREE.BoxGeometry(0.52, 0.42, 0.48), toon(0xfce7f3), 0.22, 0.38, 0.58, 0, 0, 0, true); add(makeCurvedRoofGeo(0.48, 0.32), goldRoof, 0.22, 0.6, 0.58, 0, Math.PI / 4); }
      if (lvl >= 5) { const s = add(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8), toon(0x92400e), -0.68, 0.6, 0.55); add(new THREE.BoxGeometry(0.28, 0.28, 0.28), toon(0xfef08a, 0xf59e0b, 1.3), -0.68, 1.08, 0.55).name = 'spinY'; }
      break;
    case 'academy':
      add(new THREE.CylinderGeometry(0.68, 0.76, 0.86, 18), toon(0xf8fafc), 0, 0.6, 0, 0, 0, 0, true);
      add(new THREE.SphereGeometry(0.66, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x6d28d9, 0x4f46e5, 0.45), 0, 1.02, 0, 0, 0, 0, true);
      if (lvl >= 2) add(new THREE.CylinderGeometry(0.1, 0.13, 0.82, 10), metal(0xfde047), 0.42, 1.54, 0.25, 0.55, 0, -0.65);
      if (lvl >= 3) add(new THREE.TorusGeometry(0.88, 0.04, 8, 28), metal(0x00e5ff, 0x00e5ff, 1.1), 0, 1.18, 0, Math.PI / 2.4).name = 'spinY';
      if (lvl >= 4) { add(new THREE.CylinderGeometry(0.32, 0.36, 0.65, 14), toon(0xe0e7ff), -0.82, 0.5, 0.15); add(new THREE.SphereGeometry(0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x0ea5e9, 0x0284c7, 0.6), -0.82, 0.82, 0.15); }
      if (lvl >= 5) { const orb = add(new THREE.OctahedronGeometry(0.28, 0), metal(0xe879f9, 0xe879f9, 1.5), 0, 2.25, 0); orb.name = 'bob'; add(new THREE.TorusGeometry(0.5, 0.03, 8, 24), metal(0xfde047, 0xfde047, 1.2), 0, 2.25, 0, Math.PI / 3).name = 'spinYFast'; }
      break;
    case 'store':
      add(new THREE.BoxGeometry(1.16, 0.74, 0.84), toon(0xfef08a), 0, 0.55, -0.05, 0, 0, 0, true);
      add(makeCurvedRoofGeo(1.0, 0.44), redRoof, 0, 0.92, -0.05, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(1.24, 0.12, 0.4), toon(0xff2e63), 0, 0.74, 0.48, 0.35);
      if (lvl >= 2) { add(new THREE.BoxGeometry(0.34, 0.22, 0.24), toon(0xb45309), -0.38, 0.28, 0.62); add(new THREE.OctahedronGeometry(0.14, 0), metal(0x00ff9d, 0x00ff9d, 1.0), -0.38, 0.5, 0.62).name = 'spinY'; }
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.34, 0.22, 0.24), toon(0xb45309), 0.38, 0.28, 0.62); add(new THREE.OctahedronGeometry(0.14, 0), metal(0x38bdf8, 0x38bdf8, 1.0), 0.38, 0.5, 0.62).name = 'spinY'; }
      if (lvl >= 4) { add(new THREE.BoxGeometry(0.9, 0.46, 0.65), toon(0xfffbeb), 0, 1.32, -0.05, 0, 0, 0, true); add(makeCurvedRoofGeo(0.84, 0.36), goldRoof, 0, 1.56, -0.05, 0, Math.PI / 4); }
      if (lvl >= 5) add(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18), metal(0xfde047, 0xf59e0b, 1.1), 0, 2.2, 0, Math.PI / 2).name = 'spinYFast';
      break;
    case 'forge':
      add(new THREE.BoxGeometry(1.12, 0.76, 0.88), toon(0x475569), 0, 0.56, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(0.96, 0.44), blueRoof, 0, 0.94, 0, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(0.46, 0.36, 0.12), toon(0xff5500, 0xff5500, 1.35), -0.18, 0.4, 0.46).name = 'pulse';
      if (lvl >= 2) add(new THREE.CylinderGeometry(0.18, 0.24, 1.45, 10), toon(0x334155), 0.42, 1.4, -0.2);
      if (lvl >= 3) { add(new THREE.CylinderGeometry(0.16, 0.22, 1.65, 10), toon(0x1e293b), -0.44, 1.5, -0.25); add(new THREE.BoxGeometry(0.36, 0.2, 0.2), metal(0x0f172a), 0.46, 0.28, 0.58); }
      if (lvl >= 4) { const hm = new THREE.Group(); hm.position.set(0.46, 0.72, 0.58); hm.name = 'swing'; hm.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.12), metal(0xf59e0b, 0xff5500, 0.7))); g.add(hm); }
      if (lvl >= 5) add(new THREE.TorusGeometry(0.85, 0.06, 8, 26), toon(0xff5500, 0xff3b00, 1.5), 0, 2.15, 0, Math.PI / 2).name = 'spinYFast';
      break;
    case 'farm': {
      add(new THREE.BoxGeometry(1.32, 0.22, 0.92), toon(0x78716c), 0, 0.28, 0);
      const glass = new THREE.MeshPhysicalMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.52, metalness: 0.25, roughness: 0.08, clearcoat: 1.0 });
      add(new THREE.CylinderGeometry(0.46, 0.46, 1.22, 16, 1, false, 0, Math.PI), glass, 0, 0.4, 0, 0, 0, Math.PI / 2);
      [-0.22, 0.22].forEach((rz) => add(new THREE.BoxGeometry(1.02, 0.18, 0.22), toon(0x22c55e, 0x16a34a, 0.3), 0, 0.46, rz));
      if (lvl >= 2) add(new THREE.BoxGeometry(0.65, 0.04, 0.05), metal(0x38bdf8), 0, 0.96, 0).name = 'spinY';
      if (lvl >= 3) { add(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 12), toon(0x10b981), -0.82, 0.62, 0); add(new THREE.SphereGeometry(0.28, 12, 10), glass, -0.82, 1.08, 0); }
      if (lvl >= 4) { add(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 12), toon(0x22c55e), 0.82, 0.62, 0); add(new THREE.SphereGeometry(0.28, 12, 10), glass, 0.82, 1.08, 0); }
      if (lvl >= 5) add(new THREE.SphereGeometry(0.26, 14, 14), toon(0xfde047, 0xfacc15, 1.4), 0, 1.65, 0).name = 'bob';
      break;
    }
    case 'wind': {
      add(new THREE.BoxGeometry(0.55, 0.38, 0.48), toon(0x475569), -0.45, 0.36, 0.2);
      const mkTurbine = (tx, tz, h, fast = false) => {
        add(new THREE.CylinderGeometry(0.08, 0.15, h, 12), toon(0xffffff), tx, 0.18 + h / 2, tz, 0, 0, 0, true);
        const hub = new THREE.Group(); hub.position.set(tx, 0.18 + h - 0.05, tz + 0.14); hub.name = fast ? 'spinZFast' : 'spinZ';
        for (let i = 0; i < 3; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.1, h * 0.44, 0.03), toon(0xe0f2fe)); bl.position.y = h * 0.22; const pv = new THREE.Group(); pv.rotation.z = (i * Math.PI * 2) / 3; pv.add(bl); hub.add(pv); }
        g.add(hub);
      };
      mkTurbine(0.12, 0, 2.0, lvl >= 4);
      if (lvl >= 2) mkTurbine(-0.62, -0.35, 1.55, false);
      if (lvl >= 3) mkTurbine(0.72, -0.38, 1.65, true);
      if (lvl >= 4) add(new THREE.BoxGeometry(0.42, 0.42, 0.42), metal(0x38bdf8, 0x00e5ff, 0.9), -0.45, 0.72, 0.2).name = 'pulse';
      if (lvl >= 5) add(new THREE.TorusGeometry(0.95, 0.04, 8, 28), metal(0x00ff9d, 0x00ff9d, 1.3), 0.12, 2.2, 0, Math.PI / 2).name = 'spinYFast';
      break;
    }
    case 'lighthouse': {
      add(new THREE.CylinderGeometry(0.28, 0.45, 1.95, 16), toon(0xffffff), -0.15, 1.14, 0, 0, 0, 0, true);
      add(new THREE.CylinderGeometry(0.35, 0.39, 0.38, 16), toon(0xff2a3c), -0.15, 1.24, 0);
      add(new THREE.CylinderGeometry(0.4, 0.43, 0.32, 16), toon(0xff2a3c), -0.15, 0.62, 0);
      add(makeCurvedRoofGeo(0.46, 0.38), redRoof, -0.15, 2.1, 0, 0, Math.PI / 4, 0, true);
      const bp = new THREE.Group(); bp.position.set(-0.15, 2.04, 0); bp.name = 'spinY';
      bp.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), toon(0xfef08a, 0xfde047, 1.4)));
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.9, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
      cone.rotation.z = -Math.PI / 2; cone.position.x = 1.45; bp.add(cone);
      if (lvl >= 3) { const c2 = cone.clone(); c2.rotation.z = Math.PI / 2; c2.position.x = -1.45; bp.add(c2); }
      g.add(bp);
      if (lvl >= 2) { add(new THREE.BoxGeometry(0.58, 0.48, 0.52), toon(0xfffbeb), 0.5, 0.4, 0.25, 0, 0, 0, true); add(makeCurvedRoofGeo(0.5, 0.28), blueRoof, 0.5, 0.64, 0.25, 0, Math.PI / 4); }
      if (lvl >= 4) add(new THREE.TorusGeometry(0.52, 0.05, 8, 22), metal(0xfde047), -0.15, 1.88, 0, Math.PI / 2);
      if (lvl >= 5) add(new THREE.OctahedronGeometry(0.28, 0), metal(0x00e5ff, 0x00e5ff, 1.5), -0.15, 2.7, 0).name = 'bob';
      break;
    }
    case 'clinic':
      add(new THREE.BoxGeometry(1.24, 0.84, 0.9), toon(0xffffff), 0, 0.6, 0, 0, 0, 0, true);
      add(new THREE.BoxGeometry(1.32, 0.14, 0.98), toon(0x38bdf8), 0, 1.06, 0);
      add(new THREE.BoxGeometry(0.44, 0.14, 0.08), toon(0xff2a3c, 0xff2a3c, 0.9), 0, 0.72, 0.47);
      add(new THREE.BoxGeometry(0.14, 0.44, 0.08), toon(0xff2a3c, 0xff2a3c, 0.9), 0, 0.72, 0.47);
      if (lvl >= 2) add(new THREE.BoxGeometry(0.65, 0.1, 0.36), toon(0xe0f2fe), 0, 0.45, 0.62);
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.95, 0.54, 0.74), toon(0xf8fafc), 0, 1.38, 0, 0, 0, 0, true); add(new THREE.BoxGeometry(1.02, 0.1, 0.8), toon(0x0ea5e9), 0, 1.68, 0); }
      if (lvl >= 4) { add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 18), toon(0x1e293b), 0, 1.76, 0); add(new THREE.BoxGeometry(0.28, 0.04, 0.08), toon(0xfde047), 0, 1.8, 0); }
      if (lvl >= 5) { const h = new THREE.Group(); h.position.set(0, 2.25, 0); h.name = 'bob'; h.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.14), toon(0x00ff9d, 0x00ff9d, 1.4)), new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.14), toon(0x00ff9d, 0x00ff9d, 1.4))); g.add(h); }
      break;
    case 'saloon':
      add(new THREE.BoxGeometry(1.22, 0.9, 0.88), toon(0x78350f), 0, 0.62, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(1.12, 0.48), redRoof, 0, 1.06, 0, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(0.86, 0.18, 0.08), toon(0xff2e63, 0xff2e63, 1.2), 0, 1.28, 0.48);
      if (lvl >= 2) [-0.46, 0, 0.46].forEach((lx) => add(new THREE.SphereGeometry(0.12, 10, 10), toon(0xff2a3c, 0xff2a3c, 1.2), lx, 0.84, 0.56).name = 'swing');
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.92, 0.52, 0.72), toon(0x92400e), 0, 1.42, 0, 0, 0, 0, true); add(makeCurvedRoofGeo(0.92, 0.4), goldRoof, 0, 1.68, 0, 0, Math.PI / 4); }
      if (lvl >= 4) add(new THREE.TorusGeometry(0.32, 0.06, 8, 18), metal(0xfde047, 0xf59e0b, 1.2), 0, 2.24, 0).name = 'spinY';
      if (lvl >= 5) [-0.75, 0.75].forEach((lx) => add(new THREE.SphereGeometry(0.16, 12, 12), toon(0xff4da6, 0xff4da6, 1.4), lx, 1.4, 0.4).name = 'bob');
      break;
    case 'refinery':
      add(new THREE.BoxGeometry(1.12, 0.78, 0.84), toon(0x334155), 0, 0.56, -0.05, 0, 0, 0, true);
      add(new THREE.OctahedronGeometry(0.34, 0), metal(0x00e5ff, 0x00e5ff, 1.3), 0, 1.46, 0).name = 'spinY';
      if (lvl >= 2) [-0.7, 0.7].forEach((vx) => add(new THREE.CylinderGeometry(0.22, 0.22, 0.8, 12), metal(0x00e5ff, 0x0284c7, 0.8), vx, 0.58, 0.18));
      if (lvl >= 3) add(new THREE.TorusGeometry(0.68, 0.05, 8, 26), metal(0xe879f9, 0xe879f9, 1.1), 0, 1.46, 0, Math.PI / 3).name = 'spinYFast';
      if (lvl >= 4) add(new THREE.TorusGeometry(0.86, 0.04, 8, 26), metal(0xfde047, 0xfde047, 1.1), 0, 1.46, 0, -Math.PI / 3).name = 'spinZ';
      if (lvl >= 5) add(new THREE.OctahedronGeometry(0.42, 0), metal(0xfde047, 0x00e5ff, 1.6), 0, 2.32, 0).name = 'bob';
      break;
    case 'fort':
      add(new THREE.CylinderGeometry(0.75, 0.98, 0.65, 4), toon(0x64748b), 0, 0.48, 0, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(0.92, 0.72, 0.92), toon(0xf8fafc), 0, 1.14, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(0.98, 0.48), blueRoof, 0, 1.48, 0, 0, Math.PI / 4, 0, true);
      if (lvl >= 2) [[-0.62,0.62],[0.62,0.62]].forEach(([x,z]) => add(new THREE.BoxGeometry(0.22, 0.46, 0.22), toon(0x475569), x, 0.92, z));
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.68, 0.56, 0.68), toon(0xf8fafc), 0, 1.98, 0, 0, 0, 0, true); add(makeCurvedRoofGeo(0.78, 0.42), redRoof, 0, 2.26, 0, 0, Math.PI / 4); }
      if (lvl >= 4) [-0.85, 0.85].forEach((x) => { add(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), toon(0x78350f), x, 1.0, 0.45); add(new THREE.BoxGeometry(0.32, 0.45, 0.04), toon(0xef4444), x, 1.38, 0.45).name = 'swing'; });
      if (lvl >= 5) add(new THREE.TorusGeometry(0.85, 0.05, 8, 24), metal(0xfde047, 0xf59e0b, 1.2), 0, 2.8, 0, Math.PI / 2).name = 'spinY';
      break;
    case 'solar':
      for (let i = -1; i <= 1; i++) { add(new THREE.CylinderGeometry(0.05, 0.07, 0.42, 6), toon(0x64748b), i * 0.52, 0.34, 0); add(new THREE.BoxGeometry(0.44, 0.06, 0.92), metal(0x0284c7, 0x0088ff, 0.65), i * 0.52, 0.56, 0, 0.44); }
      if (lvl >= 2) add(new THREE.OctahedronGeometry(0.24, 0), metal(0xfde047, 0xfde047, 1.2), 0, 1.18, -0.35).name = 'spinY';
      if (lvl >= 3) [-0.65, 0.65].forEach((x) => add(new THREE.BoxGeometry(0.46, 0.06, 0.72), metal(0x38bdf8, 0x00e5ff, 0.8), x, 0.82, -0.58, 0.5));
      if (lvl >= 4) add(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 10), metal(0xe2e8f0), 0, 0.95, -0.35);
      if (lvl >= 5) { add(new THREE.SphereGeometry(0.32, 16, 16), toon(0xfde047, 0xff9f0a, 1.7), 0, 2.0, -0.35).name = 'pulse'; add(new THREE.TorusGeometry(0.65, 0.04, 8, 28), metal(0x38bdf8, 0x00e5ff, 1.3), 0, 2.0, -0.35, Math.PI / 2.5).name = 'spinYFast'; }
      break;
    case 'bank':
      add(new THREE.BoxGeometry(1.36, 0.88, 1.0), toon(0xf8fafc), 0, 0.6, 0, 0, 0, 0, true);
      [-0.5, -0.17, 0.17, 0.5].forEach((px) => add(new THREE.CylinderGeometry(0.065, 0.075, 0.86, 10), toon(0xe2e8f0), px, 0.6, 0.54));
      add(new THREE.SphereGeometry(0.54, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal(0xfde047, 0xf59e0b, 0.45), 0, 1.04, 0, 0, 0, 0, true);
      if (lvl >= 2) [-0.72, 0.72].forEach((x) => add(new THREE.BoxGeometry(0.32, 0.18, 0.2), metal(0xfde047), x, 0.28, 0.58));
      if (lvl >= 3) add(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 18), metal(0x94a3b8), 0, 0.62, -0.54, Math.PI / 2).name = 'spinZ';
      if (lvl >= 4) add(new THREE.BoxGeometry(1.48, 0.14, 1.1), metal(0xfde047, 0xf59e0b, 0.6), 0, 1.04, 0);
      if (lvl >= 5) add(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 20), metal(0xfde047, 0xfde047, 1.4), 0, 1.98, 0, Math.PI / 2).name = 'spinYFast';
      break;
    case 'resort':
      add(new THREE.BoxGeometry(1.3, 0.88, 0.66), toon(0xfffbeb), 0, 0.6, -0.32, 0, 0, 0, true);
      add(makeCurvedRoofGeo(1.08, 0.44), redRoof, 0, 1.04, -0.32, 0, Math.PI / 4, 0, true);
      add(new THREE.CylinderGeometry(0.62, 0.68, 0.14, 14), toon(0x00e5ff, 0x00b4ff, 0.8), 0, 0.24, 0.46);
      if (lvl >= 2) { add(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6), toon(0x78350f), 0.58, 0.42, 0.52); add(new THREE.ConeGeometry(0.3, 0.16, 8), toon(0xff2e63), 0.58, 0.68, 0.52); }
      if (lvl >= 3) { add(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6), toon(0x78350f), -0.58, 0.42, 0.52); add(new THREE.ConeGeometry(0.3, 0.16, 8), toon(0x38bdf8), -0.58, 0.68, 0.52); }
      if (lvl >= 4) { add(new THREE.BoxGeometry(0.95, 0.56, 0.54), toon(0xfef3c7), 0, 1.48, -0.32, 0, 0, 0, true); add(makeCurvedRoofGeo(0.88, 0.36), goldRoof, 0, 1.76, -0.32, 0, Math.PI / 4); }
      if (lvl >= 5) { const st = add(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 }), 0, 0.72, 0.46); st.name = 'bob'; }
      break;
    case 'palace':
      add(new THREE.BoxGeometry(1.5, 1.02, 1.06), toon(0x6b21a8), 0, 0.68, 0, 0, 0, 0, true);
      add(new THREE.BoxGeometry(1.58, 0.18, 1.14), metal(0xfde047, 0xf59e0b, 0.65), 0, 1.24, 0);
      add(new THREE.BoxGeometry(0.46, 0.05, 0.65), toon(0xef4444), 0, 0.2, 0.78);
      add(new THREE.OctahedronGeometry(0.34, 0), metal(0xff2e63, 0xff2e63, 1.3), 0, 1.78, 0).name = 'spinY';
      if (lvl >= 2) [-0.88, 0.88].forEach((x) => add(new THREE.CylinderGeometry(0.18, 0.22, 1.35, 10), toon(0x9333ea), x, 0.84, 0.15));
      if (lvl >= 3) add(new THREE.BoxGeometry(1.3, 0.28, 0.1), toon(0xfde047, 0xff2e63, 1.3), 0, 1.48, 0.58).name = 'pulse';
      if (lvl >= 4) add(new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal(0xfde047, 0xf59e0b, 0.6), 0, 1.32, 0);
      if (lvl >= 5) add(new THREE.TorusGeometry(1.05, 0.06, 8, 30), metal(0xff4da6, 0xff2e63, 1.5), 0, 2.15, 0, Math.PI / 2).name = 'spinYFast';
      break;
    case 'spaceport':
      add(new THREE.CylinderGeometry(0.92, 1.02, 0.2, 16), toon(0x475569), 0, 0.26, 0);
      add(new THREE.CylinderGeometry(0.24, 0.3, 1.5, 14), toon(0xffffff), -0.1, 1.1, 0, 0, 0, 0, true);
      add(new THREE.ConeGeometry(0.24, 0.58, 14), toon(0xff2a3c), -0.1, 2.12, 0, 0, 0, 0, true);
      if (lvl >= 2) add(new THREE.BoxGeometry(0.18, 1.7, 0.18), toon(0xf59e0b), 0.52, 1.12, 0);
      if (lvl >= 3) [-0.42, 0.22].forEach((x) => add(new THREE.CylinderGeometry(0.1, 0.12, 0.95, 10), toon(0xe2e8f0), x, 0.85, 0.15));
      if (lvl >= 4) add(new THREE.ConeGeometry(0.32, 0.18, 12), metal(0x38bdf8, 0x0284c7, 0.8), -0.78, 0.85, 0.3, 0.6, 0, 0.4).name = 'spinY';
      if (lvl >= 5) { add(new THREE.TorusGeometry(1.05, 0.06, 8, 32), metal(0x00e5ff, 0x00e5ff, 1.5), 0, 1.9, 0, Math.PI / 2.2).name = 'spinYFast'; add(new THREE.ConeGeometry(0.28, 0.55, 10), toon(0x38bdf8, 0x00e5ff, 1.6), -0.1, 0.28, 0, Math.PI).name = 'pulse'; }
      break;
    default: // Pagoda Citadel
      add(new THREE.BoxGeometry(1.42, 0.78, 1.42), toon(0xffffff), 0, 0.56, 0, 0, 0, 0, true);
      add(makeCurvedRoofGeo(1.32, 0.46), goldRoof, 0, 0.94, 0, 0, Math.PI / 4, 0, true);
      add(new THREE.BoxGeometry(0.4, 0.32, 0.05), winMat, 0, 0.58, 0.72);
      if (lvl >= 2) { add(new THREE.BoxGeometry(1.04, 0.62, 1.04), toon(0xfffbeb), 0, 1.46, 0, 0, 0, 0, true); add(makeCurvedRoofGeo(1.05, 0.42), goldRoof, 0, 1.76, 0, 0, Math.PI / 4, 0, true); }
      if (lvl >= 3) { add(new THREE.BoxGeometry(0.74, 0.52, 0.74), toon(0xfef3c7), 0, 2.22, 0, 0, 0, 0, true); add(makeCurvedRoofGeo(0.82, 0.38), redRoof, 0, 2.48, 0, 0, Math.PI / 4, 0, true); }
      if (lvl >= 4) { add(new THREE.CylinderGeometry(0.06, 0.14, 0.75, 8), metal(0xfde047, 0xf59e0b, 1.0), 0, 3.12, 0); }
      if (lvl >= 5) { add(new THREE.TorusGeometry(1.2, 0.06, 8, 32), metal(0xfde047, 0xfde047, 1.4), 0, 2.8, 0, Math.PI / 2).name = 'spinY'; add(new THREE.OctahedronGeometry(0.32, 0), metal(0x00e5ff, 0x00e5ff, 1.5), 0, 3.65, 0).name = 'bob'; }
      break;
  }
  return g;
}

// 10 UNIQUE SOVEREIGN ISLE BUILDINGS (Each unlocks a distinct visual asset!)
function buildSovereignStructure(id, lvl, toonGrad, roofGoldTex) {
  const g = new THREE.Group();
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.88, roughness: 0.14, clearcoat: 0.7 });
  const emr = new THREE.MeshPhysicalMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7, metalness: 0.4, roughness: 0.1, clearcoat: 1.0 });
  const marble = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap: toonGrad });
  const diaMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x00e5ff, emissiveIntensity: 1.35, metalness: 0.3, roughness: 0.05, clearcoat: 1.0 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };

  add(new THREE.CylinderGeometry(1.18, 1.35, 0.28, 8), marble, 0, 0.14, 0);
  add(new THREE.TorusGeometry(1.22, 0.05, 8, 28), gold, 0, 0.28, 0, Math.PI / 2);

  if (id === 's_exchange') {
    add(new THREE.BoxGeometry(1.3, 0.9, 1.0), marble, 0, 0.72, 0);
    add(new THREE.OctahedronGeometry(0.42 + lvl * 0.05, 0), diaMat, 0, 1.85, 0).name = 'spinYFast';
    add(new THREE.TorusGeometry(0.76, 0.05, 8, 28), gold, 0, 1.85, 0, Math.PI / 3).name = 'spinY';
  } else if (id === 's_mint') {
    add(new THREE.BoxGeometry(1.36, 0.85, 1.05), gold, 0, 0.7, 0);
    add(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 20), gold, 0, 1.65, 0, Math.PI / 2).name = 'spinYFast';
  } else if (id === 's_carto') {
    add(new THREE.CylinderGeometry(0.65, 0.8, 0.95, 14), marble, 0, 0.75, 0);
    add(new THREE.TorusGeometry(0.55, 0.04, 8, 24), gold, 0, 1.75, 0).name = 'spinY';
    add(new THREE.TorusGeometry(0.42, 0.04, 8, 24), emr, 0, 1.75, 0, Math.PI / 2).name = 'spinZ';
  } else if (id === 's_arena') {
    add(new THREE.TorusGeometry(0.88, 0.24, 10, 22), marble, 0, 0.65, 0, Math.PI / 2);
    add(new THREE.ConeGeometry(0.32, 1.1, 4), new THREE.MeshBasicMaterial({ color: 0xff2e63 }), 0, 1.35, 0).name = 'pulse';
  } else if (id === 's_conserve') {
    add(new THREE.SphereGeometry(0.82, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, clearcoat: 1.0 }), 0, 0.28, 0);
    add(new THREE.OctahedronGeometry(0.42, 0), emr, 0, 0.82, 0).name = 'bob';
  } else if (id === 's_lounge') {
    add(new THREE.CylinderGeometry(0.85, 0.55, 1.25, 16), new THREE.MeshToonMaterial({ color: 0x6b21a8, gradientMap: toonGrad }), 0, 0.9, 0);
    add(new THREE.TorusGeometry(0.95, 0.07, 8, 28), gold, 0, 1.56, 0, Math.PI / 2).name = 'spinYFast';
  } else if (id === 's_armada') {
    add(new THREE.BoxGeometry(1.4, 0.45, 0.72), gold, 0, 0.55, 0).name = 'bob';
    add(new THREE.ConeGeometry(0.65, 1.35, 3), marble, 0, 1.35, 0);
  } else if (id === 's_crucible') {
    add(new THREE.CylinderGeometry(0.75, 0.5, 0.9, 12), new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: toonGrad }), 0, 0.72, 0);
    add(new THREE.SphereGeometry(0.42, 14, 14), new THREE.MeshBasicMaterial({ color: 0xff5500 }), 0, 1.48, 0).name = 'pulse';
  } else if (id === 's_bastion') {
    add(new THREE.CylinderGeometry(0.85, 1.0, 1.15, 6), marble, 0, 0.85, 0);
    add(new THREE.SphereGeometry(1.05, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x00ff9d, transparent: true, opacity: 0.28, wireframe: true }), 0, 0.4, 0).name = 'spinY';
  } else {
    add(new THREE.CylinderGeometry(0.55, 0.95, 1.6 + lvl * 0.2, 8), marble, 0, 1.05 + lvl * 0.1, 0);
    add(new THREE.TorusGeometry(0.9, 0.09, 10, 28), gold, 0, 2.25 + lvl * 0.2, 0, Math.PI / 2).name = 'spinYFast';
    add(new THREE.OctahedronGeometry(0.46, 0), diaMat, 0, 2.85 + lvl * 0.2, 0).name = 'bob';
  }
  return g;
}

// 6 EXPENSIVE OUTER SPACE ORBITAL STRUCTURES!
function buildSpaceStructure(id, lvl) {
  const g = new THREE.Group();
  const hull = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.18, clearcoat: 0.6 });
  const neonC = new THREE.MeshPhysicalMaterial({ color: 0x00e5ff, emissive: 0x00e5ff, emissiveIntensity: 1.5, clearcoat: 1.0 });
  const neonP = new THREE.MeshPhysicalMaterial({ color: 0xe879f9, emissive: 0xd946ef, emissiveIntensity: 1.4, clearcoat: 1.0 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.1 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };

  add(new THREE.CylinderGeometry(1.1, 0.9, 0.22, 8), hull, 0, 0.12, 0);
  if (id === 'sp_dyson') {
    add(new THREE.SphereGeometry(0.55, 18, 18), gold, 0, 1.35, 0).name = 'pulse';
    add(new THREE.TorusGeometry(1.1, 0.08, 10, 32), neonC, 0, 1.35, 0, Math.PI / 3).name = 'spinYFast';
    if (lvl >= 2) add(new THREE.TorusGeometry(1.32, 0.06, 10, 32), gold, 0, 1.35, 0, -Math.PI / 3).name = 'spinZ';
  } else if (id === 'sp_laser') {
    add(new THREE.CylinderGeometry(0.35, 0.65, 1.4, 10), hull, 0, 0.9, 0);
    add(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10), neonP, 0, 2.2, 0).name = 'pulse';
    add(new THREE.TorusGeometry(0.75, 0.06, 8, 24), neonC, 0, 1.5, 0, Math.PI / 2).name = 'spinY';
  } else if (id === 'sp_synth') {
    add(new THREE.OctahedronGeometry(0.65 + lvl * 0.08, 0), neonC, 0, 1.45, 0).name = 'spinYFast';
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; add(new THREE.BoxGeometry(0.24, 1.1, 0.24), hull, Math.cos(a) * 0.9, 0.8, Math.sin(a) * 0.9); }
  } else if (id === 'sp_warp') {
    add(new THREE.TorusGeometry(1.05, 0.22, 12, 28), hull, 0, 1.15, 0, Math.PI / 2).name = 'spinY';
    add(new THREE.SphereGeometry(0.45, 16, 16), neonP, 0, 1.15, 0).name = 'bob';
  } else if (id === 'sp_aegis') {
    add(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshBasicMaterial({ color: 0x00ff9d, wireframe: true }), 0, 1.3, 0).name = 'spinY';
    add(new THREE.OctahedronGeometry(0.42, 0), gold, 0, 1.3, 0).name = 'spinYFast';
  } else {
    add(new THREE.CylinderGeometry(0.7, 1.1, 1.9, 8), hull, 0, 1.1, 0);
    add(new THREE.TorusGeometry(1.35, 0.1, 10, 36), gold, 0, 1.9, 0, Math.PI / 2.2).name = 'spinYFast';
    add(new THREE.OctahedronGeometry(0.6, 0), neonC, 0, 2.75, 0).name = 'bob';
  }
  return g;
}

function buildMythicMonument(id, lvl, toonGrad, roofGoldTex) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.88, roughness: 0.15, clearcoat: 0.6 });
  const crysCol = id === 'm_dragon' ? 0xff2e63 : id === 'm_breaker' ? 0xff7b00 : id === 'm_astral' ? 0x00e5ff : id === 'm_chronos' ? 0xd946ef : 0x38bdf8;
  const crysMat = new THREE.MeshPhysicalMaterial({ color: crysCol, emissive: crysCol, emissiveIntensity: 1.1, metalness: 0.4, roughness: 0.08, clearcoat: 1.0 });
  const darkMarble = new THREE.MeshToonMaterial({ color: 0x1e1b4b, gradientMap: toonGrad });

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 0.34, 8), darkMarble); dais.position.y = 0.17;
  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.06, 8, 32), goldMat); trim.rotation.x = Math.PI / 2; trim.position.y = 0.34;
  g.add(dais, trim);
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.3 + lvl * 0.25, 8), goldMat); p.position.set(Math.cos(a) * 0.85, 0.85 + lvl * 0.12, Math.sin(a) * 0.85); g.add(p); }
  const roof = new THREE.Mesh(makeCurvedRoofGeo(1.42, 0.72), new THREE.MeshStandardMaterial({ map: roofGoldTex, color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.3, metalness: 0.7, roughness: 0.2 })); roof.position.y = 1.48 + lvl * 0.25; roof.rotation.y = Math.PI / 4; g.add(roof);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45 + lvl * 0.1, 0), crysMat); core.position.y = 1.15; core.name = 'spinY'; g.add(core);
  for (let r = 0; r < lvl; r++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9 + r * 0.28, 0.045, 10, 32), crysMat); ring.position.y = 2.45 + r * 0.35; ring.rotation.x = Math.PI / 3 * (r + 1); ring.name = 'spinY'; g.add(ring); }
  return g;
}
export function renderIslandView(container, onHudUpdate, onOpenCodex = null, initialMode = null) {
  disposeIsland(); container.innerHTML = '';
  if (initialMode) currentIsland = initialMode;
  const mode = currentIsland;
  const isCel = mode === 'celestial', isSov = mode === 'sovereign', isSpace = mode === 'space', isSak = mode === 'sakura';
  const sovUnlocked = isSovereignUnlocked(), spUnlocked = isSpaceUnlocked();

  const wrap = document.createElement('div');
  wrap.style.cssText = `position:relative;width:100%;height:100%;overflow:hidden;border-radius:10px;background:${isSpace ? '#030510' : isCel ? '#1e1044' : isSov ? '#064e3b' : '#00a8ff'};`;
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;'; wrap.appendChild(canvas);

  const topLeft = document.createElement('div'); topLeft.style.cssText = 'position:absolute;top:8px;left:8px;z-index:5;display:flex;flex-direction:column;gap:5px;max-width:74%;';
  const swRow = document.createElement('div'); swRow.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;';
  [
    ['sakura', '🌸 Sakura', true],
    ['celestial', '🌌 Celestial', true],
    ['sovereign', sovUnlocked ? '👑 Sovereign' : `🔒 Sovereign (${sakuraMaxedCount()}/20)`, sovUnlocked],
    ['space', spUnlocked ? '🚀 Space' : `🔒 Space (Port ${state.colony.spaceport || 0}/5)`, spUnlocked]
  ].forEach(([id, lbl, ok]) => {
    const b = document.createElement('button'); b.textContent = lbl;
    b.style.cssText = currentIsland === id
      ? 'padding:4px 7px;border-radius:8px;border:1px solid #fde047;background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;font-weight:900;font-size:10px;'
      : `padding:4px 7px;border-radius:8px;border:1px solid ${ok ? '#38bdf8' : '#475569'};background:rgba(15,23,42,0.88);color:${ok ? '#e2e8f0' : '#94a3b8'};font-weight:800;font-size:10px;`;
    b.addEventListener('click', () => {
      if (!ok) {
        showToast(id === 'sovereign' ? `Max all 20 Sakura buildings to Lv5 (${sakuraMaxedCount()}/20)!` : `Upgrade Colony Spaceport to Lv5 (${state.colony.spaceport || 0}/5)!`);
        return;
      }
      if (currentIsland !== id) { currentIsland = id; sfx.coin(); renderIslandView(container, onHudUpdate, onOpenCodex); }
    });
    swRow.appendChild(b);
  });
  const planetBtns = {};
  if (isSpace) {
    const war0 = getWarState();
    const jStat0 = getJointUnlockStatus();
    Object.values(PLANETS).forEach((pl) => {
      const pBtn = document.createElement('button');
      const under = !!war0.attacks[pl.id];
      pBtn.textContent = `${under ? '⚠️' : ''}${pl.icon} ${pl.name.split(' ')[0]}`;
      pBtn.style.cssText = under
        ? 'padding:4px 6px;border-radius:8px;border:1.5px solid #ff4d6d;background:rgba(159,18,57,0.92);color:#fff;font-weight:900;font-size:9.5px;'
        : `padding:4px 6px;border-radius:8px;border:1px solid ${pl.accent};background:rgba(15,23,42,0.92);color:${pl.accent};font-weight:900;font-size:9.5px;`;
      pBtn.addEventListener('click', () => { sfx.jackpot(); openPlanetPopup(pl.id); });
      swRow.appendChild(pBtn);
      planetBtns[pl.id] = { btn: pBtn, pl };
    });
    const jBtn = document.createElement('button');
    const jUnder = !!war0.attacks.concordia;
    jBtn.textContent = jStat0.unlocked ? `${jUnder ? '⚠️' : ''}🌟 Joint` : '🔒 🌟 Joint';
    jBtn.style.cssText = jUnder
      ? 'padding:4px 6px;border-radius:8px;border:1.5px solid #ff4d6d;background:rgba(159,18,57,0.92);color:#fff;font-weight:900;font-size:9.5px;'
      : jStat0.unlocked
      ? 'padding:4px 6px;border-radius:8px;border:1.5px solid #fde047;background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;font-weight:900;font-size:9.5px;'
      : 'padding:4px 6px;border-radius:8px;border:1px solid #475569;background:rgba(15,23,42,0.88);color:#94a3b8;font-weight:800;font-size:9.5px;';
    jBtn.addEventListener('click', () => { sfx.jackpot(); openPlanetPopup('concordia'); });
    swRow.appendChild(jBtn);
    planetBtns.concordia = { btn: jBtn, pl: JOINT_PLANET };
  }
  const badge = document.createElement('div'); badge.style.cssText = 'background:rgba(15,23,42,0.85);backdrop-filter:blur(6px);border:1px solid #38bdf8;border-radius:10px;padding:5px 9px;font-size:11px;font-weight:700;color:#f8fafc;pointer-events:none;line-height:1.35;';
  topLeft.append(swRow, badge); wrap.appendChild(topLeft);

  const ctrlBox = document.createElement('div'); ctrlBox.style.cssText = 'position:absolute;top:8px;right:8px;z-index:5;display:flex;gap:4px;';
  const mkBtn = (txt) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'min-width:30px;height:30px;padding:0 6px;border-radius:8px;border:1px solid #38bdf8;background:rgba(15,23,42,0.86);color:#fff;font-weight:800;font-size:13px;'; return b; };
  const skyBtn = mkBtn(isSpace ? '🪐' : isCel ? '🌌' : '☀️'), zIn = mkBtn('+'), zOut = mkBtn('−');
  ctrlBox.append(skyBtn, zIn, zOut); wrap.appendChild(ctrlBox);

  const toast = document.createElement('div'); toast.style.cssText = 'position:absolute;top:88px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(15,23,42,0.94);border:1px solid #fbbf24;color:#fde047;font-size:11.5px;font-weight:800;padding:6px 12px;border-radius:999px;display:none;white-space:nowrap;';
  wrap.appendChild(toast);
  let toastTimer = null;
  const showToast = (txt) => { toast.textContent = txt; toast.style.display = 'block'; clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 2800); };

  const bottomBar = document.createElement('div'); bottomBar.style.cssText = 'position:absolute;left:8px;right:8px;bottom:8px;z-index:5;display:flex;gap:6px;align-items:center;';
  const collectBtn = document.createElement('button'); collectBtn.className = 'act-btn';
  collectBtn.style.cssText = (isCel || isSpace) ? 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;' : 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#fde047,#f59e0b);color:#1c1003;';
  const menuBtn = document.createElement('button'); menuBtn.className = 'act-btn';
  menuBtn.style.cssText = isSpace ? 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#00e5ff,#6366f1);color:#030712;' : isSov ? 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#fde047,#10b981);color:#03150e;' : isCel ? 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#e879f9,#9333ea);color:#fff;' : 'flex:1;padding:10px 8px;font-size:12px;background:linear-gradient(180deg,#00ff9d,#10b981);color:#03150e;';
  menuBtn.textContent = isSpace ? '🚀 Orbital Structures (6)' : isSov ? '👑 Sovereign Isle (10)' : isCel ? '💎 Mythic Wonders (8)' : '🏗️ Build / Upgrade (20)';
  bottomBar.append(collectBtn, menuBtn); wrap.appendChild(bottomBar);

  const popCard = document.createElement('div'); popCard.style.cssText = 'position:absolute;left:10px;right:10px;bottom:58px;z-index:7;display:none;background:rgba(15,23,42,0.96);border:2px solid #fbbf24;border-radius:14px;padding:11px 12px;box-shadow:0 8px 24px rgba(0,0,0,0.7);';
  wrap.appendChild(popCard);

  const drawer = document.createElement('div'); drawer.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:70%;z-index:8;display:none;flex-direction:column;background:rgba(11,14,23,0.97);border-top:2px solid #38bdf8;border-radius:16px 16px 0 0;padding:10px;';
  const dHead = document.createElement('div'); dHead.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;';
  dHead.innerHTML = isSpace
    ? '<strong style="color:#00e5ff;font-size:14px;">🚀 Outer Space Sector (6 High-Yield Structures!)</strong>'
    : isSov ? '<strong style="color:#fde047;font-size:14px;">👑 Sovereign Isle (10 Luxury Buildings + 💎 Exchange!)</strong>'
    : isCel ? '<strong style="color:#e879f9;font-size:14px;">🌌 Celestial Wonders (Buy 💎200+ OR Free via Achievement!)</strong>'
    : '<strong style="color:#fde047;font-size:14px;">🌸 Sakura Colony Buildings (20 Unique Upgrades!)</strong>';
  const dClose = mkBtn('✕'); dClose.addEventListener('click', () => { drawer.style.display = 'none'; }); dHead.appendChild(dClose);
  const dList = document.createElement('div'); dList.style.cssText = 'display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex:1;padding-bottom:8px;';
  drawer.append(dHead, dList); wrap.appendChild(drawer);
  menuBtn.addEventListener('click', () => { popCard.style.display = 'none'; drawer.style.display = drawer.style.display === 'flex' ? 'none' : 'flex'; });
  container.appendChild(wrap);

  const toonGrad = makeToonGradient(), shojiTex = makeShojiTexture();
  const roofRedTex = makeRoofTileTexture('#e11d48'), roofBlueTex = makeRoofTileTexture('#1d4ed8'), roofGoldTex = makeRoofTileTexture('#d97706');
  const grassTex = makeGrassTexture(mode);

  const scene = new THREE.Scene();
  const skyModes = isSpace
    ? [{ icon: '🪐', top: '#02030a', mid: '#0b1026', bot: '#1e1b4b', fog: 0x050714, sunCol: 0x7dd3fc, sunInt: 2.2, hemiSky: 0x38bdf8, hemiGnd: 0x6d28d9, hemiInt: 1.1, winEm: 1.5 }]
    : isCel
    ? [{ icon: '🌌', top: '#090524', mid: '#3b0764', bot: '#0284c7', fog: 0x1e1b4b, sunCol: 0x7dd3fc, sunInt: 1.9, hemiSky: 0xe879f9, hemiGnd: 0x38bdf8, hemiInt: 1.2, winEm: 1.3 },
       { icon: '✨', top: '#1e1b4b', mid: '#7e22ce', bot: '#fde047', fog: 0x3b0764, sunCol: 0xfde047, sunInt: 2.1, hemiSky: 0xfef08a, hemiGnd: 0x6366f1, hemiInt: 1.25, winEm: 1.5 }]
    : isSov
    ? [{ icon: '👑', top: '#064e3b', mid: '#0d9488', bot: '#fde047', fog: 0x0f766e, sunCol: 0xfef9c3, sunInt: 2.1, hemiSky: 0xfef08a, hemiGnd: 0x10b981, hemiInt: 1.25, winEm: 0.9 },
       { icon: '🌙', top: '#042f2e', mid: '#134e4a', bot: '#312e81', fog: 0x0f172a, sunCol: 0x7dd3fc, sunInt: 1.3, hemiSky: 0x34d399, hemiGnd: 0x1e293b, hemiInt: 0.95, winEm: 1.6 }]
    : [{ icon: '☀️', top: '#0284c7', mid: '#38bdf8', bot: '#fef9c3', fog: 0x7dd3fc, sunCol: 0xffffff, sunInt: 2.0, hemiSky: 0xe0f2fe, hemiGnd: 0xfef08a, hemiInt: 1.22, winEm: 0.45 },
       { icon: '🌅', top: '#4c1d95', mid: '#ff5e7e', bot: '#fde047', fog: 0xffb3c6, sunCol: 0xffe4b5, sunInt: 1.75, hemiSky: 0xff8fa3, hemiGnd: 0x92400e, hemiInt: 0.98, winEm: 1.0 },
       { icon: '🌙', top: '#090d24', mid: '#1e1b4b', bot: '#312e81', fog: 0x1e1b4b, sunCol: 0xbae6fd, sunInt: 1.0, hemiSky: 0x6366f1, hemiGnd: 0x1e293b, hemiInt: 0.88, winEm: 1.7 }];
  let skyIdx = 0;
  const skyDomeMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide }); scene.add(new THREE.Mesh(new THREE.SphereGeometry(78, 28, 18), skyDomeMat));

  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 180);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.32; islandRenderer = renderer;

  const resize = () => { const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || 460; camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); renderer.setSize(w, h, false); };
  resize();

  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0xfef08a, 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(16, 24, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16; scene.add(sun);
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(2.8, 18, 18), new THREE.MeshBasicMaterial({ color: isSpace ? 0x38bdf8 : isCel ? 0xe879f9 : 0xfef08a })); sunOrb.position.set(24, 24, -36); scene.add(sunOrb);

  const clouds = [], asteroids = [];
  if (isSak || isSov) {
    for (let i = 0; i < 6; i++) { const cl = makeAnimeCloud(); cl.position.set(-28 + i * 11, 11 + (i % 3) * 2.5, -18 + (i % 2) * 26); scene.add(cl); clouds.push(cl); }
  }

  const windowMats = [];
  const applySky = () => {
    const s = skyModes[skyIdx]; skyBtn.textContent = s.icon;
    skyDomeMat.map = makeSkyDome(s.top, s.mid, s.bot); skyDomeMat.needsUpdate = true;
    scene.fog = new THREE.FogExp2(s.fog, isSpace ? 0.004 : 0.008); sun.color.setHex(s.sunCol); sun.intensity = s.sunInt;
    hemi.color.setHex(s.hemiSky); hemi.groundColor.setHex(s.hemiGnd); hemi.intensity = s.hemiInt;
    windowMats.forEach((m) => { m.emissiveIntensity = s.winEm; });
  };
  skyBtn.addEventListener('click', () => { skyIdx = (skyIdx + 1) % skyModes.length; applySky(); });

  let oceanPos = null, oceanBaseY = null, auroraRing = null, guildHall = null, sailBoat = null, planetMesh = null;
  const alienPlanets = [];

  if (isSpace) {
    // 3D OUTER SPACE ENVIRONMENT: Starfield, Orbital Deck, Giant Blue Planet below, Orbiting Asteroids!
    const starGeo = new THREE.BufferGeometry(), starPos = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) { starPos[i * 3] = (Math.random() - 0.5) * 110; starPos[i * 3 + 1] = (Math.random() - 0.5) * 70; starPos[i * 3 + 2] = (Math.random() - 0.5) * 110; }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.35 })));

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 8.2, 0.4, 24), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25, clearcoat: 0.5 }));
    deck.position.y = 0; scene.add(deck);
    auroraRing = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.16, 10, 64), new THREE.MeshBasicMaterial({ color: 0x00e5ff })); auroraRing.rotation.x = Math.PI / 2; scene.add(auroraRing);
    planetMesh = new THREE.Mesh(new THREE.SphereGeometry(14, 28, 20), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0c4a6e, emissiveIntensity: 0.5, roughness: 0.6 }));
    planetMesh.position.set(-14, -18, -16); scene.add(planetMesh);

    // 4 COLONIZABLE PLANETS + 5TH MASSIVE JOINT SUPER-PLANET (CONCORDIA PRIME!) IN OUTER SPACE
    const jUnl = getJointUnlockStatus().unlocked;
    const warInit = getWarState();
    [...Object.values(PLANETS), JOINT_PLANET].forEach((pl, idx) => {
      const pCanvas = document.createElement('canvas'); pCanvas.width = 256; pCanvas.height = 128;
      const pCtx = pCanvas.getContext('2d');
      pCtx.fillStyle = pl.spaceCol; pCtx.fillRect(0, 0, 256, 128);
      for (let i = 0; i < (pl.isJoint ? 95 : 65); i++) {
        pCtx.fillStyle = pl.spaceDots[i % pl.spaceDots.length];
        pCtx.beginPath(); pCtx.arc(Math.random() * 256, Math.random() * 128, 5 + Math.random() * 14, 0, Math.PI * 2); pCtx.fill();
      }
      const pTex = new THREE.CanvasTexture(pCanvas); pTex.colorSpace = THREE.SRGBColorSpace;
      const pg = new THREE.Group();
      pg.position.set(pl.spacePos[0], pl.spacePos[1], pl.spacePos[2]);
      const rad = pl.isJoint ? 3.7 : 2.45;
      const body = new THREE.Mesh(new THREE.SphereGeometry(rad, 24, 18), new THREE.MeshStandardMaterial({ map: pTex, emissive: pl.spaceRing, emissiveIntensity: pl.isJoint && !jUnl ? 0.1 : 0.32, roughness: 0.48 }));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rad + 1.0, pl.isJoint ? 0.18 : 0.13, 8, 42), new THREE.MeshBasicMaterial({ color: pl.spaceRing, transparent: true, opacity: pl.isJoint && !jUnl ? 0.35 : 0.88 }));
      ring.rotation.set(Math.PI / 2.5, 0.35 + idx * 0.4, 0);
      pg.add(body, ring);
      if (pl.isJoint) {
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(rad + 1.55, 0.12, 8, 42), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: jUnl ? 0.7 : 0.2 }));
        ring2.rotation.set(Math.PI / 2.1, -0.5, 0);
        pg.add(ring2);
        if (!jUnl) {
          const shield = new THREE.Mesh(new THREE.SphereGeometry(rad + 0.32, 16, 12), new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.32 }));
          pg.add(shield);
        }
      }
      const alertRing = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.65, 0.16, 8, 36), new THREE.MeshBasicMaterial({ color: 0xff1e42 }));
      alertRing.rotation.x = Math.PI / 2;
      alertRing.visible = !!warInit.attacks[pl.id];
      alertRing.name = 'alertRing';
      pg.add(alertRing);
      pg.userData = { type: 'alien_planet', planetId: pl.id, baseY: pl.spacePos[1], phase: idx * 1.4 };
      scene.add(pg);
      alienPlanets.push(pg);
    });

    const astMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    for (let i = 0; i < 16; i++) {
      const a = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + Math.random() * 0.5, 0), astMat);
      const ang = (i / 16) * Math.PI * 2, rad = 12.5 + Math.random() * 4;
      a.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 3, Math.sin(ang) * rad);
      scene.add(a); asteroids.push({ m: a, ang, rad, sp: 0.15 + Math.random() * 0.15 });
    }
  } else {
    const oceanGeo = new THREE.PlaneGeometry(120, 120, 44, 44); oceanGeo.rotateX(-Math.PI / 2);
    oceanPos = oceanGeo.attributes.position; oceanBaseY = new Float32Array(oceanPos.count);
    for (let i = 0; i < oceanPos.count; i++) oceanBaseY[i] = oceanPos.getY(i);
    const ocean = new THREE.Mesh(oceanGeo, new THREE.MeshPhysicalMaterial({ color: isCel ? 0x1e1b4b : isSov ? 0x0d9488 : 0x00a8ff, emissive: isCel ? 0x3b0764 : isSov ? 0x065f46 : 0x005599, emissiveIntensity: isCel ? 0.55 : 0.25, metalness: 0.35, roughness: 0.12, clearcoat: 0.9 }));
    ocean.position.y = isCel ? -2.4 : -0.18; ocean.receiveShadow = true; scene.add(ocean);

    const terrGeo = new THREE.PlaneGeometry(24, 24, 64, 64); terrGeo.rotateX(-Math.PI / 2);
    const tPos = terrGeo.attributes.position, colors = [];
    const cDeep = new THREE.Color(isCel ? 0x38bdf8 : isSov ? 0x10b981 : 0x00f5ff);
    const cSand = new THREE.Color(isCel ? 0xe879f9 : isSov ? 0xfde047 : 0xffe985);
    const cGrass = new THREE.Color(isCel ? 0x6366f1 : isSov ? 0x34d399 : 0xffffff);
    const cRock = new THREE.Color(isCel ? 0xfde047 : isSov ? 0xf59e0b : 0x94a3b8);
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i), z = tPos.getZ(i), h = islandHeight(x, z, mode); tPos.setY(i, h);
      const col = h < -0.15 ? cDeep : h < 0.42 ? cSand : h < 1.3 ? cGrass : cRock; colors.push(col.r, col.g, col.b);
    }
    terrGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); terrGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(terrGeo, new THREE.MeshToonMaterial({ map: grassTex, vertexColors: true, gradientMap: toonGrad }));
    terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);

    if (isCel) {
      const under = new THREE.Mesh(new THREE.ConeGeometry(9.0, 6.5, 16), new THREE.MeshToonMaterial({ color: 0x1e1b4b, gradientMap: toonGrad })); under.rotation.x = Math.PI; under.position.y = -3.4; scene.add(under);
      auroraRing = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.14, 10, 64), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.75 })); auroraRing.rotation.x = Math.PI / 2.2; auroraRing.position.y = 1.6; scene.add(auroraRing);
    } else if (isSov) {
      auroraRing = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.12, 10, 64), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.6 })); auroraRing.rotation.x = Math.PI / 2; auroraRing.position.y = 0.25; scene.add(auroraRing);
    } else {
      const plaza = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.85, 0.08, 28), new THREE.MeshToonMaterial({ color: 0xe7e5e4, gradientMap: toonGrad })); plaza.position.set(0, islandHeight(0, 0) + 0.02, 0.4); scene.add(plaza);
      const foam = new THREE.Mesh(new THREE.RingGeometry(9.2, 10.6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); foam.position.y = -0.12; scene.add(foam);

      guildHall = new THREE.Group();
      const vx = 1.85, vz = 0.75, vy = islandHeight(vx, vz, 'sakura');
      guildHall.position.set(vx, vy, vz);
      const vBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.28, 0.24, 18), new THREE.MeshToonMaterial({ color: 0xe0e7ff, gradientMap: toonGrad })); vBase.position.y = 0.06;
      const vWall = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.96, 1.04), new THREE.MeshToonMaterial({ color: 0x6d28d9, gradientMap: toonGrad })); vWall.position.y = 0.64; vWall.castShadow = true;
      const vRoof = new THREE.Mesh(makeCurvedRoofGeo(1.2, 0.56), new THREE.MeshToonMaterial({ color: 0xf59e0b, gradientMap: toonGrad })); vRoof.position.y = 1.12; vRoof.rotation.y = Math.PI / 4;
      const vDoor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.54, 0.06), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xffbe0b, emissiveIntensity: 0.85 })); vDoor.position.set(0, 0.44, 0.53);
      const vCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0xe879f9, emissiveIntensity: 1.45, clearcoat: 1.0 })); vCrest.position.y = 2.08; vCrest.name = 'spinY';
      guildHall.add(vBase, vWall, vRoof, vDoor, vCrest);
      guildHall.userData = { type: 'guild_hall' };
      scene.add(guildHall);

      const torii = makeToriiGate(toonGrad); torii.position.set(6.4, islandHeight(6.4, 2.8) - 0.04, 2.8); torii.rotation.y = Math.PI / 2; scene.add(torii);
      const dock = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 0.96), new THREE.MeshToonMaterial({ color: 0xb45309, gradientMap: toonGrad })); dock.position.set(9.5, 0.16, 2.2); dock.castShadow = true; scene.add(dock);
      sailBoat = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 0.56), new THREE.MeshToonMaterial({ color: 0x92400e, gradientMap: toonGrad }));
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.25, 8), new THREE.MeshToonMaterial({ color: 0xfef3c7, gradientMap: toonGrad })); mast.position.y = 0.65;
      const sail = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 3), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonGrad })); sail.position.set(0.12, 0.72, 0); sail.scale.set(0.18, 1, 1);
      sailBoat.add(hull, mast, sail); sailBoat.position.set(12.2, 0.05, 4.2); scene.add(sailBoat);
      const waterfall = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.85), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.88 })); waterfall.position.set(1.6, 1.55, -5.8); waterfall.rotation.x = -0.35; scene.add(waterfall);
    }
  }

  const swayObjects = [];
  if (!isSpace) {
    [[-7.8,2.2,1.15],[-6.8,-5.6,1.05],[7.5,-2.5,1.2],[5.8,6.2,1.0],[-1.5,7.6,1.1],[8.2,0.4,0.95],[-8.0,-0.5,1.1],[-2.5,-6.8,1.0]].forEach(([px, pz, sc]) => {
      const tree = makeSakuraTree(toonGrad, sc, mode); tree.position.set(px, islandHeight(px, pz, mode) - 0.05, pz); tree.rotation.y = Math.random() * Math.PI * 2; scene.add(tree);
      const cr = tree.getObjectByName('sway'); if (cr) swayObjects.push(cr);
    });
  }

  const petals = [], petalGeo = new THREE.PlaneGeometry(0.15, 0.11);
  const petalMat = new THREE.MeshBasicMaterial({ color: isSpace ? 0x00e5ff : isCel ? 0x38bdf8 : isSov ? 0xfde047 : 0xffb3d9, side: THREE.DoubleSide });
  for (let i = 0; i < 48; i++) { const p = new THREE.Mesh(petalGeo, petalMat); p.position.set((Math.random() - 0.5) * 18, 1 + Math.random() * 6, (Math.random() - 0.5) * 18); scene.add(p); petals.push({ m: p, sp: 0.015 + Math.random() * 0.015 }); }

  const chestGroup = new THREE.Group();
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.46), new THREE.MeshToonMaterial({ color: 0xb45309, gradientMap: toonGrad })); chestBox.position.y = 0.22;
  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.11, 0.48), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.85, metalness: 0.8 })); chestTrim.position.y = 0.36;
  chestGroup.add(chestBox, chestTrim); chestGroup.userData = { type: 'chest' };
  const placeChest = () => { const ang = Math.random() * Math.PI * 2, r = 8.4, cx = Math.cos(ang) * r, cz = Math.sin(ang) * r; chestGroup.position.set(cx, islandHeight(cx, cz, 'sakura'), cz); chestGroup.visible = isSak; };
  placeChest(); scene.add(chestGroup);

  const fxParts = [], pGeo = new THREE.OctahedronGeometry(0.14, 0);
  const burst3D = (x, y, z, hex = 0xfde047, count = 20) => {
    const pMat = new THREE.MeshBasicMaterial({ color: hex });
    for (let i = 0; i < count; i++) { const m = new THREE.Mesh(pGeo, pMat); m.position.set(x, y + 0.5, z); scene.add(m); fxParts.push({ m, vx: (Math.random() - 0.5) * 0.15, vy: 0.12 + Math.random() * 0.13, vz: (Math.random() - 0.5) * 0.15, life: 45 }); }
  };

  const buildingsGroup = new THREE.Group(); scene.add(buildingsGroup);
  let clickTargets = [];

  const addEmptyPad = (bx, by, bz, ringCol, type, id) => {
    const pad = new THREE.Group(); pad.position.set(bx, by + 0.06, bz);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.12, 12), new THREE.MeshToonMaterial({ color: 0x1e293b, gradientMap: toonGrad }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.7, 22).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.95, side: THREE.DoubleSide })); ring.position.y = 0.08;
    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ color: ringCol, emissive: ringCol, emissiveIntensity: 1.0 })); marker.position.y = 0.55; marker.name = 'spinY';
    pad.add(disc, ring, marker); pad.userData = { type, id }; buildingsGroup.add(pad); clickTargets.push(pad);
  };

  const syncBuildings = () => {
    while (buildingsGroup.children.length) buildingsGroup.remove(buildingsGroup.children[0]);
    windowMats.length = 0; clickTargets = isSak ? (guildHall ? [chestGroup, guildHall] : [chestGroup]) : (isSpace ? [...alienPlanets] : []);
    if (isSpace) {
      for (const b of SPACE_BUILDINGS) {
        const [bx, bz] = b.pos, lvl = state.space[b.id] || 0;
        if (lvl > 0) { const mesh = buildSpaceStructure(b.id, lvl); mesh.position.set(bx, 0.2, bz); mesh.userData = { type: 'space', id: b.id }; buildingsGroup.add(mesh); clickTargets.push(mesh); }
        else addEmptyPad(bx, 0.2, bz, 0x00e5ff, 'space', b.id);
      }
    } else if (isSov) {
      for (const b of SOVEREIGN_BUILDINGS) {
        const [bx, bz] = b.pos, by = islandHeight(bx, bz, 'sovereign'), lvl = state.sovereign[b.id] || 0;
        if (lvl > 0) { const mesh = buildSovereignStructure(b.id, lvl, toonGrad, roofGoldTex); mesh.position.set(bx, by, bz); mesh.userData = { type: 'sovereign', id: b.id }; buildingsGroup.add(mesh); clickTargets.push(mesh); }
        else addEmptyPad(bx, by, bz, state.gold >= sovereignBuildingCost(b) ? 0x00ff9d : 0xfde047, 'sovereign', b.id);
      }
    } else if (isCel) {
      for (const b of MYTHIC_BUILDINGS) {
        const [bx, bz] = b.pos, by = islandHeight(bx, bz, 'celestial'), lvl = state.mythic[b.id] || 0, unlocked = isMythicUnlocked(b);
        if (lvl > 0) { const mesh = buildMythicMonument(b.id, lvl, toonGrad, roofGoldTex); mesh.position.set(bx, by, bz); mesh.userData = { type: 'mythic', id: b.id }; buildingsGroup.add(mesh); clickTargets.push(mesh); }
        else addEmptyPad(bx, by, bz, unlocked ? 0x00ff9d : 0x38bdf8, 'mythic', b.id);
      }
    } else {
      for (const b of COLONY_BUILDINGS) {
        const [bx, bz] = b.pos, by = islandHeight(bx, bz, 'sakura'), lvl = state.colony[b.id] || 0;
        if (lvl > 0) { const mesh = buildAnimeStructure(b.id, lvl, toonGrad, shojiTex, roofRedTex, roofBlueTex, roofGoldTex, windowMats); mesh.position.set(bx, by, bz); mesh.userData = { type: 'building', id: b.id }; buildingsGroup.add(mesh); clickTargets.push(mesh); }
        else addEmptyPad(bx, by, bz, state.gold >= colonyBuildingCost(b) ? 0x00ff9d : 0xfde047, 'building', b.id);
      }
    }
    applySky();
  };

  let camTargetX = 0, camTargetZ = 0, desiredTargetX = 0, desiredTargetZ = 0;

  const openSovereignPopup = (id) => {
    const b = SOVEREIGN_BUILDINGS.find((x) => x.id === id); if (!b) return;
    drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45;
    const lvl = state.sovereign[b.id] || 0, maxed = lvl >= 5, cost = sovereignBuildingCost(b);
    popCard.innerHTML = ''; popCard.style.display = 'block';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    const info = document.createElement('div');
    info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#fde047;">${b.name} <span style="font-size:11px;color:#00ff9d;">${lvl === 0 ? 'Unbuilt' : `Lv ${lvl}/5`}</span></div><div class="sub" style="color:#00ff9d;">✨ ${b.perk}</div><div class="sub" style="color:#38bdf8;">🏛️ Unique Asset: ${b.unlockAsset}</div>`;
    const closeX = mkBtn('✕'); closeX.addEventListener('click', () => { popCard.style.display = 'none'; desiredTargetX = 0; desiredTargetZ = 0; }); row.append(info, closeX);
    const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:6px;margin-top:8px;';
    const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.style.cssText = 'flex:1;padding:10px;';
    gBtn.textContent = maxed ? 'MAX SOVEREIGN LV ✓' : `${lvl === 0 ? 'Build' : `Upgrade Lv ${lvl + 1}`} · ${cost.toLocaleString()}g`;
    gBtn.disabled = maxed || state.gold < cost;
    gBtn.addEventListener('click', () => {
      const res = buySovereignBuilding(b.id);
      if (res === 'built' || res === 'upgraded') { sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'sovereign'), b.pos[1], 0xfde047, 30); syncBuildings(); refreshUI(); onHudUpdate(); openSovereignPopup(b.id); showToast(`👑 ${b.name} Lv ${state.sovereign[b.id]}!`); }
    });
    btnRow.appendChild(gBtn);
    popCard.append(row, btnRow);

    // LIVE GOLD -> 💎 DIAMOND EXCHANGE TERMINAL inside Imperial Diamond Exchange!
    if (b.id === 's_exchange' && lvl > 0) {
      const rate = goldPerDiamondRate();
      const exBox = document.createElement('div'); exBox.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid #334155;display:flex;flex-direction:column;gap:6px;';
      exBox.innerHTML = `<div style="font-size:12px;font-weight:900;color:#38bdf8;">💎 Gold → Diamond Exchange (Rate: ${rate.toLocaleString()}g = 1 💎)</div>`;
      const exRow = document.createElement('div'); exRow.style.cssText = 'display:flex;gap:6px;';
      [1, 10, 50].forEach((amt) => {
        const tb = document.createElement('button'); tb.className = 'act-btn';
        tb.style.cssText = 'flex:1;padding:8px 4px;font-size:11px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;';
        tb.textContent = `+${amt} 💎 (${(rate * amt).toLocaleString()}g)`;
        tb.disabled = state.gold < rate * amt;
        tb.addEventListener('click', () => { if (tradeGoldForDiamonds(amt)) { sfx.jackpot(); onHudUpdate(); openSovereignPopup(b.id); showToast(`💎 Traded for +${amt} Diamonds!`); } });
        exRow.appendChild(tb);
      });
      exBox.appendChild(exRow); popCard.appendChild(exBox);
    }
  };

  const openPlanetPopup = (planetId = 'xylar') => {
    const pl = ALL_PLANETS[planetId] || PLANETS.xylar;
    drawer.style.display = 'none';
    const ps = getPlanetSummary(pl.id);
    popCard.innerHTML = ''; popCard.style.display = 'block';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    const info = document.createElement('div');
    const closeX = mkBtn('✕'); closeX.addEventListener('click', () => { popCard.style.display = 'none'; });

    if (pl.isJoint) {
      const js = getJointUnlockStatus();
      const war = getWarState();
      if (!js.unlocked) {
        const listHtml = js.planets.map((x) => `<div style="font-size:11px;color:${x.ready ? '#34d399' : '#fb7185'};">${x.ready ? '✅' : '🔒'} ${x.icon} ${x.name}: ${x.builtCount}/${x.totalStructures} structs · Core Lv ${x.coreLevel}/5 · ${x.totalUnits}/10 units</div>`).join('');
        info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#fde047;">🔒 🌟 ${pl.name} — Grand Joint Super-Planet</div><div class="sub" style="color:#e2e8f0;">Fully build (23/23 + Lv 5 Core) & populate (10+ units) all 4 planets to unlock this massive 4-biome world and launch assaults on the <strong>${EMPIRE_NAME}</strong>!</div><div style="margin-top:6px;">${listHtml}</div>`;
        row.append(info, closeX);
        popCard.append(row);
        return;
      }
      info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#fde047;">${ps.underAttack ? '⚠️ ' : ''}🌟 ${pl.name} <span style="font-size:11px;color:#38bdf8;">${ps.colonized ? `Citadel Lv ${ps.coreLevel}/6` : 'Grand 4-Race Super-World'}</span></div><div class="sub" style="color:#e2e8f0;">Massive 4-biome joint planet (30 structures, 10 allied units) — attack the <strong>${EMPIRE_NAME}</strong> directly! (${Math.min(war.empireStage || 0, 6)}/6 Strongholds Conquered)</div><div class="sub" style="color:#38bdf8;">${ps.colonized ? `Structs: ${ps.builtCount}/${ps.totalStructures} · Forces: ${ps.totalUnits} · ⚔️${ps.atk} 🛡️${ps.def}` : 'All 4 worlds united! Ready to land.'}</div>`;
    } else {
      info.innerHTML = `<div style="font-size:14px;font-weight:900;color:${pl.accent};">${ps.underAttack ? '⚠️ UNDER ATTACK · ' : ''}${pl.icon} ${pl.name} <span style="font-size:11px;color:#fde047;">${ps.colonized ? `Core Lv ${ps.coreLevel}/5` : pl.race}</span></div><div class="sub" style="color:#e2e8f0;">Build 23 ordered ${pl.race} structures, train ${pl.unitWord} (ATK/DEF), and defend against the <strong>${EMPIRE_NAME}</strong>!</div><div class="sub" style="color:#38bdf8;">${ps.colonized ? `Structs: ${ps.builtCount}/${ps.totalStructures} · ${pl.unitWord}: ${ps.totalUnits} · ⚔️${ps.atk} 🛡️${ps.def} · 🪵${ps.wood} 🪨${ps.stone}` : 'Separate real-time planet colony experience.'}</div>`;
    }
    row.append(info, closeX);
    const goBtn = document.createElement('button'); goBtn.className = 'act-btn';
    goBtn.style.cssText = ps.underAttack
      ? 'width:100%;margin-top:9px;padding:11px;font-size:13px;background:linear-gradient(180deg,#ff4d6d,#be123c);color:#fff;'
      : `width:100%;margin-top:9px;padding:11px;font-size:13px;background:linear-gradient(180deg,${pl.accent},#0f766e);color:#03150e;`;
    goBtn.textContent = ps.underAttack ? `⚠️ DEFEND ${pl.name.toUpperCase()} NOW!` : (ps.colonized ? `${pl.icon} Enter ${pl.name} Colony` : `🚀 Land & Colonize ${pl.name}!`);
    goBtn.addEventListener('click', () => {
      sfx.jackpot();
      disposeIsland();
      openHivePlanet(container, () => renderIslandView(container, onHudUpdate, onOpenCodex, 'space'), pl.id, (g, d) => {
        if (g) addGold(g);
        if (d) { state.diamonds += d; saveState(); }
        onHudUpdate();
      });
    });
    popCard.append(row, goBtn);
  };

  const openSpacePopup = (id) => {
    const b = SPACE_BUILDINGS.find((x) => x.id === id); if (!b) return;
    drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45;
    const lvl = state.space[b.id] || 0, maxed = lvl >= 3, c = spaceBuildingCost(b);
    popCard.innerHTML = ''; popCard.style.display = 'block';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    const info = document.createElement('div');
    info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#00e5ff;">${b.name} <span style="font-size:11px;color:#fde047;">${lvl === 0 ? 'Orbital Slot' : `Lv ${lvl}/3`}</span></div><div class="sub" style="color:#00ff9d;">✨ ${b.perk}</div>`;
    const closeX = mkBtn('✕'); closeX.addEventListener('click', () => { popCard.style.display = 'none'; desiredTargetX = 0; desiredTargetZ = 0; }); row.append(info, closeX);
    const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:6px;margin-top:9px;';
    const doBuy = (useDia) => { const res = buySpaceBuilding(b.id, useDia); if (res === 'built' || res === 'upgraded') { sfx.jackpot(); burst3D(b.pos[0], 0.5, b.pos[1], 0x00e5ff, 30); syncBuildings(); refreshUI(); onHudUpdate(); openSpacePopup(b.id); showToast(`🚀 ${b.name} Lv ${state.space[b.id]} Online!`); } };
    const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.style.cssText = 'flex:1;padding:10px 6px;font-size:12px;';
    gBtn.textContent = maxed ? 'MAX ORBITAL LV ✓' : `${c.gold.toLocaleString()}g`; gBtn.disabled = maxed || state.gold < c.gold; gBtn.addEventListener('click', () => doBuy(false)); btnRow.appendChild(gBtn);
    if (!maxed) { const dBtn = document.createElement('button'); dBtn.className = 'act-btn'; dBtn.style.cssText = 'padding:10px 10px;font-size:12px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;'; dBtn.textContent = `💎 ${c.dia}`; dBtn.disabled = state.diamonds < c.dia; dBtn.addEventListener('click', () => doBuy(true)); btnRow.appendChild(dBtn); }
    popCard.append(row, btnRow);
  };

  const openMythicPopup = (id) => {
    const b = MYTHIC_BUILDINGS.find((x) => x.id === id); if (!b) return;
    drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45;
    const lvl = state.mythic[b.id] || 0, maxed = lvl >= 3, unlocked = isMythicUnlocked(b), curVal = state.stats[b.stat] || 0, pct = Math.min(100, Math.floor((curVal / b.target) * 100)), cost = mythicBuildingCost(b);
    popCard.innerHTML = ''; popCard.style.display = 'block';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    const info = document.createElement('div');
    info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#e879f9;">${b.name} <span style="font-size:11px;color:#38bdf8;">${lvl === 0 ? 'Buildable!' : `Lv ${lvl}/3`}</span></div><div class="sub" style="color:#00ff9d;">✨ ${b.perk}</div><div class="sub" style="color:${unlocked ? '#34d399' : '#fb7185'};">🏆 Free Lv 1 Achievement: <strong>${b.achLabel} (${curVal.toLocaleString()}/${b.target.toLocaleString()} · ${pct}%)</strong></div>`;
    const closeX = mkBtn('✕'); closeX.addEventListener('click', () => { popCard.style.display = 'none'; desiredTargetX = 0; desiredTargetZ = 0; }); row.append(info, closeX);
    const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:6px;margin-top:9px;';
    const dBtn = document.createElement('button'); dBtn.className = 'act-btn'; dBtn.style.cssText = 'flex:1;padding:10px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;';
    dBtn.textContent = maxed ? 'MAX MYTHIC LV ✓' : `${lvl === 0 ? 'Buy Now' : `Upgrade Lv ${lvl + 1}`} · 💎 ${cost}`; dBtn.disabled = maxed || state.diamonds < cost;
    dBtn.addEventListener('click', () => { const res = buyMythicBuilding(b.id, false); if (res === 'built' || res === 'upgraded') { sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'celestial'), b.pos[1], 0x00e5ff, 30); syncBuildings(); refreshUI(); onHudUpdate(); openMythicPopup(b.id); showToast(`🌌 ${b.name} Lv ${state.mythic[b.id]} Awakened!`); } });
    btnRow.appendChild(dBtn);
    if (lvl === 0 && unlocked) {
      const aBtn = document.createElement('button'); aBtn.className = 'act-btn'; aBtn.style.cssText = 'flex:1;padding:10px;background:linear-gradient(180deg,#00ff9d,#10b981);color:#03150e;';
      aBtn.textContent = '🏆 Claim FREE Lv 1!';
      aBtn.addEventListener('click', () => { if (buyMythicBuilding(b.id, true) === 'built') { sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'celestial'), b.pos[1], 0x00ff9d, 30); syncBuildings(); refreshUI(); onHudUpdate(); openMythicPopup(b.id); showToast(`🏆 Claimed ${b.name}!`); } });
      btnRow.appendChild(aBtn);
    }
    popCard.append(row, btnRow);
  };

  const openBuildingPopup = (id) => {
    const b = COLONY_BUILDINGS.find((x) => x.id === id); if (!b) return;
    drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45;
    const lvl = state.colony[b.id] || 0, maxed = lvl >= 5, cost = colonyBuildingCost(b), dCost = diamondCost(cost);
    popCard.innerHTML = ''; popCard.style.display = 'block';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;';
    const info = document.createElement('div');
    info.innerHTML = `<div style="font-size:14px;font-weight:900;color:#fde047;">${b.name} <span style="font-size:11px;color:#34d399;">${lvl === 0 ? 'Empty Plot' : `Lv ${lvl}/5`}</span></div><div class="sub" style="color:#38bdf8;">✨ ${b.perk}</div><div class="sub">+${b.gpm}g/min · +${b.pop} Pop</div>`;
    const closeX = mkBtn('✕'); closeX.addEventListener('click', () => { popCard.style.display = 'none'; desiredTargetX = 0; desiredTargetZ = 0; }); row.append(info, closeX);
    const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:6px;margin-top:9px;';
    const doBuy = (useDia) => {
      const res = buyColonyBuilding(b.id, useDia);
      if (res === 'built' || res === 'upgraded') {
        sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'sakura'), b.pos[1], useDia ? 0x00e5ff : 0xff85c0, 26);
        syncBuildings(); refreshUI(); onHudUpdate(); openBuildingPopup(b.id);
        if (b.id === 'spaceport' && state.colony.spaceport === 5) showToast('🚀 OUTER SPACE UNLOCKED! Tap 🚀 Space above!');
        else if (isSovereignUnlocked() && state.colony[b.id] === 5) showToast('👑 SOVEREIGN ISLE UNLOCKED! Tap 👑 Sovereign above!');
        else showToast(res === 'built' ? `🌸 Built ${b.name}!` : `⬆️ Upgraded ${b.name} to Lv ${state.colony[b.id]}!`);
      }
    };
    const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.style.cssText = 'flex:1;padding:10px 6px;font-size:12px;';
    gBtn.textContent = maxed ? 'MAX LEVEL ✓' : `${lvl === 0 ? 'Build' : `Lv ${lvl + 1}`} · ${cost.toLocaleString()}g`; gBtn.disabled = maxed || state.gold < cost; gBtn.addEventListener('click', () => doBuy(false)); btnRow.appendChild(gBtn);
    if (!maxed) { const dBtn = document.createElement('button'); dBtn.className = 'act-btn'; dBtn.style.cssText = 'padding:10px 10px;font-size:12px;background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;'; dBtn.textContent = `💎 ${dCost}`; dBtn.disabled = state.diamonds < dCost; dBtn.addEventListener('click', () => doBuy(true)); btnRow.appendChild(dBtn); }
    popCard.append(row, btnRow);
  };

  let yaw = 0.55, pitch = 0.54, dist = 18.5, dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0, movedPx = 0, pinchDist = 0;
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
  zIn.addEventListener('click', () => { dist = Math.max(9.5, dist - 2.5); });
  zOut.addEventListener('click', () => { dist = Math.min(29, dist + 2.5); });

  const handleTap = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1; pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickTargets, true);
    if (!hits.length) { popCard.style.display = 'none'; desiredTargetX = 0; desiredTargetZ = 0; return; }
    let obj = hits[0].object; while (obj && !obj.userData?.type) obj = obj.parent;
    if (obj?.userData?.type === 'guild_hall') { sfx.jackpot(); openGuildHallCutscene(onOpenCodex); }
    else if (obj?.userData?.type === 'chest' && chestGroup.visible) {
      const bonus = 50 + getColonySummary().built * 25, gotDia = Math.random() < 0.2 ? 1 : 0;
      addGold(bonus); if (gotDia) state.diamonds += gotDia; saveState(); sfx.jackpot();
      burst3D(chestGroup.position.x, chestGroup.position.y, chestGroup.position.z, gotDia ? 0x00e5ff : 0xfde047, 22); chestGroup.visible = false;
      showToast(gotDia ? `🎁 Beach Treasure! +${bonus}g & +1 💎!` : `🎁 Beach Treasure Found! +${bonus}g!`);
      refreshUI(); onHudUpdate(); setTimeout(() => { if (islandRenderer && currentIsland === 'sakura') placeChest(); }, 25000);
    } else if (obj?.userData?.type === 'building') { sfx.coin(); openBuildingPopup(obj.userData.id); }
    else if (obj?.userData?.type === 'mythic') { sfx.coin(); openMythicPopup(obj.userData.id); }
    else if (obj?.userData?.type === 'sovereign') { sfx.coin(); openSovereignPopup(obj.userData.id); }
    else if (obj?.userData?.type === 'space') { sfx.coin(); openSpacePopup(obj.userData.id); }
    else if (obj?.userData?.type === 'alien_planet') { sfx.jackpot(); openPlanetPopup(obj.userData.planetId); }
  };

  canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); dragging = false; } else if (e.touches[0]) { dragging = true; movedPx = 0; downX = lastX = e.touches[0].clientX; downY = lastY = e.touches[0].clientY; } }, { passive: true });
  canvas.addEventListener('touchmove', (e) => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinchDist > 0) dist = Math.max(9.5, Math.min(29, dist - (d - pinchDist) * 0.04)); pinchDist = d; } else if (dragging && e.touches[0]) { const x = e.touches[0].clientX, y = e.touches[0].clientY; movedPx += Math.hypot(x - lastX, y - lastY); yaw -= (x - lastX) * 0.009; pitch = Math.max(0.24, Math.min(1.12, pitch + (y - lastY) * 0.007)); lastX = x; lastY = y; } }, { passive: true });
  canvas.addEventListener('touchend', () => { if (dragging && movedPx < 10) handleTap(downX, downY); dragging = false; pinchDist = 0; });
  canvas.addEventListener('mousedown', (e) => { dragging = true; movedPx = 0; downX = lastX = e.clientX; downY = lastY = e.clientY; });
  window.addEventListener('mousemove', (e) => { if (!dragging) return; movedPx += Math.hypot(e.clientX - lastX, e.clientY - lastY); yaw -= (e.clientX - lastX) * 0.009; pitch = Math.max(0.24, Math.min(1.12, pitch + (e.clientY - lastY) * 0.007)); lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('mouseup', () => { if (dragging && movedPx < 8) handleTap(downX, downY); dragging = false; });

  const refreshUI = () => {
    dList.innerHTML = '';
    if (isSpace) {
      const spSum = getSpaceSummary(), pendDia = pendingMythicDiamonds();
      badge.innerHTML = `🚀 ${spSum.built}/${SPACE_BUILDINGS.length} Orbital · Tap any of the 4 Planets to Colonize!`;
      collectBtn.textContent = pendDia > 0 ? `💎 Collect +${pendDia} 💎` : '💎 Orbital Synthesizers Accruing...'; collectBtn.disabled = pendDia <= 0;
      for (const b of SPACE_BUILDINGS) {
        const lvl = state.space[b.id] || 0, maxed = lvl >= 3, c = spaceBuildingCost(b);
        const card = document.createElement('div'); card.className = 'card';
        const info = document.createElement('div');
        info.innerHTML = `<div><strong>${b.name}</strong> <span style="color:#00e5ff">${lvl ? `Lv ${lvl}/3` : 'Orbital'}</span></div><div class="sub" style="color:#00ff9d;">${b.perk}</div>`;
        const bWrap = document.createElement('div'); bWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex-shrink:0;';
        const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.textContent = maxed ? 'MAX ✓' : `${c.gold.toLocaleString()}g`; gBtn.disabled = maxed || state.gold < c.gold;
        gBtn.addEventListener('click', () => { if (buySpaceBuilding(b.id, false) !== 'need_gold') { sfx.jackpot(); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; showToast(`🚀 ${b.name} Online!`); } });
        bWrap.appendChild(gBtn);
        if (!maxed) { const dBtn = document.createElement('button'); dBtn.className = 'act-btn'; dBtn.style.cssText = 'background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;padding:5px 8px;font-size:11px;'; dBtn.textContent = `💎 ${c.dia}`; dBtn.disabled = state.diamonds < c.dia; dBtn.addEventListener('click', () => { if (buySpaceBuilding(b.id, true) !== 'need_diamonds') { sfx.jackpot(); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; showToast(`🚀 ${b.name} Online!`); } }); bWrap.appendChild(dBtn); }
        card.append(info, bWrap); dList.appendChild(card);
      }
    } else if (isSov) {
      const sSum = getSovereignSummary(), pending = pendingColonyGold();
      badge.innerHTML = `👑 ${sSum.built}/${SOVEREIGN_BUILDINGS.length} Built · Tap Exchange for Gold→💎!`;
      collectBtn.textContent = pending > 0 ? `💰 Collect +${pending.toLocaleString()}g` : '💰 Sovereign Treasury Accruing...'; collectBtn.disabled = pending <= 0;
      for (const b of SOVEREIGN_BUILDINGS) {
        const lvl = state.sovereign[b.id] || 0, maxed = lvl >= 5, cost = sovereignBuildingCost(b);
        const card = document.createElement('div'); card.className = 'card';
        const info = document.createElement('div');
        info.innerHTML = `<div><strong>${b.name}</strong> <span style="color:#fde047">${lvl ? `Lv ${lvl}/5` : 'Luxury'}</span></div><div class="sub" style="color:#00ff9d;">${b.perk}</div><div class="sub" style="color:#38bdf8;">${b.unlockAsset}</div>`;
        const bWrap = document.createElement('div'); bWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex-shrink:0;';
        const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.textContent = maxed ? 'MAX ✓' : `${cost.toLocaleString()}g`; gBtn.disabled = maxed || state.gold < cost;
        gBtn.addEventListener('click', () => { const res = buySovereignBuilding(b.id); if (res === 'built' || res === 'upgraded') { sfx.jackpot(); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; openSovereignPopup(b.id); } });
        bWrap.appendChild(gBtn);
        if (b.id === 's_exchange' && lvl > 0) {
          const exB = document.createElement('button'); exB.className = 'act-btn'; exB.style.cssText = 'background:#38bdf8;color:#031520;padding:5px 8px;font-size:11px;'; exB.textContent = '💎 Trade';
          exB.addEventListener('click', () => { drawer.style.display = 'none'; openSovereignPopup(b.id); }); bWrap.appendChild(exB);
        }
        card.append(info, bWrap); dList.appendChild(card);
      }
    } else if (isCel) {
      const mSum = getMythicSummary(), pendDia = pendingMythicDiamonds();
      badge.innerHTML = `🌌 ${mSum.built}/${MYTHIC_BUILDINGS.length} Wonders · 💎 ${mSum.diaPerHour}/hr`;
      collectBtn.textContent = pendDia > 0 ? `💎 Collect +${pendDia} 💎` : '💎 Astral Forge Accruing...'; collectBtn.disabled = pendDia <= 0;
      for (const b of MYTHIC_BUILDINGS) {
        const lvl = state.mythic[b.id] || 0, maxed = lvl >= 3, unlocked = isMythicUnlocked(b), curVal = state.stats[b.stat] || 0, pct = Math.min(100, Math.floor((curVal / b.target) * 100)), cost = mythicBuildingCost(b);
        const card = document.createElement('div'); card.className = 'card';
        const info = document.createElement('div');
        info.innerHTML = `<div><strong>${b.name}</strong> <span style="color:${lvl ? '#00ff9d' : '#38bdf8'}">${lvl ? `Lv ${lvl}/3` : `💎 ${cost} or 🏆`}</span></div><div class="sub" style="color:#00ff9d;">${b.perk}</div><div class="sub" style="color:${unlocked ? '#34d399' : '#f43f5e'};">🏆 ${b.achLabel} (${curVal.toLocaleString()}/${b.target.toLocaleString()} · ${pct}%)</div>`;
        const bWrap = document.createElement('div'); bWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex-shrink:0;';
        const btn = document.createElement('button'); btn.className = 'act-btn'; btn.style.cssText = 'background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;';
        btn.textContent = maxed ? 'MAX ✓' : `💎 ${cost}`; btn.disabled = maxed || state.diamonds < cost;
        btn.addEventListener('click', () => { const res = buyMythicBuilding(b.id, false); if (res === 'built' || res === 'upgraded') { sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'celestial'), b.pos[1], 0x00e5ff, 30); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45; showToast(`🌌 Built ${b.name} Lv ${state.mythic[b.id]}!`); } });
        bWrap.appendChild(btn);
        if (lvl === 0 && unlocked) {
          const ab = document.createElement('button'); ab.className = 'act-btn'; ab.style.cssText = 'background:#00ff9d;color:#03150e;padding:5px 8px;font-size:11px;';
          ab.textContent = '🏆 FREE'; ab.addEventListener('click', () => { if (buyMythicBuilding(b.id, true) === 'built') { sfx.jackpot(); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; showToast(`🏆 Claimed ${b.name}!`); } });
          bWrap.appendChild(ab);
        }
        card.append(info, bWrap); dList.appendChild(card);
      }
    } else {
      const sum = getColonySummary(), pending = pendingColonyGold();
      badge.innerHTML = `🌸 ${sum.built}/${COLONY_BUILDINGS.length} Built (${sakuraMaxedCount()}/20 Maxed) · 👑 Tap Guild Hall!`;
      collectBtn.textContent = pending > 0 ? `💰 Collect +${pending.toLocaleString()}g` : '💰 Colony Accruing...'; collectBtn.disabled = pending <= 0;
      for (const b of COLONY_BUILDINGS) {
        const lvl = state.colony[b.id] || 0, maxed = lvl >= 5, cost = colonyBuildingCost(b), dCost = diamondCost(cost);
        const card = document.createElement('div'); card.className = 'card';
        const info = document.createElement('div');
        info.innerHTML = `<div><strong>${b.name}</strong> <span style="color:${lvl ? '#34d399' : '#94a3b8'}">${lvl ? `Lv ${lvl}/5` : `[${b.cat}]`}</span></div><div class="sub" style="color:#38bdf8;">${b.perk}</div><div class="sub">+${b.gpm}g/m · +${b.pop} Pop</div>`;
        const bWrap = document.createElement('div'); bWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex-shrink:0;';
        const runBuy = (useDia) => { const res = buyColonyBuilding(b.id, useDia); if (res === 'built' || res === 'upgraded') { sfx.jackpot(); burst3D(b.pos[0], islandHeight(b.pos[0], b.pos[1], 'sakura'), b.pos[1], useDia ? 0x00e5ff : 0xff85c0, 26); syncBuildings(); refreshUI(); onHudUpdate(); drawer.style.display = 'none'; desiredTargetX = b.pos[0] * 0.45; desiredTargetZ = b.pos[1] * 0.45; showToast(res === 'built' ? `🌸 Built ${b.name}!` : `⬆️ Upgraded ${b.name} to Lv ${state.colony[b.id]}!`); } };
        const gBtn = document.createElement('button'); gBtn.className = 'act-btn'; gBtn.textContent = maxed ? 'MAX ✓' : `${cost.toLocaleString()}g`; gBtn.disabled = maxed || state.gold < cost; gBtn.addEventListener('click', () => runBuy(false)); bWrap.appendChild(gBtn);
        if (!maxed) { const dBtn = document.createElement('button'); dBtn.className = 'act-btn'; dBtn.style.cssText = 'background:linear-gradient(180deg,#38bdf8,#0284c7);color:#031520;padding:5px 8px;font-size:11px;'; dBtn.textContent = `💎 ${dCost}`; dBtn.disabled = state.diamonds < dCost; dBtn.addEventListener('click', () => runBuy(true)); bWrap.appendChild(dBtn); }
        card.append(info, bWrap); dList.appendChild(card);
      }
    }
  };

  collectBtn.addEventListener('click', () => {
    if (isCel || isSpace) { const got = collectMythicDiamonds(); if (got > 0) { sfx.jackpot(); burst3D(0, 2, 0, 0x00e5ff, 22); showToast(`💎 Collected +${got} Diamonds!`); refreshUI(); onHudUpdate(); } }
    else { const got = collectColonyGold(); if (got > 0) { sfx.coin(); burst3D(0, 1.5, 0, 0xfde047, 18); showToast(`💰 Collected +${got.toLocaleString()}g!`); refreshUI(); onHudUpdate(); } }
  });

  syncBuildings(); refreshUI();
  let lastSec = 0;
  function animate(now) {
    islandRaf = requestAnimationFrame(animate); const t = now * 0.001;
    if (!dragging && popCard.style.display === 'none') yaw += 0.0018;
    if (oceanPos) {
      for (let i = 0; i < oceanPos.count; i++) { const ox = oceanPos.getX(i), oz = oceanPos.getZ(i); oceanPos.setY(i, oceanBaseY[i] + Math.sin(ox * 0.28 + t * 1.8) * 0.1 + Math.cos(oz * 0.25 + t * 1.4) * 0.08); }
      oceanPos.needsUpdate = true;
    }
    clouds.forEach((cl) => { cl.position.x += 0.015; if (cl.position.x > 34) cl.position.x = -34; });
    asteroids.forEach((a) => { a.ang += a.sp * 0.01; a.m.position.x = Math.cos(a.ang) * a.rad; a.m.position.z = Math.sin(a.ang) * a.rad; a.m.rotation.x += 0.012; a.m.rotation.y += 0.015; });
    if (planetMesh) planetMesh.rotation.y = t * 0.06;
    alienPlanets.forEach((pg) => { pg.position.y = pg.userData.baseY + Math.sin(t * 1.3 + pg.userData.phase) * 0.3; pg.rotation.y = t * 0.18; });
    if (sailBoat) { sailBoat.position.y = 0.05 + Math.sin(t * 2.1) * 0.08; sailBoat.rotation.z = Math.sin(t * 1.7) * 0.06; }
    if (auroraRing) auroraRing.rotation.z = t * 0.22;
    if (guildHall) { const h = guildHall.getObjectByName('spinY'); if (h) h.rotation.y = t * 2.2; }
    swayObjects.forEach((cr, i) => { cr.rotation.z = Math.sin(t * 1.6 + i) * 0.07; });
    petals.forEach((p) => { p.m.position.x += p.sp; p.m.position.y += (isCel || isSpace) ? p.sp * 0.35 : -p.sp * 0.55; p.m.rotation.x += 0.04; p.m.rotation.y += 0.05; if (p.m.position.y < 0.2 || p.m.position.y > 9 || p.m.position.x > 11) p.m.position.set(-10 + Math.random() * 14, (isCel || isSpace) ? 0.8 : 5.5 + Math.random() * 2.5, (Math.random() - 0.5) * 16); });
    if (chestGroup.visible) chestGroup.rotation.y = t * 1.4;
    buildingsGroup.traverse((obj) => {
      if (obj.name === 'spinY') obj.rotation.y = t * 1.8;
      else if (obj.name === 'spinYFast') obj.rotation.y = t * 4.2;
      else if (obj.name === 'spinZ') obj.rotation.z = -t * 3.5;
      else if (obj.name === 'spinZFast') obj.rotation.z = -t * 6.5;
      else if (obj.name === 'spinX') obj.rotation.x = t * 8;
      else if (obj.name === 'pulse') obj.scale.setScalar(0.9 + Math.sin(t * 7) * 0.16);
      else if (obj.name === 'swing') obj.rotation.y = Math.sin(t * 2.8) * 0.45;
      else if (obj.name === 'bob') { if (obj.userData.baseY === undefined) obj.userData.baseY = obj.position.y; obj.position.y = obj.userData.baseY + Math.sin(t * 3.4) * 0.16; obj.rotation.y = t * 1.6; }
    });
    for (let i = fxParts.length - 1; i >= 0; i--) { const p = fxParts[i]; p.m.position.x += p.vx; p.m.position.y += p.vy; p.m.position.z += p.vz; p.vy -= 0.008; p.m.rotation.y += 0.2; if (--p.life <= 0) { scene.remove(p.m); fxParts.splice(i, 1); } }
    camTargetX += (desiredTargetX - camTargetX) * 0.08; camTargetZ += (desiredTargetZ - camTargetZ) * 0.08;
    camera.position.set(camTargetX + Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, camTargetZ + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(camTargetX, 0.9, camTargetZ); renderer.render(scene, camera);
    if (now - lastSec > 1000) {
      lastSec = now;
      if (isSpace) {
        const hitPid = tickGalacticWar();
        if (hitPid) {
          const hitP = ALL_PLANETS[hitPid];
          sfx.rockBreak();
          showToast(`⚠️ RED ALERT! ${EMPIRE_NAME} is attacking ${hitP?.name || hitPid}!`);
        }
        const curWar = getWarState();
        alienPlanets.forEach((pg) => {
          const ar = pg.getObjectByName('alertRing');
          if (ar) ar.visible = !!curWar.attacks[pg.userData.planetId];
        });
        Object.entries(planetBtns).forEach(([pid, obj]) => {
          const under = !!curWar.attacks[pid];
          if (pid === 'concordia') {
            const unl = getJointUnlockStatus().unlocked;
            obj.btn.textContent = unl ? `${under ? '⚠️' : ''}🌟 Joint` : '🔒 🌟 Joint';
          } else {
            obj.btn.textContent = `${under ? '⚠️' : ''}${obj.pl.icon} ${obj.pl.name.split(' ')[0]}`;
          }
          if (under) obj.btn.style.borderColor = '#ff4d6d';
        });
      }
      if (isCel || isSpace) { const pd = pendingMythicDiamonds(); collectBtn.textContent = pd > 0 ? `💎 Collect +${pd} 💎` : '💎 Accruing...'; collectBtn.disabled = pd <= 0; }
      else { const pending = pendingColonyGold(); collectBtn.textContent = pending > 0 ? `💰 Collect +${pending.toLocaleString()}g` : '💰 Colony Accruing...'; collectBtn.disabled = pending <= 0; }
    }
  }
  islandRaf = requestAnimationFrame(animate);
}
