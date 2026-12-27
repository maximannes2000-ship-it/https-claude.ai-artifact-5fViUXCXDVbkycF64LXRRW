// Zehn Weltranglisten, jede für sich: Platz, Wert und Veränderung gegenüber der letzten Runde. Die Rangliste nach Einfluss in welt.js bleibt daneben bestehen.
// S.rvor: { r: Runde, p: { Liste: "GER,USA,…" } } Reihenfolge am Ende der letzten Runde, S.rjetzt dieselbe Form für die laufende
const RL = {
  macht: ["Gesamtmacht", "Wirtschaft, Heer, Flotte und Stand der Technik zusammen", (S, c) => macht(S, c), x => zahl1(x) + " Punkte", 1],
  wirt: ["Wirtschaftskraft", "Wert aller Waren und Dienste im Jahr", (S, c) => kennzahlen(S, c).bip, x => fmtGeld(+x.toPrecision(3)), 1],
  land: ["Landstreitkräfte", "Kampfkraft aller Truppen am Boden, nach Zahl, Ausrüstung, Erfahrung und Moral", (S, c) => teilKraft(S, c, k => !TYP[k].luft && !TYP[k].see), x => zahl1(x) + " Kampfkraft"],
  luft: ["Luftstreitkräfte", "Kampfkraft der Jäger, Bomber und Transportflugzeuge", (S, c) => teilKraft(S, c, k => TYP[k].luft), x => zahl1(x) + " Kampfkraft"],
  see: ["Seestreitkräfte", "Kampfkraft aller Schiffe und U-Boote", (S, c) => teilKraft(S, c, k => TYP[k].see), x => zahl1(x) + " Kampfkraft"],
  forsch: ["Forschung und Technologie", "Durchschnitt aller Forschungsrichtungen", (S, c) => RI.reduce((s, k) => s + S.w[c].t[k], 0) / RI.length, x => "Stufe " + x.toFixed(2).replace(".", ","), 1],
  volk: ["Bevölkerung", "Menschen im Staatsgebiet", (S, c) => popVon(S, c), x => x < 1 ? Math.round(x * 1000) + " Tausend" : zahl1(x) + " Mio.", 1],
  ind: ["Industrie", "Leistung der Fabriken und Werke", (S, c) => Math.max(0, industrie(S, c)) * S.w[c].prod, x => zahl1(x) + " Punkte"],
  leben: ["Lebensstandard", "Wohlstand je Kopf, Ernährung, Arbeit und Stimmung", (S, c) => messe(S, c)[6], x => zahl1(x) + " Punkte", 1],
  dipl: ["Diplomatischer Einfluss", "Verträge, Partner, Organisationen und Ansehen", (S, c) => weltRang(S)[c]?.dipl ?? 0, x => zahl1(x) + " von 100", 1],
}, RLK = Object.keys(RL);
const teilKraft = (S, c, f) => { const X = S.tr?.[c]; let s = 0; if (X) for (const k of TK) if (X[k]?.n && f(k)) s += X[k].n * (TYP[k].see ? TYP[k].sk * 2 : 1) * typWert(S, c, k); return s; };
let rlMerk = {};
function rangTafel(S, k) {                                          // [{ c, w }], der höchste Wert zuerst
  const sig = mon(S) + "|" + S.rn + "|" + S.orgv + "|" + S.b.join("").length; if (rlMerk.S !== S || rlMerk.sig !== sig) rlMerk = { S, sig, T: {} };
  return rlMerk.T[k] ??= Object.keys(LAND).filter(c => S.n[c].lebt && !S.n[c].exil && S.w[c] && besitz1(S, c)).map(c => ({ c, w: RL[k][2](S, c) || 0 })).sort((a, b) => b.w - a.w || (a.c < b.c ? -1 : 1));
}
const rlPlatz = (S, k, c = S.ich) => rangTafel(S, k).findIndex(x => x.c === c) + 1;
function rangMerke(S, R) { rlMerk = {}; const p = {}; for (const k of RLK) p[k] = rangTafel(S, k).map(x => x.c).join(","); S.rvor = S.rjetzt || null; S.rjetzt = { r: R, m: mon(S), p }; }
// Plätze gewonnen (+) oder verloren (−) seit der letzten Runde, null ohne Vergleich
function rlWandel(S, k, c = S.ich) { const A = S.rvor?.p[k]?.split(","); if (!A) return null; const a = A.indexOf(c) + 1, b = rlPlatz(S, k, c); return a && b ? a - b : null; }
const wandelText = d => d == null ? "neu" : d > 0 ? `▲ ${d}` : d < 0 ? `▼ ${-d}` : "gleich";
// Fremde Streitkräfte kennt man nur so gut wie die eigene Aufklärung
const rlGenau = (S, k, c) => c === S.ich || S.regeln.info === "voll" || !["land", "luft", "see"].includes(k) || verb(S, S.ich, c) || kenntVon(S, c) >= 58;
const rlWert = (S, k, x) => rlGenau(S, k, x.c) ? RL[k][3](x.w) : "etwa " + RL[k][3](+x.w.toPrecision(1));
