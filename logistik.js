// Standorte und Versorgung: Wie gut ein Gebäude in eine Region passt, worauf sich Regionen spezialisieren und was jede Einheit verbraucht.
// Eignung: 1 = gewöhnlich. Sie ändert Wirkung und höchste Stufe, nie den Preis. Spezialisierung entsteht aus dem, was im Spiel dort gebaut wurde.
// S.w[c].mil: zusätzlicher Verbrauch des Heeres im Jahr, soweit er über den Bestand bei Spielbeginn hinausgeht. Der Bestand von 1939 steckt schon im Bedarf des Landes.

// --- Standorte ---
const EIGN = {
  hof: { ebene: 1.25, huegel: 1, wald: .85, berge: .6, wueste: .45, dschungel: .9, stadt: .55 }, knoten: { ebene: 1.15, stadt: 1.2, huegel: 1, wald: .9, berge: .7, wueste: .8, dschungel: .65 },
  flugpl: { ebene: 1.15, wueste: 1.15, stadt: 1, huegel: .95, wald: .8, dschungel: .75, berge: .6 }, bunker: { berge: 1.35, huegel: 1.15, wald: 1.1, stadt: 1.1, ebene: 1, dschungel: 1, wueste: .8 },
  fabrik: { stadt: 1.2, ebene: 1, huegel: 1, wald: .9, berge: .85, wueste: .75, dschungel: .75 }, uni: { stadt: 1.25 }, schule: { stadt: 1.1 }, klinik: { stadt: 1.1, dschungel: 1.15 }, kaserne: {}, lager: {}, hafen: { stadt: 1.15 }, kraft: { berge: 1.2, wueste: .85 },
};
const eignMerk = {};
function lageGut(i, k) {
  const id = i + k; if (eignMerk[id]) return eignMerk[id]; let x = EIGN[k]?.[gelArt(i)] ?? 1; const f = wBasis().f, hat = q => f[q]?.[i] > 0;
  if (k === "fabrik" && (hat("kohle") || hat("stahl") || hat("eisen"))) x += .1; if (k === "kraft" && (hat("kohle") || hat("gas"))) x += .15; if (["ruest", "fahrz", "artw", "werft"].includes(k) && hat("stahl")) x += .1; if (k === "flugw" && hat("alu")) x += .1; if (k === "hof" && f.nahrung[i] > wBasis().pop[i] * .35) x += .1;
  if (typPasst(i, k)) x += PTYPBONUS; return eignMerk[id] = +klemm(x, .45, 1.5).toFixed(2);
}
const eignStufe = (i, k) => lageGut(i, k) < .62 ? 2 : STMAX;         // schlechte Lage: höchstens Stufe 2
const eignWort = x => x >= 1.2 ? "sehr gute Lage" : x >= 1.08 ? "gute Lage" : x < .62 ? "schlechte Lage" : x < .92 ? "mäßige Lage" : "";
const lageText = (i, k) => { const x = lageGut(i, k), w = eignWort(x); return w ? `${gross(w)}, Wirkung ${x > 1 ? "+" : "−"}${Math.abs(Math.round((x - 1) * 100))} %` : ""; };

// --- Spezialisierung: ab vier neuen Stufen in einem Bereich ---
const RSPEZ = {
  industrie: { n: "Industrieregion", k: ["fabrik", "kraft", "schule"], t: "Fabriken dort leisten 15 % mehr" }, ruestung: { n: "Rüstungszentrum", k: ["ruest", "artw", "fahrz", "flugw", "werft", "kaserne"], t: "Einheiten entstehen dort 10 % schneller" },
  agrar: { n: "Kornkammer", k: ["hof", "lager"], t: "Lebensmittel aus der Provinz +12 %" }, bergbau: { n: "Bergbaurevier", k: ["mine", "raff", "kraft"], t: "Rohstoffe aus der Provinz +12 %" },
  verkehr: { n: "Verkehrsknoten", k: ["knoten", "strasse", "bruecke", "hafen", "lager", "flugpl"], t: "Infrastruktur +8 und Truppen dort besser versorgt" }, wissen: { n: "Wissenszentrum", k: ["uni", "forsch", "schule", "klinik"], t: "Schulen und Universitäten bilden dort 25 % mehr Menschen aus" },
}, SPEZAB = 4;
function regSpez(S, i) { const G = S.geb?.[i]; if (!G) return null; let b = null; for (const s in RSPEZ) { const n = RSPEZ[s].k.reduce((x, k) => x + (G[k] || 0), 0); if (n && (!b || n > b.n || n === b.n && RSPEZ[s].k.length < RSPEZ[b.s].k.length)) b = { s, n }; } return b && { ...b, an: b.n >= SPEZAB }; }
const spezIst = (S, i, s) => { const x = regSpez(S, i); return !!x?.an && x.s === s; };
function spezText(S, i) { const x = regSpez(S, i); if (!x) return "Noch keine. Vier Stufen verwandter Gebäude machen aus der Provinz ein Zentrum."; return x.an ? `${RSPEZ[x.s].n}: ${RSPEZ[x.s].t}` : `Auf dem Weg zu: ${RSPEZ[x.s].n}, ${x.n} von ${SPEZAB} Stufen. Dann gilt: ${RSPEZ[x.s].t}`; }

