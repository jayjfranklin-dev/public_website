/**
 * The 3D part of the shatter. Each shard is a real slab of glass (front face
 * shows the page, edges are glass-green), lit by an environment map so pieces
 * catch the light as they tumble. Pieces fall with gravity, spin, and drop away
 * from the viewer, revealing the site underneath the transparent canvas.
 */
import {
  CanvasTexture,
  EquirectangularReflectionMapping,
  ExtrudeGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  NoToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  type ExtrudeGeometryOptions,
} from "three";
import type { Piece, Pt } from "./glass";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Body = {
  mesh: Mesh;
  release: number;
  vel: Vector3;
  axis: Vector3;
  spin: number;
  tilt: Quaternion;
  done: boolean;
};

/**
 * A soft, low-contrast "room" for the glass to reflect: dark floor, pale sky,
 * a couple of diffuse window glows. Kept in normal brightness range so faces
 * only flash white at grazing angles, like real glass.
 */
function studioSky() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#c9d6ea");
  grad.addColorStop(0.45, "#7d8fb0");
  grad.addColorStop(0.55, "#2a3350");
  grad.addColorStop(1, "#0b0f1c");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  for (const [x, y, r, a] of [[130, 70, 60, 0.75], [360, 60, 80, 0.6], [470, 100, 40, 0.5]]) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(255,255,255,${a})`);
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(c);
  t.mapping = EquirectangularReflectionMapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

type Kit = {
  renderer: WebGLRenderer;
  scene: Scene;
  pmrem: PMREMGenerator;
  env: ReturnType<PMREMGenerator["fromScene"]>["texture"];
  faceMat: MeshPhysicalMaterial;
  edgeMat: MeshPhysicalMaterial;
};
let warmKit: Kit | null = null;

function makeKit(): Kit {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = NoToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = "glass-gl";

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(studioSky()).texture;
  scene.environment = env;

  // Face: shows the page exactly (emissive), plus real glass reflections on top.
  const faceMat = new MeshPhysicalMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: new CanvasTexture(document.createElement("canvas")),
    roughness: 0.03,
    metalness: 0,
    ior: 1.52,
    specularIntensity: 1,
    envMapIntensity: 0.75,
  });
  // Edges: the green tint you see on the cut edge of window glass.
  const edgeMat = new MeshPhysicalMaterial({
    color: 0x8fd4bf,
    emissive: 0x16352d,
    roughness: 0.12,
    metalness: 0,
    envMapIntensity: 1.2,
    transparent: true,
    opacity: 0.92,
  });
  return { renderer, scene, pmrem, env, faceMat, edgeMat };
}

/**
 * Build the renderer, lighting and shaders ahead of time (while the visitor is
 * still reading), so the first frame after the click doesn't stall on shader compiles.
 */
export function warmUp() {
  if (warmKit || !webglAvailable()) return;
  const kit = makeKit();
  const dummy = new Mesh(new ExtrudeGeometry(new Shape([new Vector2(0, 0), new Vector2(1, 0), new Vector2(0, 1)]), { depth: 1, bevelEnabled: false }), [kit.faceMat, kit.edgeMat]);
  kit.scene.add(dummy);
  const cam = new PerspectiveCamera(30, 1, 0.1, 10);
  cam.position.z = 3;
  kit.renderer.setSize(1, 1);
  kit.renderer.compile(kit.scene, cam);
  kit.renderer.render(kit.scene, cam);
  kit.scene.remove(dummy);
  dummy.geometry.dispose();
  warmKit = kit;
}

export function runGlass(opts: {
  parent: HTMLElement;
  page: HTMLCanvasElement;
  pieces: Piece[];
  impact: Pt;
  w: number;
  h: number;
  /** Called once the shards are on screen, so the live page can be hidden. */
  onShown: () => void;
  /** Called when the first pieces start to move. */
  onRelease: () => void;
}): Promise<void> {
  const { parent, page, pieces, impact, w, h } = opts;
  const kit = warmKit ?? makeKit();
  warmKit = null;
  const { renderer, scene, pmrem, env, faceMat, edgeMat } = kit;
  renderer.setSize(w, h);
  parent.appendChild(renderer.domElement);

  const fov = 32;
  const camZ = h / 2 / Math.tan((fov * Math.PI) / 360);
  const camera = new PerspectiveCamera(fov, w / h, 10, camZ * 8);
  camera.position.set(0, 0, camZ);

  const tex = new CanvasTexture(page);
  tex.colorSpace = SRGBColorSpace;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  faceMat.emissiveMap?.dispose();
  faceMat.emissiveMap = tex;

  const thickness = 5;
  const bodies: Body[] = pieces.map((p) => {
    const cx = p.poly.reduce((t, q) => t + q.x, 0) / p.poly.length;
    const cy = p.poly.reduce((t, q) => t + q.y, 0) / p.poly.length;
    const shape = new Shape(p.poly.map((q) => new Vector2(q.x - cx, cy - q.y)));
    const uv = {
      generateTopUV(_g: unknown, v: number[], a: number, b: number, c: number) {
        const f = (i: number) => new Vector2((v[i * 3] + cx) / w, 1 - (cy - v[i * 3 + 1]) / h);
        return [f(a), f(b), f(c)];
      },
      generateSideWallUV() {
        return [new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, 1), new Vector2(0, 1)];
      },
    };
    const geo = new ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
      UVGenerator: uv as unknown as ExtrudeGeometryOptions["UVGenerator"],
    });
    geo.translate(0, 0, -thickness);
    const mesh = new Mesh(geo, [faceMat, edgeMat]);
    mesh.position.set(cx - w / 2, h / 2 - cy, 0);
    scene.add(mesh);

    // Impact energy: pieces near the hit are thrown hardest, outward and away from the viewer.
    const dx = cx - impact.x, dy = cy - impact.y;
    const d = Math.hypot(dx, dy) || 1;
    const energy = Math.max(0, 1 - d / 650);
    const burst = (90 + 900 * energy * energy) * rand(0.6, 1.15);
    const sizeK = Math.min(1, Math.sqrt(polyArea(p.poly)) / 260); // big slabs spin slower
    return {
      mesh,
      release: 40 + d * 0.32 * rand(0.75, 1.25) + (p.ring >= 3 ? rand(0, 220) : 0),
      vel: new Vector3((dx / d) * burst, -(dy / d) * burst * 0.7 + rand(0, 120), -rand(120, 520) - 700 * energy),
      axis: new Vector3(rand(-1, 1), rand(-1, 1), rand(-0.4, 0.4)).normalize(),
      spin: rand(1.5, 5) * (1.6 - sizeK) + energy * 6,
      tilt: new Quaternion().setFromAxisAngle(new Vector3(rand(-1, 1), rand(-1, 1), 0).normalize(), rand(0.004, 0.016)),
      done: false,
    };
  });

  const g = 3400; // px/s², tuned so a screen-height fall takes about 0.8 s
  const q = new Quaternion();
  return new Promise((resolve) => {
    let start = 0, last = 0, released = false, shown = false;
    const frame = (now: number) => {
      if (!start) start = last = now;
      const t = now - start;
      const dt = Math.min(0.07, (now - last) / 1000);
      last = now;
      let alive = 0;
      for (const b of bodies) {
        if (b.done) continue;
        alive++;
        const m = b.mesh;
        if (t < b.release) {
          // Cracked but still in the frame: each piece settles at a slightly different angle.
          const k = Math.min(1, t / 90);
          m.quaternion.identity().slerp(b.tilt, k);
          continue;
        }
        if (!released) {
          released = true;
          opts.onRelease();
        }
        b.vel.y -= g * dt;
        b.vel.multiplyScalar(1 - 0.25 * dt);
        m.position.addScaledVector(b.vel, dt);
        m.quaternion.premultiply(q.setFromAxisAngle(b.axis, b.spin * dt));
        if (m.position.y < -h / 2 - 500 || m.position.z < -camZ * 4) {
          b.done = true;
          m.visible = false;
        }
      }
      renderer.render(scene, camera);
      if (!shown) {
        shown = true;
        requestAnimationFrame(() => opts.onShown());
      }
      if (alive && t < 4000) requestAnimationFrame(frame);
      else {
        for (const b of bodies) b.mesh.geometry.dispose();
        faceMat.dispose();
        edgeMat.dispose();
        tex.dispose();
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

function polyArea(poly: Pt[]) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}
