// Handelswege über See: vom größten eigenen Hafen zu den wichtigsten Partnern, durch wirkliche Seegebiete. Feindliche Schiffe auf der Strecke kosten Einfuhr.
const HWEGE = new Map();
const hauptHafen = (S, c) => { let b = -1, w = -1; for (const i in MEER.hafen) if (S.b[i] === c) { const x = (istKern(+i, c) ? 10 : 0) + REG[i].v + gebWirk(S, +i, "hafen") * 2 + (+i === LAND[c].haupt ? 4 : 0); if (x > w) { w = x; b = +i; } } return b; };
// Kürzeste Seewege von einem Hafen aus. Gesperrte Durchfahrten zählen nicht
function seeBaum(S, c, h) { const D = { [h]: 0 }, vor = {}, Q = new Halde(); Q.rein(0, h); while (Q.n) { const [d, x] = Q.raus(); if (d > D[x] || !istSee(x) && x !== h) continue; for (const [y, w] of seeNetz()[x] || []) { if (istSee(x) && istSee(y) && engeZu(S, c, x - SEEN, y - SEEN)) continue; const e = d + w; if (e < (D[y] ?? 1e9)) { D[y] = e; vor[y] = x; Q.rein(e, y); } } } return { D, vor }; }
// [{ c, h, von, km, W: Orte, teil: Anteil am Handel, gef: Gefahr 0 bis 1, wo: gefährlichstes Seegebiet }]
function handelsLinien(S, c, n = 6) {
  const h = hauptHafen(S, c); if (h < 0) return []; const s = S.spiel + c, key = S.rn + "|" + mon(S) + S.b.join(), M = HWEGE.get(s); let B = M?.key === key && M.h === h ? M.B : null; if (!B) { B = seeBaum(S, c, h); HWEGE.set(s, { key, h, B }); if (HWEGE.size > 90) HWEGE.delete(HWEGE.keys().next().value); }
  const P = []; for (const x in LAND) if (x !== c && S.n[x].lebt) { const v = (S.w[c].partner?.[x] || 0) + (S.w[x].partner?.[c] || 0); if (v > 1e-6 && !krieg(S, c, x)) P.push([x, v]); } const ges = P.reduce((q, x) => q + x[1], 0) || 1; P.sort((a, b) => b[1] - a[1]); const O = [], G = {};   // G: Wer das Seegebiet beherrscht, fängt auch abseits seiner Flotten Frachter ab
  for (const [x, v] of P) { if (O.length >= n) break; if (REG.some((r, i) => S.b[i] === c && r.nb.some(j => S.b[j] === x && !nass(i, j)))) continue; const z = hauptHafen(S, x); if (z < 0 || B.D[z] == null) continue; const W = [z]; let y = z; while (B.vor[y] != null) { y = B.vor[y]; W.unshift(y); } let frei = 1, wo = null, max = 0; for (const o of W) if (istSee(o)) { const k = feindSee(S, c, o - SEEN), g = MEER.zonen[o - SEEN][1], u = Math.max(k < .3 ? 0 : k / (k + 14), G[g] ??= (() => { const q = seeKontrolle(S, c, g); return q.sie > q.wir + .5 ? (q.sie - q.wir) / (q.sie + q.wir + 12) * .16 : 0; })()); if (u > max) { max = u; wo = o; } frei *= 1 - u; } O.push({ c: x, von: h, h: z, km: B.D[z], W, teil: v / ges, gef: 1 - frei, wo }); }
  return O;
}
// Verlust an Einfuhr durch Feinde auf den Handelswegen, 0 bis .5
const wegVerlust = (S, c) => { let s = 0; for (const l of handelsLinien(S, c)) s += l.teil * l.gef; return Math.min(.5, s); };
const gefahrWort = g => g < .03 ? "sicher" : g < .15 ? "etwas unsicher" : g < .35 ? "gefährlich" : "sehr gefährlich";
