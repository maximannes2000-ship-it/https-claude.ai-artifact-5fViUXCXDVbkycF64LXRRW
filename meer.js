// Verkehrsnetze für See und Luft. Grundlage ist die Seekarte in meerdaten.js, die aus der Küstenlinie der Karte berechnet ist.
// Orte haben eine Nummer: unter 1000 eine Provinz (Schiffe liegen dort im Hafen), ab 1000 ein Seegebiet (MEER.zonen[k - 1000]).
// Verband auf See: a.see Seegebiet, a.i nächster Hafen dazu (nur zum Rechnen von Entfernungen). a.weg darf beide Arten von Orten enthalten.
// Verladen: a.bord Nummer der Flotte. Der Verband fährt mit und kämpft erst wieder, wenn er an Land ist.
const SEEN = 1000, istSee = k => k >= SEEN, seeName = k => MEER.zonen[k - SEEN]?.[0] || "Offene See", ortName = k => istSee(k) ? seeName(k) : REG[k]?.n || "";
const ortVon = a => a.see != null ? SEEN + a.see : a.i, anLand = a => a.see == null && a.bord == null;
const hatHafen = i => !!MEER.hafen[i], hafenName = i => MEER.hafen[i]?.[0] || "";
const darfOrt = (S, a, k) => istSee(k) ? true : darfHin(S, a.c, k);
const RIDX = (() => { const m = {}; return n => m[n] ??= KARTE.r.findIndex(r => r.n === n || r.alt === n); })();
// Durchfahrten: [Name, Provinz, die sie beherrscht]. Gibraltar gehört zu keiner Provinz, dort entscheidet Großbritannien
const ENGE = {}; { const zi = n => MEER.zonen.findIndex(z => z[0] === n), e = (a, b, n, p) => { ENGE[zi(a) + "|" + zi(b)] = ENGE[zi(b) + "|" + zi(a)] = [n, p]; }; { const a = zi("Kattegat"), b = zi("Westliche Ostsee"), k = MEER.kanten.find(q => q[0] === a && q[1] === b || q[0] === b && q[1] === a); k[4] = "Dänische Meerengen"; k[5] = RIDX("Kopenhagen"); }
  for (const k of MEER.kanten) if (k[4]) e(MEER.zonen[k[0]][0], MEER.zonen[k[1]][0], k[4], k[5]); e("Alborán", "Golf von Cádiz", "Straße von Gibraltar", -1); }
function engeZu(S, c, x, y) { if ((NORDOST.has(x) && NORDOST.has(y)) && (S.monat < 6 || S.monat > 8)) return "Nordostweg im Winter"; const E = ENGE[x + "|" + y]; if (!E) return ""; const v = E[1] < 0 ? S.n.GBR.lebt && !S.n.GBR.exil && !["GER", "ITA"].includes(S.b[RIDX("Andalusien")]) ? "GBR" : S.b[RIDX("Andalusien")] : S.b[E[1]]; if (v && krieg(S, c, v)) return E[0]; if (E[0] === "Dänische Meerengen") { const h = S.b[RIDX("Hamburg und Holstein")]; if (h !== c && krieg(S, c, h)) return E[0]; } return ""; }   // wer Kiel hält, vermint die Zufahrt zur Ostsee

// Die Nordwestpassage ist mit den Schiffen jener Zeit nicht befahrbar, der Nordostweg entlang Sibiriens nur im Sommer
const NORDWEST = (a, b) => { const s = MEER.zonen[a][0] + MEER.zonen[b][0]; return /Tschuktschensee/.test(s) && /Davis|Grönland|Hudson|Labrador|Barents/.test(s); }, NORDOST = new Set(["Karasee", "Laptewsee", "Ostsibirische See", "Tschuktschensee"].map(n => MEER.zonen.findIndex(z => z[0] === n)));

// --- Netz ---
// Je Ort die Nachbarn: [Ort, km, Verlauf, vorwärts]. Ein Verlauf beginnt mit einem Punkt, danach folgen Unterschiede in Zehnteln
const seeNetz = (() => { let N = null; return () => { if (N) return N; N = {}; const zu = (a, b, km_, w) => { (N[a] ??= []).push([b, km_, w, 1]); (N[b] ??= []).push([a, km_, w, 0]); };
  for (const [a, b, d, w] of MEER.kanten) if (!NORDWEST(a, b)) zu(SEEN + a, SEEN + b, d, w); for (const i in MEER.hafen) { const H = MEER.hafen[i]; zu(+i, SEEN + H[5], Math.max(15, H[6]), H[7]); } for (const [a, b, d, w] of MEER.nah) if (!ENGE[MEER.hafen[a][5] + "|" + MEER.hafen[b][5]]) zu(a, b, d, w); return N; }; })();
