// Fertige Großprojekte wirken jeden Monat weiter, altern und beeinflussen sich. Dazu Arbeitsmarkt nach Qualifikation und Spezialisierung der Länder.
// Bestand je Land in S.w[c].werk: { typ, name, g Größe, z Zustand 0 bis 100, seit, kosten, lauf Betriebskosten im Monat, ist tatsächliche Wirkung seit Fertigstellung }

// Wirkung je Monat bei Größe 1 und gutem Zustand. Anteile: prod, foerder, agr, ene. Punkte: infra, alo, tonn, med. Personen: fa, ing, aka, wis, ver. bed: Bedarf, g: Gruppen
const LANGZEIT = {
  industrie: { v: "Produktivität und Arbeitsplätze wachsen Jahr für Jahr", n: "Braucht dauerhaft mehr Eisenerz und Kohle", m: { prod: .0003, alo: -.012, bed: { eisen: .0004, kohle: .0004 } }, alt: .42 },
  bahn: { v: "Bessere Versorgung, die Infrastruktur wächst weiter", n: "Wartung bindet jeden Monat Geld", m: { prod: .0002, infra: .03 }, alt: .4 },
  autobahn: { v: "Billigerer Transport stärkt die Wirtschaft", n: "Mehr Ölverbrauch, Bauern verlieren Land", m: { prod: .00028, infra: .025, bed: { oel: .0008 }, g: { land: -.05 } }, alt: .45 },
  kraftwerk: { v: "Mehr Energie und Versorgungssicherheit", n: "Verbraucht Kohle", m: { ene: .0003, prod: .0001, bed: { kohle: .0004 } }, alt: .45 },
  staudamm: { v: "Strom ohne Brennstoff, dazu Wasser für die Felder", n: "Umgesiedelte Menschen und Schäden an der Natur bleiben ein Streitpunkt", m: { ene: .0005, agr: .0002, bed: { kohle: -.0004 }, g: { reg: -.06 } }, alt: .22 },
  stahlwerk: { v: "Eigener Stahl und feste Arbeitsplätze", n: "Hoher Bedarf an Energie, Erz und Kohle", m: { alo: -.012, prod: .00015, g: { arb: .04 } }, alt: .5 },
  bergwerk: { v: "Die Förderung steigt weiter", n: "Lager erschöpfen sich, die Schächte altern schnell", m: { foerder: .0004 }, alt: .6 },
  hydrier: { v: "Treibstoff aus eigener Kohle", n: "Teurer Betrieb und viel Kohle", m: { bed: { oel: -.0008, kohle: .0006 } }, alt: .6 },
  land: { v: "Höhere Ernten und zufriedene Bauern", n: "Kanäle verlanden ohne Pflege", m: { agr: .0004, g: { land: .06 } }, alt: .45 },
  uni: { v: "Jedes Jahr neue Fachkräfte und Forscher", n: "Laufende Ausgaben für Bildung", m: { aka: .012, wis: .012, ing: .009, prod: .0001 }, alt: .3 },
  wohn: { v: "Bessere Lebensqualität", n: "Neue Viertel brauchen Straßen, Bahnen und Schulen", m: { infra: -.01, g: { arb: .07, mit: .04 } }, alt: .35 },
  klinik: { v: "Gesündere Menschen, die länger arbeiten", n: "Hoher Aufwand für Personal", m: { med: .004, prod: .00008, g: { arb: .03, land: .03 } }, alt: .35 },
  sozial: { v: "Soziale Sicherheit und Ruhe im Land", n: "Die Ausgaben steigen jedes Jahr", m: { g: { arb: .1, gew: .08, mit: .05, unt: -.03 }, lauf: .002 }, alt: .1 },
  schiffe: { v: "Mehr Laderaum für Einfuhr und Ausfuhr", n: "Schiffe veralten und brauchen Treibstoff", m: { tonn: .004, bed: { oel: .0002 } }, alt: .7 },
  hafen: { v: "Mehr Handel wird abgefertigt, die Flotte wächst", n: "Baggern und Kräne kosten dauerhaft Geld", m: { tonn: .005, infra: .012, prod: .0001 }, alt: .4 },
  festung: { v: "Die Grenzen bleiben gesichert", n: "Bindet Geld, ohne etwas zu erwirtschaften", m: { g: { mil: .05 } }, alt: .5 },
  werft: { v: "Die Flotte lässt sich leichter erhalten", n: "Teure Docks auch im Frieden", m: { fa: .004, g: { mil: .03 } }, alt: .5 },
};
// Wer wovon profitiert. Mehrere Namen: eines davon genügt. Dritter Wert: Abzug, wenn es fehlt
const NUTZEN = { stahlwerk: [["bahn", .15], ["kraftwerk staudamm", .2, -.15]], industrie: [["bahn autobahn", .15], ["kraftwerk staudamm", .15]], hafen: [["bahn autobahn", .2]], schiffe: [["hafen", .2], ["stahlwerk", .1]], werft: [["stahlwerk", .15], ["hafen", .1]], bergwerk: [["bahn", .15]], klinik: [["uni", .15]], land: [["staudamm", .15]], autobahn: [["stahlwerk", .1]], bahn: [["stahlwerk", .1]], kraftwerk: [["bergwerk", .1]], wohn: [["bahn", .1], ["klinik", .1]], hydrier: [["kraftwerk staudamm", .15]], uni: [["klinik", .05]], staudamm: [["bahn", .05]] };
const STROM = new Set(["industrie", "stahlwerk", "hydrier"]);
const werke = (S, c) => S.w[c].werk || [], hatWerk = (S, c, typen) => typen.split(" ").find(t => werke(S, c).some(b => b.typ === t && b.z > 25));
const zustandFaktor = z => z >= 70 ? 1 : .35 + .65 * z / 70, zustandName = z => z >= 85 ? "sehr gut" : z >= 70 ? "gut" : z >= 45 ? "abgenutzt" : "marode";
const pflegeFaktor = z => z >= 70 ? 1 : 1 + (70 - z) / 100;           // alte Anlagen kosten mehr
// Wie gut arbeitet das Werk? Gibt den Faktor und die Gründe zurück
function werkFaktor(S, c, typ, z = 100) {
  let q = 1; const o = []; for (const [t, plus, minus] of NUTZEN[typ] || []) { const h = hatWerk(S, c, t); if (h) { q += plus; o.push({ t: `Profitiert von ${PROJEKT[h].n}`, v: plus }); } else if (minus) { q += minus; o.push({ t: `Es fehlt ${t.split(" ").map(x => PROJEKT[x].n).join(" oder ")}`, v: minus }); } else o.push({ t: `Noch besser mit: ${t.split(" ").map(x => PROJEKT[x].n).join(" oder ")}`, v: 0, moeglich: plus }); }
  const w = S.w[c]; if (STROM.has(typ) && w.deck.kohle < .97 && !hatWerk(S, c, "staudamm")) { const x = -.6 * (1 - w.deck.kohle); q += x; o.push({ t: "Zu wenig Kohle für den Betrieb", v: x }); }
  const m = mangelVon(S, c, "fa"); if (["industrie", "stahlwerk", "werft", "bergwerk"].includes(typ) && m > .05) { q -= m * .5; o.push({ t: "Facharbeiter fehlen", v: -m * .5 }); }
  const f = zustandFaktor(z); if (f < 1) o.push({ t: `Zustand ${zustandName(z)}`, v: f - 1 }); return { q: Math.max(.1, q) * f, o };
}
const MESS = ["prod", "foerder", "agr", "ene", "infra", "alo", "tonn"], messwerte = w => Object.fromEntries(MESS.map(k => [k, w[k]]));
function bauFertig(S, p, g, L) {                                   // erste Wirkung sofort, danach jeden Monat
  const w = S.w[p.c], ich = p.c === S.ich, vor = messwerte(w), st0 = foerderung(S, p.c, "stahl"), P = PROJEKT[p.typ], f = ["festung", "werft", "sozial"].includes(p.typ) ? 1 : werkFaktor(S, p.c, p.typ).q; P.fn(S, p.c, g * f, L); const b = { typ: p.typ, name: p.name, g: +g.toFixed(2), z: 100, seit: mon(S), kosten: Math.round(p.bez), lauf: +(p.kosten * P.u / 12).toFixed(3) };
  if (ich) { b.ist = {}; for (const k of MESS) { const d = ["prod", "foerder", "agr", "ene"].includes(k) ? (w[k] / vor[k] - 1) * 100 : w[k] - vor[k]; if (Math.abs(d) > 1e-6) b.ist[k] = +d.toFixed(4); } const ds = foerderung(S, p.c, "stahl") - st0; if (p.typ === "stahlwerk") b.ist.stahl = +ds.toFixed(4); b.ist.gez = 0; } (w.werk ??= []).push(b); laufSumme(w); return b;
}
const laufSumme = w => { w.lauf = runde4((w.laufAlt || 0) + (w.werk || []).reduce((s, b) => s + b.lauf * pflegeFaktor(b.z), 0)); };
const modernKosten = b => Math.max(1, Math.round(b.kosten * .16 * (1.15 - b.z / 100) + b.kosten * .04)), findeWerk = (S, name) => { const x = platt(name).trim(); return werke(S, S.ich).find(b => platt(b.name).trim() === x) || werke(S, S.ich).filter(b => x.includes(platt(b.name).trim())).sort((a, b) => b.name.length - a.name.length)[0]; };
function modernisiere(S, c, b) { b.z = 100; b.neu = mon(S); b.g = +(b.g * 1.04).toFixed(3); laufSumme(S.w[c]); }
function bautenSchritt(S, L, dt) {
  for (const c in S.w) {
    const w = S.w[c], n = S.n[c]; if (!n.lebt || n.exil || !w.werk?.length) continue; const ich = c === S.ich;
    for (const b of w.werk) {
      const T = LANGZEIT[b.typ]; if (!T) continue; const { q } = werkFaktor(S, c, b.typ, b.z), x = b.g * q * dt, M = T.m, ist = b.ist, zu = (k, d) => { if (ist) ist[k] = +((ist[k] || 0) + d).toFixed(4); };
      for (const k of ["prod", "foerder", "agr", "ene"]) if (M[k]) { const o = w[k]; w[k] = +(o * (1 + M[k] * x * (k === "prod" ? saettigung(S, c) : 1))).toFixed(6); zu(k, (w[k] / o - 1) * 100); } if (M.infra) { const o = w.infra; w.infra = klemm(+(o + M.infra * x).toFixed(3), 5, 100); zu("infra", w.infra - o); } if (M.alo) { const o = w.alo; w.alo = +Math.max(.4, o + M.alo * x).toFixed(4); zu("alo", w.alo - o); } if (M.tonn) { const d = M.tonn * x * (1 + w.tonn * .15); w.tonn = +Math.min(60, w.tonn + d).toFixed(4); zu("tonn", d); } if (M.med) { w.t.med = +(w.t.med + M.med * x).toFixed(4); zu("med", M.med * x); }
      for (const k in M.bed || {}) w.bed[k] = runde4(w.bed[k] * (1 + M.bed[k] * x)); for (const k of ["fa", "ing", "aka", "wis", "ver"]) if (M[k]) { bilde(S, c, k, M[k] * x); zu(k, M[k] * x); } if (M.g) gruppenFein(S, c, M.g, x); if (M.lauf) b.lauf = +(b.lauf * (1 + M.lauf * dt)).toFixed(4);
      if (ist) ist.gez = +(ist.gez + b.lauf * pflegeFaktor(b.z) * dt).toFixed(3); const alt = b.z; b.z = +Math.max(5, b.z - T.alt * dt * (imKrieg(S, c) ? 1.3 : 1) * (w.infra < 35 ? 1.2 : 1)).toFixed(2);
      if (ich && (alt >= 70 && b.z < 70 || alt >= 45 && b.z < 45)) melde(S, L, `${b.name}: Der Zustand ist jetzt ${zustandName(b.z)}. ${b.z < 45 ? "Die Leistung sinkt deutlich und der Betrieb wird teurer." : "Eine Modernisierung hält die volle Leistung."}`, b.z < 45 ? 3 : 2, "proj", c);
      if (!ich && b.z < 48 && Math.random() < .12 * dt && kennzahlen(S, c).quote < 170) { w.sonder += modernKosten(b); modernisiere(S, c, b); }
    }
    laufSumme(w);
  }
}
// Kleine Verschiebungen sammeln, damit Rundung sie nicht verschluckt
function gruppenFein(S, c, g, x) { const p = S.pol[c]; if (!p) return; p.rest ??= {}; const o = {}; for (const k in g) { const r = (p.rest[k] || 0) + g[k] * x, v = Math.trunc(r * 10) / 10; p.rest[k] = +(r - v).toFixed(4); if (v) o[k] = v; } gruppen(S, c, o); }
const ISTNAME = { prod: ["Produktivität", " %", 2], foerder: ["Förderung", " %", 2], agr: ["Ernte", " %", 2], ene: ["Energie", " %", 2], infra: ["Infrastruktur", " Punkte", 1], alo: ["Arbeitslosigkeit", " Punkte", 2], tonn: ["Handelsflotte", " Mio. BRT", 2], med: ["Medizin", " Jahre Vorsprung", 2], fa: ["Facharbeiter", " Punkte", 2], ing: ["Ingenieure", " Punkte", 2], aka: ["Akademiker", " Punkte", 2], wis: ["Wissenschaftler", " Punkte", 2], stahl: ["Eigener Stahl", " Mio. t im Jahr", 2] };

