// ===== NOIR CASEFILE MIXED-MEDIA OVERLAY HELPERS =====
// Preloads AI clue images, draws Polaroid/CCTV evidence cards, shutter flashes,
// puzzle countdown banners, and 1.4x zoom + vector clue highlights.

const CLUES = {};
let _clueTotal = 0;
let _clueLoaded = 0;

function preloadClues(manifest) {
 const keys = Object.keys(manifest);
 _clueTotal = keys.length;
 if (_clueTotal === 0) return Promise.resolve();
 return Promise.all(keys.map(k => new Promise((res, rej) => {
  const img = new Image();
  img.onload = () => { CLUES[k] = img; _clueLoaded++; res(); };
  img.onerror = () => rej(new Error('Failed to load clue: ' + manifest[k]));
  img.src = manifest[k];
 })));
}

function drawEvidenceCard(x, img, opts) {
 if (!img) return;
 const {
  cx = W / 2, cy = H * 0.44,
  cardW = W * 0.80,
  style = 'polaroid',     // 'polaroid' | 'cctv'
  badge = 'EVIDENCE #01',
  caption = '',
  timestamp = '',
  slide = 1,              // 0..1 entry progress
  tilt = -0.025,
  zoom = 1,               // e.g. 1.0 -> 1.4 during reveal
  focus = [0.5, 0.5],     // normalized [0..1, 0..1] clue point inside photo
  ring = 0,               // 0..1 highlight circle animation
  ringRadius = 72,
  ringColor = '#FF3B30',
  flash = 0,              // 0..1 white shutter flash burst
 } = opts || {};

 const pad = style === 'polaroid' ? 24 : 14;
 const bottomPad = style === 'polaroid' ? (caption ? 96 : 64) : 44;
 const imgW = cardW - pad * 2;
 const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
 const imgH = Math.round(imgW * aspect);
 const cardH = imgH + pad + bottomPad;

 const enterOffset = (1 - ease(slide)) * 180;
 const alpha = ease(clamp(slide * 1.6));

 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 x.globalAlpha = alpha;
 x.translate(cx, cy + enterOffset);
 x.rotate(tilt * (0.4 + 0.6 * ease(slide)));

 // Card drop shadow
 x.shadowColor = 'rgba(0, 0, 0, 0.65)';
 x.shadowBlur = 36;
 x.shadowOffsetY = 18;

 if (style === 'polaroid') {
  x.fillStyle = '#F4EFE6';
  x.beginPath();
  x.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
  x.fill();
 } else {
  x.fillStyle = '#121622';
  x.strokeStyle = '#3B4A66';
  x.lineWidth = 4;
  x.beginPath();
  x.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
  x.fill();
  x.stroke();
 }
 x.shadowColor = 'transparent';

 // Clipped photo viewport with smooth 1.4x zoom toward clue focus coordinate
 const px = -cardW / 2 + pad;
 const py = -cardH / 2 + pad;
 x.save();
 x.beginPath();
 x.rect(px, py, imgW, imgH);
 x.clip();

 const fx = focus[0] * imgW;
 const fy = focus[1] * imgH;
 const ox = clamp(imgW / 2 - fx * zoom, imgW * (1 - zoom), 0);
 const oy = clamp(imgH / 2 - fy * zoom, imgH * (1 - zoom), 0);
 x.drawImage(img, px + ox, py + oy, imgW * zoom, imgH * zoom);

 // Subtle CCTV scanlines
 if (style === 'cctv') {
  x.fillStyle = 'rgba(0, 20, 14, 0.14)';
  for (let sy = 0; sy < imgH; sy += 6) {
   x.fillRect(px, py + sy, imgW, 2);
  }
 }

 // Vector highlight circle directly around the clue coordinate inside photo space
 if (ring > 0.01) {
  const pulse = 1 + Math.sin(ring * Math.PI * 3) * 0.04;
  x.strokeStyle = ringColor;
  x.lineWidth = 7;
  x.globalAlpha = alpha * clamp(ring * 1.4);
  x.beginPath();
  x.arc(px + ox + fx * zoom, py + oy + fy * zoom, ringRadius * pulse, 0, Math.PI * 2 * clamp(ring));
  x.stroke();
 }
 x.restore();

 // Badge tag at top-left of card
 x.fillStyle = style === 'cctv' ? '#E4493F' : '#1C1A2B';
 x.beginPath();
 x.roundRect(-cardW / 2 + 18, -cardH / 2 - 18, 220, 38, 8);
 x.fill();
 x.fillStyle = '#FFF7EA';
 x.font = '700 20px "DejaVu Sans", Arial, sans-serif';
 x.textAlign = 'center';
 x.textBaseline = 'middle';
 x.fillText(badge, -cardW / 2 + 128, -cardH / 2 + 1);

 // Timestamp in CCTV top-right
 if (timestamp) {
  x.fillStyle = 'rgba(10, 12, 18, 0.78)';
  x.fillRect(px + imgW - 210, py + 12, 198, 34);
  x.fillStyle = '#FFE08A';
  x.font = '700 18px "DejaVu Sans Mono", monospace';
  x.textAlign = 'right';
  x.fillText(timestamp, px + imgW - 22, py + 29);
 }

 // Handwritten / bold caption on Polaroid bottom strip or CCTV footer
 if (caption) {
  x.fillStyle = style === 'polaroid' ? '#1C1A2B' : '#D8E2F2';
  x.font = '700 26px "DejaVu Sans", Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(caption, 0, cardH / 2 - bottomPad / 2);
 }

 x.restore();

 // Camera shutter flash burst (0.15s white screen flash on entry)
 if (flash > 0.01) {
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = `rgba(255, 250, 240, ${clamp(flash) * 0.78})`;
  x.fillRect(0, 0, W, H);
  x.restore();
 }
}

function drawBanner(x, title, opts) {
 const { y = H * 0.14, progress = null, accent = '#F6B73C', alpha = 1 } = opts || {};
 if (alpha <= 0.01) return;
 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 x.globalAlpha = clamp(alpha);
 const bw = W * 0.86, bh = progress !== null ? 112 : 84;
 x.fillStyle = 'rgba(16, 12, 28, 0.88)';
 x.strokeStyle = accent;
 x.lineWidth = 3;
 x.beginPath();
 x.roundRect((W - bw) / 2, y - bh / 2, bw, bh, 16);
 x.fill();
 x.stroke();

 x.fillStyle = '#FFF6EA';
 x.font = '700 32px "DejaVu Sans", Arial, sans-serif';
 x.textAlign = 'center';
 x.textBaseline = 'middle';
 x.fillText(title, W / 2, y - (progress !== null ? 14 : 0));

 if (progress !== null) {
  const barW = bw - 64;
  const bx = (W - barW) / 2;
  const by = y + 22;
  x.fillStyle = 'rgba(255,255,255,0.16)';
  x.beginPath();
  x.roundRect(bx, by, barW, 14, 7);
  x.fill();
  x.fillStyle = accent;
  x.beginPath();
  x.roundRect(bx, by, barW * clamp(1 - progress), 14, 7);
  x.fill();
 }
 x.restore();
}