const seeKante = (a, b) => (seeNetz()[a] || []).find(k => k[0] === b);
const LINIE = new Map();
// Verlauf einer Strecke in Kartenpunkten, immer von a nach b. An der Datumsgrenze springt x um 4000, das zeichnet die Karte getrennt
function seeLinie(a, b) {
  const s = a + ">" + b; if (LINIE.has(s)) return LINIE.get(s); const K = seeKante(a, b); let P = null; if (K) { P = []; const w = K[2]; let x = w[0], y = w[1]; P.push([x / 10, y / 10]); for (let q = 2; q < w.length; q += 2) { x += w[q]; y += w[q + 1]; P.push([x / 10, y / 10]); } if (!K[3]) P.reverse(); } LINIE.set(s, P); return P;
}
const lage = k => { if (istSee(k)) { const z = MEER.zonen[k - SEEN]; return [z[2], z[3]]; } return [REG[k].x, REG[k].y]; }, reede = i => { const H = MEER.hafen[i]; return H ? [H[3], H[4]] : lage(i); };
// Punkt nach dem Anteil f einer Strecke. Auf See entlang des Verlaufs, sonst gerade
function punktAuf(a, i, j, f) {
  if (a.f || istSee(i) || istSee(j) || a.seeweg) { const P = seeLinie(i, j); if (P) { let g = 0; const D = []; for (let q = 1; q < P.length; q++) { const dx = Math.abs(P[q][0] - P[q - 1][0]), d = dx > 2000 ? 0 : Math.hypot(dx, P[q][1] - P[q - 1][1]); D.push(d); g += d; } let r = g * f; for (let q = 0; q < D.length; q++) { if (r <= D[q] + 1e-9) { const t = D[q] ? r / D[q] : 0; return [P[q][0] + (P[q + 1][0] - P[q][0]) * t, P[q][1] + (P[q + 1][1] - P[q][1]) * t]; } r -= D[q]; } return P[P.length - 1]; } }
  const A = lage(i), B = lage(j); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
}
// Welcher Hafen liegt einem Seegebiet am nächsten? Über das Wasser gemessen
const zonenHafen = (() => { let M = null; return z => { if (!M) { M = {}; const D = {}, Q = []; for (const i in MEER.hafen) { const H = MEER.hafen[i], k = SEEN + H[5]; if (!(k in D) || H[6] < D[k]) { D[k] = H[6]; M[H[5]] = +i; } } for (const k in D) Q.push([D[k], +k, M[k - SEEN]]); while (Q.length) { Q.sort((a, b) => a[0] - b[0]); const [d, k, h] = Q.shift(); if (d > D[k]) continue; for (const [n, w] of seeNetz()[k]) if (istSee(n) && d + w < (D[n] ?? 1e9)) { D[n] = d + w; M[n - SEEN] = h; Q.push([d + w, n, h]); } } } return M[z]; }; })();

// --- Wetter auf See ---
const SEEWETTER = { ruhig: ["Ruhige See", 1], wind: ["Rauer Seegang", .88], sturm: ["Sturm", .65], eis: ["Treibeis", .45] };
function seeWetter(S, z) { const Z = MEER.zonen[z]; if (!Z) return "ruhig"; const b = 2.5 * (Math.atan(Math.exp(-.8 * Z[3] / 636.6)) - Math.PI / 4) * 180 / Math.PI, mo = (S.monat + (b < 0 ? 6 : 0)) % 12, win = mo === 11 || mo <= 2, h = hashZahl(z + "see" + mon(S)); if (Math.abs(b) > 68 && !/Nordkap|Barentssee|Norweg|Lofoten/.test(Z[0]) && (mo >= 9 || mo <= 4) || win && /Bottnisch|Weißes|Finnischer/.test(Z[0])) return "eis"; if (Math.abs(b) > 35) return h < (win ? .3 : .06) ? "sturm" : h < (win ? .7 : .35) ? "wind" : "ruhig"; return h < .07 && mo >= 5 && mo <= 10 ? "sturm" : h < .25 ? "wind" : "ruhig"; }
const seeBremse = (S, k) => istSee(k) ? SEEWETTER[seeWetter(S, k - SEEN)][1] : 1;