// --- Arbeitsmarkt: sechs Gruppen. qual ist ein Stand, Bedarf wächst mit Wirtschaft, Forschung und Projekten ---
const QUAL = { fa: ["Facharbeiter", .2, .35], ing: ["Ingenieure", .008, .25], aka: ["Akademiker", .025, .15], wis: ["Wissenschaftler", .002, .15], ver: ["Verwaltungskräfte", .05, .1] }, QK = Object.keys(QUAL);
const qualStart = (S, c) => Object.fromEntries(QK.map(k => [k, +(S.w[c].fach * (.95 + hashZahl(c + k + "qual") * .1)).toFixed(3)]));
function qualBedarf(S, c, k) { const w = S.w[c], b = fachBedarf(S, c), n = projekte(S, c).filter(p => !p.pause).length; return b * (k === "ing" ? 1 + n * .03 : k === "wis" ? .9 + Math.min(.6, w.fb * .2) : k === "fa" ? 1 + (1 - w.last) * -.1 : k === "ver" && c === S.ich ? 1 + S.vorhaben.length * .008 : 1); }
const mangelVon = (S, c, k) => klemm(1 - (S.w[c].qual ? S.w[c].qual[k] : S.w[c].fach) / qualBedarf(S, c, k), 0, .7);
function bilde(S, c, k, d) { const w = S.w[c]; w.qual ??= qualStart(S, c); w.qual[k] = +Math.max(.5, w.qual[k] + d).toFixed(4); }
const bildeAlle = (S, c, d) => { for (const k of QK) bilde(S, c, k, d); };
const leute = (S, c, k) => arbeitskraefte(S, c) * QUAL[k][1] * S.w[c].qual[k] / 8;   // in Mio.
const freiFach = (S, c, k) => arbeitskraefte(S, c) * QUAL[k][1] / 8 * (S.w[c].qual[k] * .05 + Math.max(0, S.w[c].qual[k] - qualBedarf(S, c, k)) * .5);
const ungelernt = (S, c) => Math.max(0, arbeitskraefte(S, c) - QK.reduce((s, k) => s + leute(S, c, k), 0));
// Fachleute je Maßnahme, Anteil an allen Arbeitskräften
const FACHLEUTE = { industrie: { fa: .0017, ing: .00005 }, foerderung: { fa: .0008 }, flotte: { fa: .0008, ing: .00005 }, ruestung: { fa: .0008 }, projekt: { fa: .0014, ing: .00006 }, instand: { fa: .0005 }, modern: { fa: .0008, ing: .00004 }, forschung: { wis: .000018, aka: .0002 }, vorhaben: { ver: .0004 }, reform: { ver: .0005 } };
function arbeitsmarktSchritt(S, dt) {
  for (const c in S.w) { const w = S.w[c], n = S.n[c]; if (!n.lebt || n.exil) continue; w.qual ??= qualStart(S, c); const bild = c === S.ich ? S.vorhaben.filter(v => /bildung/i.test(v.name)).length : S.pol[c].e.reform > 60 ? .4 : .15, zu = (n.moral - 50) * .00004 + (w.alo < 4 ? .0006 : 0) - (imKrieg(S, c) ? .0006 : 0);
    for (const k of QK) { const m = mangelVon(S, c, k), lohn = m * .008; bilde(S, c, k, (w.qual[k] * (.0012 + zu + lohn) + { fa: .004, ing: .003, aka: .003, wis: .002 + w.fb * .006, ver: .003 }[k] + bild * (c === S.ich ? minister(S, "bildung") ** 2 : 1) * { fa: .01, ing: .012, aka: .02, wis: .008, ver: .008 }[k]) * dt); }   // Mangel hebt die Löhne, mehr Menschen lernen den Beruf
    w.fach = +QK.reduce((s, k) => s + w.qual[k] * QUAL[k][2], 0).toFixed(4); }
}

