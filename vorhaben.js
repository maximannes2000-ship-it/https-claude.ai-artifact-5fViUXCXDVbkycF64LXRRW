// Langfristiges: Projekte, Forschung, Ereignisse mit Ursachen, Unabhängigkeit von Kolonien.
// Projekte aller Länder in S.proj, Technikstand je Land in S.w[c].t, laufende Krisen in S.krise.

// Name, Dauer in Monaten, Kosten als Anteil der Jahreswirtschaft, Material (Anteil am Jahresbedarf), Unterhalt im Jahr (Anteil der Kosten), Wirkung
const PROJEKT = {
  industrie: { n: "Industriegebiet", d: 12, k: .02, res: { stahl: .05, kohle: .02 }, u: .02, t: "Produktivität +2,5 % und mehr Industriekraft", re: /industriegebiet|industriepark|fabrikstadt|grossfabrik/, fn: (S, c, g) => { S.w[c].prod *= 1 + .025 * g; S.n[c].bonus += 1.2 * g; } },
  bahn: { n: "Eisenbahnnetz", d: 18, k: .025, res: { stahl: .07, holz: .03 }, u: .03, t: "Infrastruktur +7, das stärkt Wachstum und Provinzen", re: /eisenbahn\w* (quer|durch|nach|von|zwischen)|bahnlinie|bahnstrecke|eisenbahnnetz|bahnnetz|schnellbahn|strassennetz/, fn: (S, c, g) => { S.w[c].infra = Math.min(100, S.w[c].infra + 7 * g); } },
  kraftwerk: { n: "Kraftwerk", d: 15, k: .018, res: { stahl: .03, kupfer: .06 }, u: .03, t: "Energie +5 %, weniger Bedarf an Kohle und Öl", re: /kraftwerk|stromnetz|elektrifizier/, fn: (S, c, g) => { S.w[c].ene *= 1 + .05 * g; for (const k of ["kohle", "oel"]) S.w[c].bed[k] *= 1 - .03 * g; } },
  bergwerk: { n: "Bergwerke und Bohrungen", d: 12, k: .015, res: { stahl: .03, holz: .02 }, u: .03, t: "Förderung aller Rohstoffe +5 %, Chance auf neue Funde", re: /bergwerke? und|foerderanlage|neue bergwerke|erkundung|oelfeld/, fn: (S, c, g, L) => { S.w[c].foerder = Math.min(2.5, S.w[c].foerder * (1 + .05 * g)); if (Math.random() < .35) fund(S, L, c, "Die neuen Bohrungen haben sich gelohnt"); } },
  hydrier: { n: "Hydrierwerk", d: 18, k: .02, res: { stahl: .05, kohle: .03 }, u: .05, t: "Treibstoff aus Kohle deckt 8 % des Ölbedarfs", re: /hydrierwerk|treibstoff aus kohle|synthetisch/, geht: (S, c) => S.w[c].t.ene >= 1.3 ? "" : "Dafür fehlt noch Forschung bei Energie", fn: (S, c, g) => { S.w[c].bed.oel *= 1 - .08 * g; S.w[c].bed.kohle *= 1 + .02 * g; } },
  land: { n: "Bewässerung", d: 14, k: .012, res: { holz: .03, stahl: .01 }, u: .03, t: "Ernte +4 % und weniger Missernten", re: /bewaesser|kunstduenger|landwirtschaftsprojekt|agrarprojekt/, fn: (S, c, g) => { S.w[c].agr *= 1 + .04 * g; } },
  autobahn: { n: "Autobahnnetz", d: 24, k: .03, res: { stahl: .05, oel: .02 }, u: .035, t: "Infrastruktur +8, Produktivität +1 %", re: /autobahn(?!netz)|schnellstrassen|fernstrassen/, fn: (S, c, g) => { S.w[c].infra = Math.min(100, S.w[c].infra + 8 * g); S.w[c].prod *= 1 + .01 * g; gruppen(S, c, { land: -4, unt: 3, mit: 2 }, g); } },
  staudamm: { n: "Staudamm", d: 30, k: .028, res: { stahl: .03, holz: .02 }, u: .012, t: "Energie +7 %, weniger Bedarf an Kohle", re: /staudamm|talsperre|wasserkraft/, fn: (S, c, g) => { S.w[c].ene *= 1 + .07 * g; S.w[c].bed.kohle *= 1 - .03 * g; gruppen(S, c, { reg: -6, land: -3, unt: 3 }, g); } },
  stahlwerk: { n: "Großes Stahlwerk", d: 16, k: .022, res: { stahl: .04, kohle: .02 }, u: .04, t: "Eigene Stahlerzeugung, neue Arbeitsplätze", re: /stahlwerk|huettenwerk|hochoefen|stahlhuette/, fn: (S, c, g) => { const w = S.w[c], q = bedarf(S, c, "stahl") * .09 * g; w.fab ??= {}; w.fab.stahl = runde4((w.fab.stahl || 0) + q); w.bed.eisen *= 1 + .03 * g; w.bed.kohle *= 1 + .025 * g; w.alo = Math.max(.5, w.alo - .4 * g); gruppen(S, c, { arb: 4, unt: 3 }, g); } },
  sozial: { n: "Landesweite Sozialversicherung", d: 18, k: .008, res: { holz: .005 }, u: .55, t: "Arbeitnehmer und Gewerkschaften deutlich zufriedener, mehr Stabilität", re: /landesweite sozialversicherung|sozialversicherung fuer alle/, fn: (S, c, g) => { gruppen(S, c, { arb: 7, gew: 6, mit: 4, land: 3, unt: -4 }, g); S.pol[c].stab = r1(klemm(S.pol[c].stab + 4 * g, 3, 98)); } },
  hafen: { n: "Hafenausbau", d: 16, k: .018, res: { stahl: .04, holz: .03 }, u: .035, t: "Mehr Umschlag und Laderaum, Infrastruktur +2", re: /hafenausbau|tiefseehafen|hafenanlagen|containerhafen|(baut?|erweitert?|vergroessert?) (den |die |einen |eure |unsere )?(\w+ )?(hafen|haefen)( |$)/, fn: (S, c, g) => { S.w[c].tonn += (.2 + S.w[c].bip0 / 1.2e5) * g; S.w[c].infra = Math.min(100, S.w[c].infra + 2 * g); } },
  uni: { n: "Universitäten", d: 20, k: .012, res: { holz: .02, stahl: .01 }, u: .06, t: "Mehr Fachkräfte und schnellere Forschung", re: /universitaeten|universitaet\w* .*(bau|gruend|eroeffn)|(bau|gruend|eroeffn)\w* .*universitaet|hochschulbau|technische hochschule/, fn: (S, c, g) => { bildeAlle(S, c, .8 * g); } },
  wohn: { n: "Wohnungsbau im Großen", d: 12, k: .015, res: { holz: .04, stahl: .02 }, u: .01, t: "Arbeitnehmer und Mittelschicht zufriedener, weniger Arbeitslose", re: /wohnungsbau im grossen|wohnsiedlung|grosssiedlung/, fn: (S, c, g) => { gruppen(S, c, { arb: 6, mit: 4, gew: 3, reg: 2 }, g); S.w[c].alo = Math.max(.5, S.w[c].alo - .8 * g); } },
  klinik: { n: "Krankenhäuser", d: 14, k: .01, res: { holz: .02, stahl: .01 }, u: .06, t: "Bevölkerung wächst schneller, Stimmung steigt", re: /krankenhaeuser|kliniken/, fn: (S, c, g) => { S.w[c].t.med += .3 * g; gruppen(S, c, { arb: 4, mit: 4, land: 3, reg: 2 }, g); } },
  schiffe: { n: "Handelsschiffe", d: 10, k: .015, res: { stahl: .07 }, u: .04, t: "Mehr Laderaum für Einfuhr und Ausfuhr über See", re: /handelsschiff|handelsflotte|frachter/, fn: (S, c, g) => { S.w[c].tonn += (.25 + S.w[c].bip0 / 9e4) * g; } },
  festung: { n: "Festungslinie", d: 10, k: .014, res: { stahl: .05, holz: .02 }, u: .03, t: "Dauerhafte Befestigung der Grenzen", re: /festungslinie|festungsguertel|grenzbefestigungen/, fn: (S, c, g) => { S.w[c].festung = Math.min(.6, (S.w[c].festung || 0) + .22 * g); } },
  werft: { n: "Marinewerft", d: 14, k: .018, res: { stahl: .06 }, u: .04, t: "Flotte wächst dauerhaft", re: /marinewerft|grosswerft/, fn: (S, c, g) => { truppenStart(S); seeAbgleich(S, c); seePlus(S, c, .3 * g * seeMass(S, c)); seeAbgleich(S, c); } },
};
const PBEREICH = { sozial: "wohn", wirtschaft: "industrie", forschung: "uni", verteidigung: "festung" };
const projektAus = text => { const t = platt(text), g = bauArt(text); return g || Object.keys(PROJEKT).find(k => PROJEKT[k].re.test(t) || t.includes(" " + platt(PROJEKT[k].n).trim() + " ")); };
const pSkala = (S, c) => S.w[c].bip0 * S.w[c].prod;
const pKosten = (S, c, typ, stufe = 1) => Math.round(PROJEKT[typ].k * pSkala(S, c) * (1 + .6 * (stufe - 1)));
const pMaterial = (S, c, typ, stufe = 1) => Object.fromEntries(Object.entries(PROJEKT[typ].res).map(([k, x]) => [k, x * bedarf(S, c, k) * (1 + .6 * (stufe - 1))]));
const projekte = (S, c = S.ich) => (S.proj || []).filter(p => p.c === c);
function projektStart(S, c, typ, name) {
  const g = bauSperre(S, c, typ, name), P = PROJEKT[typ]; if (g) return g; const n0 = S.proj.length;
  S.pnr = (S.pnr || 0) + 1; S.proj.push({ id: S.pnr, c, typ, name: standardName(typ, name) ? bauName(S, c, typ) : name, seit: mon(S), d: P.d, f: 0, kosten: bauKosten(S, c, typ), bez: 0, stufe: 1, tempo: 1, grund: "" }); if (c === S.ich) { const p = S.proj[n0]; p.q = +bauLuft(S, c).toFixed(3); p.plan0 = p.plan = pEnde(S, p); } return "";
}
function entnimm(S, c, k, q) { const w = S.w[c]; q = Math.min(q, w.lager[k]); w.lager[k] = runde4(w.lager[k] - q); (w.entn ??= {})[k] = (w.entn[k] || 0) + q; return q; }
const bauTempo = (S, c) => c === S.ich ? .5 + .5 * minister(S, "infra") : 1;   // ein guter Bauminister spart Zeit
function projektSchritt(S, L, dt) {
  for (const c in S.w) S.w[c].projk = 0;
  for (const p of [...S.proj]) {
    const w = S.w[p.c], n = S.n[p.c], P = PROJEKT[p.typ], ich = p.c === S.ich; if (!n.lebt || n.exil && !ich) { S.proj.splice(S.proj.indexOf(p), 1); continue; } if (ich && n.exil) { if (!p.pause) p.pause = p.exil = 1; continue; } if (p.exil) { if (p.pause) p.pause = 0; delete p.exil; }
    if (p.pause) { p.grund = "Pausiert"; const x = p.kosten * .004 * dt; w.projk += x / dt; p.bez += x; p.kosten += x; continue; }
    const soll = Math.min(1 - p.f, dt / p.d * p.tempo * (bauTempo(S, p.c) * exProj(S, p))), M = pMaterial(S, p.c, p.typ, p.stufe); let q = 1, grund = "";
    for (const k in M) { const da = w.lager[k] / Math.max(1e-9, M[k] * soll); if (da < q) { q = Math.max(0, da); grund = `Es fehlt ${ROH[k][0]}`; } }
    const fm = (mangelVon(S, p.c, "fa") + mangelVon(S, p.c, "ing")) / 2; if (1 - fm < q) { q = 1 - fm; grund = mangelVon(S, p.c, "ing") > mangelVon(S, p.c, "fa") ? "Es fehlen Ingenieure" : "Es fehlen Facharbeiter"; } const quote = kennzahlen(S, p.c).quote; if (quote > 220 && q > .5) { q = .5; grund = "Der Staat bekommt kaum noch Kredit"; } if ((S.pol[p.c].streik || 0) > 0 && q > .4) { q = .4; grund = "Streik auf den Baustellen"; }
    const f = grund.includes("fehlt ") ? soll * q : Math.min(1 - p.f, dt / p.d * p.tempo * (bauTempo(S, p.c) * exProj(S, p)) * q); for (const k in M) entnimm(S, p.c, k, M[k] * f); const geld = p.kosten * (soll ? f / Math.max(1e-9, 1 - p.f) : 0) * 1, rest = Math.max(0, p.kosten - p.bez), zahl = Math.min(rest, rest * f / Math.max(1e-9, 1 - p.f)) * (p.tempo > 1 ? 1.25 : 1); w.projk += zahl / dt; if (p.tempo > 1) p.kosten += zahl * .2; p.bez += zahl; p.f = Math.min(1, p.f + f); p.grund = q < .97 ? grund : ""; p.q = +klemm((p.q ?? 1) * (1 - .4 * Math.min(1, dt)) + q * .4 * Math.min(1, dt), 0, 1).toFixed(3); if (q >= .97 && p.q > .96) p.q = 1;
    if (p.f >= .9999) { const g = .4 + .6 * p.stufe; bauFertig(S, p, g, L); S.proj.splice(S.proj.indexOf(p), 1); if (standardName(p.typ, p.name)) (w.bau ??= {})[p.typ] = bauStufe(S, p.c, p.typ) + 1; if (ich) (S.bauten ??= []).push({ typ: p.typ, name: p.name, status: "fertig", seit: p.seit, ende: mon(S), stufe: p.stufe, kosten: Math.round(p.bez), lauf: +(p.kosten * P.u / 12).toFixed(3) }); L.fertig = (L.fertig || []).concat(p); melde(S, L, ich ? `Fertig: ${p.name}. ${P.t}.` : `${gross(LAND[p.c].nom)} ${mz(p.c) ? "stellen" : "stellt"} ein Großprojekt fertig: ${p.name}.`, ich ? 3 : MAECHTE.has(p.c) ? 1 : 0, ich ? "proj" : "nation", p.c); }
  }
  for (const c in S.w) S.w[c].projk = runde4(S.w[c].projk);
}
const pEnde = (S, p) => { const rest = (1 - p.f) * p.d / p.tempo / (bauTempo(S, p.c) * exProj(S, p)) / klemm(p.q ?? 1, .2, 1); return Math.max(mon(S) + 1, Math.ceil(mon(S) + (S.regeln?.schritt === "woche" ? (S.woche || 0) / 4 : 0) + rest - .02)); };   // p.q: wie viel vom geplanten Tempo zuletzt wirklich möglich war
// Hakt ein Projekt wirklich? Etwas langsamer als möglich, aber im Zeitplan, ist keine Aufgabe wert
const projektHakt = p => (p.q ?? 1) < .7 || (p.plan ?? 0) - (p.plan0 ?? 0) >= 2;
const monatName = m => { const x = Math.floor(m + 8 + 1e-6); return MONATE[((x % 12) + 12) % 12] + " " + (1939 + Math.floor(x / 12)); };
function projektTat(S, id, tat) {
  const p = S.proj.find(x => x.id === id && x.c === S.ich); if (!p) return; const neu = x => Math.round(x);
  if (tat === "schnell") { p.tempo = p.tempo > 1 ? 1 : 1.5; p.neuG = p.tempo > 1 ? "Beschleunigt auf deine Anweisung" : "Wieder normales Tempo"; } if (tat === "pause") p.pause = !p.pause; if (tat === "gross" && p.stufe < 3) { const alt = 1 + .6 * (p.stufe - 1), n = 1 + .6 * p.stufe; p.stufe++; p.kosten = neu(p.kosten * n / alt); p.f = p.f * alt / n; p.d = neu(p.d * 1.25); p.neuG = "Auf deine Anweisung erweitert"; } if (tat === "weg") { (S.bauten ??= []).push({ typ: p.typ, name: p.name, status: "weg", seit: p.seit, ende: mon(S), kosten: Math.round(p.bez) }); S.proj.splice(S.proj.indexOf(p), 1); chronik(S, `Projekt abgebrochen: ${p.name}.`, "proj", S.ich); } terminePruefen(S);
}

