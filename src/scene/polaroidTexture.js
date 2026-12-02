import * as THREE from 'three';

/**
 * Generates a crisp high-resolution Polaroid texture on an offscreen canvas.
 * If memory.imageData is provided, renders the user's photo with cover-crop.
 * Otherwise, paints a bespoke romantic celestial artwork for the memory's motif.
 */
export function createPolaroidTexture(memory, index) {
  const width = 512;
  const height = 620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const drawFrameBase = () => {
    // Warm ivory/pearl polaroid paper with subtle gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#fcf8f5');
    bgGrad.addColorStop(1, '#efe4dc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle hairline gold border
    ctx.strokeStyle = 'rgba(205, 165, 110, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  };

  const drawCaption = () => {
    // Chapter badge
    ctx.fillStyle = '#9c736b';
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`CHAPTER 0${index + 1}`, 34, 535);

    ctx.textAlign = 'right';
    ctx.fillText((memory.date || '').toUpperCase(), width - 34, 535);

    // Handwritten / serif memory title
    ctx.fillStyle = '#2b1b26';
    ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    const title = memory.title || 'Cherished Memory';
    ctx.fillText(title.length > 26 ? `${title.slice(0, 25)}…` : title, 34, 578);
  };

  const drawProceduralArt = (x, y, w, h) => {
    const [c1, c2, c3] = memory.palette || ['#1e1035', '#7e2a57', '#f7c59f'];
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Rich vertical sky gradient
    const grad = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.58, c2);
    grad.addColorStop(1, c3);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Soft glowing nebula bloom
    const rad = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.42,
      10,
      x + w * 0.5,
      y + h * 0.42,
      w * 0.58
    );
    rad.addColorStop(0, 'rgba(255, 245, 235, 0.55)');
    rad.addColorStop(0.45, 'rgba(255, 190, 210, 0.18)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(x, y, w, h);

    // Twinkling stars
    let seed = (index + 1) * 9301 + 49297;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 65; i++) {
      const sx = x + rand() * w;
      const sy = y + rand() * h * 0.85;
      const sr = 0.8 + rand() * 2.1;
      ctx.fillStyle = `rgba(255, 250, 240, ${0.35 + rand() * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Motif-specific romantic centerpiece
    const cx = x + w / 2;
    const cy = y + h * 0.46;
    ctx.strokeStyle = 'rgba(255, 240, 215, 0.78)';
    ctx.fillStyle = 'rgba(255, 245, 230, 0.88)';

    if (memory.motif === 'spark') {
      // Radiant 4-point star + halo rings
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 86, 0, Math.PI * 2);
      ctx.stroke();
      drawFourPointStar(ctx, cx, cy, 62, 14);
    } else if (memory.motif === 'stars') {
      // Crescent moon + constellation lines
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc(cx + 22, cy - 22, 46, 0, Math.PI * 2);
      ctx.fill();
      // Constellation
      const pts = [
        [cx - 110, cy + 75],
        [cx - 45, cy + 52],
        [cx + 15, cy + 88],
        [cx + 95, cy + 40]
      ];
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
      ctx.fillStyle = '#fff9f0';
      pts.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (memory.motif === 'horizon') {
      // Golden sun + shimmering ocean reflection
      ctx.beginPath();
      ctx.arc(cx, cy + 28, 60, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(20, 10, 25, 0.42)';
      ctx.fillRect(x, cy + 28, w, h - (cy + 28 - y));
      for (let i = 0; i < 9; i++) {
        const rw = 120 - i * 11;
        ctx.fillStyle = `rgba(255, 230, 175, ${0.55 - i * 0.05})`;
        ctx.fillRect(cx - rw / 2, cy + 40 + i * 14, rw, 3.5);
      }
    } else if (memory.motif === 'lanterns') {
      // Floating glowing paper lanterns
      const lanterns = [
        [cx - 85, cy + 35, 22],
        [cx, cy - 25, 34],
        [cx + 92, cy + 12, 24],
        [cx - 35, cy + 85, 16],
        [cx + 42, cy - 85, 15]
      ];
      lanterns.forEach(([lx, ly, lr]) => {
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr * 1.9);
        g.addColorStop(0, 'rgba(255, 238, 185, 0.95)');
        g.addColorStop(0.5, 'rgba(255, 165, 90, 0.45)');
        g.addColorStop(1, 'rgba(255, 120, 60, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, lr * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff2cf';
        ctx.beginPath();
        ctx.roundRect(lx - lr * 0.42, ly - lr * 0.56, lr * 0.84, lr * 1.12, lr * 0.25);
        ctx.fill();
      });
    } else if (memory.motif === 'rings') {
      // Intertwined golden rings
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255, 236, 190, 0.92)';
      ctx.beginPath();
      ctx.arc(cx - 36, cy, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 36, cy, 58, 0, Math.PI * 2);
      ctx.stroke();
      drawFourPointStar(ctx, cx, cy - 55, 22, 6);
    } else {
      // Infinity loop / luminous heart silhouette
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255, 238, 200, 0.92)';
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.05) {
        const denom = 1 + Math.sin(t) * Math.sin(t);
        const ix = cx + (95 * Math.cos(t)) / denom;
        const iy = cy + (95 * Math.sin(t) * Math.cos(t)) / denom;
        if (t === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      }
      ctx.stroke();
      drawFourPointStar(ctx, cx, cy, 24, 6);
    }

    // Vignette
    const vig = ctx.createRadialGradient(cx, y + h / 2, w * 0.25, cx, y + h / 2, w * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10,4,16,0.38)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);

    ctx.restore();
  };

  drawFrameBase();
  const px = 30;
  const py = 30;
  const pw = width - 60;
  const ph = 468;

  if (memory.imageData) {
    // Draw placeholder first, then update when image loads
    drawProceduralArt(px, py, pw, ph);
    drawCaption();
    texture.needsUpdate = true;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawFrameBase();
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();

      // Cover crop
      const imgRatio = img.width / img.height;
      const boxRatio = pw / ph;
      let dw, dh, dx, dy;
      if (imgRatio > boxRatio) {
        dh = ph;
        dw = ph * imgRatio;
        dx = px - (dw - pw) / 2;
        dy = py;
      } else {
        dw = pw;
        dh = pw / imgRatio;
        dx = px;
        dy = py - (dh - ph) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      drawCaption();
      texture.needsUpdate = true;
    };
    img.src = memory.imageData;
  } else {
    drawProceduralArt(px, py, pw, ph);
    drawCaption();
    texture.needsUpdate = true;
  }

  return texture;
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const sx = cx + Math.cos(angle) * r;
    const sy = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 248, 232, 0.94)';
  ctx.fill();
  ctx.restore();
}
