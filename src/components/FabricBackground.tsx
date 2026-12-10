"use client";

import { useEffect, useRef } from "react";

/**
 * "Compute fabric": a faint lattice of points that drifts like a slow wave.
 * Near the pointer the lattice lifts away, brightens from violet to cyan, and
 * links into a mesh, hinting at a network of connected systems.
 *
 * Canvas 2D, one draw per frame, paused when the tab is hidden. Reduced-motion
 * users get a single static frame. Touch devices get the ambient wave only.
 */
export function FabricBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    const SPACING = coarse ? 40 : 30;
    const RADIUS = 200;
    const PUSH = 22;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let running = true;
    // Smoothed pointer; starts off-screen so nothing is lit until the mouse moves.
    const target = { x: -9999, y: -9999 };
    const mouse = { x: -9999, y: -9999 };
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let pa = new Float32Array(0);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / SPACING) + 2;
      rows = Math.ceil(h / SPACING) + 2;
      px = new Float32Array(cols * rows);
      py = new Float32Array(cols * rows);
      pa = new Float32Array(cols * rows);
    }

    // Violet (#8b5cf6) to cyan (#22d3ee) across the screen width.
    function color(x: number, a: number) {
      const t = Math.max(0, Math.min(1, x / w));
      const r = Math.round(139 + (34 - 139) * t);
      const g = Math.round(92 + (211 - 92) * t);
      const b = Math.round(246 + (238 - 246) * t);
      return `rgba(${r},${g},${b},${a})`;
    }

    function frame(time: number) {
      const t = time * 0.00035;
      mouse.x += (target.x - mouse.x) * 0.12;
      mouse.y += (target.y - mouse.y) * 0.12;

      ctx!.clearRect(0, 0, w, h);

      // Positions and brightness for every lattice point.
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const bx = (i - 1) * SPACING + (j % 2 ? SPACING / 2 : 0);
          const by = (j - 1) * SPACING;
          const wave = Math.sin(bx * 0.012 + t * 2) * Math.cos(by * 0.014 - t * 1.6);
          let x = bx + wave * 3;
          let y = by + wave * 3;
          let a = 0.07 + 0.05 * (wave + 1);

          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d < RADIUS) {
            const f = 1 - d / RADIUS;
            const ease = f * f * (3 - 2 * f);
            x += (dx / (d || 1)) * PUSH * ease;
            y += (dy / (d || 1)) * PUSH * ease;
            a += 0.75 * ease;
          }
          px[k] = x;
          py[k] = y;
          pa[k] = a;
        }
      }

      // Mesh lines between neighbours, only where the pointer has lit them.
      ctx!.lineWidth = 1;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (pa[k] < 0.25) continue;
          const neighbours = [k + 1, k + cols, j % 2 ? k + cols + 1 : k + cols - 1];
          for (const n of neighbours) {
            if (n >= px.length || pa[n] < 0.25) continue;
            const a = Math.min(pa[k], pa[n]) * 0.6;
            ctx!.strokeStyle = color(px[k], a);
            ctx!.beginPath();
            ctx!.moveTo(px[k], py[k]);
            ctx!.lineTo(px[n], py[n]);
            ctx!.stroke();
          }
        }
      }

      // Points on top.
      for (let k = 0; k < px.length; k++) {
        const lit = pa[k] > 0.25;
        ctx!.fillStyle = lit ? color(px[k], Math.min(pa[k], 0.9)) : `rgba(200,200,230,${pa[k]})`;
        const s = lit ? 1.8 : 1.1;
        ctx!.fillRect(px[k] - s / 2, py[k] - s / 2, s, s);
      }

      if (running && !reduce) raf = requestAnimationFrame(frame);
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;
    }
    function onLeave() {
      target.x = -9999;
      target.y = -9999;
    }
    function onVisibility() {
      running = document.visibilityState === "visible";
      cancelAnimationFrame(raf);
      if (running && !reduce) raf = requestAnimationFrame(frame);
    }
    function onResize() {
      resize();
      if (reduce) frame(0);
    }

    resize();
    if (reduce) frame(0);
    else raf = requestAnimationFrame(frame);

    window.addEventListener("resize", onResize);
    if (!reduce && !coarse) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
