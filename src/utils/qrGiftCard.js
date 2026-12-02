import QRCode from 'qrcode';

/**
 * Renders a real, standards-compliant scannable QR code onto the target canvas.
 */
export async function renderRealQrToCanvas(canvas, url) {
  await QRCode.toCanvas(canvas, url, {
    width: 184,
    margin: 2,
    errorCorrectionLevel: 'L',
    color: {
      dark: '#1b102c',
      light: '#fdf9f4'
    }
  });
}

/**
 * Generates a high-resolution (900x1260) luxury foil-styled printable PNG gift card
 * with a real scannable QR code and triggers a download.
 */
export async function downloadQrGiftCardPng({ coupleNames, anniversaryTitle, eyebrow, url }) {
  const w = 900;
  const h = 1260;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep midnight gradient background
  const bg = ctx.createLinearGradient(0, 0, w * 0.4, h);
  bg.addColorStop(0, '#1c102e');
  bg.addColorStop(0.55, '#110820');
  bg.addColorStop(1, '#080412');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle cosmic glow behind QR
  const glow = ctx.createRadialGradient(w / 2, h * 0.52, 40, w / 2, h * 0.52, 420);
  glow.addColorStop(0, 'rgba(245, 208, 138, 0.14)');
  glow.addColorStop(0.6, 'rgba(255, 123, 156, 0.06)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle star sprinkles
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 85; i++) {
    const sx = 60 + rand() * (w - 120);
    const sy = 60 + rand() * (h - 120);
    const sr = 1 + rand() * 2.2;
    ctx.fillStyle = `rgba(255, 244, 224, ${0.2 + rand() * 0.55})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer & inner hairline gold foil borders
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, w - 116, h - 116);

  // Eyebrow
  ctx.fillStyle = '#f5d08a';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText((eyebrow || 'SCAN TO ENTER OUR UNIVERSE').toUpperCase(), w / 2, 165);

  // Couple Names
  ctx.fillStyle = '#fdf7f5';
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(coupleNames || 'Celestial Keepsake', w / 2, 265);

  // Anniversary Title
  ctx.fillStyle = '#f4a8b8';
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(anniversaryTitle || 'Happy Anniversary', w / 2, 325);

  // Real high-res QR code drawn onto offscreen canvas
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, {
    width: 440,
    margin: 3,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#1b102c',
      light: '#fdf9f4'
    }
  });

  // Rounded ivory card behind QR
  const qrSize = 468;
  const qx = (w - qrSize) / 2;
  const qy = 415;
  ctx.fillStyle = '#fdf9f4';
  ctx.beginPath();
  ctx.roundRect(qx, qy, qrSize, qrSize, 28);
  ctx.fill();
  ctx.drawImage(qrCanvas, qx + 14, qy + 14, 440, 440);

  // Decorative divider
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 120, 975);
  ctx.lineTo(w / 2 + 120, 975);
  ctx.stroke();

  // Footer
  ctx.fillStyle = 'rgba(246, 232, 238, 0.8)';
  ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Celestial Keepsake · 3D Anniversary Edition', w / 2, 1040);

  ctx.fillStyle = '#f5d08a';
  ctx.font = 'italic 500 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('♥  Point your phone camera at the code above  ♥', w / 2, 1110);

  // Trigger download
  const slug = (coupleNames || 'keepsake')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.download = `celestial-keepsake-${slug || 'gift-card'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
