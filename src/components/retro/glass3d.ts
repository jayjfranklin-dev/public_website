/**
 * The 3D part of the shatter.
 *
 * The moment the page is hit it becomes a sheet of real glass slabs in WebGL:
 * each shard is a thick, bevel-edged piece whose front face shows the page.
 * The cracks are not drawn lines: they are the shards' own polished edges
 * catching the light, plus each piece shifting and tilting a fraction of a
 * degree so the picture breaks up along the fractures, the way cracked glass
 * looks. Around the impact the glass is crushed into small, steeply tilted
 * fragments that flash white, and tiny chips spray out toward the viewer.
 * Then the pieces fall away under gravity, revealing the site underneath.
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

/**
 * A soft room for the glass to reflect: dark floor, pale sky and a few bright
 * window glows. The glows are what make crack edges sparkle as they tilt.
 */
function studioSky() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#c9d6ea");
  grad.addColorStop(0.45, "#6f82a6");
  grad.addColorStop(0.55, "#1f2742");
  grad.addColorStop(1, "#070a14");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  for (const [x, y, r, a] of [
    [130, 70, 50, 1],
    [360, 60, 70, 0.85],
    [470, 100, 30, 1],
    [250, 110, 24, 1],
    [40, 95, 26, 0.9],
  ]) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, `rgba(255,255,255,${a})`);
    rg.addColorStop(0.35, `rgba(255,255,255,${a * 0.8})`);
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
  crushMat: MeshPhysicalMaterial;
  edgeMats: MeshPhysicalMaterial[];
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

  // Face: shows the page exactly (emissive), with real glass reflections on top.
  const faceMat = new MeshPhysicalMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: new CanvasTexture(document.createElement("canvas")),
    roughness: 0.02,
    metalness: 0,
    ior: 1.52,
    specularIntensity: 1,
    envMapIntensity: 0.8,
  });
  // Crushed glass at the impact: same picture, but frosted and lit, so it reads white.
  const crushMat = new MeshPhysicalMaterial({
    color: 0xd6dee6,
    emissive: 0xe6e6e6,
    emissiveMap: faceMat.emissiveMap,
    roughness: 0.35,
    metalness: 0,
    envMapIntensity: 1.4,
  });
  // Polished edges and bevels: the fracture lines. A few brightness levels, so
  // some cracks blaze white and others stay faint, as real cracks catch the light.
  const edgeMats = [0xffffff, 0xd9ece6, 0x9fb8b1, 0x5f7671].map(
    (glow) =>
      new MeshPhysicalMaterial({
        color: 0xeafff7,
        emissive: glow,
        roughness: 0.04,
        metalness: 0.1,
        envMapIntensity: 2.4,
        transparent: true,
        opacity: 0.97,
      }),
  );
  return { renderer, scene, pmrem, env, faceMat, crushMat, edgeMats };
}

/**
 * Build the renderer, lighting and shaders ahead of time (while the visitor is
 * still reading), so the click doesn't stall on shader compiles.
 */
export function warmUp() {
  if (warmKit || !webglAvailable()) return;
  const kit = makeKit();
  const dummy = new Mesh(
    new ExtrudeGeometry(new Shape([new Vector2(0, 0), new Vector2(4, 0), new Vector2(0, 4)]), {
      depth: 1,
      bevelEnabled: true,
      bevelThickness: 0.5,
      bevelSize: 0.5,
      bevelSegments: 1,
    }),
    [kit.faceMat, kit.edgeMats[0]],
  );
  kit.scene.add(dummy);
  const dummy2 = new Mesh(dummy.geometry, [kit.crushMat, kit.edgeMats[1]]);
  kit.scene.add(dummy2);
  const cam = new PerspectiveCamera(30, 1, 0.1, 100);
  cam.position.z = 20;
  kit.renderer.setSize(1, 1);
  kit.renderer.compile(kit.scene, cam);
  kit.renderer.render(kit.scene, cam);
  kit.scene.remove(dummy, dummy2);
  dummy.geometry.dispose();
  warmKit = kit;
}

function polyArea(poly: Pt[]) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s / 2;
}

