/**
 * Glass-shatter geometry, animation and sound for the retro intro.
 *
 * The fracture is a jittered polar grid centred on the click: rays fan out from
 * the impact point and rings cross them, which gives the long radial cracks and
 * small centre fragments of real broken glass. Each cell becomes a shard that
 * holds a clipped copy of the page and falls away under gravity.
 */

type Pt = { x: number; y: number };
export type Shard = { poly: Pt[]; ring: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function fracture(cx: number, cy: number, w: number, h: number): { shards: Shard[]; cracks: Pt[][] } {
  const small = Math.min(w, h) < 700;
  const rays = small ? 11 : 15;
  const maxR = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy)) * 1.08;
  // Ring radii grow geometrically: small pieces near the impact, big slabs at the edges.
  const base = small ? [0, 34, 95, 190, 330] : [0, 42, 115, 230, 400, 620];
  const radii = base.filter((r) => r < maxR * 0.85).concat(maxR);

  const start = Math.random() * Math.PI * 2;
  const angles = Array.from({ length: rays }, (_, j) => start + ((j + rand(-0.32, 0.32)) / rays) * Math.PI * 2);

  // Shared vertices so neighbouring shards meet exactly.
  const v: Pt[][] = radii.map((r, i) =>
    angles.map((a) => {
      if (i === 0) return { x: cx, y: cy };
      const rr = i === radii.length - 1 ? r : r * rand(0.82, 1.18);
      const aa = a + rand(-0.06, 0.06);
      return { x: cx + Math.cos(aa) * rr, y: cy + Math.sin(aa) * rr };
    }),
  );

  const shards: Shard[] = [];
  const cracks: Pt[][] = [];
  for (let i = 0; i < radii.length - 1; i++) {
    for (let j = 0; j < rays; j++) {
      const k = (j + 1) % rays;
      const a = v[i][j], b = v[i][k], c = v[i + 1][k], d = v[i + 1][j];
      if (i === 0) {
        shards.push({ poly: [a, c, d], ring: 0 });
      } else if (i >= 2 && Math.random() < 0.55) {
        // Split some outer cells on a diagonal so the big pieces read as glass, not tiles.
        if (Math.random() < 0.5) {
          shards.push({ poly: [a, b, c], ring: i }, { poly: [a, c, d], ring: i });
          cracks.push([a, c]);
        } else {
          shards.push({ poly: [a, b, d], ring: i }, { poly: [b, c, d], ring: i });
          cracks.push([b, d]);
        }
      } else {
        shards.push({ poly: [a, b, c, d], ring: i });
      }
      cracks.push([v[i][j], v[i + 1][j]]); // radial crack
      if (i > 0 && i < radii.length - 1) cracks.push([a, b]); // ring crack
    }
  }
  return { shards, cracks };
}

/**
 * Turn shards into DOM pieces. Each piece is sized to its own bounding box (not
 * the whole viewport) so the browser isn't asked to composite dozens of
 * full-screen layers.
 */