// --- Arbeitskräfte ---
const arbeitskraefte = (S, c) => popVon(S, c) * .44;               // in Mio.
// Wohlstand je Kopf ändert sich langsam: einmal je Runde und Land gerechnet, das spart in langen Partien viel Zeit
const PKM = new WeakMap(), proKopf = (S, c) => { const t = mon(S) + "|" + S.rn + "|" + (S.woche || 0); let x = PKM.get(S); if (!x || x.t !== t) PKM.set(S, x = { t, m: {} }); return x.m[c] ??= bipVon(S, c) / Math.max(.05, popVon(S, c)); };
// Bis Fassung 75 rechnete ein frisch unabhängiges Land seine Fachkräfte mit einer Wirtschaftsleistung von null aus. Einmal je Spielstand nachholen
function fachNachholen(S) { if (S.fachOk) return; S.fachOk = 1; for (const c in S.w) { const w = S.w[c]; if (!S.n[c]?.lebt || S.n[c].exil || !w.qual || !KOLONIE.includes(c) && !LAND[c].neu) continue; const f = fachBedarf(S, c) * (.94 + hashZahl(c + "fach") * .12); if (w.fach < f * .8) { w.fach = +f.toFixed(3); const q = qualStart(S, c); for (const k of QK) w.qual[k] = Math.max(w.qual[k], q[k]); } } }
const fachBedarf = (S, c) => 3 + proKopf(S, c) / 45 + S.w[c].fb * 1.6 + projekte(S, c).filter(p => !p.pause).length * .4 + (imKrieg(S, c) ? .8 : 0);
const fachMangel = (S, c) => S.w[c].qual ? QK.reduce((s, k) => s + mangelVon(S, c, k) * QUAL[k][2], 0) : klemm(1 - S.w[c].fach / fachBedarf(S, c), 0, .7);   // gewichtet über alle Berufe

