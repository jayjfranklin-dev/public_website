"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { RetroPage } from "./RetroPage";
import { CrackOverlay, fracture, playGlass } from "./glass";
import { buildShards, dropShards } from "./shatter";

const SEEN_KEY = "retro-intro-seen";

/**
 * Runs before first paint (inlined in the page) so return visitors and search
 * crawlers never see the intro flash. Add ?intro to the address to see it again.
 */
export const introGateScript = `try{var f=/[?&]intro\\b/.test(location.search),b=/bot|crawl|spider|slurp|lighthouse|preview|headless/i.test(navigator.userAgent);if(!f&&(b||localStorage.getItem("${SEEN_KEY}")))document.documentElement.setAttribute("data-intro-seen","")}catch(e){}`;

type Phase = "intro" | "breaking" | "done";
type Snapshot = { canvas: HTMLCanvasElement; scrollTop: number; w: number; h: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

const loadEngine = () => import("./glass3d");

/** Picture of the visible part of the retro page, used as the texture on the glass. */
async function snapshot(page: HTMLElement, scrollTop: number): Promise<Snapshot> {
  const { toCanvas } = await import("html-to-image");
  const w = window.innerWidth, h = window.innerHeight;
  const canvas = await toCanvas(page, {
    width: w,
    height: h,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    skipFonts: true,
    filter: (n) => !(n instanceof HTMLElement && n.classList.contains("retro-hint")),
    style: { transform: `translateY(${-scrollTop}px)`, height: `${h + scrollTop}px`, minHeight: `${h + scrollTop}px` },
  });
  return { canvas, scrollTop, w, h };
}

export function RetroIntro() {
  const [phase, setPhase] = useState<Phase>("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const snap = useRef<Promise<Snapshot> | null>(null);
  const snapAt = useRef(-1);

  // Client-side navigation back to "/" doesn't re-run the inline gate script, so check again here.
  useLayoutEffect(() => {
    if (document.documentElement.hasAttribute("data-intro-seen")) {
      setPhase("done");
      return;
    }
    const forced = /[?&]intro\b/.test(location.search);
    try {
      if (!forced && localStorage.getItem(SEEN_KEY)) setPhase("done");
    } catch {
      /* private mode: just show it */
    }
  }, []);

  // Fake visitor counter, filled in after hydration so server and client markup match.
  useEffect(() => {
    const el = rootRef.current?.querySelector(".retro-counter");
    if (el) el.textContent = String(Math.floor(2003 + Math.random() * 90000)).padStart(7, "0");
  }, []);

  // Keep the page behind from scrolling while the intro is up.
  useEffect(() => {
    if (phase === "done") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [phase]);

  // Warm up while the visitor reads: load the 3D engine and take the texture picture in advance,
  // so the click breaks the glass instantly. Retaken if they scroll.
  useEffect(() => {
    if (phase !== "intro") return;
    const root = rootRef.current;
    if (!root) return;
    let timer = 0;
    const take = () => {
      const page = root.querySelector<HTMLElement>(".retro-page");
      if (!page || busy.current) return;
      snapAt.current = root.scrollTop;
      const p = snapshot(page, root.scrollTop);
      p.catch(() => {});
      snap.current = p;
    };
    const warm = window.setTimeout(() => {
      take();
      loadEngine()
        .then((e) => window.setTimeout(() => !busy.current && e.warmUp(), 300))
        .catch(() => {});
    }, 900);
    const onScroll = () => {
      snap.current = null;
      window.clearTimeout(timer);
      timer = window.setTimeout(take, 250);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(warm);
      window.clearTimeout(timer);
      root.removeEventListener("scroll", onScroll);
    };
  }, [phase]);

  const shatter = useCallback(async (x: number, y: number) => {
    const root = rootRef.current, layer = layerRef.current;
    if (busy.current || !root || !layer) return;
    busy.current = true;
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    if (/[?&]intro\b/.test(location.search)) {
      history.replaceState(null, "", location.pathname + location.hash);
    }

    const finish = () => setPhase("done");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }).finished.then(finish);
      return;
    }

    setPhase("breaking");
    const w = window.innerWidth, h = window.innerHeight;
    const scrollTop = root.scrollTop;
    const page = root.querySelector<HTMLElement>(".retro-page")!;
    const { pieces, cracks } = fracture(x, y, w, h);

    playGlass();
    const overlay = new CrackOverlay(layer, cracks, { x, y }, w, h);
    overlay.start();
    root.animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(-5px,3px)" },
        { transform: "translate(4px,-2px)" },
        { transform: "translate(-1px,1px)" },
        { transform: "translate(0,0)" },
      ],
      { duration: 160 },
    );
    const t0 = performance.now();

    try {
      const engine = await withTimeout(loadEngine(), 2500);
      if (!engine.webglAvailable()) throw new Error("no webgl");
      let shot = snap.current && snapAt.current === scrollTop ? snap.current : null;
      if (!shot) shot = snapshot(page, scrollTop);
      const s = await withTimeout(shot, 2500);
      if (s.w !== w || s.h !== h) throw new Error("resized");
      // Let the cracks spread across the glass for a beat before it gives way.
      await sleep(Math.max(0, 200 - (performance.now() - t0)));
      await engine.runGlass({
        parent: layer,
        page: s.canvas,
        pieces,
        impact: { x, y },
        w,
        h,
        onShown: () => (root.style.visibility = "hidden"),
        onRelease: () => overlay.fadeOut(),
      });
    } catch {
      // No WebGL (or it failed): fall back to clipped copies of the page.
      await sleep(Math.max(0, 200 - (performance.now() - t0)));
      const els = buildShards(layer, page, pieces, w, h, scrollTop);
      root.style.visibility = "hidden";
      overlay.fadeOut();
      await dropShards(els, { x, y }, h).catch(() => {});
    }
    overlay.dispose();
    finish();
  }, []);

  useEffect(() => {
    if (phase !== "intro") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        shatter(window.innerWidth / 2, window.innerHeight / 2);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, shatter]);

  if (phase === "done") return null;

  return (
    <div className="retro-intro" data-nosnippet>
      <div
        ref={rootRef}
        className="retro-scroll"
        role="button"
        tabIndex={0}
        aria-label="Retro intro page. Click or press Enter to shatter it and enter the site."
        onClick={(e) => shatter(e.clientX, e.clientY)}
      >
        <RetroPage />
      </div>
      <div ref={layerRef} className="shatter-layer" aria-hidden />
    </div>
  );
}