// --- Spezialisierung: entsteht aus dem, was ein Land wirklich tut ---
const SPEZ = { industrie: ["Industriemacht", "Produktivität wächst schneller"], finanz: ["Finanzzentrum", "Zusätzliche Einnahmen in Gold und Devisen"], rohstoff: ["Rohstoffexporteur", "Förderung wächst schneller"], forschung: ["Forschungsstandort", "Mehr Wissenschaftler und Ingenieure"], agrar: ["Agrarmacht", "Ernten wachsen schneller"], handel: ["Handelszentrum", "Handelsflotte wächst schneller"], energie: ["Energieexporteur", "Energieförderung wächst schneller"], tourismus: ["Tourismusstandort", "Devisen von Reisenden, zufriedene Mittelschicht"] };
function spezWerte(S, c) {                                          // 100 heißt: Schwelle erreicht
  const w = S.w[c], bip = Math.max(1, bipVon(S, c)) / 12, z = kennzahlen(S, c), ex = L => L.reduce((s, k) => s + (w.exp[k] || 0) * ROH[k][2] * S.preis[k], 0) / Math.min(1, takt(S)) / bip, W = t => werke(S, c).filter(b => t.includes(b.typ)).reduce((s, b) => s + b.g * zustandFaktor(b.z), 0), tour = c === S.ich && S.vorhaben.some(v => /tourismus/i.test(v.name));
  const kopf = z.bip / Math.max(.05, z.pop), o = { industrie: kopf / 6.5 + (w.prod - 1) * 120 + W(["industrie", "stahlwerk"]) * 14, finanz: Math.min(70, w.gold / bip * 7) + (z.quote < 60 ? 15 : 0) + (S.pol[c].stab - 50) * .4 - (imKrieg(S, c) ? 25 : 0), rohstoff: (w.goldf || 0) / bip * 500 + ex(["eisen", "kupfer", "alu", "kautschuk", "holz", "wolfram", "stahl"].filter(k => ROH[k])) * 1300, forschung: RI.reduce((s, k) => s + w.t[k], 0) / RI.length / Math.max(.4, 1 + mon(S) * .05) * 62 + w.fb * 12 + W(["uni"]) * 14, agrar: ex(["nahrung"]) * 1300, handel: w.tonn / Math.max(.3, z.pop) * 150 + (c === S.ich ? Object.keys(S.handel).length * 4 : 0) + W(["hafen", "schiffe"]) * 14, energie: ex(["oel", "kohle", "gas"]) * 1300, tourismus: (tour ? 60 : 0) + (S.pol[c].stab - 50) * .5 + (w.infra - 50) * .6 + (imKrieg(S, c) ? -60 : 0) };
  for (const k in o) o[k] = Math.round(klemm(o[k], 0, 200)); return o;
}
function spezSchritt(S, L, dt) {
  for (const c in S.w) { const w = S.w[c], n = S.n[c]; if (!n.lebt || n.exil) continue; if (!w.spez || mon(S) % 6 === 0 && w.spez.m !== mon(S)) { const o = spezWerte(S, c), [k, v] = Object.entries(o).sort((a, b) => b[1] - a[1])[0], alt = w.spez?.k || "", neu = v >= 100 && (!alt || k === alt || v > o[alt] * 1.15 || o[alt] < 80) ? k : alt && o[alt] >= 80 ? alt : ""; const erst = !w.spez; w.spez = { k: neu, seit: neu === alt ? w.spez?.seit ?? mon(S) : mon(S), m: mon(S) }; if (neu !== alt && !erst && (c === S.ich || MAECHTE.has(c))) melde(S, L, neu ? `${gross(LAND[c].nom)} ${mz(c) ? "gelten" : "gilt"} jetzt als ${SPEZ[neu][0]}.${c === S.ich ? ` ${SPEZ[neu][1]}.` : ""}` : `${gross(LAND[c].nom)} ${mz(c) ? "verlieren ihren" : "verliert seinen"} Ruf als ${SPEZ[alt][0]}.`, c === S.ich ? 3 : 1, c === S.ich ? "land" : "nation", c); }
    const k = w.spez.k; if (k === "industrie") w.prod = +(w.prod * (1 + .0003 * dt)).toFixed(6); if (k === "finanz") w.gold = runde4(w.gold + bipVon(S, c) * .00012 * dt); if (k === "rohstoff") w.foerder = +Math.min(2.5, w.foerder * (1 + .0004 * dt)).toFixed(5); if (k === "forschung") { bilde(S, c, "wis", .01 * dt); bilde(S, c, "ing", .006 * dt); } if (k === "agrar") w.agr = +(w.agr * (1 + .0004 * dt)).toFixed(6); if (k === "handel") w.tonn = +Math.min(60, w.tonn * (1 + .0025 * dt)).toFixed(4); if (k === "energie") w.ene = +(w.ene * (1 + .0004 * dt)).toFixed(6); if (k === "tourismus") { w.gold = runde4(w.gold + bipVon(S, c) * .00018 * dt); gruppenFein(S, c, { mit: .05, unt: .03 }, dt); } }
}
