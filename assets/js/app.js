// === index.html dan ajratildi (XOLERIC SEO) ===
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
  }
}

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ─── SCENE ───────────────────────────────────────────────
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(0, 0.15, 2.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.0;
controls.enablePan = false;
controls.minDistance = 1.6;
controls.maxDistance = 6;
controls.maxPolarAngle = Math.PI / 2;
controls.target.set(0, 0, 0);

// ─── TEXTURES ────────────────────────────────────────────
const loader = new THREE.TextureLoader();
const earthMap = loader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg');
const bumpMap = loader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/elev_bump_4k.jpg');
const cloudMap = loader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png');
const specMap = loader.load('https://raw.githubusercontent.com/turban/webgl-earth/master/images/water_4k.png');

// ─── EARTH ───────────────────────────────────────────────
const earthGeo = new THREE.SphereGeometry(0.6, 96, 96);
const earthMat = new THREE.MeshStandardMaterial({
  map: earthMap,
  bumpMap: bumpMap,
  bumpScale: 0.015,
  roughnessMap: specMap,
  roughness: 0.7,
  metalness: 0.05,
});
const earth = new THREE.Mesh(earthGeo, earthMat);
scene.add(earth);

// ─── CLOUDS ──────────────────────────────────────────────
const cloudGeo = new THREE.SphereGeometry(0.603, 64, 64);
const cloudMat = new THREE.MeshStandardMaterial({
  map: cloudMap,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
});
const clouds = new THREE.Mesh(cloudGeo, cloudMat);
scene.add(clouds);

// ─── ATMOSPHERE GLOW ─────────────────────────────────────
const glowGeo = new THREE.SphereGeometry(0.64, 64, 64);
const glowMat = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vec3 viewDir = normalize(-vPosition);
      float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
      rim = pow(rim, 3.0);
      vec3 color = mix(vec3(0.1, 0.3, 0.8), vec3(0.3, 0.6, 1.0), rim);
      gl_FragColor = vec4(color, rim * 0.6);
    }
  `,
  transparent: true,
  side: THREE.FrontSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const atmosphere = new THREE.Mesh(glowGeo, glowMat);
scene.add(atmosphere);

// ─── STARS ───────────────────────────────────────────────
const starCount = 8000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
for (let i = 0; i < starCount; i++) {
  const r = 30 + Math.random() * 70;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  starSizes[i] = 0.3 + Math.random() * 0.7;
}
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
starGeo.setAttribute('size', new THREE.Float32BufferAttribute(starSizes, 1));
const starMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.05,
  transparent: true,
  opacity: 0.8,
  sizeAttenuation: true,
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ─── TWINKLE STARS (brighter) ────────────────────────────
const tStarCount = 500;
const tStarGeo = new THREE.BufferGeometry();
const tStarPos = new Float32Array(tStarCount * 3);
const tStarSizes = new Float32Array(tStarCount);
const tStarPhases = new Float32Array(tStarCount);
for (let i = 0; i < tStarCount; i++) {
  const r = 15 + Math.random() * 50;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  tStarPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  tStarPos[i * 3 + 1] = r * Math.cos(phi);
  tStarPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  tStarSizes[i] = 0.5 + Math.random() * 1.0;
  tStarPhases[i] = Math.random() * Math.PI * 2;
}
tStarGeo.setAttribute('position', new THREE.Float32BufferAttribute(tStarPos, 3));
tStarGeo.setAttribute('size', new THREE.Float32BufferAttribute(tStarSizes, 1));
tStarGeo.setAttribute('phase', new THREE.Float32BufferAttribute(tStarPhases, 1));
const tStarMat = new THREE.PointsMaterial({
  color: 0xccddff,
  size: 0.08,
  transparent: true,
  opacity: 0.9,
  sizeAttenuation: true,
});
const tStars = new THREE.Points(tStarGeo, tStarMat);
scene.add(tStars);

// ─── LIGHTING ────────────────────────────────────────────
const sunLight = new THREE.DirectionalLight(0xffeedd, 1.6);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
fillLight.position.set(-3, -1, -2);
scene.add(fillLight);

const ambient = new THREE.AmbientLight(0x222244, 0.4);
scene.add(ambient);

// ─── RESIZE ──────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ─── ANIMATION ───────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  earth.rotation.y += 0.0008;
  clouds.rotation.y += 0.001;
  atmosphere.rotation.y += 0.0005;

  stars.rotation.y = t * 0.002;
  tStars.rotation.y = t * 0.003;

  controls.update();
  renderer.render(scene, camera);
}

animate();

// ─── LOADING ─────────────────────────────────────────────
setTimeout(() => {
  document.getElementById('loading').classList.add('hide');
}, 800);