// --- Forschung ---
const RICHT = { ind: "Industrie", agr: "Landwirtschaft", med: "Medizin", ene: "Energie", waf: "Waffen", luf: "Luftfahrt", nac: "Nachrichtentechnik", ato: "Atomforschung" }, RI = Object.keys(RICHT);
const TSTART = { GER: [1.1,.9,1.05,1.1,1.05,1.1,.95,.95], GBR: [1,.95,1.05,.95,1,1,1.1,1], USA: [1.2,1.2,1.1,1.1,.85,.95,1.1,.95], FRA: [.95,.9,1.05,.9,.95,.8,.9,.95], SOV: [.7,.55,.65,.7,.9,.75,.6,.7], JPN: [.8,.75,.75,.65,.9,.95,.75,.6], ITA: [.75,.75,.8,.75,.75,.85,.8,.6], SWE: [.95,.9,1,.9,.9,.7,.95,.6], SUI: [1,.85,1.1,.95,.8,.6,.9,.5], NLD: [.9,1.05,.95,.85,.75,.7,.95,.5] };
// Schlüssel, Richtung, nötiger Stand, frühester Monat, Name, Wirkung in Worten, Wirkung
const MEILENSTEIN = [
  ["funk", "nac", 1.4, 4, "Funkmesstechnik", "Verteidigung wird stärker", (S, c) => { S.w[c].festung = Math.min(.6, (S.w[c].festung || 0) + (S.regeln.verlauf === "historisch" ? .02 : .08)); }],
  ["sulf", "med", 1.4, 5, "Sulfonamide für alle", "Weniger Tote, bessere Stimmung", (S, c) => { S.n[c].moral = klemm(S.n[c].moral + 3, 5, 100); }],
  ["buna", "ind", 1.8, 12, "Kunstkautschuk im Großen", "Kautschukbedarf halbiert sich", (S, c) => { S.w[c].bed.kautschuk *= .55; }],
  ["saat", "agr", 2.2, 16, "Ertragreiche Hybridsaat", "Ernte +5 %", (S, c) => { S.w[c].agr *= 1.05; }],
  ["hydr", "ene", 2, 14, "Bessere Kohlehydrierung", "Ölbedarf −5 %", (S, c) => { S.w[c].bed.oel *= .95; }],
  ["panz", "waf", 2, 15, "Moderne Panzerabwehr", "Technik +0,3", (S, c) => { S.n[c].technik += .3; }],
  ["duese", "luf", 3, 24, "Strahltriebwerk", "Technik +0,5", (S, c) => { S.n[c].technik += .5; }],
  ["band", "ind", 3.2, 26, "Taktfertigung", "Produktivität +3 %", (S, c) => { S.w[c].prod *= 1.03; }],
  ["peni", "med", 4, 38, "Penicillin in Massen", "Bevölkerung und Stimmung gewinnen", (S, c) => { S.n[c].moral = klemm(S.n[c].moral + 5, 5, 100); gruppen(S, c, { arb: 3, mit: 4, land: 2 }); }],
  ["reak", "ato", 4, 38, "Erster Kernreaktor", "Energie +4 %, die Welt staunt", (S, c) => { S.w[c].ene *= 1.04; if (c === S.ich) for (const x in S.bez) S.bez[x] = klemm(S.bez[x] + 2, -100, 100); }],
  ["hub", "luf", 4.2, 40, "Hubschrauber", "Technik +0,3", (S, c) => { S.n[c].technik += .3; }],
  ["rech", "nac", 4.4, 44, "Elektronische Rechenanlage", "Forschung läuft 8 % schneller", (S, c) => { S.w[c].rechner = 1; }],
  ["gast", "ene", 4.5, 44, "Gasturbine", "Energie +6 %", (S, c) => { S.w[c].ene *= 1.06; }],
  ["pfl", "agr", 4.8, 46, "Moderner Pflanzenschutz", "Ernte +6 %", (S, c) => { S.w[c].agr *= 1.06; }],
  ["rak", "luf", 5.4, 56, "Fernrakete", "Technik +0,6", (S, c) => { S.n[c].technik += .6; }],
  ["bomb", "ato", 6.2, 68, "Kernwaffentest", "Abschreckung: Kaum jemand wagt noch einen Angriff", (S, c) => { S.w[c].abschreck = 1; }],
  ["auto", "ind", 6.5, 62, "Automatische Fertigung", "Produktivität +4 %", (S, c) => { S.w[c].prod *= 1.04; }],
  ["fern", "nac", 6.5, 66, "Fernsehnetz", "Stimmung +4", (S, c) => { S.n[c].moral = klemm(S.n[c].moral + 4, 5, 100); }],
  ["tran", "nac", 9, 99, "Transistor", "Produktivität +5 %", (S, c) => { S.w[c].prod *= 1.05; }],
];
const spitze = (S, k) => { let m = 0, c = ""; for (const x in S.w) if (S.n[x].lebt && S.w[x].t[k] > m) { m = S.w[x].t[k]; c = x; } return { m, c }; };
const rueckstand = (S, c, k) => Math.max(0, spitze(S, k).m - S.w[c].t[k]);   // in Jahren
const koops = (S, c) => c === S.ich ? Object.keys(S.koop || {}).filter(x => S.n[x].lebt) : S.koop?.[c] ? [S.ich] : [];
function forschungSchritt(S, L, dt) {
  const SP = Object.fromEntries(RI.map(k => [k, spitze(S, k).m])), m = mon(S), AB = new Map(MEILENSTEIN.map(M => [M, techAb(S, M)]));
  for (const c in LAND) {
    const w = S.w[c], n = S.n[c]; if (!n.lebt || n.exil) continue; const ich = c === S.ich, kraft = forschKraft(S, c), spz = techSpez(S, c);
    for (const k of RI) {
      const f = (w.ff.includes(k) ? 1.55 : .75) * (spz === k ? 1.08 : 1) * techFokus(S, c, k), luecke = Math.max(0, SP[k] - w.t[k]); let d = dt / 12 * .68 * kraft * f * (ich ? exForsch(S, k) : 1) * (.85 + Math.random() * .3) + luecke * .009 * dt * (.4 + kraft); { const v = w.t[k] - m / 12 - 2; if (v > 0) d /= 1 + v * .3; } if (k === "ato") { d *= w.ff.includes("ato") ? .9 : .12; if (w.t.ato > 2.5 && (w.lager.uran || 0) <= .001) d *= .2; else if (w.t.ato > 2.5 && w.ff.includes("ato")) entnimm(S, c, "uran", w.lager.uran * .03 * dt); }
      if ((ich || MAECHTE.has(c)) && w.ff.includes(k) && Math.random() < .008 * dt * (.5 + kraft)) { d += .5; melde(S, L, `Wissenschaftlicher Durchbruch ${ich ? "bei dir" : "in " + dativ(c)}: ${RICHT[k]}. Jahrelange Arbeit zahlt sich aus.`, ich ? 3 : 1, ich ? "land" : "nation", c); }
      w.t[k] = +(w.t[k] + d).toFixed(4); (w.tv ??= {})[k] = +((w.tv[k] ?? d / dt) * .7 + d / dt * .3).toFixed(4); if (k === "ind") w.prod = +(w.prod * (1 + d * .01 * saettigung(S, c))).toFixed(5); if (k === "agr") w.agr = +(w.agr * (1 + d * .012)).toFixed(5); if (k === "ene") w.ene = +(w.ene * (1 + d * .012)).toFixed(5); if (k === "waf") n.technik += d * .12; if (k === "luf") n.technik += d * .1; if (k === "nac") n.technik += d * .05;
    }
    if (ich) bilde(S, c, "wis", S.vorhaben.filter(v => v.bereich === "forschung").length * .015 * dt);
  }
  techSchritt(S, L, dt, AB);
}
const naechste = (S, c) => MEILENSTEIN.filter(M => !S.w[c].ms.includes(M[0]) && !techVor(S, c, M).length).map(M => ({ M, fehlt: Math.max(0, M[2] - S.w[c].t[M[1]]), ab: techAb(S, M), frueh: Math.max(0, techAb(S, M) - mon(S)) })).sort((a, b) => Math.max(a.fehlt * 12, a.frueh) - Math.max(b.fehlt * 12, b.frueh));
function techkauf(S, x) {                                          // Technologietransfer gegen Bezahlung: Geld wandert, Wissen auch
  const ich = S.ich, k = RI.filter(k => k !== "ato").sort((a, b) => (S.w[x].t[b] - S.w[ich].t[b]) - (S.w[x].t[a] - S.w[ich].t[a]))[0], d = S.w[x].t[k] - S.w[ich].t[k]; if (d < .08) return { ok: 0, t: `${gross(LAND[x].nom)} ${mz(x) ? "können" : "kann"} dir nichts Neues beibringen` };
  const preis = Math.round(Math.min(S.w[ich].bip0 * .004, S.w[x].bip0 * .01) * (.6 + d)); if (handelP(S, x) < .45) return { ok: 0, t: `${gross(LAND[x].nom)} ${mz(x) ? "geben" : "gibt"} sein Wissen nicht her`.replace("geben sein", "geben ihr") }; zahle(S, ich, x, preis); S.w[ich].t[k] = +(S.w[ich].t[k] + d * .5).toFixed(4); return { ok: 1, t: `Technik aus ${dativ(x).replace(/^den /, "den ")}: ${RICHT[k]} holt ${String(r1(d * .5)).replace(".", ",")} Jahre auf (${fmtGeld(preis)})` };
}
function zahle(S, von, an, geld) { const a = S.w[von], b = S.w[an], g = Math.min(a.gold, geld); a.gold = runde4(a.gold - g); a.schuld = runde4(a.schuld + geld - g); b.gold = runde4(b.gold + geld); }

