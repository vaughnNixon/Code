// ===== NOIR CASEFILE MIXED-MEDIA OVERLAY HELPERS =====
// Preloads AI clue images, draws Polaroid/CCTV evidence cards, shutter flashes,
// puzzle countdown banners, 1.4x zoom + vector clue highlights, speaker tags, and synced captions.

const CLUES = {};

function preloadClues(manifest) {
 const keys = Object.keys(manifest);
 if (keys.length === 0) return Promise.resolve();
 return Promise.all(keys.map(k => new Promise((res, rej) => {
  const img = new Image();
  img.onload = () => { CLUES[k] = img; res(); };
  img.onerror = () => rej(new Error('Failed to load clue: ' + manifest[k]));
  img.src = manifest[k];
 })));
}

function drawEvidenceCard(x, img, opts) {
 if (!img) return;
 const {
  cx = W / 2, cy = H * 0.48,
  cardW = W >= H ? W * 0.48 : W * 0.84,
  style = 'polaroid',     // 'polaroid' | 'cctv'
  badge = 'EVIDENCE #01',
  caption = '',
  timestamp = '',
  slide = 1,
  tilt = -0.02,
  zoom = 1,
  cardScale = 1,          // optional whole-card zoom punch (e.g. 1.0 -> 1.12 on clue reveal)
  focus = [0.5, 0.5],
  ring = 0,
  ringRadius = 78,
  ringColor = '#FF3B30',
  flash = 0,
  panX = 0,               // subtle horizontal pan (±15px) for zero-static-frame drift
  panY = 0,
 } = opts || {};

 const pad = style === 'polaroid' ? 20 : 12;
 const bottomPad = style === 'polaroid' ? (caption ? 76 : 48) : (caption ? 48 : 22);
 const imgW = cardW - pad * 2;
 const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
 const imgH = Math.round(imgW * aspect);
 const cardH = imgH + pad + bottomPad;

 const enterOffset = (1 - ease(slide)) * 160;
 const alpha = ease(clamp(slide * 1.6));

 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 x.globalAlpha = alpha;
 x.translate(cx, cy + enterOffset);
 x.rotate(tilt * (0.4 + 0.6 * ease(slide)));
 if (cardScale !== 1) x.scale(cardScale, cardScale);

 x.shadowColor = 'rgba(0, 0, 0, 0.68)';
 x.shadowBlur = 34;
 x.shadowOffsetY = 16;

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

 const px = -cardW / 2 + pad;
 const py = -cardH / 2 + pad;
 x.save();
 x.beginPath();
 x.rect(px, py, imgW, imgH);
 x.clip();

 // Ensure panX/panY always have headroom so drift never collapses to 0 at zoom=1.0
 const dz = (panX || panY) ? Math.max(zoom, 1.06) : zoom;
 const fx = focus[0] * imgW;
 const fy = focus[1] * imgH;
 const ox = clamp(imgW / 2 - fx * dz + panX, imgW * (1 - dz), 0);
 const oy = clamp(imgH / 2 - fy * dz + panY, imgH * (1 - dz), 0);
 x.drawImage(img, px + ox, py + oy, imgW * dz, imgH * dz);

 if (style === 'cctv') {
  x.fillStyle = 'rgba(0, 20, 14, 0.14)';
  for (let sy = 0; sy < imgH; sy += 6) {
   x.fillRect(px, py + sy, imgW, 2);
  }
 }

 if (ring > 0.01) {
  const pulse = 1 + Math.sin(ring * Math.PI * 3) * 0.04;
  x.strokeStyle = ringColor;
  x.lineWidth = 7;
  x.globalAlpha = alpha * clamp(ring * 1.4);
  x.beginPath();
  x.arc(px + ox + fx * dz, py + oy + fy * dz, ringRadius * pulse, 0, Math.PI * 2 * clamp(ring));
  x.stroke();
 }
 x.restore();

 if (badge) {
  x.fillStyle = style === 'cctv' ? '#E4493F' : '#1C1A2B';
  x.beginPath();
  x.roundRect(-cardW / 2 + 16, -cardH / 2 - 18, 224, 36, 8);
  x.fill();
  x.fillStyle = '#FFF7EA';
  x.font = '700 19px "DejaVu Sans", Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(badge, -cardW / 2 + 128, -cardH / 2);
 }

 if (timestamp) {
  x.fillStyle = 'rgba(10, 12, 18, 0.78)';
  x.fillRect(px + imgW - 196, py + 10, 186, 32);
  x.fillStyle = '#FFE08A';
  x.font = '700 17px "DejaVu Sans Mono", monospace';
  x.textAlign = 'right';
  x.textBaseline = 'middle';
  x.fillText(timestamp, px + imgW - 18, py + 26);
 }

 if (caption) {
  x.fillStyle = style === 'polaroid' ? '#1C1A2B' : '#D8E2F2';
  x.font = '700 24px "DejaVu Sans", Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(caption, 0, cardH / 2 - bottomPad / 2);
 }
 x.restore();

 if (flash > 0.01) {
  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = `rgba(255, 250, 240, ${clamp(flash) * 0.72})`;
  x.fillRect(0, 0, W, H);
  x.restore();
 }
}

