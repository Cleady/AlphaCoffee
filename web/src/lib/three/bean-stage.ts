// Viewer hạt cà phê 3D: một hạt lớn hoặc một đống hạt, đổi màu theo độ rang, kéo để xoay.
import { THREE, createRenderer, addEnvironment, observeSize, observeVisible, loadModel, roastable, disposeScene, lerp } from "./coffee3d";

export type BeanLayout = "pile" | "hero";

export class BeanStage {
  private disposed = false;
  private visible = true;
  private raf = 0;
  private cleanups: (() => void)[] = [];
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
  private group = new THREE.Group();
  private roastU = { uRoast: { value: 1 } };
  private target = 1;
  private shared = new Set<object>();
  private drag = false;
  private vy = 0;
  private lx = 0;

  constructor(private canvas: HTMLCanvasElement, private layout: BeanLayout, roast: number) {
    this.renderer = createRenderer(canvas);
    this.target = roast;
    this.roastU.uRoast.value = roast;
  }

  async init() {
    const bean = await loadModel("coffee-bean");
    if (this.disposed) return;
    this.shared.add(bean.geometry).add(bean.material);
    addEnvironment(this.renderer, this.scene, 0.8);
    const key = new THREE.DirectionalLight("#fff0d8", 2.6);
    key.position.set(-2, 3, 3);
    const rim = new THREE.DirectionalLight("#ffd9a8", 1.1);
    rim.position.set(3, -1, -2);
    this.scene.add(key, rim, this.group);

    const mat = bean.material.clone();
    this.roastU = roastable(mat, this.roastU.uRoast.value);
    const d = new THREE.Object3D();
    if (this.layout === "pile") {
      this.camera.position.set(0, 1.1, 3.3);
      this.camera.lookAt(0, -0.1, 0);
      const N = 26;
      const pile = new THREE.InstancedMesh(bean.geometry, mat, N);
      pile.frustumCulled = false;
      for (let i = 0; i < N; i++) {
        const a = i * 2.39996, rr = Math.sqrt(i / N) * 0.75;
        d.position.set(Math.cos(a) * rr, 0.42 - rr * 0.55 + (i % 3) * 0.03, Math.sin(a) * rr);
        d.rotation.set(1.2 + ((i * 7) % 5) * 0.3, i * 1.3, ((i * 3) % 4) * 0.4);
        d.scale.setScalar(i === 0 ? 0.42 : 0.3);
        d.updateMatrix();
        pile.setMatrixAt(i, d.matrix);
      }
      this.group.add(pile);
    } else {
      this.camera.position.set(0, 0, 3.5);
      const hero = new THREE.Mesh(bean.geometry, mat);
      hero.scale.setScalar(1.15);
      hero.rotation.x = 1.15;
      this.group.add(hero);
      for (const [x, y, z, sc, rx, ry] of [[-0.72, -0.5, -0.3, 0.38, 0.4, 2], [0.74, -0.46, -0.2, 0.34, 1.6, -1], [0.66, 0.56, -0.5, 0.3, 2.4, 1], [-0.68, 0.54, -0.6, 0.28, 0.9, -2]]) {
        const o = new THREE.Mesh(bean.geometry, mat);
        o.position.set(x, y, z);
        o.scale.setScalar(sc);
        o.rotation.set(rx, ry, 0);
        this.scene.add(o);
      }
    }

    const down = (e: PointerEvent) => { this.drag = true; this.lx = e.clientX; this.canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!this.drag) return; this.vy = (e.clientX - this.lx) * 0.01; this.lx = e.clientX; this.group.rotation.y += this.vy; };
    const up = () => { this.drag = false; };
    this.canvas.addEventListener("pointerdown", down);
    this.canvas.addEventListener("pointermove", move);
    this.canvas.addEventListener("pointerup", up);
    this.cleanups.push(
      () => { this.canvas.removeEventListener("pointerdown", down); this.canvas.removeEventListener("pointermove", move); this.canvas.removeEventListener("pointerup", up); },
      observeSize(this.renderer, this.camera, this.canvas),
      observeVisible(this.canvas, (v) => { this.visible = v; if (v) this.loop(); }),
    );
    this.loop();
  }

  setRoast(v: number) { this.target = v; }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    disposeScene(this.scene, this.shared);
    this.renderer.dispose();
  }

  private loop = () => {
    cancelAnimationFrame(this.raf);
    if (this.disposed || !this.visible) return;
    this.raf = requestAnimationFrame((t) => {
      this.roastU.uRoast.value = lerp(this.roastU.uRoast.value, this.target, 0.08);
      if (!this.drag) { this.vy *= 0.94; this.group.rotation.y += this.vy + 0.003; }
      if (this.layout === "hero") this.group.rotation.x = Math.sin(t / 1500) * 0.1;
      this.renderer.render(this.scene, this.camera);
      this.loop();
    });
  };
}