// --- Ereignisse: jedes hat eine Ursache und trifft alle Länder nach denselben Regeln ---
const LAGERUNG = { oel: ["Nordsibirien", "Westkasachstan", "Prärie", "Golfküste", "Saudi-Arabien", "Kyrenaika", "Algerische Sahara", "Nigeria", "Nordmexiko", "Patagonien", "Sumatra"], eisen: ["Pará", "Westaustralien", "Québec", "Liberia", "Mauretanien", "Angola"], kupfer: ["Rhodesien", "Neuguinea", "Prärie", "Peru", "Karaganda"], kohle: ["Queensland", "Kolumbien", "Mosambik", "Xinjiang"], alu: ["Queensland", "Jamaika", "Guayana", "Goldküste"], uran: ["Rocky Mountains", "Nordwest-Territorien", "Niger", "Taschkent", "Südaustralien", "Sachsen"] };
function fund(S, L, c, warum) { const moeg = []; for (const k in LAGERUNG) { if (k === "uran" && mon(S) < 28) continue; for (const r of LAGERUNG[k]) if (RID[r] != null && S.b[RID[r]] === c && !S.fund.some(f => f.i === RID[r] && f.k === k)) moeg.push([k, RID[r]]); } const mein = REG.map((r, i) => i).filter(i => S.b[i] === c && REG[i].a > 40); const [k, i] = moeg.length ? aus(moeg) : mein.length ? [aus(["eisen", "kohle", "kupfer"]), aus(mein)] : []; if (!k || S.fund.length > 60) return false;
  const q = +(Math.max(foerderung(S, c, k) * .04, wBasis().f[k].reduce((a, b) => a + b, 0) * .004) * (moeg.length ? 1.6 : 1)).toPrecision(3); S.fund.push({ i, k, q }); melde(S, L, `Rohstofffund in ${REG[i].n}: ${ROH[k][0]}. ${warum}.`, c === S.ich ? 3 : MAECHTE.has(c) ? 1 : 0, c === S.ich ? "land" : "nation", c); return true; }