function drawBanner(x, title, opts) {
 const { y = (W >= H ? H * 0.11 : H * 0.14), progress = null, accent = '#F6B73C', alpha = 1 } = opts || {};
 if (alpha <= 0.01) return;
 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 x.globalAlpha = clamp(alpha);
 const bw = W >= H ? Math.min(920, W * 0.62) : W * 0.88;
 const bh = progress !== null ? 104 : 74;
 x.fillStyle = 'rgba(16, 12, 28, 0.9)';
 x.strokeStyle = accent;
 x.lineWidth = 3;
 x.beginPath();
 x.roundRect((W - bw) / 2, y - bh / 2, bw, bh, 14);
 x.fill();
 x.stroke();

 x.fillStyle = '#FFF6EA';
 x.font = '700 30px "DejaVu Sans", Arial, sans-serif';
 x.textAlign = 'center';
 x.textBaseline = 'middle';
 x.fillText(title, W / 2, y - (progress !== null ? 14 : 0));

 if (progress !== null) {
  const barW = bw - 60;
  const bx = (W - barW) / 2;
  const by = y + 20;
  x.fillStyle = 'rgba(255,255,255,0.16)';
  x.beginPath();
  x.roundRect(bx, by, barW, 13, 6);
  x.fill();
  x.fillStyle = accent;
  x.beginPath();
  x.roundRect(bx, by, barW * clamp(1 - progress), 13, 6);
  x.fill();
 }
 x.restore();
}

function drawSpeakerBadge(x, label, color = '#F6B73C') {
 if (!label) return;
 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 const padX = 24;
 x.font = '700 24px "DejaVu Sans", Arial, sans-serif';
 const tw = x.measureText(label).width;
 const bw = tw + padX * 2, bh = 46;
 const bx = W >= H ? 64 : 48, by = W >= H ? 54 : 110;
 x.fillStyle = 'rgba(16, 12, 28, 0.88)';
 x.strokeStyle = color;
 x.lineWidth = 3;
 x.beginPath();
 x.roundRect(bx, by, bw, bh, 10);
 x.fill();
 x.stroke();
 x.fillStyle = color;
 x.textAlign = 'center';
 x.textBaseline = 'middle';
 x.fillText(label, bx + bw / 2, by + bh / 2 + 1);
 x.restore();
}

function _wrapLines(x, text, maxW) {
 const words = text.split(/\s+/);
 const lines = [];
 let cur = '';
 for (const w of words) {
  const cand = cur ? cur + ' ' + w : w;
  if (x.measureText(cand).width > maxW && cur) {
   lines.push(cur);
   cur = w;
  } else {
   cur = cand;
  }
 }
 if (cur) lines.push(cur);
 return lines;
}

function drawSubtitle(x, text, opts) {
 if (!text) return;
 const { y = (W >= H ? H - 88 : H - 240), speaker = '', accent = '#F6B73C' } = opts || {};
 x.save();
 x.setTransform(1, 0, 0, 1, 0, 0);
 const fontSize = W >= H ? 34 : 38;
 x.font = `700 ${fontSize}px "DejaVu Sans", Arial, sans-serif`;
 const maxTextW = W >= H ? W * 0.78 : W * 0.84;
 const fullText = speaker ? `${speaker}: ${text}` : text;
 const lines = _wrapLines(x, fullText, maxTextW);
 const lineH = fontSize * 1.32;
 const widest = Math.max(...lines.map(l => x.measureText(l).width));
 const boxW = Math.min(W * 0.92, widest + 56);
 const boxH = lines.length * lineH + 28;

 x.fillStyle = 'rgba(12, 8, 22, 0.84)';
 x.beginPath();
 x.roundRect((W - boxW) / 2, y - boxH / 2, boxW, boxH, 14);
 x.fill();

 x.textAlign = 'center';
 x.textBaseline = 'middle';
 const startY = y - ((lines.length - 1) * lineH) / 2;
 lines.forEach((ln, idx) => {
  const ly = startY + idx * lineH;
  if (idx === 0 && speaker && ln.startsWith(speaker + ':')) {
   const prefix = speaker + ': ';
   const rest = ln.slice(prefix.length);
   const pw = x.measureText(prefix).width;
   const rw = x.measureText(rest).width;
   const lx = W / 2 - (pw + rw) / 2;
   x.textAlign = 'left';
   x.fillStyle = accent;
   x.fillText(prefix, lx, ly);
   x.fillStyle = '#FFF9F0';
   x.fillText(rest, lx + pw, ly);
   x.textAlign = 'center';
  } else {
   x.fillStyle = '#FFF9F0';
   x.fillText(ln, W / 2, ly);
  }
 });
 x.restore();
}

function getActiveLine(t, voAt = 0.5) {
 const lines = window.VO_LINES || [];
 const vt = t - voAt;
 for (const ln of lines) {
  if (vt >= ln.start && vt <= ln.end + 0.12) return ln;
 }
 return null;
}

function getBeatWindow(beatIndex, voAt = 0.5) {
 const lines = (window.VO_LINES || []).filter(l => l.beat === beatIndex);
 if (!lines.length) return null;
 return {
  start: lines[0].start + voAt,
  end: lines[lines.length - 1].end + voAt,
  lines
 };
}
