// Étape 2 : sélection par croissance de région (BFS, 4-voisinage).
// Chaque voisin est comparé à la couleur du pixel de départ pour limiter la dérive.
function selectRegion(pixels, w, h, start, threshold) {
  const mask = new Uint8Array(w * h);
  if (start < 0 || start >= w * h) return mask;
  const r0 = pixels[4 * start], g0 = pixels[4 * start + 1], b0 = pixels[4 * start + 2];
  const limit = threshold * threshold;
  const queue = new Int32Array(w * h);           // chaque pixel entre au plus une fois
  let head = 0, tail = 0;
  queue[tail++] = start;
  mask[start] = 1;                               // marqué dès l'ajout
  const visit = n => {
    if (mask[n]) return;
    const dr = pixels[4 * n] - r0, dg = pixels[4 * n + 1] - g0, db = pixels[4 * n + 2] - b0;
    if (dr * dr + dg * dg + db * db <= limit) { mask[n] = 1; queue[tail++] = n; }
  };
  while (head < tail) {
    const i = queue[head++], x = i % w, y = (i - x) / w;
    if (x > 0) visit(i - 1);                     // gauche (sans sauter de ligne)
    if (x < w - 1) visit(i + 1);                 // droite
    if (y > 0) visit(i - w);                     // haut
    if (y < h - 1) visit(i + w);                 // bas
  }
  return mask;
}

// Étape 3 : copie RGB du candidat là où le masque vaut 1, alpha de la source conservé.
function composite(source, candidate, mask) {
  const out = new Uint8ClampedArray(source);     // copie : source reste intacte
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      out[4 * i] = candidate[4 * i];
      out[4 * i + 1] = candidate[4 * i + 1];
      out[4 * i + 2] = candidate[4 * i + 2];
    }
  }
  return out;
}

// Étape 4 : IoU = intersection / union ; deux masques vides valent 1.
function overlap(predicted, expected) {
  let inter = 0, union = 0;
  for (let i = 0; i < predicted.length; i++) {
    const p = predicted[i] ? 1 : 0, e = expected[i] ? 1 : 0;
    inter += p & e;
    union += p | e;
  }
  return union === 0 ? 1 : inter / union;
}
