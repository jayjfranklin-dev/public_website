/**
 * Fallback shatter for browsers without WebGL: each shard is a clipped copy of
 * the page's DOM, animated with CSS transforms.
 */

import type { Piece, Pt } from "./glass";

type Shard = Pick<Piece, "poly" | "ring">;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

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
