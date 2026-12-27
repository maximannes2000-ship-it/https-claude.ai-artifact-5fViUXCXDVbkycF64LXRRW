// Verwaltung abgeben: Fünf Bereiche kann ein Ministerium von sich aus führen, jeder mit Budget, Schwerpunkt und Grenze.
// S.autov[k] = { an, b: Anteil der Staatseinnahmen in Prozent, p: Schwerpunkt, g: Grenze, l: letzte Taten }. Aufträge tragen q.am = k und bleiben für den Spieler offen: pausieren, umstellen, abbrechen.
const AUTOV = {
  bau: { n: "Infrastruktur verbessern", amt: "infra", t: "Vergibt Bauaufträge in deinen Provinzen", b: 10, p: ["verkehr", { verkehr: ["Verkehr und Nachschub", ["strasse", "knoten", "bruecke", "lager", "hafen"]], industrie: ["Industrie und Rohstoffe", ["fabrik", "mine", "raff", "knoten"]], strom: ["Strom für alle", ["kraft"]], leben: ["Bildung und Gesundheit", ["schule", "uni", "klinik", "hof"]], wehr: ["Verteidigung", ["bunker", "flak", "radar", "kaserne"]] }], g: [2, [1, 2, 3, 4, 6], "Höchstens gleichzeitig", x => `${x} ${x === 1 ? "Bau" : "Bauten"}`] },
  rep: { n: "Schäden reparieren", amt: "infra", t: "Setzt beschädigte Gebäude instand", b: 10, p: ["wichtig", { wichtig: ["Größter Schaden zuerst", null], nach: ["Verkehr und Nachschub zuerst", ["knoten", "strasse", "bruecke", "lager", "hafen"]], werk: ["Werke zuerst", ["fabrik", "ruest", "fahrz", "flugw", "artw", "werft", "raff", "kraft", "mine"]] }], g: [10, [5, 10, 25, 40], "Erst ab einem Schaden von", x => x + " %"] },
  trupp: { n: "Truppen ausbilden", amt: "verteidigung", t: "Bildet neue Einheiten in deinen Kasernen und Werken aus", b: 10, p: ["heer", { heer: ["Infanterie und Artillerie", ["inf", "inf", "art", "pak"]], panzer: ["Schnelle Truppen", ["pz", "mot", "mtp", "mech", "spz"]], luft: ["Luftwaffe", ["jagd", "bomb", "jagd", "flak"]], flotte: ["Marine", ["zer", "uboot", "kreuz"]] }], g: [14, [8, 14, 20, 30], "Rüstung höchstens", x => x + " % der Wirtschaft"] },
  forsch: { n: "Forschung führen", amt: "forschung", t: "Beginnt neue Projekte, sobald Plätze frei sind", b: 5, p: ["rat", { rat: ["Was am meisten bringt", null], mil: ["Militärische Forschung", "mil"], ziv: ["Zivile Forschung", "ziv"] }], g: [2, [1, 2, 3, 4], "Höchstens gleichzeitig", x => `${x} ${x === 1 ? "Projekt" : "Projekte"}`] },
  finanz: { n: "Finanzen verwalten", amt: "finanz", t: "Passt die Steuern in kleinen Schritten an dein Haushaltsziel an", b: 0, ohneB: 1, p: ["ziel", { ziel: ["Nach der Finanzstrategie", null], fest: ["Steuern nur senken", null] }], g: [35, [20, 25, 30, 35, 40, 48], "Einkommensteuer höchstens", x => x + " %"] },
  vers: { n: "Versorgung sichern", amt: "infra", t: "Baut Lager, Bahn und Straßen dort aus, wo Truppen schlecht versorgt sind", b: 5, p: ["nah", { nah: ["Am Ort der Truppen", null], haupt: ["Auch an den Engpässen dorthin", null] }], g: [2, [1, 2, 3, 4], "Höchstens gleichzeitig", x => `${x} ${x === 1 ? "Bau" : "Bauten"}`] },
  handel: { n: "Handel verwalten", amt: "wirtschaft", t: "Schließt Verträge über fehlende Waren und verkauft Überschüsse", b: 15, p: ["beides", { beides: ["Mangel decken und Überschuss verkaufen", null], kauf: ["Nur Mangel decken", null], verkauf: ["Nur Überschuss verkaufen", null] }], g: [6, [3, 6, 12], "Verträge laufen", x => x + " Monate"] },
}, AUTOBUD = [2, 5, 10, 15, 25, 40];
const autoVon = (S, k) => { const A = AUTOV[k], x = (S.autov ??= {})[k] ??= { an: k === "forsch" && S.fauto !== false ? 1 : 0, b: A.b, p: A.p[0], g: A.g[0] }; if (k === "forsch") x.an = S.fauto !== false ? 1 : 0; x.mod ??= x.an ? "auto" : "rat"; if (x.an !== (x.mod === "auto" ? 1 : 0)) x.mod = x.an ? "auto" : x.mod === "auto" ? "rat" : x.mod; return x; };
const AUTOMOD = { hand: "Manuell", rat: "Nur Empfehlungen", auto: "Automatisch" };
function autoSetz(S, k, was, w) { const x = autoVon(S, k); if (was === "mod") { if (!AUTOMOD[w]) return x; autoSetz(S, k, "an", w === "auto"); x.mod = w; return x; } if (was === "an") { x.an = w ? 1 : 0; if (k === "forsch") { S.fauto = !!w; x.selbst = w ? 1 : 0; } } else if (was === "b") x.b = klemm(+w || 0, 1, 60); else if (was === "g") x.g = +w; else if (AUTOV[k].p[1][w]) x.p = w; return x; }
const autoGeld = (S, k) => S.w[S.ich] ? haushalt(S, S.ich).ein * autoVon(S, k).b / 100 : 0;                                   // im Monat
// Das Budget gilt pro Monat. Das Bautempo bestimmt die Zahlungen für Neubauten und Reparaturen.
const bauMonatsrate = (S, q) => q.K / Math.max(1, q.d / wsV(S, q));
const autoLauf = (S, k) => (S.ws || []).filter(q => q.c === S.ich && q.am === k).reduce((s, q) => s + (q.pause ? 0 : k === "rep" || k === "bau" ? bauMonatsrate(S, q) : q.K / Math.max(1, q.d)), 0);
// Am Beginn jeder Runde, vor den Befehlen des Spielers gerechnet wird. Gibt die Taten als Text zurück
function autoRunde(S, L, nur) {
  const c = S.ich, w = S.w[c], n = S.n[c]; if (!nur) S.autob = []; if (!S.autov || !n?.lebt || n.exil) return; provinzStart(S); const not = geldNot(S); if (!nur) autoBremse(S, not); let topf = autoFrei(S); const zahl = x => { topf = Math.max(0, topf - x); return x; };
  const mach = (k, f) => { const x = autoVon(S, k), m = S.kab?.[AUTOV[k].amt]; if (nur ? k !== nur : !x.an) return; if (!m) { x.l = "Das Ministerium ist unbesetzt und tut nichts"; return; } const T = f(x, m, Math.min(k === "rep" && !not ? Math.max(topf, w.gold / 10) : topf, autoGeld(S, k) - autoLauf(S, k))) || []; if (k === "handel" && T.length > 2) T.splice(0, T.length, { t: aufz(T.map(t => t.t.replace(/ (eingekauft|verkauft).*/, " $1"))) }); if (T.length) { x.l = aufz(T.map(t => t.t)); x.m = mon(S); S.autob.push({ k, amt: AUTOV[k].amt, T: T.map(t => ({ t: t.t, i: t.i })) }); melde(S, L, `${m.name}: ${T.length > 3 ? `${T.slice(0, 2).map(t => t.t).join("; ")} und ${T.length - 2} weitere` : T.map(t => t.t).join("; ")}.`, 1, "proj", c, T.find(t => t.i != null)?.i); } };
  // Schwache Minister greifen öfter zur zweitbesten Lösung
  const waehl = (B, m) => { B.sort((a, b) => b.w - a.w); return B[B.length > 1 && Math.random() * 100 > m.komp + 25 ? 1 : 0]; }, arm = w.gold <= 0 || kennzahlen(S, c).quote > 180;
  // Passt eine große Reparatur nicht ins Budget, wird sie auf bis zu sechs Monate gestreckt
  mach("rep", (x, m, geld) => { const T = [], V = AUTOV.rep.p[1][x.p][1]; for (const s of schadenListe(S, c).filter(s => s.d * 100 >= x.g && !repLaeuft(S, s.i, s.k)).sort((a, b) => (V ? V.includes(b.k) - V.includes(a.k) : 0) || b.d - a.d)) { 
    if (T.length >= 4) break;
    const plan = { t: "geb", c, i: s.i, k: s.k, K: repKosten(S, s.i, s.k), d: repDauer(S, s.i, s.k) };
    const rate = bauMonatsrate(S, plan), monate = plan.K / Math.max(1e-6, geld * .98);
    const lang = rate > geld && monate <= 6;
    if (lang) plan.d = Math.ceil(monate * wsV(S, plan) * 100) / 100;
    const K = bauMonatsrate(S, plan);
    if (K > geld) { if (!T.length && !autoLauf(S, "rep")) x.l = `Das Budget reicht nicht: ${BAUT[s.k].n} ${inReg(s.i)} kostet ${fmtGeld(K)} im Monat`; continue; }
    const q = repAuftrag(S, c, s.i, s.k);
    q.d = plan.d; q.am = "rep"; wsVorn(S, q); geld -= zahl(K); T.push({ t: `Reparatur beginnt${lang ? " in kleinen Schritten" : ""}, ${BAUT[s.k].n} ${inReg(s.i)}`, i: s.i }); } return T; });
  mach("bau", (x, m, geld) => {
    if (arm || not) return;
    const T = [], K = AUTOV.bau.p[1][x.p][1];
    let n = S.ws.filter(q => q.c === c && q.am === "bau").length;
    while (n < x.g) {
      const B = [];
      for (const i of besitz(S, c)) for (const k of K) {
        if (imBau(S, i, k) || bautSperre(S, i, k)) continue;
        const plan = { t: "geb", c, i, k, K: bautKosten(S, i, k), d: BAUT[k].d };
        const rate = bauMonatsrate(S, plan);
        if (rate + plan.K * BAUT[k].u / 12 <= geld)
          B.push({ plan, rate, w: bautWert(S, i, k) * (REG[i].nb.some(j => krieg(S, c, S.b[j])) ? .3 : 1) });
      }
      const b = waehl(B, m);
      if (!b) break;
      const q = wsAuf(S, c, b.plan);
      q.am = "bau";
      geld -= zahl(b.rate);
      n++;
      T.push({ t: `Baubeginn, ${BAUT[q.k].n} ${inReg(q.i)}`, i: q.i });
    }
    return T;
  });
  mach("trupp", (x, m, geld) => { const grund = autoGrund(S); if (!grund) { if (nur) x.l = "Zurzeit gibt es keinen Grund für neue Truppen"; return; } if (arm || not || (w.mq || 0) * 100 >= x.g) return; const T = []; for (const k of AUTOV.trupp.p[1][x.p][1]) { if (T.length >= 2) break; const a = { art: "truppe", name: k, wert: 1 }, G = truppeGeld(S, a); if (G.K / Math.max(1, G.d) + einUnterhalt(S, k) > geld || truppeSperre(S, a) || wsVon(S, c, "ein").some(q => q.k === k && !wsLaeuft(S).has(q))) continue; const r = fuehreTruppe(S, a); if (!r.ok) continue; const q = S.ws[S.ws.length - 1]; q.am = "trupp"; geld -= zahl(G.K / Math.max(1, G.d) + einUnterhalt(S, k)); T.push({ t: `Ausbildung beginnt, ${TYP[k].n}${q.i != null ? " " + inReg(q.i) : ""}`, i: q.i }); } return T; });
  if (autoVon(S, "forsch").selbst || nur === "forsch") mach("forsch", x => { const T = [], art = AUTOV.forsch.p[1][x.p][1]; let geld = not ? 0 : Math.min(topf, autoGeld(S, "forsch")); while (alleZiele(S, c).length < Math.min(x.g, forschPlaetze(S, c))) { let b = null, w = 0; const Z = alleZiele(S, c); for (const M of techOffen(S, c)) if (!Z.includes(M[0]) && (!art || STRANG[TSTRANG[M[0]]][1] === art)) { const v = techWert(S, c, M); if (v > w) { w = v; b = M; } } if (!b || Z.length && zielRate(S, c, b) > geld) break; if (Z.length) geld -= zahl(zielRate(S, c, b)); STAAT.fz.los(S, b[0]); T.push({ t: `Neues Forschungsprojekt, ${b[4]}` }); } return T; });
  mach("finanz", x => { const vor = w.steuer.ein, vorV = w.steuer.verbrauch; let [lo, hi] = finZiel(S); if (x.p === "fest") lo = -9; const d = steuerKurs(S, c, [lo, hi], x.g, Math.min(1, takt(S)) * Math.max(1, takt(S))); const T = []; if (d && vor === w.steuer.ein) T.push({ t: `Verbrauchssteuer von ${kommaZ(vorV)} auf ${kommaZ(w.steuer.verbrauch)} %` }); else if (d) T.push({ t: `Einkommensteuer von ${kommaZ(vor)} auf ${kommaZ(w.steuer.ein)} %` }); if (not && w.fb > .1) { const a = w.fb; w.fb = +Math.max(.1, w.fb - .05).toFixed(3); T.push({ t: "Forschungsbudget gekürzt, das Geld ist knapp" }); } return T; });
  mach("vers", (x, m, geld) => { const T = []; let n = S.ws.filter(q => q.c === c && q.am === "vers").length; const O = new Map(); for (const a of armVon(S, c)) if (!a.f && a.see == null && a.bord == null && S.b[a.i] === c) { const v = verbVers(S, a); if (v < 70) { O.set(a.i, Math.max(O.get(a.i) || 0, 70 - v)); if (x.p === "haupt") { const E = engpass(S, c, a.i); if (E && E.i >= 0 && S.b[E.i] === c) O.set(E.i, Math.max(O.get(E.i) || 0, 60 - v)); } } } for (const [i] of [...O].sort((a, b) => b[1] - a[1])) { if (n >= x.g) break; const k = ["knoten", "lager", "strasse"].filter(k => !imBau(S, i, k) && !bautSperre(S, i, k) && bautKosten(S, i, k) * (1 / Math.max(1, BAUT[k].d) + BAUT[k].u / 12) <= geld).sort((a, b) => gebStufe(S, i, a) - gebStufe(S, i, b))[0]; if (!k) continue; const q = wsAuf(S, c, { t: "geb", i, k, K: bautKosten(S, i, k), d: BAUT[k].d }); q.am = "vers"; wsVorn(S, q); geld -= zahl(q.K / Math.max(1, q.d)); n++; T.push({ t: `Nachschub: Baubeginn, ${BAUT[k].n} ${inReg(i)}`, i }); } return T; });
  mach("handel", (x, m, geld) => { const T = [], G = gehandelt(S); if (x.p !== "verkauf") for (const k of G) { const B = warenBilanz(S, k); if (!(B.fehl > B.b * .03)) continue; const V = verteilung(S, k, B.fehl), kost = V.teile.reduce((s, y) => s + y.q * y.o.end, 0); if (!kost) continue; const f = Math.min(1, geld / kost); if (f < .15) continue; const r = decke(S, k, { monate: x.g, q: B.fehl * f, auto: true }); if (r.n) { geld -= r.kosten; T.push({ t: `${ROH[k][0]} eingekauft, ${fmtGeld(r.kosten)} im Monat` }); } }
    if (x.p !== "kauf") for (const k of G) { if (T.length >= 5) break; const B = warenBilanz(S, k); if (!(B.ueber > B.b * .05) || B.lager < B.b * 6) continue; const o = handelsPartner(S, k, { kauf: false, monate: x.g }).sort((a, b) => b.end - a.end)[0]; if (!o) continue; const q = Math.min(o.menge, B.ueber * .7); if (q * o.netto < haushalt(S, c).ein * .0005) continue; const r = schliesse(S, { k, c: o.c, q, kauf: false, monate: x.g, auto: true }); if (r.ok) T.push({ t: `${ROH[k][0]} verkauft an ${akk(o.c)}, ${fmtGeld(r.wert)} im Monat` }); } return T; });
}
const kommaZ = x => String(+(+x).toFixed(1)).replace(".", ",");
// Gibt es einen Grund für neue Truppen? Krieg, Bedrohung oder die ausdrückliche Entscheidung für Kriegswirtschaft
const autoGrund = S => imKrieg(S, S.ich) ? "Krieg" : S.fin?.st === "krieg" ? "Kriegswirtschaft" : (x => x ? `Bedrohung durch ${akk(x)}` : "")(bedrohtVon(S, S.ich));
// Bei Geldnot ruhen Bauten und Ausbildungen der Ministerien. Reparaturen und Nachschub laufen weiter, Aufträge des Spielers bleiben unberührt
function autoBremse(S, not) { let n = 0; for (const q of S.ws || []) if (q.c === S.ich && q.am) { if (not && !q.pause && ["bau", "trupp"].includes(q.am)) { q.pause = 1; q.not = 1; n++; } else if (!not && q.not) { delete q.pause; delete q.not; n++; } } if (n) S.autob.push({ k: "finanz", amt: "finanz", T: [{ t: not ? `${n} ${n === 1 ? "Auftrag" : "Aufträge"} der Ministerien pausiert, das Geld ist knapp` : `${n} pausierte ${n === 1 ? "Auftrag läuft" : "Aufträge laufen"} weiter` }] }); }
// Was würden die Ministerien jetzt tun? Rechnet an einer Kopie, der echte Stand bleibt unverändert
function autoRat(S, K = Object.keys(AUTOV)) { const o = []; for (const k of K) { const x = autoVon(S, k); if (x.mod !== "rat") continue; const Q = structuredClone(S); Q.autob = []; const z = Math.random, r = RUHE; RUHE = null; Math.random = () => .5; try { autoRunde(Q, leer(), k); } catch { continue; } finally { Math.random = z; RUHE = r; } const T = Q.autob.find(b => b.k === k)?.T; if (T?.length) o.push({ k, T }); } return o; }
// Einen Vorschlag des Ministeriums einmal ausführen, ohne die Automatik einzuschalten
function autoEinmal(S, k) { S.autob ??= []; const n = S.autob.length; autoRunde(S, leer(), k); const T = S.autob.slice(n).flatMap(b => b.T); return T.length ? aufz(T.map(t => t.t)) + "." : autoVon(S, k).l || "Hier gibt es gerade nichts zu tun."; }
