// Versorgungsnetz: Nachschub fließt von der Hauptstadt über Bahn, Straße und See zu jeder Provinz. Jeder Abschnitt hat eine Leistung in Einheiten,
// jeder Verband lastet auf seinem ganzen Weg. Verluste stehen in Punkten von 100 und gehen über versorgung() in Kampf, Zustand und Anzeige ein.
const NETZE = new Map(), LAGERWEG = .6;                              // so viel kosten km jenseits eines großen Lagers
const LINIEMAX = { kern: 12, fremd: 45 };                            // im Kernland versorgt die Umgebung mit, im besetzten Land kaum
const nachBasis = (S, c, i) => REG[i].o === c || REG[i].o === S.b[i] ? LINIEMAX.kern : LINIEMAX.fremd;
// Punkte je Abschnitt: Bahn ist billig, die Straße teuer, dazu Gelände, Wetter und Schäden
function nachKante(S, c, i, j) {
  const d = km(i, j), weg = 1.5 / klemm(wegInfra(S, j) * GART[gelArt(j)][1] * WETTER[wetter(S, j)][1], .25, 1.4) * d / 100, b = Math.min(schiene(S, i), schiene(S, j)); return b >= .5 && bahnGeht(S, c, i) && bahnGeht(S, c, j) ? { p: Math.min(weg, d / 100 * .32 / (.5 + .35 * b)), bahn: 1 } : { p: weg, bahn: 0 };
}
// Leistung einer Provinz in Einheiten, die sie zugleich durchleiten kann
const nachKap = (S, i) => 8 + 20 * schiene(S, i) + 7 * gebWirk(S, i, "strasse") + 5 * gebWirk(S, i, "lager") + (S.rx?.[i]?.inf || 0) * .3;
const nachKapSee = (S, c) => 5 + (S.w[c]?.tonn || 0) * 7 + S.n[c].flotte * 1.5;
const nachLastA = a => (a.eh || []).reduce((s, u) => s + (u.p || 0) * (TYP[u.k].oel > 1 ? 1.5 : 1), 0);
// Ein Netz gilt weiter, wenn sich nur Provinzen geändert haben, die es nicht berühren
function netzGilt(S, c, M) { let neu = false; for (let i = 0; i < M.b.length; i++) if (M.b[i] !== S.b[i]) { if (M.N.P?.[i] != null || darfHin(S, c, i)) return false; neu = true; } if (neu) M.b = S.b.slice(); return true; }
function versNetz(S, c) {
  const s = S.spiel + "|" + c, kr = feinde(S, c).length > 0, key = mon(S) * 8 + (kr || c === S.ich ? S.woche || 0 : 0), M = NETZE.get(s); if (M && M.key === key && M.S === S && netzGilt(S, c, M)) return M.N; const ENG = {}, engZu = (x, y) => ENG[x * 1000 + y] ??= engeZu(S, c, x, y), FS = {}, feindDa = y => kr && S.arm && (FS[y] ??= feindSee(S, c, y));
  const H = heimat(S, c), L = {}, KP = {}, N = { c, H, last: L, seeLast: 0, seeKap: nachKapSee(S, c) }, A = (S.arm || []).filter(a => a.c === c && !a.f && a.i != null && a.see == null), viel = A.reduce((s, a) => s + nachLastA(a), 0), gaenge = viel > 20 ? 3 : 1;
  // Der Nachschub verteilt sich auf mehrere Strecken: Jeder Durchgang meidet, was schon voll ist
  for (let g = 0; g < gaenge; g++) { const P = {}, vor = {}, art = {}, Q = new Halde(), stau = x => { if (!g) return 0; const f = L[x] * gaenge / g / (KP[x] ??= nachKap(S, x)); return f > .8 ? Math.min(12, (f - .8) * 6) : 0; }; Object.assign(N, { P, vor, art });
  if (H >= 0 && REG[H]) { P[H] = 0; Q.rein(0, H); }
  const rein = (x, p, v, a) => { if (p < (P[x] ?? 1e9)) { P[x] = p; vor[x] = v; art[x] = a; Q.rein(p, x); } };
  while (Q.n) { const [p, x] = Q.raus(); if (p > P[x] || p > 150) continue;
    if (!istSee(x)) for (const j of REG[x].nb) if (!nass(x, j) && darfHin(S, c, j)) { const k = nachKante(S, c, x, j); rein(j, p + (L[j] ? stau(j) : 0) + k.p * (gebWirk(S, x, "lager") >= 2 ? LAGERWEG : 1), x, k.bahn ? "bahn" : "weg"); }
    const auf = istSee(x); if (auf || hatHafen(x) && gebWirk(S, x, "hafen") >= .5 || !auf && x === H && hatHafen(x)) for (const [y, w] of seeNetz()[x] || []) {
      if (!istSee(y)) { if (darfHin(S, c, y)) rein(y, p + 1.5 + w / 1000 + (gebWirk(S, y, "hafen") >= .5 ? 0 : 8), x, "see"); continue; }
      if (auf && engZu(x - SEEN, y - SEEN)) continue; rein(y, p + (auf ? 0 : 1.5) + w / 1000 * .9 + (feindDa(y - SEEN) > 1 ? 9 : 0), x, "see"); }
  }
  for (const a of A) if (P[a.i] != null) { const l = nachLastA(a) / gaenge; let x = a.i, see = false, n = 0; while (x != null && n++ < 400) { L[x] = (L[x] || 0) + l; if (art[x] === "see") see = true; x = vor[x]; } if (see) N.seeLast += l; } }
  NETZE.set(s, { key, N, S, b: S.b.slice() }); if (NETZE.size > 260) NETZE.delete(NETZE.keys().next().value); return N;
}
const netzNeu = (S, c) => NETZE.delete(S.spiel + "|" + c);
const linie = (S, c, i) => { const N = versNetz(S, c), W = []; if (N.P[i] == null) return null; let x = i, n = 0; while (x != null && n++ < 400) { W.unshift(x); x = N.vor[x]; } return W; };
// Engpass auf dem Weg: Wo ist die Last am weitesten über der Leistung? { i, last, kap, f } mit f = gelieferter Anteil
function engpass(S, c, i) {
  const N = versNetz(S, c), W = linie(S, c, i); if (!W) return null; let B = null; const nimm = (x, last, kap) => { const f = last > kap ? kap / last : 1; if (!B || f < B.f || f === B.f && last / kap > B.last / B.kap) B = { i: x, last, kap, f }; };
  for (const x of W) if (!istSee(x) && x !== N.H) nimm(x, N.last[x] || 0, nachKap(S, x)); if (W.some(istSee)) nimm(-1, N.seeLast, N.seeKap); return B || { i, last: 0, kap: nachKap(S, i), f: 1 };
}
// Abzug für eine Provinz in Punkten
function linienAbzug(S, c, i) {
  if (!S.tr || heimat(S, c) < 0 || !darfHin(S, c, i)) return 0; const N = versNetz(S, c), p = N.P[i], hoch = nachBasis(S, c, i), lager = nahGeb(S, c, i, "lager"); if (p == null) return Math.max(0, hoch - lager * 3);
  const E = engpass(S, c, i), eng = E && E.f < 1 ? (1 - E.f) * (hoch === LINIEMAX.kern ? 24 : 45) / (1 + lager * .25) : 0; return Math.min(hoch, Math.max(0, p - 5)) + Math.min(35, eng);
}
// Warum steht es hier so, und was hilft? [{ t, p, tat: { geb, i } | { geh } }], das Schwerste zuerst
function versErklaer(S, c, i, a) {
  const O = [], N = versNetz(S, c), W = linie(S, c, i), w = S.w[c], D = logDeckung(S, c), nenn = x => x === -1 ? "auf See" : inReg(x);
  if (a?.ks || kesselOrt(S, c, i)) O.push({ t: "Eingekesselt. Es gibt keinen Weg zur Hauptstadt oder zu einem Hafen", p: Math.max(25, a ? kesselAbzug(S, a) : 25), hilf: "Brich mit dem Verband aus oder öffne den Weg von außen. Ein Versorgungslager streckt die Vorräte", tat: { geb: "lager", i } });
  if (!W && !kesselOrt(S, c, i)) O.push({ t: "Keine durchgehende Versorgungslinie", p: linienAbzug(S, c, i), hilf: "Ein Hafen oder Durchmarschrecht schafft eine Verbindung", tat: { geh: "nachschub" } });
  if (W) { const E = engpass(S, c, i), p = N.P[i], ln = Math.min(nachBasis(S, c, i), Math.max(0, p - 5));
    if (E.f < 1) O.push({ t: E.i === -1 ? `Zu wenig Schiffe: ${Math.round(E.last)} Einheiten hängen am Seeweg, er schafft ${Math.round(E.kap)}` : `Engpass ${nenn(E.i)}: ${Math.round(E.last)} Einheiten hängen daran, die Strecke schafft ${Math.round(E.kap)}`, p: (1 - E.f) * (nachBasis(S, c, i) === LINIEMAX.kern ? 24 : 45), hilf: E.i === -1 ? "Mehr Handelsschiffe oder weniger Truppen in Übersee" : "Bahn und Straßen dort ausbauen oder Truppen verteilen", tat: E.i === -1 ? { geh: "marine" } : { geb: gebStufe(S, E.i, "knoten") < 5 ? "knoten" : "strasse", i: E.i } });
    if (ln > 3) { let b = null; for (let q = 1; q < W.length; q++) { const x = W[q]; if (istSee(x)) continue; const d = N.P[x] - N.P[W[q - 1]]; if (!b || d > b.d) b = { x, d }; } const kap = b && gebD(S, b.x, "knoten") > .3; O.push({ t: kap ? `Die Bahn ${inReg(b.x)} ist beschädigt` : b && N.art[b.x] === "weg" ? `Kein Bahnanschluss ${inReg(b.x)}, alles läuft über Straßen` : `Langer Weg von ${REG[N.H].n}`, p: ln, hilf: kap ? "Die Bahn reparieren" : b && N.art[b.x] === "weg" ? "Die Eisenbahn dort bauen" : "Ein Versorgungslager in der Nähe hilft", tat: kap ? { rep: "knoten", i: b.x } : { geb: b && N.art[b.x] === "weg" ? "knoten" : "lager", i: b && N.art[b.x] === "weg" ? b.x : i } }); } }
  if (D.oel < .97) O.push({ t: "Dem Land fehlt Treibstoff", p: (1 - D.oel) * (a ? 78 * Math.min(1.1, armSchnittT(a, "oel") / 1.3) : 40), hilf: "Öl kaufen oder fördern, eine Raffinerie bauen", tat: { geh: "rohstoffe" } });
  if (D.nahr < .97) O.push({ t: "Dem Land fehlen Lebensmittel", p: (1 - D.nahr) * 60, hilf: "Nahrung kaufen oder Höfe bauen", tat: { geh: "rohstoffe" } });
  if (D.ausr < .97 || D.teile < .97) O.push({ t: "Waffen und Ersatzteile sind knapp", p: (1 - D.ausr) * 14 + (1 - D.teile) * 30, hilf: "Stahl, Kautschuk und Kupfer beschaffen", tat: { geh: "rohstoffe" } });
  if (D.pers < .9) O.push({ t: "Es fehlen Rekruten", p: (1 - D.pers) * 30, hilf: "Mehr Wehrdienst oder weniger Einheiten", tat: { geh: "truppen" } });
  if (w.infra < 55) O.push({ t: "Straßen und Bahnen im ganzen Land sind schwach", p: (70 - w.infra) * .35, hilf: "Infrastruktur in den Provinzen fördern", tat: { geh: "regionen" } });
  return O.filter(o => o.p >= 1.5).sort((x, y) => y.p - x.p);
}
const armSchnittT = (a, f) => { let s = 0, n = 0; for (const k in a.u) { s += a.u[k] * TYP[k][f]; n += a.u[k]; } return n ? s / n : 0; };
const linienText = (S, c, i) => { const W = linie(S, c, i), N = versNetz(S, c); if (!W) return "Keine Verbindung zur Hauptstadt"; if (W.length === 1) return "Hier beginnt der Nachschub"; const L = W.filter(x => !istSee(x)), see = W.some(istSee), mitte = L.slice(1, -1), zeig = mitte.length > 4 ? [mitte[0], mitte[mitte.length >> 1], mitte[mitte.length - 1]] : mitte; return `Von ${REG[N.H].n}${zeig.length ? " über " + aufz(zeig.map(x => REG[x].n)) : ""}${see ? ", ein Teil über See" : ""}`; };
// Die am stärksten überlasteten Orte eines Landes
function engpaesse(S, c) { const N = versNetz(S, c), O = []; for (const x in N.last) if (!istSee(+x) && +x !== N.H) { const k = nachKap(S, +x); if (N.last[x] > k) O.push({ i: +x, last: N.last[x], kap: k }); } if (N.seeLast > N.seeKap) O.push({ i: -1, last: N.seeLast, kap: N.seeKap }); return O.sort((a, b) => b.last / b.kap - a.last / a.kap); }