// --- Reichweite der Schiffe ---
const SEEWEITE = { uboot: 8000, zer: 5000, kreuz: 7000, schlacht: 6500, traeger: 7500 };   // so weit darf sich ein Schiff vom nächsten eigenen oder verbündeten Hafen entfernen, in km
const flottenWeite = (S, a) => { let m = 1e9; for (const k in a.u) if (a.u[k] > .05 && SEEWEITE[k]) m = Math.min(m, SEEWEITE[k]); return (m === 1e9 ? 5000 : m) * (1 + Math.min(.3, S.n[a.c].technik * .012)) * klemm(S.w[a.c]?.deck?.oel ?? 1, .4, 1); };
const FERNM = new Map();
function hafenFern(S, c) {                                          // km von jedem Ort bis zum nächsten eigenen oder verbündeten Hafen
  const s = c + "|" + S.spiel, k = S.b.join() + mon(S), M = FERNM.get(s); if (M && M.k === k) return M.D; const D = {}, Q = new Halde(); for (const i in MEER.hafen) if (darfHin(S, c, +i)) { D[i] = 0; Q.rein(0, +i); }
  while (Q.n) { const [d, x] = Q.raus(); if (d > D[x]) continue; for (const [y, w] of seeNetz()[x] || []) { const e = d + w; if (e < (D[y] ?? 1e9) && !(istSee(x) && istSee(y) && engeZu(S, c, x - SEEN, y - SEEN))) { D[y] = e; Q.rein(e, y); } } } FERNM.set(s, { k, D }); if (FERNM.size > 80) FERNM.delete(FERNM.keys().next().value); return D;
}
// Kleinster zuerst
function Halde() { this.H = []; this.n = 0; }
Halde.prototype.rein = function (w, x) { const H = this.H; let i = this.n++; H[i] = [w, x]; while (i) { const p = i - 1 >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
Halde.prototype.raus = function () { const H = this.H, o = H[0], l = H[--this.n]; H.length = this.n; if (this.n) { H[0] = l; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= this.n) break; if (k + 1 < this.n && H[k + 1][0] < H[k][0]) k++; if (H[i][0] <= H[k][0]) break; [H[i], H[k]] = [H[k], H[i]]; i = k; } } return o; };

// --- Laderaum: So viele Einheiten kann ein Land zugleich über See bringen ---
const TRANS = 4500, BELADEN = .45;                                   // km im Monat, Monate zum Beladen und noch einmal zum Entladen
const aufSee = a => !a.f && !a.l && (a.see != null || a.bord != null || (a.weg || []).some(istSee) || a.seeweg);
function ladeRaum(S, c) { let b = 0; for (const a of armLand(S, c)) if (aufSee(a)) b += armStark(a); return { ges: 3 + Math.round(S.n[c].flotte * 3 + (S.w[c]?.tonn || 0) * 1.6), belegt: b }; }
const seeGrenze = (S, c) => [900, 2500, 7000, 14000][klemm(Math.floor(S.n[c].flotte), 0, 3)];   // so weit reicht ein Seetransport ohne Zwischenhafen, in km
const NASS = new Set(); for (const [a, b] of [["Sizilien", "Kalabrien"], ["Karafuto", "Hokkaido"], ["Krim", "Nordkaukasus"], ["Kopenhagen", "Göteborg"], ["Madras", "Ceylon"], ["Malaya", "Sumatra"]]) { const i = RIDX(a), j = RIDX(b); NASS.add(i + "|" + j); NASS.add(j + "|" + i); }
const nass = (i, j) => NASS.has(i + "|" + j);                         // Nachbarn, zwischen denen Wasser liegt

// --- Luft ---
const LUFTWEITE = { jagd: 650, bomb: 1500, trans: 2000 };             // Einsatzradius in km. Verlegen geht doppelt so weit
const flugfeld = (S, i) => gebWirk(S, i, "flugpl") >= .5;
const luftWeite = (S, a) => { let s = 0, n = 0; for (const k in a.u) if (LUFTWEITE[k]) { s += a.u[k] * LUFTWEITE[k]; n += a.u[k]; } return (n ? s / n : 900) * (1 + .12 * (Math.max(1, armSchnitt(a, "m")) - 1)); }, bombWeite = (S, a) => LUFTWEITE.bomb * (1 + .12 * (Math.max(1, armSchnitt(a, "m")) - 1));
const traegerPlatz = f => Math.floor((f.u?.traeger || 0) + .35) * 2;

