// Einzelne Einheiten. Jeder Verband (S.arm) führt seine Einheiten in a.eh: { id, k Typ, nr, p Stärke 0 bis 1, e Erfahrung, o Moral, m Stufe der Ausrüstung 1 bis 5 (Aufträge dazu in modern.js), q Zustand des Geräts, nm eigener Name }
// a.u bleibt die Summe der Stärken je Typ, S.tr[c][k] der Landesschnitt. Verluste und Zuwachs aus dem übrigen Spiel laufen über ehSync in die Einheiten.
// Verbände: a.f = Flotte, a.l = Fluggeschwader, sonst Heer. Schalter des Spielers: S.autoheer (Heer wächst von selbst), S.autofuell (beschädigte Einheiten auffüllen)
const EHN = { inf: "Infanteriedivision", aufk: "Aufklärungsabteilung", art: "Artillerieverband", pak: "Panzerabwehrverband", flak: "Flugabwehrverband", mot: "motorisierte Division", mech: "mechanisierte Division", pz: "leichte Panzerdivision", mtp: "mittlere Panzerdivision", spz: "schwere Panzerdivision", jagd: "Jagdgeschwader", bomb: "Bombergeschwader", trans: "Transportgeschwader", zer: "Zerstörerflottille", uboot: "U-Boot-Flottille", kreuz: "Kreuzerdivision", schlacht: "Schlachtschiff", traeger: "Flugzeugträger" };
const LBK = LK.filter(k => !TYP[k].luft), FLK = LK.filter(k => TYP[k].luft), artVon = a => a.f ? 1 : a.l ? 2 : 0, typArt = k => TYP[k].see ? 1 : TYP[k].luft ? 2 : 0, artTypen = [LBK, SK, FLK];
const ehName = u => u.nm || (TYP[u.k].e === "Schiff" ? `${EHN[u.k]} ${u.nr}` : `${u.nr}. ${EHN[u.k]}`);
const EHGANZ = .97, ehStatus = u => u.bau ? "in Aufstellung" : u.p >= .9 ? "einsatzbereit" : u.p >= .6 ? "geschwächt" : "beschädigt";
const ehPersonal = u => Math.round(TYP[u.k].ps * Math.min(1, u.p) * 1000 / 50) * 50;
const ehWert = u => TYP[u.k].w * u.p * (.8 + u.e / 150) * (.85 + u.o / 400) * (1 + .1 * (u.m - 1)) * (.8 + .2 * (u.q ?? 85) / 100);
const ehVon = (S, c, art) => armVon(S, c).filter(a => art == null || artVon(a) === art).flatMap(a => a.eh || []);
const r4 = x => Math.round(x * 1e4) / 1e4, ehSum = (a, k) => { let s = 0; for (const u of a.eh) if (u.k === k) s += u.p; return s; };
function ehNeu(S, a, k, p, von) {
  const X = S.tr[a.c], x = X[k]; X.enr ??= {}; X.enr[k] = (X.enr[k] || 0) + 1; const h = (hashZahl(k + X.enr[k] + a.c) - .5) * 2;
  const u = { id: S.ehnr = (S.ehnr || 0) + 1, k, nr: X.enr[k], p: r4(p), e: r1(klemm((von?.e ?? x?.e ?? 20) + (von ? 0 : h * 6), 0, 100)), o: r1(klemm((x?.o ?? S.n[a.c].moral) + h * 4, 5, 100)), m: klemm(von?.m ?? Math.floor((x?.m ?? 1) + hashZahl(k + a.c + "m" + X.enr[k])), 1, STUFEN), q: Math.round(a.zu ?? 85) }; if (p < EHGANZ && von?.bau) u.bau = 1; a.eh.push(u); return u;
}
// Einheiten an die Summen des Verbands anpassen. Zuwachs füllt zuerst beschädigte Einheiten, Verluste treffen ungleich
function ehSync(S, a) {
  a.eh ??= []; for (const k in a.u) {
    let L = a.eh.filter(u => u.k === k), s = 0; for (const u of L) s += u.p; let d = a.u[k] - s; if (Math.abs(d) < 2e-3) continue;
    if (d > 0) { for (const u of L.sort((x, y) => y.p - x.p)) { const f = Math.min(1 - u.p, d); if (f <= 0) continue; u.e = r1((u.e * u.p + 12 * f) / (u.p + f)); u.p = r4(u.p + f); if (u.p >= EHGANZ) delete u.bau; d -= f; if (d < 1e-4) break; } while (d > 2e-3) { const p = Math.min(1, d); ehNeu(S, a, k, p, { e: L.length || S.tr[a.c][k]?.n > 1 ? 16 : S.tr[a.c][k]?.e, bau: 1, ...(L.length ? { m: genBau(S, a.c, k) } : {}) }); d -= p; } }
    else { let v = -d; for (let r = 0; r < 6 && v > 1e-4 && L.length; r++) { const G = L.map(u => u.p * (.35 + hashZahl(u.id + "v" + mon(S) + r) * 1.3)), g = G.reduce((x, y) => x + y, 0), vv = v; L.forEach((u, j) => { const t = Math.min(u.p, vv * G[j] / g); u.p = r4(u.p - t); v -= t; }); L = L.filter(u => u.p > 1e-3); } const weg = new Set(a.eh.filter(u => u.k === k && u.p < .07)); if (weg.size) { let rest = 0; for (const u of weg) rest += u.p; a.eh = a.eh.filter(u => !weg.has(u)); for (const u of a.eh) if (u.k === k && rest > 0) { const f = Math.min(1 - u.p, rest); u.p = r4(u.p + f); rest -= f; } if (rest > 1e-3) a.u[k] = r3(a.u[k] - rest); } }
  }
  if (a.eh.some(u => !a.u[u.k])) a.eh = a.eh.filter(u => a.u[u.k]); for (const k in a.u) { const s = r3(ehSum(a, k)); if (s < 1e-3) delete a.u[k]; else a.u[k] = s; }
}
// Landesweite Änderungen an Erfahrung, Moral und Ausrüstung auf die Einheiten übertragen. Unterschiede zwischen ihnen bleiben
function ehAngleich(S, c) {
  const X = S.tr[c], A = armVon(S, c), M = {}; for (const a of A) for (const u of a.eh) { const m = M[u.k] ??= [0, 0, 0, 0]; m[0] += u.p; m[1] += u.p * u.e; m[2] += u.p * u.o; m[3] += u.p * u.m; } for (const k in M) { const m = M[k], x = X[k]; if (!x || m[0] < 1e-3) { delete M[k]; continue; } M[k] = [x.e - m[1] / m[0], x.o - m[2] / m[0]]; x.m = +(m[3] / m[0]).toFixed(3); }
  for (const a of A) { let s = 0, n = 0; for (const u of a.eh) { const d = M[u.k]; if (d) { if (Math.abs(d[0]) > .04) u.e = r1(klemm(u.e + d[0], 0, 100)); if (Math.abs(d[1]) > .04) u.o = r1(klemm(u.o + d[1], 5, 100)); } n += u.p; s += u.p * u.q; } if (n) { const d = a.zu - s / n; if (Math.abs(d) > .5) for (const u of a.eh) u.q = Math.round(klemm(u.q + d, 5, 100)); } }
}
// Gefecht: Wer kämpft, lernt. Der Landesschnitt wächst nur um den Anteil der Beteiligten
function ehKampf(S, c, A, sieg) { const X = S.tr?.[c]; if (!X) return; for (const a of A || []) if (a.eh && S.arm.includes(a)) for (const u of a.eh) { const x = X[u.k]; if (!x?.n) continue; const de = Math.min(100 - u.e, (sieg ? 3.2 : 2.2) * (1 - u.e / 115)), od = sieg ? 1.6 : -2.6; u.e = r1(u.e + de); u.o = r1(klemm(u.o + od, 5, 100)); x.e = +Math.min(100, x.e + de * u.p / x.n).toFixed(2); x.o = +klemm(x.o + od * u.p / x.n, 5, 100).toFixed(1); } }
const ehLuecke = (S, c, K = LK) => { let s = 0; for (const a of armVon(S, c)) for (const u of a.eh || []) if (K.includes(u.k) && !u.bau) s += Math.max(0, 1 - u.p); return s; };   // Einheiten in Aufstellung zählen nicht als Verlust
// Schwache Einheiten gleicher Art im selben Verband zusammenlegen: „Neuorganisation“
function ehOrdnen(S, a) {
  let z = 0; for (const k of Object.keys(a.u)) { const L = a.eh.filter(u => u.k === k).sort((x, y) => x.p - y.p); while (L.length > 1 && L[0].p < .85) { const u = L.shift(); let rest = u.p, frei = L.reduce((s, x) => s + 1 - x.p, 0); if (frei < rest - .02) break; for (const x of L.sort((x, y) => y.p - x.p)) { const f = Math.min(1 - x.p, rest); if (f <= 0) continue; x.e = r1((x.e * x.p + u.e * f) / (x.p + f)); x.m = Math.round((x.m * x.p + u.m * f) / (x.p + f)); x.p = r4(x.p + f); if (x.p >= EHGANZ) delete x.bau; rest -= f; } a.eh = a.eh.filter(x => x !== u); z++; L.sort((x, y) => x.p - y.p); } }
  for (const k in a.u) a.u[k] = r3(ehSum(a, k)); return z;
}
// Ersatz kostet Geld, Leute und Stahl. d: aufgefüllte Stärke in Divisionen
const ERSATZ = .3, ersatzKosten = (S, c, d) => { const L = ehVon(S, c).filter(u => !TYP[u.k].see && !u.bau && u.p < 1); let s = 0, n = 0; for (const u of L) { n += 1 - u.p; s += (1 - u.p) * einKosten(S, c, u.k); } return n ? d * s / n * ERSATZ : 0; };
// Wie viel darf das Heer in diesem Schritt wachsen? g ist der Zuwachs aus Industrie und Moral
function heerTeile(S, c, g, l, heer = S.n[c].heer) {   // rechnet nur, ohne etwas zu ändern: Auffüllung, neue Verbände, Kosten
  const ich = c === S.ich; let auf = Math.min(g, l), neu = g - auf, K = 0; if (ich && S.autofuell === false) auf = 0; if (ich && S.autoheer === false) neu = 0;
  if (auf > 0) { auf *= klemm(S.w[c].deck.stahl ?? 1, .2, 1) * (heer < heerGrenze(S, c) + 2 ? 1 : .2) * (ich && kennzahlen(S, c).quote > 220 ? .3 : 1); K = ersatzKosten(S, c, auf); } return { auf, neu: neu * heerGeld(S, c) * WEHR[S.w[c].wehr || "mitte"][5], K };
}
// Was das eigene Heer in der kommenden Runde im Monatsschnitt kostet: Es wächst, und schwache Einheiten werden aufgefüllt
function heerVorschau(S, c, t = takt(S)) {
  const { ziel, plus } = heerZiel(S, c), dt = Math.min(1, t), N = Math.max(1, Math.round(t)); let heer = S.n[c].heer, l = S.arm ? ehLuecke(S, c) : 0, kosten = 0, ersatz = 0;
  const flotte = armVon(S, c).reduce((s, a) => { const w = !a.f || a.weg || S.autofuell === false && !(a.rep > 0) ? 0 : werftNah(S, a); return s + (w ? (a.eh || []).reduce((q, u) => q + (u.p < 1 ? einKosten(S, c, u.k) * ERSATZ * Math.min((1 - u.p) / t, .05 * Math.min(3, w) * klemm(S.w[c].deck.stahl ?? 1, .2, 1)) : 0), 0) : 0); }, 0);
  for (let i = 0; i < N; i++) { const g = heer < ziel ? Math.min(ziel - heer, plus * dt) : S.autoheer === false && S.autofuell !== false ? plus * dt * .5 : 0; if (g) { const x = heerTeile(S, c, g, l, heer); heer += x.auf + x.neu; l = Math.max(0, l - x.auf); ersatz += x.K / dt; } else if (S.autoheer !== false) heer -= (heer - ziel) * .05 * dt; kosten += heerKosten(S, c, heer); }
  return { heer: kosten / N, ersatz: ersatz / N + flotte };
}
function heerZuwachs(S, c, g) {
  const ich = c === S.ich, l = S.arm ? ehLuecke(S, c) : 0, { auf, neu, K } = heerTeile(S, c, g, l); if (auf > 0) { const w = S.w[c]; w.erskn = runde4((w.erskn || 0) + K); if (ich) S.ersatz = { m: mon(S), n: r3((S.ersatz?.m === mon(S) ? S.ersatz.n : 0) + auf), k: runde4((S.ersatz?.m === mon(S) ? S.ersatz.k : 0) + K) }; } return auf + neu;
}
// Schiffe werden nur in Werften repariert: Der Verband muss in einem Hafen mit eigener oder verbündeter Marinewerft liegen
const werftNah = (S, a) => { let b = 0; for (const j of [a.i, ...REG[a.i].nb]) if (S.b[j] === a.c || verb(S, S.b[j], a.c)) b = Math.max(b, gebStufe(S, j, "werft") * (j === a.i ? 1 : .6)); return b; };
function flotteReparatur(S, a, dt) { const w = a.weg ? 0 : werftNah(S, a); if (!w) return; const W = S.w[a.c], X = S.tr[a.c]; for (const u of a.eh) if (u.p < 1) { const f = Math.min(1 - u.p, .05 * Math.min(3, w) * dt * klemm(W.deck.stahl ?? 1, .2, 1)); if (a.c === S.ich && S.autofuell === false && !(a.rep > 0)) continue; u.p = r4(u.p + f); a.u[u.k] = r3((a.u[u.k] || 0) + f); X[u.k] ??= { n: 0, e: u.e, o: u.o, m: u.m }; X[u.k].n = +(X[u.k].n + f).toFixed(4); { const K = einKosten(S, a.c, u.k) * f * ERSATZ; W.erskn = runde4((W.erskn || 0) + K); if (a.c === S.ich) S.ersatz = { m: mon(S), n: r3((S.ersatz?.m === mon(S) ? S.ersatz.n : 0) + f), k: runde4((S.ersatz?.m === mon(S) ? S.ersatz.k : 0) + K) }; } } if (a.rep > 0 && a.eh.every(u => u.p >= 1)) delete a.rep; }
// Flugplätze: Jede Stufe trägt drei Geschwader, zwei kann jede Region behelfsmäßig aufnehmen. Darüber leidet die Einsatzkraft
const flugPlatz = (S, i) => 2 + gebStufe(S, i, "flugpl") * 3;
const flugLast = (S, i) => { let s = 0; for (const a of S.arm) if (a.l && a.i === i) for (const u of a.eh) s += u.p; return s; };
const flugFaktor = (S, a) => klemm(flugPlatz(S, a.i) / Math.max(.5, flugLast(S, a.i)), .35, 1);
// Zahlen für Anzeigen
function ehZahl(S, c = S.ich, art = null) { const L = ehVon(S, c, art); return { n: L.length, voll: L.filter(u => u.p >= .9).length, matt: L.filter(u => u.p < .9 && !u.bau).length, bau: L.filter(u => u.bau).length, stark: L.reduce((s, u) => s + u.p, 0), aus: wsVon(S, c).filter(q => q.t === "ein").filter(q => art == null || art === (TYP[q.k].see ? 1 : TYP[q.k].luft ? 2 : 0)).reduce((s, q) => s + q.n, 0) }; }
const ehWort = n => `${n} ${n === 1 ? "Einheit" : "Einheiten"}`;
const nameSauber = s => String(s || "").replace(/[:<>"„“|]/g, "").replace(/\s+/g, " ").trim().slice(0, 28);
