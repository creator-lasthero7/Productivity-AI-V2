'use client';
import React, { useEffect, useState } from 'react';

export default function Logo({ size = 32, className = '' }) {
  const [cleanSrc, setCleanSrc] = useState('/images/logo.png');

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.src = '/images/logo.png';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // Global pass: remove all neutral grey, white, or black pixels
        // (This cleans outer background AND enclosed inner holes inside the 'P')
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a === 0) continue;

          const diffRG = Math.abs(r - g);
          const diffGB = Math.abs(g - b);
          const diffRB = Math.abs(r - b);

          // Neutral background check (white, light grey, dark grey, or black grid pixels)
          const isNeutral = diffRG < 32 && diffGB < 32 && diffRB < 32;

          if (isNeutral) {
            data[i + 3] = 0; // Make 100% transparent!
          }
        }

        ctx.putImageData(imgData, 0, 0);
        setCleanSrc(canvas.toDataURL('image/png'));
      } catch (err) {
        console.warn('Background removal error:', err);
      }
    };
  }, []);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <img
        src={cleanSrc}
        alt="ProductivityAI Logo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
}




