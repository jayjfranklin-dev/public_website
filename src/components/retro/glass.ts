/**
 * Glass fracture pattern, crack overlay and sound for the retro intro.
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

  const radii = [0];
  for (let r = small ? 20 : 24; r < maxR * 0.78; r *= rand(1.5, 1.85)) radii.push(r);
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
    if (a > maxArea && depth < 3 && poly.length >= 4) {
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
 * Crack lines drawn over the live page the instant it's hit, spreading out from
 * the impact. Silver core, dark shadow, and a crushed spot at the point of impact.
 */
export class CrackOverlay {
  canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private t0 = 0;
  private lens: { pts: Pt[]; d0: number; cum: number[] }[];

  constructor(parent: HTMLElement, cracks: Pt[][], private impact: Pt, private w: number, private h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas = document.createElement("canvas");
    this.canvas.className = "glass-cracks";
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    parent.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d")!;
    this.ctx.scale(dpr, dpr);
    this.lens = cracks.map((pts) => {
      const ends = [pts[0], pts[pts.length - 1]];
      const da = Math.hypot(ends[0].x - impact.x, ends[0].y - impact.y);
      const db = Math.hypot(ends[1].x - impact.x, ends[1].y - impact.y);
      const ordered = da <= db ? pts : pts.slice().reverse();
      const cum = [0];
      for (let i = 1; i < ordered.length; i++) cum.push(cum[i - 1] + Math.hypot(ordered[i].x - ordered[i - 1].x, ordered[i].y - ordered[i - 1].y));
      return { pts: ordered, d0: Math.min(da, db), cum };
    });
  }

  start() {
    this.t0 = performance.now();
    const speed = 9; // px per ms: fast, but the eye still catches it spreading
    const tick = () => {
      const front = (performance.now() - this.t0) * speed;
      this.draw(front);
      if (front < Math.hypot(this.w, this.h) * 1.2) this.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  private draw(front: number) {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    const pass = (style: string, width: number, dx: number, dy: number) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const c of this.lens) {
        if (front < c.d0) continue;
        const reach = front - c.d0;
        ctx.moveTo(c.pts[0].x + dx, c.pts[0].y + dy);
        for (let i = 1; i < c.pts.length; i++) {
          if (c.cum[i] <= reach) ctx.lineTo(c.pts[i].x + dx, c.pts[i].y + dy);
          else {
            const t = (reach - c.cum[i - 1]) / (c.cum[i] - c.cum[i - 1]);
            const p = lerp(c.pts[i - 1], c.pts[i], t);
            ctx.lineTo(p.x + dx, p.y + dy);
            break;
          }
        }
      }
      ctx.stroke();
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pass("rgba(0,0,0,0.55)", 2.2, 0.8, 0.8);
    pass("rgba(255,255,255,0.35)", 3.2, 0, 0);
    pass("rgba(255,255,255,0.95)", 1, 0, 0);

    // Crushed glass at the point of impact.
    const { x, y } = this.impact;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.5, "rgba(230,240,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  fadeOut(ms = 260) {
    this.canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "forwards" });
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.canvas.remove();
  }
}

/**
 * Breaking glass, synthesized: a dull thump, a sharp crack, a bright shatter
 * burst through glassy resonances, then pieces tinkling as they land.
 */
export function playGlass() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime + 0.01;
    const master = ctx.createGain();
    master.gain.value = 0.35;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);

    const noiseBuf = (secs: number, power: number) => {
      const len = Math.floor(ctx.sampleRate * secs);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, power);
      return buf;
    };

    // Thump of the hit.
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.frequency.setValueAtTime(120, now);
    o.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    og.gain.setValueAtTime(0.9, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(og).connect(master);
    o.start(now);
    o.stop(now + 0.2);

    // Sharp crack.
    const crack = ctx.createBufferSource();
    crack.buffer = noiseBuf(0.03, 2);
    const cg = ctx.createGain();
    cg.gain.value = 1.2;
    crack.connect(cg).connect(master);
    crack.start(now);

    // Shatter burst through a few glassy resonances.
    const burst = ctx.createBufferSource();
    burst.buffer = noiseBuf(1.1, 3.5);
    const bg = ctx.createGain();
    bg.gain.value = 0.9;
    for (const [f, q] of [[2900, 3], [5200, 4], [8300, 2.5], [11500, 2]]) {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = f * rand(0.9, 1.1);
      bp.Q.value = q;
      burst.connect(bp).connect(bg);
    }
    bg.connect(master);
    burst.start(now + 0.015);

    // Tinkles: pieces landing, inharmonic partials like small glass plates.
    for (let i = 0; i < 28; i++) {
      const t = now + 0.08 + Math.pow(Math.random(), 1.6) * 1.4;
      const f = rand(2200, 6500);
      const amp = rand(0.05, 0.22) * (1 - (t - now) / 1.7);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const out = ctx.createGain();
      out.gain.value = 1;
      if (pan) {
        pan.pan.value = rand(-0.8, 0.8);
        out.connect(pan).connect(master);
      } else out.connect(master);
      for (const [mult, decay] of [[1, rand(0.05, 0.16)], [2.76, 0.05], [5.4, 0.03]]) {
        if (f * mult > ctx.sampleRate * 0.45) continue;
        const p = ctx.createOscillator();
        const g = ctx.createGain();
        p.frequency.value = f * mult;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp / mult), t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        p.connect(g).connect(out);
        p.start(t);
        p.stop(t + decay + 0.02);
      }
    }
    setTimeout(() => ctx.close(), 2500);
  } catch {
    /* sound is optional */
  }
}
