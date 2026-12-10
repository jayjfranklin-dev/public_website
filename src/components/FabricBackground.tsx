"use client";

import { useEffect, useRef } from "react";

/**
 * "Compute fabric": a faint lattice of points that drifts like a slow wave.
 * Near the pointer a wide field lifts the lattice, brightens it from violet to
 * cyan and links it into a mesh. Moving the pointer sends out soft ripples;
 * clicking sends a stronger one. Every point rides a damped spring, so motion
 * stays fluid instead of snapping.
 *
 * Canvas 2D with batched drawing, paused when the tab is hidden. Reduced-motion
 * users get a single static frame. Touch devices get the ambient wave plus a
 * ripple on tap.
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
    const RADIUS = 440; // pointer field size
    const STRETCH_X = 1.6; // wider than tall
    const PUSH = 26; // how far the field lifts points
    const SPRING = 0.07; // pull toward target
    const DAMPING = 0.86; // velocity kept each frame
    const RIPPLE_SPEED = 0.42; // px per ms
    const RIPPLE_LIFE = 2400; // ms
    const RIPPLE_WIDTH = 46;
    const LIT = 0.18;
    const COLOR_BINS = 8;
    const ALPHA_BINS = 6;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let n = 0;
    let raf = 0;
    let running = true;
    const target = { x: -9999, y: -9999 };
    const mouse = { x: -9999, y: -9999 };
    let lastRipple = { x: -9999, y: -9999, t: 0 };
    const ripples: { x: number; y: number; start: number; strength: number }[] = [];

    let bx = new Float32Array(0);
    let by = new Float32Array(0);
    let ox = new Float32Array(0);
    let oy = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let pa = new Float32Array(0);
    let glow = new Float32Array(0); // smoothed brightness

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / SPACING) + 2;
      rows = Math.ceil(h / SPACING) + 2;
      n = cols * rows;
      bx = new Float32Array(n);
      by = new Float32Array(n);
      ox = new Float32Array(n);
      oy = new Float32Array(n);
      vx = new Float32Array(n);
      vy = new Float32Array(n);
      px = new Float32Array(n);
      py = new Float32Array(n);
      pa = new Float32Array(n);
      glow = new Float32Array(n);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          bx[k] = (i - 1) * SPACING + (j % 2 ? SPACING / 2 : 0);
          by[k] = (j - 1) * SPACING;
        }
      }
    }

    // Pre-built colour strings: violet (#8b5cf6) to cyan (#22d3ee) across the width.
    const palette: string[][] = [];
    for (let c = 0; c < COLOR_BINS; c++) {
      const t = c / (COLOR_BINS - 1);
      const r = Math.round(139 + (34 - 139) * t);
      const g = Math.round(92 + (211 - 92) * t);
      const b = Math.round(246 + (238 - 246) * t);
      palette.push(Array.from({ length: ALPHA_BINS }, (_, a) => `rgba(${r},${g},${b},${((a + 1) / ALPHA_BINS) * 0.55})`));
    }
    const colorBin = (x: number) => Math.max(0, Math.min(COLOR_BINS - 1, Math.floor((x / w) * COLOR_BINS)));
    const alphaBin = (a: number) => Math.max(0, Math.min(ALPHA_BINS - 1, Math.floor(a * ALPHA_BINS) - 1));

    // Reusable path buckets for batched drawing.
    const lineBuckets: number[][] = Array.from({ length: COLOR_BINS * ALPHA_BINS }, () => []);
    const dotBuckets: number[][] = Array.from({ length: COLOR_BINS * ALPHA_BINS }, () => []);

    function addRipple(x: number, y: number, strength: number, now: number) {
      ripples.push({ x, y, start: now, strength });
      if (ripples.length > 8) ripples.shift();
    }

    function frame(now: number) {
      const t = now * 0.00035;
      mouse.x += (target.x - mouse.x) * 0.08;
      mouse.y += (target.y - mouse.y) * 0.08;

      // Ripple emission while the pointer travels.
      if (target.x > -999 && Math.hypot(target.x - lastRipple.x, target.y - lastRipple.y) > 140 && now - lastRipple.t > 260) {
        addRipple(target.x, target.y, 0.55, now);
        lastRipple = { x: target.x, y: target.y, t: now };
      }
      while (ripples.length && now - ripples[0].start > RIPPLE_LIFE) ripples.shift();

      for (let k = 0; k < n; k++) {
        const x0 = bx[k];
        const y0 = by[k];
        const wave = Math.sin(x0 * 0.012 + t * 2) * Math.cos(y0 * 0.014 - t * 1.6);
        let tx = wave * 3;
        let ty = wave * 3;
        let a = 0.07 + 0.05 * (wave + 1);

        // Wide pointer field.
        const dx = x0 - mouse.x;
        const dy = y0 - mouse.y;
        const d = Math.hypot(dx / STRETCH_X, dy);
        if (d < RADIUS) {
          const f = 1 - d / RADIUS;
          const ease = f * f * (3 - 2 * f);
          const len = Math.hypot(dx, dy) || 1;
          tx += (dx / len) * PUSH * ease;
          ty += (dy / len) * PUSH * ease;
          a += 0.45 * ease;
        }

        // Ripples: a soft ring moving outward.
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const age = now - rp.start;
          const front = age * RIPPLE_SPEED;
          const rx = x0 - rp.x;
          const ry = y0 - rp.y;
          const dist = Math.hypot(rx, ry) || 1;
          const off = (dist - front) / RIPPLE_WIDTH;
          if (off > 3 || off < -3) continue;
          const amp = rp.strength * Math.exp(-off * off) * (1 - age / RIPPLE_LIFE);
          tx += (rx / dist) * 12 * amp;
          ty += (ry / dist) * 12 * amp;
          a += 0.3 * amp;
        }

        // Damped spring toward the target offset.
        vx[k] = (vx[k] + (tx - ox[k]) * SPRING) * DAMPING;
        vy[k] = (vy[k] + (ty - oy[k]) * SPRING) * DAMPING;
        ox[k] += vx[k];
        oy[k] += vy[k];
        glow[k] += (a - glow[k]) * 0.15;

        px[k] = x0 + ox[k];
        py[k] = y0 + oy[k];
        pa[k] = glow[k];
      }

      ctx!.clearRect(0, 0, w, h);

      // Bucket mesh lines and lit points by colour/alpha, then draw each bucket once.
      for (const b of lineBuckets) b.length = 0;
      for (const b of dotBuckets) b.length = 0;
      ctx!.fillStyle = "rgba(200,200,230,0.08)";
      ctx!.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          if (pa[k] < LIT) {
            ctx!.rect(px[k] - 0.55, py[k] - 0.55, 1.1, 1.1);
            continue;
          }
          const bin = colorBin(px[k]) * ALPHA_BINS;
          dotBuckets[bin + alphaBin(Math.min(pa[k], 0.95))].push(k);
          const right = i + 1 < cols ? k + 1 : -1;
          const down = j + 1 < rows ? k + cols : -1;
          const diag = j + 1 < rows ? (j % 2 ? (i + 1 < cols ? k + cols + 1 : -1) : i > 0 ? k + cols - 1 : -1) : -1;
          for (const m of [right, down, diag]) {
            if (m < 0 || pa[m] < LIT) continue;
            const la = Math.min(pa[k], pa[m]) * 0.5;
            lineBuckets[bin + alphaBin(la + 0.17)].push(k, m);
          }
        }
      }
      ctx!.fill();

      ctx!.lineWidth = 1;
      for (let b = 0; b < lineBuckets.length; b++) {
        const list = lineBuckets[b];
        if (!list.length) continue;
        ctx!.strokeStyle = palette[Math.floor(b / ALPHA_BINS)][Math.max(0, (b % ALPHA_BINS) - 1)];
        ctx!.beginPath();
        for (let q = 0; q < list.length; q += 2) {
          ctx!.moveTo(px[list[q]], py[list[q]]);
          ctx!.lineTo(px[list[q + 1]], py[list[q + 1]]);
        }
        ctx!.stroke();
      }
      for (let b = 0; b < dotBuckets.length; b++) {
        const list = dotBuckets[b];
        if (!list.length) continue;
        ctx!.fillStyle = palette[Math.floor(b / ALPHA_BINS)][b % ALPHA_BINS];
        ctx!.beginPath();
        for (const k of list) ctx!.rect(px[k] - 0.9, py[k] - 0.9, 1.8, 1.8);
        ctx!.fill();
      }

      if (running && !reduce) raf = requestAnimationFrame(frame);
    }

    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;
    }
    function onDown(e: PointerEvent) {
      addRipple(e.clientX, e.clientY, 1, performance.now());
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
    if (!reduce) {
      if (!coarse) {
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
      }
      window.addEventListener("pointerdown", onDown, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