// --- Wege ---
// Kürzester Weg in Monaten: { t, w: Orte nach dem Start }. Heer über Land und mit Laderaum über See, Flotten nur über befahrbares Wasser, Flieger von Platz zu Platz
function pfad(S, a, z, o = {}) {
  const c = a.c, start = o.von ?? ortVon(a), v = armTempo(S, a); if (start === z) return { t: 0, w: [] };
  if (a.l) return luftPfad(S, a, start, z, v); if (z != null && (a.f ? !istSee(z) && !hatHafen(z) : istSee(z))) return null;
  const D = new Float64Array(SEEN + MEER.zonen.length).fill(1e9), vor = new Int16Array(D.length).fill(-1), M = a.f ? null : new Float64Array(D.length), Q = new Halde(), N = seeNetz(), fern = a.f ? hafenFern(S, c) : null, weit = a.f ? flottenWeite(S, a) : seeGrenze(S, c), max = o.max ?? 1e9; D[start] = 0; Q.rein(0, start);
  while (Q.n) { const [d, i] = Q.raus(); if (d > D[i]) continue; if (i === z || d > max) break; const auf = istSee(i);
    const geh = (j, t, m) => { if (d + t < D[j]) { D[j] = d + t; vor[j] = i; if (M) M[j] = m; Q.rein(d + t, j); } };
    if (!a.f && !auf) for (const j of REG[i].nb) if (!nass(i, j) && darfHin(S, c, j)) geh(j, landWeg(S, a, i, j, v), 0);
    if (!a.f && o.trocken || !auf && !hatHafen(i)) continue;
    for (const [j, w] of N[i] || []) { const jz = istSee(j); if (!jz && !darfHin(S, c, j)) continue; if (auf && jz && engeZu(S, c, i - SEEN, j - SEEN)) continue;
      if (a.f) { if (jz && (fern[j] ?? 1e9) > weit && (fern[j] ?? 1e9) > (fern[i] ?? 1e9) - 1) continue; geh(j, w / (v * seeBremse(S, j)), 0); } else { const m = M[i] + w; if (m > weit) continue; geh(j, (auf ? 0 : BELADEN) + w / (TRANS * seeBremse(S, j)) * (jz && feindSee(S, c, j - SEEN) > 1 ? 1.6 : 1) + (jz ? 0 : BELADEN), jz ? m : 0); } } }
  if (z == null) return D; if (D[z] > 1e8) return null; const w = []; for (let i = z; i !== start; i = vor[i]) w.unshift(i); return { t: D[z], w };
}
function luftPfad(S, a, start, z, v) {                              // Zwischenlandungen nur auf erlaubten Flugplätzen
  if (istSee(z) || !darfHin(S, a.c, z) || !flugfeld(S, z)) return null; const i0 = istSee(start) ? a.i : start, weit = luftWeite(S, a) * 2, F = []; for (let i = 0; i < REG.length; i++) if (i !== i0 && darfHin(S, a.c, i) && flugfeld(S, i)) F.push(i); const D = { [i0]: 0 }, vor = {}, Q = new Halde(); Q.rein(0, i0);
  while (Q.n) { const [d, i] = Q.raus(); if (d > D[i]) continue; if (i === z) break; for (const j of F) { const k = km(i, j); if (k > weit) continue; const t = d + .1 + k / v; if (t < (D[j] ?? 1e9)) { D[j] = t; vor[j] = i; Q.rein(t, j); } } }
  if (D[z] == null) return null; const w = []; for (let i = z; i !== i0; i = vor[i]) w.unshift(i); return { t: D[z], w };
}
// Dauer eines Wegstücks in Monaten
function stueck(S, a, i, j) {
  if (a.l) return .1 + km(istSee(i) ? a.i : i, j) / armTempo(S, a); const K = istSee(i) || istSee(j) || a.f || nass(i, j) || !REG[i].nb.includes(j) ? seeKante(i, j) : null;
  if (K) return a.f ? K[1] / (armTempo(S, a) * seeBremse(S, j)) : (istSee(i) ? 0 : BELADEN) + K[1] / (TRANS * seeBremse(S, j)) * (istSee(j) && feindSee(S, a.c, j - SEEN) > 1 ? 1.6 : 1) + (istSee(j) ? 0 : BELADEN);
  if (istSee(i) || istSee(j)) return 1e3; const l = landWeg(S, a, i, j, armTempo(S, a)), k = a.f ? null : seeKante(i, j); return k ? Math.min(l, 2 * BELADEN + k[1] / TRANS) : l;
}
// Warum geht es nicht? Ein klarer Satz für den Spieler
function wegSperre(S, a, z) {
  const c = a.c, n = ortName(z);
  if (a.f) { if (!istSee(z) && !hatHafen(z)) return `${n} hat keinen Zugang zum Meer. Schiffe fahren nur auf dem Wasser und in Häfen`; const f = hafenFern(S, c)[z], w = flottenWeite(S, a); if (f != null && f > w) return `${n} liegt ${Math.round(f / 100) * 100} km vom nächsten eigenen Hafen entfernt. Diese Flotte kommt nur ${Math.round(w / 100) * 100} km weit`; const E = [...new Set(Object.entries(ENGE).filter(([k]) => engeZu(S, c, ...k.split("|").map(Number))).map(x => x[1][0]))]; return `Diese Flotte kann das Ziel nicht erreichen, da keine durchgehend befahrbare Seeverbindung besteht${E.length ? `. Gesperrt für dich: ${aufz(E)}` : ""}`; }
  if (a.l) return istSee(z) ? "Flieger brauchen einen Flugplatz oder einen Flugzeugträger" : !flugfeld(S, z) ? `${n} hat keinen einsatzbereiten Flugplatz. Bau dort zuerst einen` : `${n} liegt außerhalb der Reichweite, und auf dem Weg fehlt ein Flugplatz zum Zwischenlanden (höchstens ${Math.round(luftWeite(S, a) * 2 / 50) * 50} km je Flug)`;
  if (istSee(z)) return "Truppen können nicht auf dem Wasser stehen. Verlade sie in einem Hafen auf eine Flotte"; return `Kein Weg nach ${n}. Über Land fehlt die Verbindung, und für den Seeweg braucht es Häfen auf beiden Seiten und genug Kriegsschiffe als Schutz`;
}