const BEBEN = new Set(["JPN", "TUR", "CHL", "ITA", "PER", "GRC", "IRN", "ROU", "MEX", "CAM", "ECU", "COL", "NZL"]), FLUT = new Set(["CHN", "GBR", "NLD", "USA", "BRA", "THA", "FRA", "SOV"]);
const HAEUFIG = { wenige: .4, normal: 1, viele: 1.9 };
const EVENTS = [
  ["finanz", (S, c, w) => (S.krise[c] || S.welt.finanz > mon(S)) ? 0 : (kennzahlen(S, c).quote > 170 ? .015 : 0) + (w.infl > 14 ? .02 : 0) + ((w.schock || 0) > .06 ? .02 : 0) + (S.pol[c].stab < 25 ? .006 : 0), (S, L, c, w, ich) => { S.krise[c] = 5 + Math.floor(Math.random() * 5); const g = kennzahlen(S, c).quote > 170 ? "der hohen Schulden" : w.infl > 14 ? "der Geldentwertung" : (w.schock || 0) > .06 ? "ausgefallener Geschäfte mit Partnern" : "des verlorenen Vertrauens in die Regierung"; w.gold = runde4(w.gold * .85); melde(S, L, `Finanzkrise ${ich ? "bei dir" : "in " + dativ(c)} wegen ${g}. Banken schließen, Partner spüren es auch.`, ich ? 3 : MAECHTE.has(c) ? 2 : 0, ich ? "land" : "krise", c); }],
  ["natur", (S, c) => (BEBEN.has(c) ? .006 : FLUT.has(c) ? .005 : .0012), (S, L, c, w, ich) => { const R = besitz(S, c).filter(i => istKern(i, c)), i = R.length ? aus(R) : LAND[c].haupt, art = BEBEN.has(c) ? "Ein Erdbeben" : FLUT.has(c) ? "Ein Hochwasser nach langem Regen" : "Ein schwerer Sturm", schwer = .5 + Math.random(); w.sonder += pSkala(S, c) * .002 * schwer; w.prod *= 1 - .004 * schwer; w.infra = Math.max(5, w.infra - 1.2 * schwer); gruppen(S, c, { reg: -2, land: -1.5 }); melde(S, L, `${art} trifft ${REG[i].n}. Der Wiederaufbau kostet ${ich ? "dich " + fmtGeld(pSkala(S, c) * .002 * schwer) : "viel Geld"}.`, ich ? 3 : 1, ich ? "land" : "krise", c); }],
  ["ernte", (S, c, w) => { const nord = REG[LAND[c].haupt].g ? REG[LAND[c].haupt].g[1] > 0 : true, zeit = nord ? [6, 7, 8] : [0, 1, 2]; return zeit.includes(S.monat) ? .035 / Math.max(.8, w.agr) * (1 + (imKrieg(S, c) ? .4 : 0)) : 0; }, (S, L, c, w, ich) => { const q = Math.min(.25, .08 + Math.random() * .17); S.ernte[c] = { f: +(1 - q).toFixed(3), bis: mon(S) + 10 }; gruppen(S, c, { land: -4 }); melde(S, L, `Missernte ${ich ? "bei dir" : "in " + dativ(c)}: ${aus(["Dürre", "Nässe", "Hagel"])} kostet ${Math.round(q * 100)} % der Ernte.${imKrieg(S, c) ? " Auf den Höfen fehlen auch Männer und Pferde." : ""}`, ich ? 3 : MAECHTE.has(c) ? 1 : 0, ich ? "land" : "krise", c); }],
  ["fund", (S, c, w) => .0015 + (w.foerder - 1) * .006, (S, L, c, w) => fund(S, L, c, w.foerder > 1.02 ? "Die verstärkte Suche hat sich gelohnt" : "Geologen stießen bei einer Routinebohrung darauf")],
  ["skandal", (S, c) => { const p = S.pol[c], loy = c === S.ich ? Math.min(100, ...Object.values(S.kab).map(k => k.loy)) : 60; return .002 + (p.e.auto > 70 ? .001 : .002) + (loy < 35 ? .02 : 0) + (p.g.par < 40 ? .004 : 0); }, (S, L, c, w, ich) => { const p = S.pol[c], k = ich ? Object.entries(S.kab).sort((a, b) => a[1].loy - b[1].loy)[0] : null; p.bel = Math.max(2, p.bel - 7); p.stab = Math.max(3, p.stab - 5); if (p.mehr != null) p.mehr = Math.max(20, p.mehr - 3); if (k) k[1].loy = Math.max(0, k[1].loy - 10); melde(S, L, `Politischer Skandal ${ich ? "bei dir" : "in " + dativ(c)}: ${ich && k ? `${k[1].name} soll Aufträge an Freunde vergeben haben. Das Ansehen der Regierung leidet` : "Ein Minister soll Aufträge an Freunde vergeben haben"}.`, ich ? 3 : MAECHTE.has(c) ? 1 : 0, ich ? "land" : "nation", c); }],
  ["flucht", (S, c) => imKrieg(S, c) && (S.wegGebiet?.[c] || 0) * .3, (S, L, c) => flucht(S, L, c)],
  ["boom", (S, c, w) => w.last > .97 && w.infl < 5 && !w.boom ? .004 + (S.pol[c].e.wirt - 50) * .0001 + (w.infra - 50) * .00005 : 0, (S, L, c, w, ich) => { w.boom = 8; melde(S, L, `Aufschwung ${ich ? "bei dir" : "in " + dativ(c)}: Volle Auftragsbücher und stabile Preise ziehen Investitionen an.`, ich ? 3 : MAECHTE.has(c) ? 1 : 0, ich ? "land" : "nation", c); }],
];
function ereignisSchritt(S, L, dt) {
  const h = HAEUFIG[S.regeln.ereignisse] || 1; for (const c in S.krise) { S.krise[c] = r1(S.krise[c] - dt); if (S.krise[c] <= 0) { delete S.krise[c]; if (c === S.ich || MAECHTE.has(c)) melde(S, L, `Die Finanzkrise ${c === S.ich ? "bei dir" : "in " + dativ(c)} ist überstanden.`, 1, c === S.ich ? "land" : "nation", c); } }
  for (const c in S.ernte) if (S.ernte[c].bis <= mon(S)) delete S.ernte[c];
  S.wegGebiet = {}; for (const x of L.wechsel) if (x.von != null && x.alt !== x.neu && istKern(x.i, x.alt)) S.wegGebiet[x.alt] = 1 / dt;   // gleich viele Fluchten, egal wie lang eine Runde ist
  for (const c in LAND) { const w = S.w[c]; if (!S.n[c].lebt || S.n[c].exil) continue; if (w.boom) { w.boom = Math.max(0, r1(w.boom - dt)); w.prod = +(w.prod * (1 + .0025 * dt)).toFixed(5); } let n = 0; for (const [k, p, fn] of EVENTS) { const q = p(S, c, w) * h * dt; if (q > 0 && Math.random() < q) { fn(S, L, c, w, c === S.ich); if (++n > 1) break; } } }
  delete S.wegGebiet; unabhaengigkeit(S, L, dt * h);
}

