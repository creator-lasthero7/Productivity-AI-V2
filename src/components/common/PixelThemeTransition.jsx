'use client';

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

/**
 * PixelThemeTransition
 * Re-creates the Originkit PixelReveal transition effect for seamless Light <-> Dark mode theme switching.
 */
const PixelThemeTransition = forwardRef(function PixelThemeTransition(props, ref) {
  const canvasRef = useRef(null);
  const animatingRef = useRef(false);
  const rafRef = useRef(null);

  // Easing function (cubic-bezier easeInOut)
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const startTransition = (targetTheme, onHalfway) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cancel any ongoing animation
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }

    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gridSize = 24;
    const edgeHeight = 0.25; // 25% noise frontier band
    const duration = 0.85; // 850ms duration

    const cols = Math.max(1, Math.ceil(cssW / gridSize));
    const rows = Math.max(1, Math.ceil(cssH / gridSize));
    const cellW = cssW / cols;
    const cellH = cssH / rows;

    // Transition overlay color
    const transitionColor = targetTheme === 'light' ? '#eaf4fd' : '#0b0f19';

    // Generate random noisy thresholds along 'down' direction
    const thresholds = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const base = rows === 1 ? 0 : r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        thresholds[r * cols + c] = base * (1 - edgeHeight) + Math.random() * edgeHeight;
      }
    }

    // Toggle the theme midway so the canvas dissolves revealing the new theme
    if (typeof onHalfway === 'function') {
      onHalfway();
    }

    animatingRef.current = true;
    const startTime = performance.now();
    const padW = cellW + 1;
    const padH = cellH + 1;

    const render = (now) => {
      if (!animatingRef.current) return;

      const elapsed = (now - startTime) / 1000;
      const linear = Math.max(0, Math.min(1, elapsed / duration));
      const progress = easeInOut(linear);

      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = transitionColor;

      for (let r = 0; r < rows; r++) {
        const yBase = r * cellH;
        const rowOff = r * cols;
        for (let c = 0; c < cols; c++) {
          if (thresholds[rowOff + c] > progress) {
            ctx.fillRect(c * cellW, yBase, padW, padH);
          }
        }
      }

      if (linear < 1) {
        rafRef.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, cssW, cssH);
        animatingRef.current = false;
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(render);
  };

  useImperativeHandle(ref, () => ({
    startTransition
  }));

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 999999,
        display: 'block'
      }}
    />
  );
});

export default PixelThemeTransition;