// --- Feinde auf See ---
const flottenZone = a => a.see ?? MEER.hafen[a.i]?.[5], gebietVon = a => { const z = flottenZone(a); return z == null ? null : MEER.zonen[z][1]; };
const FSEE = { };
function feindSee(S, c, z) {                                         // Kampfkraft feindlicher Flotten in diesem Seegebiet, eigene abgezogen
  const s = S.spiel + "|" + S.rn + "|" + (S.arm?.length || 0); if (FSEE.s !== s) { FSEE.s = s; FSEE.M = {}; for (const a of S.arm || []) if (a.f) { const q = flottenZone(a); if (q != null) (FSEE.M[q] ??= []).push(a); } } let k = 0; for (const a of FSEE.M[z] || []) if (krieg(S, a.c, c)) k += seeKraftVon(S, a) * (a.see == null ? .4 : 1); else if (a.c === c || verb(S, a.c, c)) k -= seeKraftVon(S, a) * .8; return Math.max(0, k);
}
// Transporter laufen in ein Gebiet mit feindlichen Schiffen ein
function transportGefahr(S, a, z, L) { const k = feindSee(S, a.c, z); if (k < .5 || Math.random() > .55 * k / (k + 3)) return; const f = .08 + Math.random() * .22, n = armZahl(a) * f; armVerlust(S, a.c, [a], n / .6 > armZahl(a) ? n : n); a.zu = r1(Math.max(15, a.zu - 10)); if (a.c === S.ich) melde(S, L, `Feindliche Schiffe haben die Transporter mit ${armName(a)} angegriffen (${seeName(SEEN + z)}). ${Math.round(f * 100)} % der Truppen sind verloren.`, 2, "see", a.c); }