// --- Unabhängigkeitsbewegungen ---
const KOLONIE = ["IND", "IDN", "INC", "PHL", "EGY", "DZA", "MAR", "KOR", "SYR", "BUR", "NGA", "COD", "AUT", "TCH", "UKR", "ALB", "ISL", "LBY", "TUN", "ETH", "SDN", "KEN", "TZA", "GHA", "AGO", "MOZ", "MDG", "CEY", "MAL", "GUY"], SCHUB = { AUT: .2, TCH: .35, UKR: .15, ALB: .35, ISL: .5, LBY: .3, TUN: .5, ETH: .5, SDN: .3, KEN: .3, TZA: .25, GHA: .4, AGO: .15, MOZ: .15, MDG: .25, CEY: .6, MAL: .4, GUY: .2, IND: 1.3, EGY: 1.1, PHL: 1.1, SYR: 1.1, INC: 1, IDN: 1, KOR: .9, BUR: .9, DZA: .7, MAR: .8, NGA: .5, COD: .4 };
const halter = (S, z) => S.b[LAND[z].haupt];
function unabhaengigkeit(S, L, dt) {
  const m = mon(S); S.unruhe = {}; for (const z of KOLONIE) { if (S.freiZ.includes(z)) continue; const c = halter(S, z), p = S.pol[c], w = S.w[c]; if (!p) continue; let d = (.35 + m * .006) * SCHUB[z] + (S.n[c].exil ? 1.2 : 0) + (imKrieg(S, c) ? .25 : 0) + (p.stab < 40 ? .3 : 0) + (p.e.auto > 70 ? .2 : 0) - (p.e.reform > 65 ? .25 : 0); if (S.regeln.verlauf === "historisch") d *= .55; const alt = S.unab[z] || 0, neu = S.unab[z] = r1(klemm(alt + d * dt * (.5 + Math.random()), 0, 100)); S.unruhe[c] = (S.unruhe[c] || 0) + neu * (SCHUB[z] < .4 ? .04 : .2);
    if (alt < 50 && neu >= 50) melde(S, L, `In ${LAND[z].name} wächst eine Unabhängigkeitsbewegung${S.n[c].exil ? ", weil die Regierung des Mutterlandes im Exil ist" : imKrieg(S, c) ? ", weil der Krieg das Land belastet" : ""}. Die Verwaltung liegt bei ${dativ(c)}.`, c === S.ich ? 3 : 1, c === S.ich ? "land" : "krise", c);
    if (neu >= 100) { if (c === S.ich) { if (!S.angebote.some(a => a.art === "unab" && a.z === z)) S.angebote.push({ id: ++S.pnr, art: "unab", c: z, z, bis: m + 3, t: `${LAND[z].name} fordert die Unabhängigkeit. Lehnst du ab, sinken dort Produktion und Stimmung.` }); } else if (p.e.reform + p.e.verh > 95 || Math.random() < .25) { befreie(S, L, z); melde(S, L, `${LAND[z].name} wird unabhängig von ${dativ(c)}. Der Druck der Straße war zu groß geworden.`, 2, "krise", z); } else S.unab[z] = 72; } }
}
function befreie(S, L, z) {
  if (S.freiZ.includes(z)) return false; const alt = halter(S, z); S.freiZ.push(z); eigentum(S); const n = S.n[z]; Object.assign(n, { lebt: true, exil: false, heer: 4 + LAND[z].heer * .5, moral: 72, technik: Math.max(1, S.n[alt].technik * .8), block: null, bonus: 0, schanze: 0, flotte: LAND[z].flotte });
  for (let i = 0; i < REG.length; i++) if (REG[i].k === z && S.b[i] === alt) { S.b[i] = z; L.wechsel.push({ i, alt, neu: z, von: null }); }
  PKM.delete(S); landWirtschaft(S, z); S.pol[z] = politikNeu(S, z); S.pol[z].seit = mon(S); if (S.pol[z].form === "dem") S.pol[z].wahl = mon(S) + 24; const A = S.w[alt], Z = S.w[z], g = A.gold * .04, d = Math.min(Z.schuld, A.schuld * .1); A.gold = runde4(A.gold - g); Z.gold = runde4(g); A.schuld = runde4(A.schuld - d); Z.schuld = runde4(d); for (const k of RK) { const q = runde4(Math.min(Z.lager[k], A.lager[k] * .3)); A.lager[k] = runde4(A.lager[k] - q); Z.lager[k] = q; } S.bez[z] = alt === S.ich ? 40 : 5; delete S.unab[z]; if (alt === S.ich) for (const c in S.bez) if (c !== z && S.n[c].lebt) S.bez[c] = klemm(S.bez[c] + 3, -100, 100); return true;
}
// Aufträge der anderen Regierungen: Investitionen und Reformen
function regierenSchritt(S, L, dt) {
  for (const c in LAND) { const n = S.n[c], w = S.w[c]; if (c === S.ich || !n.lebt || n.exil) continue; const p = S.pol[c], gr = MAECHTE.has(c), h = haushalt(S, c), arm = kennzahlen(S, c).quote > 150 || h.saldo * 12 < -h.bip * .06;
    if (!arm && Math.random() < (gr ? .09 : .02) * dt && projekte(S, c).length < (gr ? 2 : 1)) { const knapp = RK.find(k => w.deck[k] < .95), typ = knapp === "nahrung" ? "land" : knapp === "oel" && w.t.ene >= 1.3 ? "hydrier" : knapp ? "bergwerk" : imKrieg(S, c) ? aus(["industrie", S.regeln.verlauf === "historisch" ? "industrie" : "festung", "werft"]) : w.werk?.some(b => b.typ === "industrie") && w.deck.stahl < .99 ? "stahlwerk" : w.infra < 50 ? "bahn" : p.g.arb < 45 ? "wohn" : kiProjekt(S, c) || aus(["industrie", "kraftwerk", "uni", "schiffe", "klinik", "stahlwerk", "hafen", "staudamm", ...(kennzahlen(S, c).bip / Math.max(.05, kennzahlen(S, c).pop) > 250 ? ["autobahn", "sozial"] : [])]); if (!projektStart(S, c, typ)) { if (gr) melde(S, L, `${gross(LAND[c].nom)} ${mz(c) ? "beginnen" : "beginnt"} ein Großprojekt: ${S.proj[S.proj.length - 1].name}${knapp ? `. Grund ist der Mangel an ${ROH[knapp][0]}` : ""}.`, 1, "nation", c); } }
    if (Math.random() < (.004 + p.e.reform * .00012) * dt) { const u = GK.reduce((a, b) => p.g[a] < p.g[b] ? a : b), k = u === "land" ? "landreform" : ["arb", "gew"].includes(u) ? "arbeit" : p.form !== "dem" && p.e.auto < 45 ? "demokratie" : p.e.auto > 75 && p.stab < 40 && p.form !== "sow" ? "zentral" : "verwaltung"; if (!reformiere(S, L, c, k)) melde(S, L, `${gross(LAND[c].nom)} ${mz(c) ? "beschließen" : "beschließt"} eine Reform: ${REFORM[k].n}. Unzufrieden war vor allem die Gruppe ${GRUPPE[u]}.`, gr ? 1 : 0, "nation", c); }
    if (!kiPlan(S, c) && Math.random() < .01 * dt) w.ff = fokusFuer(S, c); if (n.lebt && Math.random() < .05 * dt) w.fb = +klemm(w.fb + (arm ? -.1 : w.fb < (gr ? .9 : .4) + (kiPlan(S, c)?.w === "forschung" ? .4 : 0) ? .05 : 0), .05, 2).toFixed(2); }
}
const fokusFuer = (S, c) => { const p = S.pol[c], kr = imKrieg(S, c), a = [kr || p.e.nation > 65 ? "waf" : "ind", kr ? "luf" : p.e.reform > 55 ? "med" : "agr", aus(["nac", "ene", "ind", MAECHTE.has(c) ? "ato" : "agr"])]; return [...new Set(a)]; };