// --- Verbrauch der Einheiten ---
// Je Einheit im Jahr und im Krieg. Im Frieden ein Drittel
const VERBR = { oel: T => T.oel * .02, stahl: T => T.ers * .006, kautschuk: T => (T.oel >= .7 && !T.see ? T.ers * .25 : 0), alu: T => (T.luft ? T.ers * .3 : 0), nahrung: T => T.ps * .00055 };
const MILK = ["oel", "stahl", "kautschuk", "alu"];                    // Lebensmittel stecken schon im Bedarf der Bevölkerung
function milRoh(S, c, k) { const X = S.tr?.[c]; if (!X) return 0; let s = 0; for (const t of TK) if (X[t]?.n) s += X[t].n * VERBR[k](TYP[t]); return s; }
const milBedarf = (S, c, k) => milRoh(S, c, k) * (imKrieg(S, c) ? 1 : .35);
function logStart(S) { for (const c in S.tr) { const X = S.tr[c], w = S.w[c]; if (!X?.q0 || X.vb) continue; X.vb = {}; for (const k of MILK) X.vb[k] = +milRoh(S, c, k).toPrecision(4); w.mil ??= {}; } }
function logSchritt(S) { logStart(S); for (const c in S.tr) { const X = S.tr[c], w = S.w[c]; if (!X?.vb || !S.n[c].lebt) continue; const f = imKrieg(S, c) ? 1 : .35; w.mil = {}; for (const k of MILK) { const d = (milRoh(S, c, k) - X.vb[k]) * f; if (d > 1e-6) w.mil[k] = +d.toPrecision(4); } } }

// --- Deckung nach Art des Nachschubs, 0 bis 1 ---
const LOGK = { pers: "Personal", nahr: "Lebensmittel", oel: "Treibstoff", ausr: "Ausrüstung", teile: "Ersatzteile" };
function logDeckung(S, c) { return merk("ld" + c, () => logDeckungR(S, c)); }
function logDeckungR(S, c) {
  const w = S.w[c], n = S.n[c], d = k => w.deck[k] ?? 1, G = S.gut?.[c]; return { pers: klemm((heerGrenze(S, c) * 1.15 + 1) / Math.max(1, n.heer), .3, 1) * klemm(.55 + n.moral / 90, .6, 1), nahr: d("nahrung"), oel: d("oel"), ausr: Math.min(1, (d("stahl") * .7 + d("wolfram") * .15 + d("kupfer") * .15) * ((G?.waff || 0) > 0 ? 1.1 : 1)), teile: Math.min(1, d("stahl") * .5 + d("kautschuk") * .25 + d("alu") * .15 + d("kupfer") * .1) };
}
// Versorgung einer Einheit dieses Typs, gemessen am ganzen Land: Panzer leiden unter Ölmangel, Infanterie unter Hunger
function typRechne(S, c, k, D = logDeckung(S, c)) {
  const T = TYP[k], w = S.w[c]; return +klemm(100 - (1 - D.oel) * 78 * Math.min(1.1, T.oel / 1.3) - (1 - D.nahr) * 80 * klemm(T.ps / 14, .35, 1.1) - (1 - D.ausr) * 14 - (1 - D.teile) * 32 * Math.min(1.2, T.ers) - (1 - D.pers) * 30 * klemm(T.ps / 14, .4, 1.1) - Math.max(0, 70 - w.infra) * .35 + ((S.gut?.[c]?.lkw || 0) > 0 ? 12 : 0), 10, 112).toFixed(1);
}
const typVers = (S, c, k) => S.tr[c]?.tv?.[k] ?? typRechne(S, c, k);
function versMonat(S) { for (const c in S.tr) { const X = S.tr[c]; if (!X?.q0 || !S.n[c].lebt) continue; const D = logDeckung(S, c); X.tv = {}; for (const k of TK) if (X[k]) X.tv[k] = typRechne(S, c, k, D); } }
const verbVers = (S, a) => { let s = 0, n = 0; for (const k in a.u) { n += a.u[k]; s += a.u[k] * typVers(S, a.c, k); } const ort = a.f || a.l || S.b[a.i] == null ? 0 : klemm(versorgung(S, a.c, a.i) - landVers(S, a.c), -70, 20); return Math.max(5, (n ? s / n : landVers(S, a.c)) + ort - kesselAbzug(S, a) - (a.f ? seeFern(S, a) * 30 : 0)); };
// Verschleiß: ohne Ersatzteile und Treibstoff verfällt der Zustand schneller, vor allem bei Fahrzeugen, Fliegern und Schiffen
const verschleiss = (S, a, D) => { let s = 0, n = 0; for (const k in a.u) { n += a.u[k]; s += a.u[k] * TYP[k].ers; } return n ? (1 - D.teile) * 14 * Math.min(1.3, s / n) : 0; };
// Was Rohstoffmangel die Wirtschaft kostet, Ware für Ware
const mangelFolgen = (S, c) => RK.map(k => ({ k, d: S.w[c].deck[k] ?? 1, p: ROH[k][4] * (1 - (S.w[c].deck[k] ?? 1)) * 100 })).filter(x => x.d < .985).sort((a, b) => b.p - a.p);
function logFolgen(S, c) { const D = logDeckung(S, c), o = []; if (D.oel < .97) o.push("Panzer, Flieger und Schiffe kämpfen schlechter und kommen langsamer voran"); if (D.nahr < .97) o.push("Hunger drückt die Moral der Truppen"); if (D.teile < .97) o.push(`Fahrzeuge und Flugzeuge verschleißen schneller, Modernisierung läuft nur mit ${Math.round(D.teile * 100)} % Tempo`); if (D.ausr < .97) o.push("Neue Waffen und Munition kommen zu spät"); if (D.pers < .97) o.push("Verluste werden nicht mehr voll ersetzt"); return o; }
const logReicht = (S, c, k) => { const w = S.w[c], minus = -(w.wechsel[k] || 0); return minus > 1e-9 ? w.lager[k] / minus : Infinity; };