/** Shrink a polygon by d pixels, so its bevel fills exactly to the original crack line. */
function inset(poly: Pt[], d: number): Pt[] {
  const sign = polyArea(poly) > 0 ? 1 : -1;
  const n = poly.length;
  return poly.map((p, i) => {
    const a = poly[(i + n - 1) % n], b = poly[(i + 1) % n];
    const e1 = { x: p.x - a.x, y: p.y - a.y }, e2 = { x: b.x - p.x, y: b.y - p.y };
    const l1 = Math.hypot(e1.x, e1.y) || 1, l2 = Math.hypot(e2.x, e2.y) || 1;
    // Inward normals of the two edges meeting at p.
    const n1 = { x: (-e1.y / l1) * sign, y: (e1.x / l1) * sign };
    const n2 = { x: (-e2.y / l2) * sign, y: (e2.x / l2) * sign };
    let mx = n1.x + n2.x, my = n1.y + n2.y;
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml;
    my /= ml;
    const k = d / Math.max(0.5, mx * n1.x + my * n1.y);
    return { x: p.x + mx * k, y: p.y + my * k };
  });
}

type Body = {
  mesh: Mesh;
  crackAt: number;
  release: number;
  shift: Vector3;
  tilt: Quaternion;
  vel: Vector3;
  axis: Vector3;
  spin: number;
  home: Vector3;
  done: boolean;
};

