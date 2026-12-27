// Modernisierung: Forschung schaltet Stufen frei, Einheiten bekommen sie erst durch einen Auftrag. Jede Einheit trägt ihre Stufe in u.m (1 bis 5).
// Aufträge stehen in S.ws mit t "mod", k Typ, u Liste der Einheiten, fe schon fertige. Name der Maßnahme: "mod:inf" (alle), "mod:inf:e12" (eine Einheit), "mod:inf:a3" (ein Verband).
// S.automod: Das Verteidigungsministerium vergibt die Aufträge selbst.
const modLauf = (S, c) => wsVon(S, c).filter(q => q.t === "mod");
const modBelegt = S => new Set((S.ws || []).flatMap(q => q.t === "mod" && q.u ? q.u.slice(q.fe || 0) : []));
function modEinh(S, c, k, sub) {
  const g = genMax(S, c, k), B = modBelegt(S), o = []; for (const a of armVon(S, c)) { if (sub?.[0] === "a" && a.id !== +sub.slice(1)) continue; for (const u of a.eh || []) if (u.k === k && u.m < g && !B.has(u.id) && !(sub?.[0] === "e" && u.id !== +sub.slice(1))) o.push(u); } return o.sort((x, y) => x.m - y.m || y.p - x.p);
}
const modPreis = (S, c, L) => +L.reduce((s, u) => s + u.p * lohnStufe(S, c, u.k) * TYP[u.k].k * .22 * (1 + .12 * (u.m - 1)), 0).toPrecision(3);
const modKosten = (S, c, k, sub) => modPreis(S, c, modEinh(S, c, k, sub));
// Zwei Monate je Stufe. Eine Stätte rüstet vier Einheiten zugleich um, größere Aufträge dauern länger und werden nach und nach fertig
const modDauer = (S, c, k, n) => +(.75 * Math.max(1, n * TYP[k].kap / (4 * kapazitaet(S, c)[TYP[k].ort])) * ((S.gut?.[c]?.waff || 0) > 0 ? .75 : 1)).toFixed(2);
const modPlatz = (q, K) => Math.min(K[TYP[q.k].ort], Math.max(1, Math.ceil((q.n || 1) * TYP[q.k].kap / 4 - .01)));
const modAuftrag = (S, c, k, L) => { const q = wsAuf(S, c, { t: "mod", k, u: L.map(u => u.id), n: L.length, K: modPreis(S, c, L), d: modDauer(S, c, k, L.length), i: einOrt(S, c, k) }); for (const u of L) u.um = 1; return q; };
function modFort(S, q) {                                            // so viele Einheiten sind nach dem Fortschritt fertig
  const n = Math.floor(q.f * q.u.length + 1e-4); if (n <= (q.fe || 0)) return; const W = new Set(q.u.slice(q.fe || 0, n)), g = genMax(S, q.c, q.k); for (const a of armVon(S, q.c)) for (const u of a.eh) if (W.has(u.id)) { u.m = Math.min(g, u.m + 1); u.q = Math.min(100, u.q + 12); delete u.um; } q.fe = n; modSchnitt(S, q.c);
}
const modSchnitt = (S, c) => { const X = S.tr[c], M = {}; for (const a of armVon(S, c)) for (const u of a.eh || []) { const m = M[u.k] ??= [0, 0]; m[0] += u.p; m[1] += u.p * u.m; } for (const k in M) if (X[k] && M[k][0] > 1e-3) X[k].m = +(M[k][1] / M[k][0]).toFixed(3); };
const modMarke = S => { const B = modBelegt(S); for (const a of armVon(S, S.ich)) for (const u of a.eh || []) if (B.has(u.id)) u.um = 1; else delete u.um; };
// Nächster Auftrag eines Ministeriums: der Typ mit dem größten Rückstand, so viele Einheiten, wie das Geld hergibt
function modAuto(S, c) {
  const ich = c === S.ich, lauf = modLauf(S, c).length, kr = imKrieg(S, c); if (lauf >= (ich ? 2 : MAECHTE.has(c) ? 4 : 2) || kennzahlen(S, c).quote > 200) return null; const X = S.tr[c]; let b = "", w = .2;
  for (const k of TK) if (X[k]?.n) { const x = (genMax(S, c, k) - X[k].m) * X[k].n * TYP[k].w; if (x > w && !modLauf(S, c).some(q => q.k === k)) { w = x; b = k; } } if (!b) return null;
  const L = modEinh(S, c, b), geld = bipVon(S, c) * (kr ? ich ? .02 : .03 : .008) / 12; while (L.length > 1 && modPreis(S, c, L) / modDauer(S, c, b, L.length) > geld) L.length = Math.max(1, Math.floor(L.length * .7)); return L.length ? modAuftrag(S, c, b, L) : null;
}
function modMonat(S, L, dt) {
  for (const c in LAND) { if (!S.n[c]?.lebt || S.n[c].exil || !S.tr?.[c]) continue; modSchnitt(S, c); if (c === S.ich ? S.automod : Math.random() < .8 * dt) { const q = modAuto(S, c); if (q && c === S.ich) melde(S, L, `Das Verteidigungsministerium lässt ${ehWort(q.n)} umrüsten: ${TYP[q.k].n}, zusammen ${fmtGeld(q.K)}.`, 1, "proj", c); } } modMarke(S);
}
// Alte Spielstände: ganze Stufen je Einheit, laufende Umrüstungen bekommen ihre Einheiten
function modStart(S) {
  if (S.modv || !S.arm) return; S.modv = 1; for (const a of S.arm) for (const u of a.eh || []) u.m = klemm(Math.floor(u.m + hashZahl(u.id + "m")), 1, STUFEN); for (const c in S.tr) modSchnitt(S, c);
  for (const q of [...(S.ws || [])]) if (q.t === "mod" && !q.u) { const L = modEinh(S, q.c, q.k); if (!L.length) { S.ws.splice(S.ws.indexOf(q), 1); continue; } q.u = L.map(u => u.id); q.n = L.length; q.fe = Math.floor(q.f * L.length); } modMarke(S);
}
// Alle Werte einer Einheit für die Anzeige
function ehWerte(S, u, a) {
  const T = TYP[u.k], f = u.p * (.8 + u.e / 150) * (.85 + u.o / 400) * (1 + .1 * (u.m - 1)) * (.8 + .2 * u.q / 100);
  return [["Stufe", `${stufRoem(u.m)}, ${stufName(u.k, u.m)}`], ["Personal", `${ehPersonal(u).toLocaleString("de-DE")} von ${(T.ps * 1000).toLocaleString("de-DE")}`], ["Lebenspunkte", `${Math.round(T.lp * Math.min(1, u.p))} von ${T.lp}`], ["Kampfkraft", zahl1(T.an * f)], ["Verteidigung", zahl1(T.ab * f)], ["Bewegungspunkte", `${T.bew.toLocaleString("de-DE")} km im Monat`], ["Erfahrung", `${Math.round(u.e)} von 100`], ["Moral", `${Math.round(u.o)} von 100`], ["Ausrüstungszustand", `${Math.round(u.q)} von 100`], ["Versorgung", `${Math.round(typVers(S, a?.c || S.ich, u.k))} von 100`], ["Unterhalt", `${fmtGeld(einUnterhalt(S, u.k) * (1 + .04 * (u.m - 1)))} im Monat`]];
}
const ehStand = u => u.um ? "wird umgerüstet" : ehStatus(u);
const modSub = (S, sub) => sub?.[0] === "e" ? ehName(einheitVon(S, +sub.slice(1))[1] || { nm: "Einheit" }) : sub?.[0] === "a" ? nVon(S, +sub.slice(1)) : "";
// Text: einzelne Einheit, ganzer Verband
function modAus(S, t) {
  if (!/ (moderni\w*|umruest\w*|ruestet? .* um|erneuert?) /.test(t)) return []; const E = ehVon(S, S.ich).filter(u => t.includes(" " + platt(ehName(u)).trim() + " ")).slice(0, 6); if (E.length) return E.map(u => ({ art: "truppe", name: `mod:${u.k}:e${u.id}`, ...(E.length > 1 ? { sam: "mod" } : {}) }));
  const V = verbandAus(S, t); return V.flatMap(a => { const K = TK.filter(k => a.eh.some(u => u.k === k)), M = K.filter(k => modEinh(S, S.ich, k, "a" + a.id).length); return (M.length ? M : K.slice(0, 1)).map(k => ({ art: "truppe", name: `mod:${k}:a${a.id}`, sam: "mod" })); });
}
Object.assign(FUEHR, { amod: { n: (S, q) => q.id ? "Einheiten automatisch modernisieren" : "Modernisierung nur auf Befehl", w: (S, q) => q.id ? "Dein Verteidigungsministerium rüstet veraltete Einheiten nach und nach um und achtet auf das Budget" : "Veraltete Einheiten behalten ihre Ausrüstung, bis du die Umrüstung befiehlst", zu: (S, q) => !!S.automod === !!q.id ? "Gilt schon" : "", los: (S, L, q) => { S.automod = !!q.id; return { t: FUEHR.amod.n(S, q), ok: 1 }; } } });
