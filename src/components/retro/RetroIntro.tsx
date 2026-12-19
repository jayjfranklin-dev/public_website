"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { RetroPage } from "./RetroPage";
import { buildShards, crackSvg, dropShards, fracture, playGlass } from "./shatter";

const SEEN_KEY = "retro-intro-seen";

/**
 * Runs before first paint (inlined in the page) so return visitors and search
 * crawlers never see the intro flash. Add ?intro to the address to see it again.
 */
export const introGateScript = `try{var f=/[?&]intro\\b/.test(location.search),b=/bot|crawl|spider|slurp|lighthouse|preview|headless/i.test(navigator.userAgent);if(!f&&(b||localStorage.getItem("${SEEN_KEY}")))document.documentElement.setAttribute("data-intro-seen","")}catch(e){}`;

type Phase = "intro" | "breaking" | "done";

export function RetroIntro() {
  const [phase, setPhase] = useState<Phase>("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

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

  const shatter = useCallback((x: number, y: number) => {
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
    const page = root.querySelector<HTMLElement>(".retro-page")!;
    const { shards, cracks } = fracture(x, y, w, h);

    playGlass();
    const svg = crackSvg(cracks, { x, y }, w, h);
    layer.appendChild(svg);
    root.animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(-6px,4px)" },
        { transform: "translate(5px,-3px)" },
        { transform: "translate(-2px,1px)" },
        { transform: "translate(0,0)" },
      ],
      { duration: 180 },
    );

    // Let the cracks spread for a beat, then swap the page for shards and let them fall.
    window.setTimeout(() => {
      const pieces = buildShards(layer, page, shards, w, h, root.scrollTop);
      root.style.visibility = "hidden";
      svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
      dropShards(pieces, { x, y }, h).then(finish, finish);
    }, 230);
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