export function buildShards(
  layer: HTMLElement,
  source: HTMLElement,
  shards: Shard[],
  w: number,
  h: number,
  scrollTop: number,
): HTMLElement[] {
  const pieces: HTMLElement[] = [];
  const frag = document.createDocumentFragment();
  for (const s of shards) {
    const xs = s.poly.map((p) => p.x), ys = s.poly.map((p) => p.y);
    const left = Math.max(0, Math.floor(Math.min(...xs)));
    const top = Math.max(0, Math.floor(Math.min(...ys)));
    const right = Math.min(w, Math.ceil(Math.max(...xs)));
    const bottom = Math.min(h, Math.ceil(Math.max(...ys)));
    if (right - left < 1 || bottom - top < 1) continue;

    const el = document.createElement("div");
    el.className = "shard";
    el.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px;`;
    el.style.clipPath = `polygon(${s.poly.map((p) => `${(p.x - left).toFixed(1)}px ${(p.y - top).toFixed(1)}px`).join(",")})`;

    const inner = source.cloneNode(true) as HTMLElement;
    inner.classList.add("shard-content");
    inner.style.width = `${w}px`;
    inner.style.minHeight = `${h + scrollTop}px`;
    inner.style.transform = `translate(${-left}px, ${-top - scrollTop}px)`;
    el.appendChild(inner);

    const sheen = document.createElement("div");
    sheen.className = "shard-sheen";
    sheen.style.setProperty("--a", `${Math.round(rand(100, 170))}deg`);
    el.appendChild(sheen);

    const cx = xs.reduce((t, x) => t + x, 0) / xs.length;
    const cy = ys.reduce((t, y) => t + y, 0) / ys.length;
    el.dataset.cx = String(cx);
    el.dataset.cy = String(cy);
    el.dataset.ring = String(s.ring);
    el.style.transformOrigin = `${cx - left}px ${cy - top}px`;
    frag.appendChild(el);
    pieces.push(el);
  }
  layer.appendChild(frag);
  return pieces;
}

/** Drop the shards with a simple ballistic arc. Resolves when the last one lands. */
export function dropShards(pieces: HTMLElement[], impact: Pt, h: number): Promise<void> {
  const g = h * 2.6; // px/s², tuned so pieces clear the screen in about 1.3 s
  const anims = pieces.map((el) => {
    const cx = Number(el.dataset.cx), cy = Number(el.dataset.cy), ring = Number(el.dataset.ring);
    const dx = cx - impact.x, dy = cy - impact.y;
    const dist = Math.hypot(dx, dy) || 1;
    const burst = Math.max(60, 520 - dist * 0.55) * rand(0.7, 1.2); // pieces near the hit fly hardest
    const vx = (dx / dist) * burst + rand(-40, 40);
    const vy = (dy / dist) * burst * 0.6 - rand(40, 160);
    const vz = rand(80, 360);
    const rx = rand(-260, 260), ry = rand(-260, 260), rz = rand(-140, 140);
    const T = rand(1.15, 1.55);
    const steps = 10;
    const frames: Keyframe[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * T;
      const p = i / steps;
      frames.push({
        offset: p,
        transform: `translate3d(${(vx * t).toFixed(1)}px, ${(vy * t + 0.5 * g * t * t).toFixed(1)}px, ${(vz * t).toFixed(1)}px) rotateX(${(rx * p).toFixed(1)}deg) rotateY(${(ry * p).toFixed(1)}deg) rotateZ(${(rz * p).toFixed(1)}deg)`,
        opacity: p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25,
      });
    }
    const delay = ring * 45 + rand(0, 70);
    return el.animate(frames, { duration: T * 1000, delay, easing: "linear", fill: "forwards" }).finished;
  });
  return Promise.all(anims).then(() => undefined);
}

/** Draw the crack lines that flash across the glass just before it falls. */
export function crackSvg(cracks: Pt[][], impact: Pt, w: number, h: number): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "shatter-cracks");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));
  for (const [a, b] of cracks) {
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", a.x.toFixed(1));
    line.setAttribute("y1", a.y.toFixed(1));
    line.setAttribute("x2", b.x.toFixed(1));
    line.setAttribute("y2", b.y.toFixed(1));
    line.setAttribute("pathLength", "1");
    const d = Math.hypot((a.x + b.x) / 2 - impact.x, (a.y + b.y) / 2 - impact.y);
    line.style.animationDelay = `${Math.min(140, d * 0.18).toFixed(0)}ms`;
    svg.appendChild(line);
  }
  const flash = document.createElementNS(ns, "circle");
  flash.setAttribute("cx", String(impact.x));
  flash.setAttribute("cy", String(impact.y));
  flash.setAttribute("r", "60");
  flash.setAttribute("class", "shatter-flash");
  svg.appendChild(flash);
  return svg;
}

/** A short synthesized glass crash: a filtered noise burst plus a few high "tinkles". */
export function playGlass() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);

    const len = Math.floor(ctx.sampleRate * 0.7);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    noise.connect(hp).connect(master);
    noise.start(now);

    for (let i = 0; i < 9; i++) {
      const t = now + 0.04 + Math.random() * 0.55;
      const o = ctx.createOscillator();
      const gn = ctx.createGain();
      o.type = "sine";
      o.frequency.value = rand(2600, 7200);
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(rand(0.15, 0.4), t + 0.005);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.08, 0.22));
      o.connect(gn).connect(master);
      o.start(t);
      o.stop(t + 0.25);
    }
    setTimeout(() => ctx.close(), 1500);
  } catch {
    /* sound is optional */
  }
}