export function runGlass(opts: {
  parent: HTMLElement;
  page: HTMLCanvasElement;
  pieces: Piece[];
  impact: Pt;
  w: number;
  h: number;
  /** Called once the glass is on screen, so the live page can be hidden. */
  onShown: () => void;
}): Promise<void> {
  const { parent, page, pieces, impact, w, h } = opts;
  const kit = warmKit ?? makeKit();
  warmKit = null;
  const { renderer, scene, pmrem, env, faceMat, crushMat, edgeMats } = kit;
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
  crushMat.emissiveMap = tex;

  const depth = 9; // glass body, plus a bevel on each face
  const bevel = 1.1;
  const bodies: Body[] = [];
  for (const p of pieces) {
    const area = Math.abs(polyArea(p.poly));
    if (area < 2) continue;
    const cx = p.poly.reduce((t, q) => t + q.x, 0) / p.poly.length;
    const cy = p.poly.reduce((t, q) => t + q.y, 0) / p.poly.length;
    const useBevel = area > 60;
    const b = useBevel ? Math.min(bevel, Math.sqrt(area) * 0.08) : 0;
    const outline = b ? inset(p.poly, b) : p.poly;
    const body = useBevel ? depth : depth * 0.6;
    const shape = new Shape(outline.map((q) => new Vector2(q.x - cx, cy - q.y)));
    const uv = {
      generateTopUV(_g: unknown, v: number[], a: number, bb: number, c: number) {
        const f = (i: number) => new Vector2((v[i * 3] + cx) / w, 1 - (cy - v[i * 3 + 1]) / h);
        return [f(a), f(bb), f(c)];
      },
      generateSideWallUV() {
        return [new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, 1), new Vector2(0, 1)];
      },
    };
    const geo = new ExtrudeGeometry(shape, {
      depth: body,
      bevelEnabled: useBevel,
      bevelThickness: b * 1.2,
      bevelSize: b,
      bevelSegments: 2,
      UVGenerator: uv as unknown as ExtrudeGeometryOptions["UVGenerator"],
    });
    geo.translate(0, 0, -(body + b * 1.2));
    const crushed = Math.hypot(cx - impact.x, cy - impact.y) < 38;
    const mesh = new Mesh(geo, [crushed ? crushMat : faceMat, edgeMats[Math.floor(Math.random() * edgeMats.length)]]);
    const home = new Vector3(cx - w / 2, h / 2 - cy, 0);
    mesh.position.copy(home);
    scene.add(mesh);

    const dx = cx - impact.x, dy = cy - impact.y;
    const d = Math.hypot(dx, dy) || 1;
    const energy = Math.max(0, 1 - d / 650);
    const burst = (90 + 900 * energy * energy) * rand(0.6, 1.15);
    const sizeK = Math.min(1, Math.sqrt(area) / 260); // big slabs spin slower
    // How far this piece settles once cracked: crushed glass tilts steeply and flashes,
    // the rest shifts a pixel or two and tilts a fraction of a degree.
    const tiltAngle = crushed ? rand(0.05, 0.14) : rand(0.004, 0.02) * (0.5 + energy);
    const push = rand(0.3, 1.6) * (0.4 + energy);
    bodies.push({
      mesh,
      home,
      crackAt: d / 7,
      release: crushed ? rand(200, 260) : 230 + d * 0.3 * rand(0.75, 1.25) + (p.ring >= 3 ? rand(0, 220) : 0),
      shift: new Vector3((dx / d) * push, -(dy / d) * push, crushed ? rand(-2.5, 0.5) : rand(-2, 0.5)),
      tilt: new Quaternion().setFromAxisAngle(new Vector3(rand(-1, 1), rand(-1, 1), rand(-0.2, 0.2)).normalize(), tiltAngle),
      vel: new Vector3((dx / d) * burst, -(dy / d) * burst * 0.7 + rand(0, 120), -rand(120, 520) - 700 * energy),
      axis: new Vector3(rand(-1, 1), rand(-1, 1), rand(-0.4, 0.4)).normalize(),
      spin: rand(1.5, 5) * (1.6 - sizeK) + energy * 6,
      done: false,
    });
  }

  // Tiny chips sprayed out of the impact, toward the viewer.
  const chips: { mesh: Mesh; vel: Vector3; axis: Vector3; spin: number; done: boolean }[] = [];
  for (let i = 0; i < 46; i++) {
    const s = rand(1.5, 5);
    const pts = [0, 1, 2].map((k) => new Vector2(Math.cos(k * 2.1 + rand(-0.5, 0.5)) * s, Math.sin(k * 2.1 + rand(-0.5, 0.5)) * s));
    const geo = new ExtrudeGeometry(new Shape(pts), { depth: 1.2, bevelEnabled: false });
    const mesh = new Mesh(geo, edgeMats[0]);
    mesh.position.set(impact.x - w / 2 + rand(-8, 8), h / 2 - impact.y + rand(-8, 8), 2);
    scene.add(mesh);
    const a = rand(0, Math.PI * 2);
    const sp = rand(200, 1100);
    chips.push({
      mesh,
      vel: new Vector3(Math.cos(a) * sp, Math.sin(a) * sp + 150, rand(250, 1400)),
      axis: new Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(),
      spin: rand(8, 25),
      done: false,
    });
  }

  const g = 3400; // px/s², tuned so a screen-height fall takes about 0.8 s
  const q = new Quaternion();
  return new Promise((resolve) => {
    let start = 0, last = 0, shown = false;
    const frame = (now: number) => {
      if (!start) start = last = now;
      const t = now - start;
      const dt = Math.min(0.07, (now - last) / 1000);
      last = now;
      let alive = 0;

      // A short jolt from the hit.
      const shake = Math.max(0, 1 - t / 160);
      camera.position.x = Math.sin(t * 0.35) * 4 * shake;
      camera.position.y = Math.cos(t * 0.5) * 3 * shake;

      for (const b of bodies) {
        if (b.done) continue;
        alive++;
        const m = b.mesh;
        if (t < b.release) {
          const k = Math.min(1, Math.max(0, (t - b.crackAt) / 45));
          const e = 1 - Math.pow(1 - k, 3);
          m.position.copy(b.home).addScaledVector(b.shift, e);
          m.quaternion.identity().slerp(b.tilt, e);
          continue;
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
      for (const c of chips) {
        if (c.done) continue;
        alive++;
        c.vel.y -= g * dt;
        c.mesh.position.addScaledVector(c.vel, dt);
        c.mesh.quaternion.premultiply(q.setFromAxisAngle(c.axis, c.spin * dt));
        if (c.mesh.position.y < -h / 2 - 200 || c.mesh.position.z > camZ - 40) {
          c.done = true;
          c.mesh.visible = false;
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
        for (const c of chips) c.mesh.geometry.dispose();
        faceMat.dispose();
        crushMat.dispose();
        for (const m of edgeMats) m.dispose();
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
