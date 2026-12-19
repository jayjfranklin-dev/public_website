/**
 * Glass fracture pattern and sound for the retro intro.
 *
 * The pattern copies how tempered-free plate glass breaks from a point impact:
 * long radial cracks fan out from the hit, concentric cracks cross them, the
 * pieces get smaller toward the impact, and big outer slabs split again along
 * secondary cracks. Edges are slightly jagged, never ruler-straight.
 */

export type Pt = { x: number; y: number };
export type Piece = { poly: Pt[]; ring: number; dist: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** A jagged crack from a to b, as a list of points including both ends. */
function jag(a: Pt, b: Pt, ampFrac = 0.035): Pt[] {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const segs = Math.max(1, Math.min(6, Math.round(len / 55)));
  const nx = -(b.y - a.y) / (len || 1), ny = (b.x - a.x) / (len || 1);
  const amp = Math.min(7, len * ampFrac);
  const pts: Pt[] = [a];
  for (let k = 1; k < segs; k++) {
    const p = lerp(a, b, k / segs + rand(-0.12, 0.12) / segs);
    const o = rand(-amp, amp);
    pts.push({ x: p.x + nx * o, y: p.y + ny * o });
  }
  pts.push(b);
  return pts;
}

function area(poly: Pt[]) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

/** Sutherland–Hodgman clip against the viewport, so no shard carries off-screen texture. */
function clipRect(poly: Pt[], w: number, h: number): Pt[] {
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p.x >= 0, (a, b) => lerp(a, b, (0 - a.x) / (b.x - a.x))],
    [(p) => p.x <= w, (a, b) => lerp(a, b, (w - a.x) / (b.x - a.x))],
    [(p) => p.y >= 0, (a, b) => lerp(a, b, (0 - a.y) / (b.y - a.y))],
    [(p) => p.y <= h, (a, b) => lerp(a, b, (h - a.y) / (b.y - a.y))],
  ];
  let out = poly;
  for (const [inside, cut] of edges) {
    const src = out;
    out = [];
    for (let i = 0; i < src.length; i++) {
      const cur = src[i], prev = src[(i + src.length - 1) % src.length];
      const ci = inside(cur), pi = inside(prev);
      if (ci) {
        if (!pi) out.push(cut(prev, cur));
        out.push(cur);
      } else if (pi) out.push(cut(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
}

export function fracture(cx: number, cy: number, w: number, h: number) {
  const small = Math.min(w, h) < 700;
  const rays = small ? 14 : 19;
  const maxR = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy)) * 1.12;

  const radii = [0, small ? 9 : 11];
  for (let r = small ? 22 : 26; r < maxR * 0.78; r *= rand(1.5, 1.85)) radii.push(r);
  radii.push(maxR);

  const start = Math.random() * Math.PI * 2;
  const angles = Array.from({ length: rays }, (_, j) => start + ((j + rand(-0.38, 0.38)) / rays) * Math.PI * 2);

  const v: Pt[][] = radii.map((r, i) =>
    angles.map((a) => {
      if (i === 0) return { x: cx, y: cy };
      const rr = i === radii.length - 1 ? r : r * rand(0.8, 1.2);
      const aa = a + rand(-0.05, 0.05);
      return { x: cx + Math.cos(aa) * rr, y: cy + Math.sin(aa) * rr };
    }),
  );

  // Every crack is generated once and shared by the two shards on either side of it.
  const cache = new Map<string, Pt[]>();
  const edge = (key: string, a: Pt, b: Pt, amp?: number) => {
    let e = cache.get(key);
    if (!e) cache.set(key, (e = jag(a, b, amp)));
    return e;
  };
  const cracks: Pt[][] = [];
  const maxArea = w * h * (small ? 0.05 : 0.035);

  const pieces: Piece[] = [];
  const emit = (poly: Pt[], ring: number, depth: number) => {
    const a = area(poly);
    const limit = ring <= 1 ? 45 : ring === 2 ? 220 : maxArea;
    if (a > limit && depth < 3 && poly.length >= 4) {
      // Secondary crack across the piece between two roughly opposite boundary points.
      const n = poly.length;
      const i1 = Math.floor(Math.random() * n);
      const i2 = (i1 + Math.floor(n / 2) + Math.round(rand(-n / 8, n / 8))) % n;
      const lo = Math.min(i1, i2), hi = Math.max(i1, i2);
      if (hi - lo >= 2 && n - (hi - lo) >= 2) {
        const c = jag(poly[lo], poly[hi], 0.05);
        cracks.push(c);
        const inner = c.slice(1, -1);
        emit([...poly.slice(lo, hi + 1), ...inner.slice().reverse()], ring, depth + 1);
        emit([...poly.slice(hi), ...poly.slice(0, lo + 1), ...inner], ring, depth + 1);
        return;
      }
    }
    const clipped = clipRect(poly, w, h);
    if (clipped.length >= 3 && area(clipped) > 3) {
      const mx = clipped.reduce((t, p) => t + p.x, 0) / clipped.length;
      const my = clipped.reduce((t, p) => t + p.y, 0) / clipped.length;
      pieces.push({ poly: clipped, ring, dist: Math.hypot(mx - cx, my - cy) });
    }
  };

  for (let i = 0; i < radii.length - 1; i++) {
    for (let j = 0; j < rays; j++) {
      const k = (j + 1) % rays;
      const ringIn = i === 0 ? [] : edge(`r${i}:${j}`, v[i][j], v[i][k], 0.06); // inner concentric crack
      const radR = edge(`a${i}:${k}`, v[i][k], v[i + 1][k]); // right radial crack, outward
      const ringOut = edge(`r${i + 1}:${j}`, v[i + 1][j], v[i + 1][k], 0.06); // outer concentric crack
      const radL = edge(`a${i}:${j}`, v[i][j], v[i + 1][j]); // left radial crack, outward

      let poly: Pt[];
      if (i === 0) poly = [v[0][0], ...radR.slice(1), ...ringOut.slice(0, -1).reverse(), ...radL.slice(1, -1).reverse()];
      else poly = [...ringIn, ...radR.slice(1), ...ringOut.slice(0, -1).reverse(), ...radL.slice(1, -1).reverse()];
      emit(poly, i, 0);
    }
  }
  for (const e of cache.values()) cracks.push(e);
  return { pieces, cracks };
}

/**
 * The breaking-glass sound: a real recording ("window breaking" by
 * RangoAnimations, Freesound, CC0). Loaded ahead of time so it plays the
 * instant the page is clicked.
 */
let glassAudio: HTMLAudioElement | null = null;
export function preloadGlass() {
  if (glassAudio || typeof Audio === "undefined") return;
  glassAudio = new Audio("/sounds/glass-break.mp3");
  glassAudio.preload = "auto";
  glassAudio.volume = 0.8;
  glassAudio.load();
}
export function playGlass() {
  try {
    preloadGlass();
    if (!glassAudio) return;
    glassAudio.currentTime = 0;
    void glassAudio.play().catch(() => {});
  } catch {
    /* sound is optional */
  }
}
