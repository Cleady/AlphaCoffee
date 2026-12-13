// Alpha Coffee — module 3D dùng chung cho các mẫu.
// Nạp model GLB (đã nén Draco từ file FBX của Tripo), chuẩn hoá kích thước,
// và cung cấp shader đổi màu: hạt (nhân xanh → rang) và quả (tươi → phơi khô).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

/** Ảnh thật từ Pexels (giấy phép Pexels: dùng miễn phí, kể cả thương mại). */
export const photo = (id, w = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export function createRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

export function addEnvironment(renderer, scene, intensity = 1) {
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = intensity;
}

/** Giữ canvas đúng kích thước phần tử chứa. */
export function autoResize(renderer, camera, el = renderer.domElement, onFit) {
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    onFit?.(w, h);
  };
  new ResizeObserver(fit).observe(el);
  fit();
  return fit;
}

const draco = new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
const loader = new GLTFLoader().setDRACOLoader(draco);
const MODEL_BASE = new URL('../models/', import.meta.url).href;
const cache = {};

/**
 * Nạp model: 'coffee-tree' | 'coffee-cherry' | 'coffee-bean'.
 * Trả về { geometry, material, size } — geometry đã chuẩn hoá (cạnh lớn nhất = 1;
 * cây đặt gốc tại y = 0, quả và hạt đặt tâm tại gốc toạ độ).
 */
export function loadModel(name) {
  return (cache[name] ??= loader.loadAsync(MODEL_BASE + name + '.glb').then((g) => {
    let mesh;
    g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
    const geo = mesh.geometry.clone();
    geo.applyMatrix4(mesh.matrixWorld);
    geo.computeBoundingBox();
    const box = geo.boundingBox, size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const max = Math.max(size.x, size.y, size.z);
    geo.translate(-c.x, name === 'coffee-tree' ? -box.min.y : -c.y, -c.z);
    geo.scale(1 / max, 1 / max, 1 / max);
    geo.computeBoundingSphere();
    const material = mesh.material;
    material.metalness = 0; // model Tripo có kênh metallic nhiễu — hạt/quả/lá không phải kim loại
    return { geometry: geo, material, size: size.divideScalar(max) };
  }));
}

export const loadAll = () => Promise.all(['coffee-tree', 'coffee-cherry', 'coffee-bean'].map(loadModel))
  .then(([tree, cherry, bean]) => ({ tree, cherry, bean }));

/**
 * Shader rang cho hạt. uRoast: 0 = nhân xanh, 0.5 = vàng quế, 1 = rang vừa (màu gốc của model),
 * 1.5 = rang đậm. Trả về object uniform để điều khiển.
 */
export function roastable(material) {
  const u = { uRoast: { value: 1 } };
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uRoast = u.uRoast;
    sh.fragmentShader = 'uniform float uRoast;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        float lum = dot(diffuseColor.rgb, vec3(.299,.587,.114));
        vec3 rawC  = vec3(.25,.29,.14) * (.6 + lum * 2.6);
        vec3 cinC  = vec3(.42,.22,.075) * (.6 + lum * 2.4);
        vec3 medC  = diffuseColor.rgb;
        vec3 darkC = diffuseColor.rgb * vec3(.42,.36,.33);
        diffuseColor.rgb = uRoast < .5 ? mix(rawC, cinC, uRoast * 2.)
                         : uRoast < 1. ? mix(cinC, medC, (uRoast - .5) * 2.)
                         : mix(medC, darkC, clamp((uRoast - 1.) * 2., 0., 1.));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(.85, roughnessFactor, clamp(uRoast, 0., 1.));
        roughnessFactor = mix(roughnessFactor, roughnessFactor * .7, clamp((uRoast - 1.) * 2., 0., 1.));`);
  };
  material.customProgramCacheKey = () => 'roast';
  return u;
}

/** Shader phơi khô cho quả. uDry: 0 = quả tươi đỏ, 1 = quả khô nâu sẫm, nhăn mờ. */
export function dryable(material) {
  const u = { uDry: { value: 0 } };
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uDry = u.uDry;
    sh.fragmentShader = 'uniform float uDry;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        float l2 = dot(diffuseColor.rgb, vec3(.299,.587,.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075,.026,.018) * (.55 + l2 * 1.8), uDry);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, .9, uDry);`);
  };
  material.customProgramCacheKey = () => 'dry';
  return u;
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