// --- Verladen und Entladen ---
const bordVon = (S, f) => armLand(S, f.c).filter(x => x.bord === f.id);
function verladen(S, a, f) {
  if (!f?.f || f.c !== a.c) return { ok: 0, t: "Wähl eine eigene Flotte" }; if (a.f) return { ok: 0, t: "Schiffe lassen sich nicht verladen" }; if (a.bord != null) return { ok: 0, t: `${armName(a)} ist schon an Bord` };
  if (a.l) { const p = traegerPlatz(f), b = bordVon(S, f).filter(x => x.l).reduce((s, x) => s + armZahl(x), 0); if (!p) return { ok: 0, t: `${armName(f)} hat keinen Flugzeugträger` }; if (b + armZahl(a) > p + .05) return { ok: 0, t: `Auf den Trägern ist nur Platz für ${p} Geschwader` }; if (km(a.i, f.i) > luftWeite(S, a)) return { ok: 0, t: "Die Träger sind zu weit weg" }; }
  else { if (a.see != null || f.see != null || a.i !== f.i) return { ok: 0, t: `Verladen geht nur, wenn Truppen und Flotte im selben Hafen liegen. ${armName(f)} liegt ${ortText(f)}` }; const R = ladeRaum(S, a.c); if (R.belegt + armStark(a) > R.ges) return { ok: 0, t: `Der Laderaum reicht nicht: ${R.belegt} von ${R.ges} Einheiten sind belegt, dieser Verband braucht ${armStark(a)}` }; }
  for (const k of ["weg", "z", "p", "wp", "bef", "an", "hilf", "pat", "sz", "bahn", "seeweg"]) delete a[k]; a.bord = f.id; a.man = 1; bordFolgt(S, f); return { ok: 1, t: `${armName(a)} geht an Bord von ${armName(f)}` };
}
function bordFolgt(S, f) { for (const x of bordVon(S, f)) { x.i = f.i; if (f.see != null) x.see = f.see; else delete x.see; } }
function entladen(S, a) {
  if (a.bord == null) return { ok: 0, t: `${armName(a)} ist nicht an Bord eines Schiffes` }; const f = findeArm(S, a.bord); if (!f) { delete a.bord; return { ok: 1, t: "Der Verband ist an Land" }; }
  if (a.l) { const F = []; for (let i = 0; i < REG.length; i++) if (darfHin(S, a.c, i) && flugfeld(S, i) && km(i, a.i) < luftWeite(S, a) * 2) F.push(i); const i = F.sort((x, y) => km(x, a.i) - km(y, a.i))[0]; if (i == null) return { ok: 0, t: "Kein eigener Flugplatz in Reichweite" }; delete a.bord; delete a.see; a.i = i; return { ok: 1, t: `${armName(a)} fliegt zurück ${nachReg(i)}` }; }
  if (f.see != null) return { ok: 0, t: "Entladen geht nur in einem eigenen oder verbündeten Hafen. An einer feindlichen Küste greifst du mit dem Verband an" }; if (!darfHin(S, a.c, f.i)) return { ok: 0, t: "Hier dürfen deine Truppen nicht an Land" }; delete a.bord; delete a.see; a.i = f.i; return { ok: 1, t: `${armName(a)} geht ${inReg(f.i)} an Land` };
}
// Landung von Bord: Küste neben dem Seegebiet der Flotte oder neben ihrem Hafen
const landeZiel = (S, a, i) => a.bord != null && !a.l && hatHafen(i) && (() => { const f = findeArm(S, a.bord); if (!f) return false; const z = flottenZone(f); return MEER.hafen[i][5] === z || !!seeKante(SEEN + z, SEEN + MEER.hafen[i][5]) && MEER.hafen[i][6] < 500; })();
const ortText = a => a.see != null ? `auf See (${seeName(SEEN + a.see)})` : a.f ? `im Hafen ${hafenName(a.i) || REG[a.i].n}` : inReg(a.i);