// --- Warnungen zu Heer, Rüstung und Verträgen. Jede führt zur passenden Seite ---
function militaerWarnung(S, add) {
  const ich = S.ich, X = S.tr?.[ich]; if (!X || S.n[ich].exil) return; const kr = imKrieg(S, ich), da = TK.filter(k => X[k]?.n >= 1), v = landVers(S, ich), schl = da.filter(k => typVers(S, ich, k) < 62).sort((a, b) => typVers(S, ich, a) - typVers(S, ich, b));
  if (v < 62 && kr) add(72, "vers", `Die Versorgung der Truppen ist ${versWort(v)}. ${logFolgen(S, ich)[0] || versGrund(S, ich)[0] || "Straßen und Bahnen sind zu schwach"}.`, "Versorgung öffnen", { seite: "nachschub" }); else if (schl.length) add(kr ? 58 : 33, "vers:" + schl[0], `${TYP[schl[0]].n}: Versorgung ${versWort(typVers(S, ich, schl[0]))}.`, "Versorgung öffnen", { seite: "nachschub" });
  const alt = da.filter(k => !S.automod && genMax(S, ich, k) - X[k].m >= .8 && !modLauf(S, ich).some(q => q.k === k)); if (alt.length) add(kr ? 46 : 25, "veraltet", `${aufz(alt.slice(0, 3).map(k => TYP[k].n))}${alt.length > 3 ? " und weitere" : ""}: Die Ausrüstung ist veraltet.`, "Einheiten öffnen", { seite: "truppen" });
  const W = wsVon(S, ich).filter(q => !q.pause), wart = W.filter(q => /^Es fehl/.test(q.grund || "")); if (wart.length) add(41 + Math.min(6, wart.length), "ws:" + wart[0].grund, `${wart.length > 1 ? `${wart.length} Aufträge laufen` : `${wsName(wart[0])} läuft`} langsamer. ${wart[0].grund}.`, "Produktion öffnen", { seite: "ws" });
  const m = armVon(S, ich).filter(a => a.zu < 40), U = ueberfuellt(S, ich), st = sturAngriff(S); if (U.length) add(kr ? 61 + Math.min(8, U[0].last / U[0].kap * 2) : 36, "stau", `${stauSatz(S, U[0])}.${U.length > 1 ? ` Dazu ${U.length - 1 > 1 ? `${U.length - 1} weitere Orte` : "ein weiterer Ort"}.` : ""}`, "Truppen verteilen", { tat: "verteilen", bei: U[0].i }); if (st) add(57, "stur:" + st.i, `Der Angriff auf ${REG[st.i].n} ist ${st.n}-mal gescheitert, die Aussicht lag zuletzt bei ${Math.round(st.p * 100)} %.`, "Verbände öffnen", { seite: "verbaende" }); if (m.length) add(kr ? 50 : 27, "zust", m.length > 1 ? `${m.length} Verbände sind stark angeschlagen.` : `${armName(m[0])} ist stark angeschlagen.`, "Verbände öffnen", { seite: "verbaende" });
  if (!S.armstab && kr) { const leer_ = besitz(S, ich).filter(i => REG[i].nb.some(j => krieg(S, ich, S.b[j])) && !armVon(S, ich, 0).some(a => a.i === i || REG[a.i].nb.includes(i))); if (leer_.length) add(63, "front", `An der Front ${inReg(leer_[0])} steht kein Verband.`, "Verbände öffnen", { seite: "verbaende" }); }
  if (S.bfall) add(82, "bfall", `Beistandsfall: ${gross(LAND[S.bfall.b].nom)} ${mz(S.bfall.b) ? "warten" : "wartet"} auf deine Hilfe.`, "Verträge öffnen", { seite: "pakte" }); const d = S.sank ? sankDruck(S, ich) : 0; if (d > .03) add(35 + Math.min(25, d * 60), "sank", `Sanktionen gegen dich: ${Math.round(d * 100)} % der Weltwirtschaft machen mit.`, "Verträge öffnen", { seite: "pakte" });
}
