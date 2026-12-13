// Module 3D dùng chung: nạp model GLB (nén Draco), môi trường ánh sáng,
// và shader đổi màu cho hạt (nhân xanh → rang).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export { THREE };

export type ModelName = "coffee-tree" | "coffee-cherry" | "coffee-bean";

export interface CoffeeModel {
  /** Đã chuẩn hoá: cạnh lớn nhất = 1; cây đặt gốc tại y = 0, quả/hạt đặt tâm tại gốc toạ độ. */
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
}

let loader: GLTFLoader | null = null;
function getLoader() {
  if (!loader) {
    const draco = new DRACOLoader().setDecoderPath("/draco/");
    loader = new GLTFLoader().setDRACOLoader(draco);
  }
  return loader;
}

const cache = new Map<ModelName, Promise<CoffeeModel>>();

export function loadModel(name: ModelName): Promise<CoffeeModel> {
  let p = cache.get(name);
  if (!p) {
    p = getLoader()
      .loadAsync(`/models/${name}.glb`)
      .then((gltf) => {
        let mesh: THREE.Mesh | undefined;
        gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse((o) => {
          if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
        });
        if (!mesh) throw new Error(`Model ${name} không có mesh`);
        const geo = mesh.geometry.clone();
        geo.applyMatrix4(mesh.matrixWorld);
        geo.computeBoundingBox();
        const box = geo.boundingBox!;
        const size = box.getSize(new THREE.Vector3());
        const c = box.getCenter(new THREE.Vector3());
        const max = Math.max(size.x, size.y, size.z);
        geo.translate(-c.x, name === "coffee-tree" ? -box.min.y : -c.y, -c.z);
        geo.scale(1 / max, 1 / max, 1 / max);
        geo.computeBoundingSphere();
        const material = mesh.material as THREE.MeshStandardMaterial;
        material.metalness = 0; // kênh metallic của Tripo bị nhiễu
        return { geometry: geo, material };
      });
    cache.set(name, p);
    p.catch(() => cache.delete(name));
  }
  return p;
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}

export function addEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, intensity = 1) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.environment = env;
  scene.environmentIntensity = intensity;
  return env;
}

/** Giữ canvas đúng kích thước phần tử chứa. Trả về hàm huỷ. */
export function observeSize(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  el: HTMLElement,
  onFit?: (w: number, h: number) => void,
) {
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    onFit?.(w, h);
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  fit();
  return () => ro.disconnect();
}

/** Gọi cb(true/false) khi phần tử vào/ra màn hình — để dừng vẽ khi không nhìn thấy. */
export function observeVisible(el: HTMLElement, cb: (visible: boolean) => void) {
  const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: "100px" });
  io.observe(el);
  return () => io.disconnect();
}

export interface RoastUniforms { uRoast: { value: number } }

/**
 * Shader rang cho hạt. uRoast: 0 = nhân xanh, 0.5 = vàng quế, 1 = rang vừa (màu gốc), 1.5 = rang đậm.
 */
export function roastable(material: THREE.MeshStandardMaterial, initial = 1): RoastUniforms {
  const u = { uRoast: { value: initial } };
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uRoast = u.uRoast;
    sh.fragmentShader =
      "uniform float uRoast;\n" +
      sh.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          float lum = dot(diffuseColor.rgb, vec3(.299,.587,.114));
          vec3 rawC  = vec3(.25,.29,.14) * (.6 + lum * 2.6);
          vec3 cinC  = vec3(.42,.22,.075) * (.6 + lum * 2.4);
          vec3 medC  = diffuseColor.rgb;
          vec3 darkC = diffuseColor.rgb * vec3(.42,.36,.33);
          diffuseColor.rgb = uRoast < .5 ? mix(rawC, cinC, uRoast * 2.)
                           : uRoast < 1. ? mix(cinC, medC, (uRoast - .5) * 2.)
                           : mix(medC, darkC, clamp((uRoast - 1.) * 2., 0., 1.));`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(.85, roughnessFactor, clamp(uRoast, 0., 1.));
          roughnessFactor = mix(roughnessFactor, roughnessFactor * .7, clamp((uRoast - 1.) * 2., 0., 1.));`,
        );
  };
  material.customProgramCacheKey = () => "roast";
  return u;
}

/** Giải phóng tài nguyên GPU của một scene (không đụng tới geometry/material dùng chung trong cache). */
export function disposeScene(scene: THREE.Scene, shared: Set<object>) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry && !shared.has(m.geometry)) m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    mats.forEach((mat) => { if (!shared.has(mat)) mat.dispose(); });
  });
  scene.environment?.dispose();
}

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