// --- Etappen: Wo steht der Verband nach jeder Runde? ---
function etappen(S, a, weg = a.weg, von = ortVon(a), p = a.p || 0, max = 30) {
  const o = [], dt = takt(S); let i = von, zeit = dt, r = 1, q = 0, f = p; while (weg && q < weg.length && r <= max) { const t = Math.max(.02, stueck(S, a, i, weg[q])), rest = (1 - f) * t; if (rest <= zeit + 1e-6) { zeit -= rest; i = weg[q++]; f = 0; if (q >= weg.length) { o.push({ r, i, j: null, f: 0, xy: a.f && !istSee(i) ? reede(i) : lage(i) }); break; } } else { f += zeit / t; zeit = dt; o.push({ r, i, j: weg[q], f, xy: punktAuf(a, i, weg[q], f) }); r++; } } return o;
}
const wegKm = (S, a, weg, von = ortVon(a)) => { let s = 0, i = von; for (const j of weg || []) { const K = a.l ? null : seeKante(i, j), l = !istSee(i) && !istSee(j) && REG[i].nb.includes(j) && !nass(i, j) && !a.f; s += K && !l ? K[1] : km(istSee(i) ? a.i : i, istSee(j) ? i : j); i = j; } return s; };
// Treibstoff für einen Weg in Tausend Tonnen: Verbrauch der Einheiten je 1.000 km
const spritWeg = (S, a, weg, von) => { let s = 0; for (const k in a.u) s += a.u[k] * TYP[k].oel; return +(s * wegKm(S, a, weg, von) / 1000 * (a.f ? 1.6 : a.l ? 1.2 : a.bahn ? .15 : .5)).toFixed(1); };

// --- Ältere Spielstände: falsche Standorte einmal berichtigen ---
function ortStart(S) {
  if (S.mv === 1 || !S.arm) return; S.mv = 1; const naechst = (a, ok) => { let b = -1, w = 1e9; for (let i = 0; i < REG.length; i++) if (darfHin(S, a.c, i) && ok(i)) { const d = km(i, a.i) + (S.b[i] === a.c ? 0 : 800); if (d < w) { w = d; b = i; } } return b; };
  for (const a of S.arm) { if (a.f && a.see == null && (!hatHafen(a.i) || !darfHin(S, a.c, a.i))) { const b = naechst(a, hatHafen); if (b >= 0) { a.i = b; } else if (hatHafen(a.i)) a.see = MEER.hafen[a.i][5]; for (const k of ["weg", "z", "p", "wp", "pat"]) delete a[k]; } if (a.l && a.bord == null && !flugfeld(S, a.i)) { const b = naechst(a, i => flugfeld(S, i)); if (b >= 0) a.i = b; for (const k of ["weg", "z", "p", "wp"]) delete a[k]; }
    if (a.weg?.length) { const z = a.z ?? a.weg.at(-1); delete a.weg; delete a.p; const P = z != null && z !== a.i ? pfad(S, a, z) : null; if (P) { a.weg = P.w; a.z = z; } else delete a.z; } if (a.hh != null && a.f && !hatHafen(a.hh)) delete a.hh; }
}
// Alle Verbände an erlaubten Orten? Leere Liste heißt: alles in Ordnung. Für die Prüfung
function ortsFehler(S) { const o = []; for (const a of S.arm || []) { const n = `${a.c} ${armName(a)} ${ortName(ortVon(a))}`; if (a.f && a.see == null && !hatHafen(a.i)) o.push(`${n}: Schiff an Land`); if (a.l && a.bord == null && !a.weg?.length && !flugfeld(S, a.i) && REG.some((_, j) => S.b[j] === a.c && flugfeld(S, j) && km(a.i, j) < 2000)) o.push(`${n}: Flieger ohne Flugplatz`); if (a.see != null && !a.f && a.bord == null && !a.weg?.length) o.push(`${n}: Truppen ohne Schiff auf See`); let i = ortVon(a); for (const j of a.weg || []) { if (a.l) { if (km(istSee(i) ? a.i : i, j) > luftWeite(S, a) * 2.6) o.push(`${n}: Flug zu weit`); } else if (a.f || istSee(i) || istSee(j)) { if (!seeKante(i, j)) o.push(`${n}: keine Wasserstraße ${ortName(i)} ${ortName(j)}`); } else if (!REG[i].nb.includes(j) && !seeKante(i, j)) o.push(`${n}: Sprung ${ortName(i)} ${ortName(j)}`); i = j; } } return o; }
// Zerstörter oder verlorener Flugplatz: Die Flieger weichen am Ende der Runde auf den nächsten brauchbaren aus
function flugAusweich(S, L) { for (const a of S.arm || []) { if (!a.l || a.bord != null || a.weg?.length || flugfeld(S, a.i)) continue; const w = luftWeite(S, a) * 2, von = a.i; if (!REG.some((_, j) => darfHin(S, a.c, j) && flugfeld(S, j) && km(a.i, j) < w)) continue; armWeichen(S, a, false); if (a.c === S.ich && a.i !== von) melde(S, L, `${armName(a)} weicht ${nachReg(a.i)} aus, der Flugplatz ${inReg(von)} ist nicht mehr zu gebrauchen.`, 1, "land", a.c, a.i); } }
// Flugplätze in der Nähe einer Provinz, nach Entfernung
const flugNah = (() => { const M = {}; return i => M[i] ??= REG.map((_, j) => j).filter(j => km(i, j) < 520).sort((x, y) => km(i, x) - km(i, y)); })();
// --- Was der Stab mit Flotten macht. Gilt für andere Länder und für die eigenen Flotten, solange du sie nicht selbst führst ---
// Im Frieden liegen sie verteilt in ihren Häfen. Im Krieg sichern sie die eigene Küste und die Wege des Gegners, angeschlagene kehren heim
function flottenStab(S, c, FL) {
  const K = feinde(S, c).filter(x => S.n[x].lebt && !S.n[x].exil), heim = a => a.hh != null && darfHin(S, c, a.hh) ? a.hh : naechsterHafen(S, a);
  for (const a of FL) { if (a.rep > 0) continue; if (a.see != null && !a.weg && (!K.length || a.zu < 48)) { const h = heim(a); if (h >= 0) armZiel(S, a, h); a.ausr = 1; } else if (a.ausr && a.see == null && !a.weg && a.zu >= 78) delete a.ausr; }
  if (!K.length) return; const Z = new Map(), plus = (z, w) => Z.set(z, (Z.get(z) || 0) + w), fern = hafenFern(S, c);
  for (const i in MEER.hafen) { const v = S.b[i], z = MEER.hafen[i][5]; if (v === c) plus(z, istKern(+i, c) ? .3 + REG[i].v * .16 : .15 + REG[i].v * .05); else if (K.includes(v)) plus(z, .4 + REG[i].v * .14); }
  // Eigene Frachter schützen, wo sie bedroht sind, und die Handelswege der Gegner stören
  for (const l of handelsLinien(S, c, 4)) if (l.gef > .04 && l.wo != null) plus(l.wo - SEEN, 1.6 * l.teil + l.gef); for (const x of K.sort((p, q) => S.n[q].flotte - S.n[p].flotte).slice(0, 3)) for (const l of handelsLinien(S, x, 3)) { const Q = l.W.filter(istSee); for (const o of [Q[0], Q[Q.length >> 1]]) if (o != null) plus(o - SEEN, 1.1 * l.teil); }
  for (const a of S.arm) if (a.see != null) { if (krieg(S, a.c, c)) plus(a.see, a.f ? .7 : 1.8); else if (a.c === c && !a.f) plus(a.see, 1.4); }
  const da = {}; for (const a of S.arm) if (a.f && (a.c === c || verb(S, a.c, c))) { const z = a.z != null && istSee(a.z) ? a.z - SEEN : a.see; if (z != null) da[z] = (da[z] || 0) + (a.c === c ? 1 : .5); }
  for (const a of FL) if (!a.auf || a.aufk) { const u = seeTeil(a, ["uboot"]), g = seeTeil(a, ["zer", "traeger"]); a.auf = u > g ? "jagd" : g > .8 ? "schutz" : ""; a.aufk = 1; }
  for (const a of FL) { if (a.rep > 0 || a.ausr || a.weg || a.zu < 55 || Math.random() < .35) continue; const ich = seeKraftVon(S, a), w0 = flottenWeite(S, a) * .75, hier = a.see; let b = null, w = -1; const D = pfad(S, a, null, { max: 2.5 });
    for (const [z, g] of Z) { const t = D[SEEN + z]; if (t > 2.4 || (fern[SEEN + z] ?? 1e9) > w0) continue; const f = feindSee(S, c, z), q = f > .3 ? klemm(ich / f, .1, 1.6) : 1, x = g * q / (1 + (da[z] || 0) * .8 - (z === hier ? .6 : 0)) / (1 + t * .8); if (x > w) { w = x; b = z; } }
    if (b != null && b !== hier && armZiel(S, a, SEEN + b).ok) { da[b] = (da[b] || 0) + 1; if (hier != null) da[hier]--; } }
}
// Transporter meiden: Versorgung einer Flotte auf See sinkt mit der Entfernung vom nächsten Hafen
const seeFern = (S, a) => a.see == null ? 0 : klemm((hafenFern(S, a.c)[SEEN + a.see] ?? 9999) / flottenWeite(S, a), 0, 1.4);
