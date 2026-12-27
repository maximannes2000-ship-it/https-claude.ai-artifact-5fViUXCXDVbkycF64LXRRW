// Forschungsbaum: neunzehn Stränge, Ausbaustufen I bis V für Einheiten, Freigaben, zivile Techniken, Projekte mit fester Dauer.
// S.tp[c][id]: Fortschritt 0 bis 1 einer Technik. S.fz[c], S.fzp[c]: laufende Projekte. S.fzv[id]: Vorrang des Spielers (voll, spar, pause). S.w[c].kr: Forschungskraft des Landes, S.w[c].tk: Baum eingerichtet
// Jede Technik in MEILENSTEIN hat eine Richtung mit nötigem Grundlagenstand. Projekte bringen sie in fester Zeit, ohne Projekt sickert sie nur langsam ein.
const STRANG = {
  infa: ["Infanterie", "mil"], moto: ["Motorisierte und mechanisierte Truppen", "mil"], panz: ["Panzertechnik", "mil"], arti: ["Artillerie", "mil"], abwe: ["Flug- und Panzerabwehr", "mil"], luft: ["Luftfahrt", "mil"], mari: ["Marine", "mil"], logi: ["Militärische Logistik", "mil"], komm: ["Kommunikation und Aufklärung", "mil"],
  indu: ["Industrie und Automatisierung", "ziv"], masc: ["Maschinenbau", "ziv"], land: ["Landwirtschaft", "ziv"], rohs: ["Rohstoffgewinnung", "ziv"], ener: ["Energieversorgung", "ziv"], medi: ["Medizin", "ziv"], verk: ["Infrastruktur und Transport", "ziv"], elek: ["Elektronik und Kommunikation", "ziv"], bild: ["Bildung und Wissenschaft", "ziv"], staa: ["Staatsverwaltung und Wirtschaft", "ziv"]
}, STK = Object.keys(STRANG);
const TSTRANG = {};                                                  // Technik → Strang
const einordnen = (s, ...ids) => { for (const id of ids) TSTRANG[id] = s; };
einordnen("panz", "mpz"); einordnen("arti", "gesch"); einordnen("abwe", "panz", "lenk"); einordnen("moto", "schutz"); einordnen("luft", "ganz", "leicht", "duese", "hub", "rak", "bomb"); einordnen("komm", "funk");
einordnen("indu", "buna", "band", "faser", "plast", "sauer", "auto"); einordnen("masc", "masch", "hartm"); einordnen("land", "dueng", "saat", "mdr", "pfl", "gruen"); einordnen("ener", "verb", "hydr", "gast", "gasnetz", "reak", "atst"); einordnen("medi", "impf", "sulf", "trans", "peni", "steri"); einordnen("verk", "diesel", "transp", "contai"); einordnen("elek", "funkn", "rech", "fern", "tran");

// --- Ausbaustufen der Einheiten: [Strang, Typen, Richtung, Zuschlag, Name] ---
const STUFENTEAM = {
  inf: ["infa", ["inf", "aufk"], "waf", 0, "Infanterie", "Infanterie und Aufklärung"], mot: ["moto", ["mot", "mech"], "ind", 0, "Motorisierte Truppen", "Motorisierte und mechanisierte Infanterie"], pz: ["panz", ["pz", "mtp", "spz"], "waf", .15, "Panzer", "Leichte, mittlere und schwere Panzer"],
  art: ["arti", ["art"], "waf", .05, "Artillerie", "Artillerie"], abw: ["abwe", ["pak", "flak"], "waf", .1, "Abwehrwaffen", "Panzerabwehr und Flugabwehr"], luf: ["luft", ["jagd", "bomb", "trans"], "luf", .05, "Flugzeuge", "Jäger, Bomber und Transportflugzeuge"], mar: ["mari", ["zer", "uboot", "kreuz", "schlacht", "traeger"], "ind", .1, "Kriegsschiffe", "Alle Schiffe"]
}, STUFTECH = {}, STUFEN = 5, STUFMASS = [0, 0, 1.3, 2.8, 4.6, 6.6], STUFAB = [0, 0, 4, 20, 40, 64];
for (const g in STUFENTEAM) { const [s, K, r, z, n, w] = STUFENTEAM[g]; for (let i = 2; i <= STUFEN; i++) { const id = "s" + g + i; MEILENSTEIN.push([id, r, +(STUFMASS[i] + z).toFixed(2), STUFAB[i], `${n} Stufe ${GENER[i - 1]}`, `${w}: neue Einheiten entstehen in Stufe ${GENER[i - 1]}, vorhandene lassen sich modernisieren`, () => {}]); einordnen(s, id); if (i > 2) VORAUS[id] = ["s" + g + (i - 1)]; for (const k of K) (STUFTECH[k] ??= [])[i] = id; } }
for (const [id, v] of [["sinf2", "funkn"], ["smot2", "masch"], ["sart2", "gesch"], ["sabw2", "gesch"], ["sluf2", "ganz"], ["smar2", "masch"], ["sinf3", "sulf"], ["smot3", "nach"], ["sart3", "hartm"], ["sabw3", "panz"], ["sluf3", "leicht"], ["smar3", "schweiss"], ["spz3", "hartm"], ["spz4", "mpz"], ["sluf4", "duese"], ["smar4", "rech"], ["smot4", "band"], ["sabw5", "lenk"], ["sluf5", "rak"], ["sinf5", "auto"]]) (VORAUS[id] ??= []).push(v);
// Was die Ausrüstung je Stufe ausmacht
const STUFNAME = {
  inf: ["Karabiner und Maschinengewehr", "Leichte Granatwerfer", "Maschinenpistolen und Funk", "Sturmgewehre", "Panzerfäuste und Schutzwesten"], aufk: ["Krafträder", "Spähwagen", "Vierachser mit Funk", "Allradspähwagen", "Aufklärer mit Radar"], art: ["Bespannte Feldhaubitzen", "Kraftzuggeschütze", "Schwere Haubitzen", "Raketenwerfer", "Selbstfahrlafetten"], pak: ["37-mm-Kanonen", "50-mm-Kanonen", "75-mm-Kanonen", "88-mm-Kanonen", "Panzerabwehrlenkwaffen"], flak: ["20-mm-Geschütze", "40-mm-Geschütze", "Radargeleitete Flak", "Schwere Zwillingsflak", "Flugabwehrraketen"],
  mot: ["Lastwagen", "Geländelastwagen", "Halbkettenfahrzeuge", "Allradfahrzeuge", "Leichte Transportpanzer"], mech: ["Erste Schützenpanzer", "Gepanzerte Halbketten", "Schützenpanzer mit Kanone", "Vollkettenfahrzeuge", "Moderne Schützenpanzer"], pz: ["Leichte Kampfwagen", "Schnelle Panzer", "Panzer mit schräger Panzerung", "Mittlere Einheitspanzer", "Moderne Kampfpanzer"], mtp: ["Frühe mittlere Panzer", "Mittlere Panzer mit langer Kanone", "Panzer mit schräger Panzerung und Funk", "Vielseitige Einheitspanzer", "Kampfpanzer mit Stabilisator"], spz: ["Durchbruchswagen", "Verstärkte Panzerung", "Schwere Kanone", "Überschwere Panzer", "Schwere Kampfpanzer"],
  jagd: ["Frühe Eindecker", "Schnelle Jäger", "Langstreckenjäger", "Erste Strahljäger", "Pfeilflügeljäger"], bomb: ["Zweimotorige Bomber", "Mittlere Bomber", "Viermotorige Bomber", "Höhenbomber", "Strahlbomber"], trans: ["Wellblechflugzeuge", "Zweimotorige Transporter", "Lastensegler und Schlepper", "Viermotorige Transporter", "Großraumtransporter"],
  zer: ["Torpedoboote", "Flottenzerstörer", "Geleitzerstörer mit Ortung", "Zerstörer mit Radar", "Lenkwaffenzerstörer"], uboot: ["Küstenboote", "Hochseeboote", "Boote mit Schnorchel", "Elektroboote", "Tieftauchende Boote"], kreuz: ["Leichte Kreuzer", "Schwere Kreuzer", "Flugabwehrkreuzer", "Kreuzer mit Radarleitung", "Lenkwaffenkreuzer"], schlacht: ["Ältere Schlachtschiffe", "Schnelle Schlachtschiffe", "Verstärkte Flugabwehr", "Radarfeuerleitung", "Modernisierte Großkampfschiffe"], traeger: ["Umgebaute Träger", "Flottenträger", "Panzerdeckträger", "Winkeldeck", "Träger für Strahlflugzeuge"]
};
const stufName = (k, m) => STUFNAME[k][klemm(Math.round(m), 1, STUFEN) - 1], stufRoem = m => GENER[klemm(Math.round(m), 1, STUFEN) - 1];

// --- Freigaben: Diese Einheiten gibt es erst, wenn die Technik erforscht ist ---
const FREITECH = { pz: ["Leichte Panzertruppe", "panz", 2], spz: ["Schwere Panzertruppe", "panz", 12], mech: ["Mechanisierte Verbände", "moto", 6], jagd: ["Jagdfliegerei", "luft", 1], bomb: ["Bomberbau", "luft", 1], trans: ["Lufttransport", "luft", 1], uboot: ["U-Boot-Bau", "mari", 1], kreuz: ["Kreuzerbau", "mari", 1], schlacht: ["Großkampfschiffe", "mari", 2], traeger: ["Trägerflugzeuge und Flugdecks", "mari", 2] };
for (const k in FREITECH) { const [n, s, ab] = FREITECH[k], id = "u" + k; MEILENSTEIN.push([id, TYP[k].r, TYP[k].ab_, ab, n, `${TYP[k].n} können aufgestellt werden`, () => {}]); einordnen(s, id); }
Object.assign(VORAUS, { uspz: ["upz"], uschlacht: ["ukreuz"] }); (VORAUS.spz2 ??= []).push("upz"); (VORAUS.mpz ??= []).push("upz");
const FREIALT = { mtp: "spz2" }, freiTech = k => FREITECH[k] ? "u" + k : FREIALT[k];                    // Mittlere Panzer kommen mit der Panzerstufe II, dafür braucht es keine eigene Technik
const typFrei = (S, c, k) => !freiTech(k) || S.w[c].ms.includes(freiTech(k));

// --- Weitere Techniken für bisher leere Stränge. TWERT: laufende Wirkung, TROH: Förderung aus eigenem Boden ---
const TWERT = { stat: { steuer: .01 }, loch: { steuer: .015 }, daten: { steuer: .03 }, labor: { forsch: .04 }, funi: { forsch: .05 }, nach: { vers: 3 }, palet: { vers: 3 }, pipe: { vers: 4 }, luftb: { vers: 4 }, krypt: { abw: .5 }, richt: { abw: .5 }, horch: { kennt: 10 } };
const TROH = { bohr: { oel: .06, gas: .06 }, flot: { eisen: .05, kupfer: .06, alu: .05 }, tage: { kohle: .08, eisen: .04 }, seis: { oel: .08, gas: .08, kupfer: .04 }, offs: { oel: .1, gas: .1 } };
const techBonus = (S, c, k) => { const m = S.w[c].ms; let s = 0; for (const id in TWERT) if (TWERT[id][k] && m.includes(id)) s += TWERT[id][k]; return s; };
const techRoh = (S, c, k) => { const m = S.w[c].ms; let s = 0; if (m) for (const id in TROH) if (TROH[id][k] && m.includes(id)) s += TROH[id][k]; return s; };
for (const [s, L] of Object.entries({
  masc: [["schweiss", "ind", 2.1, 14, "Schweißen statt Nieten", "Produktivität +0,5 %, Schiffe der Stufe III werden möglich", (S, c) => { S.w[c].prod *= 1.005; }], ["waelz", "ind", 1.6, 9, "Präzisionswälzlager", "Produktivität +1 %", (S, c) => { S.w[c].prod *= 1.01; }], ["numer", "ind", 8.2, 94, "Numerisch gesteuerte Maschinen", "Produktivität +2 %", (S, c) => { S.w[c].prod *= 1.02; }]],
  rohs: [["bohr", "ene", 1.2, 6, "Tiefbohrtechnik", "Eigene Förderung von Erdöl und Erdgas +6 %"], ["flot", "ind", 1.8, 10, "Aufbereitung armer Erze", "Eigene Förderung von Eisen, Kupfer und Aluminium +5 %"], ["tage", "ind", 3, 28, "Tagebau mit Großbaggern", "Eigene Förderung von Kohle +8 %, Eisen +4 %"], ["seis", "ene", 3, 28, "Seismische Lagerstättensuche", "Eigene Förderung von Erdöl und Erdgas +8 %, Kupfer +4 %"], ["offs", "ene", 6.4, 72, "Bohrinseln im Meer", "Eigene Förderung von Erdöl und Erdgas +10 %"]],
  verk: [["beton", "ind", .9, 3, "Betonstraßen", "Infrastruktur +2", (S, c) => { S.w[c].infra = Math.min(98, S.w[c].infra + 2); }], ["zentr", "nac", 3.2, 30, "Zentrale Zugsteuerung", "Infrastruktur +3", (S, c) => { S.w[c].infra = Math.min(98, S.w[c].infra + 3); }]],
  bild: [["rundf", "nac", 1.2, 5, "Schulfunk", "Mehr Facharbeiter und Ingenieure", (S, c) => { bilde(S, c, "fa", 1.5); bilde(S, c, "ing", 1); }], ["begab", "nac", 2, 14, "Begabtenförderung", "Mehr Akademiker und Wissenschaftler", (S, c) => { bilde(S, c, "aka", 1.2); bilde(S, c, "wis", 1); }], ["labor", "ind", 2.6, 20, "Großforschungslabore", "Alle Forschungsprojekte 4 % schneller"], ["funi", "nac", 5.2, 54, "Forschungsuniversitäten", "Alle Forschungsprojekte 5 % schneller, mehr Wissenschaftler", (S, c) => { bilde(S, c, "wis", 1.5); }]],
  staa: [["stat", "nac", .9, 3, "Amtliche Statistik", "Steuereinnahmen +1 %"], ["loch", "nac", 1.9, 12, "Lochkarten in der Verwaltung", "Steuereinnahmen +1,5 %"], ["gesamt", "nac", 3.4, 34, "Volkswirtschaftliche Gesamtrechnung", "Politische Stabilität +2, Preise beruhigen sich", (S, c) => { S.pol[c].stab = klemm(S.pol[c].stab + 2, 0, 100); S.w[c].infl *= .9; }], ["daten", "nac", 6.4, 70, "Elektronische Datenverarbeitung", "Steuereinnahmen +3 %, Produktivität +0,5 %", (S, c) => { S.w[c].prod *= 1.005; }]],
  logi: [["nach", "ind", 1.1, 4, "Motorisierte Nachschubkolonnen", "Versorgung aller Truppen +3"], ["palet", "ind", 2.4, 18, "Paletten und Gabelstapler", "Versorgung aller Truppen +3"], ["pipe", "ene", 3.6, 36, "Feldpipelines", "Versorgung aller Truppen +4"], ["luftb", "luf", 5, 52, "Luftbrücken", "Versorgung aller Truppen +4"]],
  komm: [["krypt", "nac", 1.2, 5, "Maschinelle Verschlüsselung", "Fremde Agenten scheitern öfter"], ["horch", "nac", 2.6, 20, "Funkaufklärung", "Du weißt mehr über fremde Länder, Gegner werden richtiger eingeschätzt"], ["richt", "nac", 5.8, 62, "Verschlüsselter Richtfunk", "Fremde Agenten scheitern öfter, Technik +0,1", (S, c) => { S.n[c].technik += .1; }]]
})) for (const M of L) { M[6] ??= () => {}; MEILENSTEIN.push(M); einordnen(s, M[0]); }
Object.assign(VORAUS, { waelz: ["masch"], schweiss: ["waelz"], numer: ["auto"], bohr: ["verb"], flot: ["masch"], tage: ["flot"], seis: ["bohr"], offs: ["seis"], zentr: ["beton", "funkn"], rundf: ["funkn"], begab: ["rundf"], labor: ["waelz"], funi: ["labor", "begab"], loch: ["stat"], gesamt: ["loch"], daten: ["gesamt", "rech"], nach: ["masch"], palet: ["nach"], pipe: ["nach", "hydr"], luftb: ["palet", "leicht"], krypt: ["funkn"], horch: ["krypt", "funk"], richt: ["horch", "rech"] });
TECHWORT.push(["krypt", /verschluesselung|schluesselmaschine/], ["horch", /funkaufklaerung/], ["nach", /nachschubkolonnen/], ["bohr", /tiefbohr/], ["loch", /lochkarten?/]);
const TECHID = new Map(MEILENSTEIN.map(M => [M[0], M])), NACHTECH = {}; for (const x in VORAUS) for (const v of VORAUS[x]) (NACHTECH[v] ??= []).push(x);

// --- Stufe der Ausrüstung: 1 plus alle erforschten Ausbaustufen ---
const genMax = (S, c, k) => { const m = S.w[c].ms, T = STUFTECH[k]; let g = 1; while (g < STUFEN && m.includes(T[g + 1])) g++; return g; };
const typFehlt = (S, c, k) => typFrei(S, c, k) ? "" : `Dafür fehlt die Technik „${techM(freiTech(k))[4]}“`;

// --- Projekte: Dauer, Tempo, Kosten ---
const TDAUER = [2, 3, 4.5, 6, 8], TPREIS = [.8, 1, 1.3, 1.6, 2], techDauer = M => TDAUER[techGen(M)], VORR = { voll: [1.4, 2, "Vorrang"], normal: [1, 1, "Normal"], spar: [.6, .5, "Sparbetrieb"], pause: [0, 0, "Pausiert"] };
const techVorr = (S, c, id) => c === S.ich && S.fzv?.[id] || "normal", techP = (S, c, id) => S.tp?.[c]?.[id] || 0;
const alleZiele = (S, c) => [S.fz?.[c], ...(S.fzp?.[c] || [])].filter(Boolean), VORFELD = .5;   // so viele Jahre vor dem nötigen Grundlagenstand darf ein Projekt beginnen
const forschKraft = (S, c) => { const w = S.w[c], ich = c === S.ich, geld = w.fb / 100 * bipVon(S, c) + (w.fbx || 0); return klemm((geld / 260) ** .28, .12, 1.7) * (1 - mangelVon(S, c, "wis")) * (ich ? minister(S, "forschung") : 1) * (1 + .1 * Math.min(3, koops(S, c).length)) * (w.rechner ? 1.08 : 1) * (1 + eigen(S, c, "forsch") + techBonus(S, c, "forsch")); };
function techTempoGrund(S, c, M) {                                   // alles, was ein Projekt schneller oder langsamer macht
  const w = S.w[c], ich = c === S.ich, geld = w.fb / 100 * bipVon(S, c) + (w.fbx || 0), o = [["Forschungsbudget", klemm((geld / 260) ** .28, .3, 1.7)], ["Wissenschaftler", 1 - mangelVon(S, c, "wis")]];
  if (ich) o.push(["Forschungsminister", minister(S, "forschung")], ["Wissenschaftsrat", 1 + (minister(S, "wissen") - 1) * .5]); o.push(["Universitäten", 1 + Math.min(.3, klemm(gebSumme(S, c, "uni"), -5, 15) * .02)], ["Forschungszentren", 1 + klemm(gebSumme(S, c, "forsch") * .05, -.2, .4)], ["Forschungsverbünde", 1 + .1 * Math.min(3, koops(S, c).length)], ["Rechenanlagen, Labore, Eigenheiten", (w.rechner ? 1.08 : 1) * (1 + eigen(S, c, "forsch") + techBonus(S, c, "forsch"))]);
  if (w.ff.includes(M[1])) o.push([`Schwerpunkt ${RICHT[M[1]]}`, 1.15]); if (techSpez(S, c) === M[1]) o.push(["Spezialisierung", 1.08]); if (w.t[M[1]] < M[2]) o.push([`Grundlagen fehlen (${RICHT[M[1]]})`, .55]); const v = VORR[techVorr(S, c, M[0])]; if (v[0] !== 1) o.push([v[2], v[0]]); if (ich) { const x = exForsch(S, M[1]); if (x !== 1) o.push(["Angeworbene Experten", x]); } return o;
}
const techTempo = (S, c, M) => techTempoGrund(S, c, M).reduce((s, x) => s * x[1], 1);
const techZiele = (S, c) => alleZiele(S, c).filter(id => techVorr(S, c, id) !== "pause").slice(0, forschPlaetze(S, c));
const ZIELANTEIL = .0008, zielRate = (S, c, M) => bipVon(S, c) * ZIELANTEIL / 12 * (M ? TPREIS[techGen(M)] : 1);
// Das erste Projekt deckt das normale Budget. Vorrang kostet immer extra
const zielPreis = (S, c, id, j) => { const M = TECHID.get(id); return zielRate(S, c, M) * Math.max(0, VORR[techVorr(S, c, id)][1] - (j ? 0 : 1)); }, zielKosten = (S, c) => techZiele(S, c).reduce((s, id, j) => s + zielPreis(S, c, id, j), 0);
const techRest = (S, c, M) => { const p = 1 - techP(S, c, M[0]), Z = techZiele(S, c).includes(M[0]) || !alleZiele(S, c).includes(M[0]), v = techVorr(S, c, M[0]) === "pause" ? 0 : techTempo(S, c, M); return Z && v ? Math.max(p * techDauer(M) / v, .05) : Infinity; };   // Monate ab Beginn
const techRund = (S, c, M) => { const r = techRest(S, c, M); return r === Infinity ? "ruht" : rundenText(S, r); };
const techPreis = (S, c, M) => zielRate(S, c, M) * techDauer(M) / Math.max(.2, techTempo(S, c, M)) * VORR[techVorr(S, c, M[0])][1];   // ganzes Projekt
const techFrueh = (S, M) => Math.max(0, techAb(S, M) - 6);
const techGrund = (S, c, M) => { const f = M[2] - VORFELD - S.w[c].t[M[1]]; return f > 1e-6 ? `Bei ${RICHT[M[1]]} fehlen noch ${f.toFixed(1).replace(".", ",")} Jahre Grundlagen` : mon(S) < techFrueh(S, M) ? `Frühestens ab ${monatName(techFrueh(S, M))}` : ""; };
function techStand(S, c, M) {                                        // da, ziel (in Forschung), offen (verfügbar), zu (Voraussetzungen fehlen)
  const w = S.w[c], id = M[0]; if (w.ms.includes(id)) return { st: "da", p: 100, t: "Erforscht" }; const p = Math.round(techP(S, c, id) * 100), V = techVor(S, c, M);
  if (alleZiele(S, c).includes(id)) return { st: "ziel", p, t: techZiele(S, c).includes(id) ? `In Forschung, noch etwa ${techRund(S, c, M)}` : techVorr(S, c, id) === "pause" ? "Pausiert" : "Ruht, es fehlt ein Forschungsplatz" };
  if (V.length) return { st: "zu", p, t: `Braucht zuerst ${aufz(V.map(v => techM(v)[4]))}` }; const g = techGrund(S, c, M); return g ? { st: "zu", p, t: g } : { st: "offen", p, t: `Verfügbar, dauert etwa ${techRund(S, c, M)}` };
}
const techOffen = (S, c) => MEILENSTEIN.filter(M => !S.w[c].ms.includes(M[0]) && !techVor(S, c, M).length && !techGrund(S, c, M)).sort((a, b) => (a[2] - S.w[c].t[a[1]]) - (b[2] - S.w[c].t[b[1]]));
// Wissen über den Start hinaus: Was ein Land 1939 schon kann, und alte Spielstände
function technikStart(S) {
  S.tp ??= {}; S.fzv ??= {}; const m = mon(S); for (const c in S.w) { const w = S.w[c]; if (w.tk || !S.n[c]?.lebt || !w.ms) continue; w.tk = 1; const neu = id => { if (!w.ms.includes(id)) w.ms.push(id); };
    for (const k in FREITECH) if (w.t[TYP[k].r] >= TYP[k].ab_ || S.tr?.[c]?.[k]?.n > 0) { neu("u" + k); for (const v of VORAUS["u" + k] || []) neu(v); }
    for (const M of MEILENSTEIN) if (/^s[a-z]+[2-5]$/.test(M[0]) && STUFTECH_ID.has(M[0]) && m > 1 && w.t[M[1]] >= M[2] - .001) neu(M[0]); else if (TWERT[M[0]] || TROH[M[0]]) { if (m > 1 && w.t[M[1]] >= M[2] + .3 && m >= M[3] && !techVor(S, c, M).length) neu(M[0]); else if (m < 1 && M[2] <= .95 && w.t[M[1]] >= M[2] + .1) neu(M[0]); }
    if (m > 1) { let mehr = 1; while (mehr) { mehr = 0; for (const x of [...w.ms]) for (const v of VORAUS[x] || []) if (!w.ms.includes(v)) { w.ms.push(v); mehr = 1; } } }
  }
}
const STUFTECH_ID = new Set(Object.values(STUFTECH).flat().filter(Boolean));
// Marinetechnik nützt nur Ländern mit Küste, die Schiffe oder eine Werft haben
const techFern = (S, c, M) => TSTRANG[M[0]] === "mari" && (!besitz(S, c).some(i => REG[i].c) || gebSumme(S, c, "werft") <= 0 && !["uboot", "zer", "kreuz", "schlacht", "traeger"].some(k => S.tr?.[c]?.[k]?.n > 0));
// Welche Technik passt zu Plan und Lage eines Landes?
function techWert(S, c, M) {
  const s = TSTRANG[M[0]], mil = STRANG[s][1] === "mil", P = kiPlan(S, c), w = S.w[c], kr = imKrieg(S, c), kueste = besitz(S, c).some(i => REG[i].c); let v = 1 + (M[1] === P?.f ? .5 : 0) + (w.ff.includes(M[1]) ? .3 : 0) - techGen(M) * .08;
  if (mil) { v *= kr ? 1.35 : P?.m === "spar" ? .5 : .8; if (STUFTECH_ID.has(M[0])) { const K = STUFENTEAM[M[0].slice(1, -1)][1]; v *= .5 + Math.min(1, K.reduce((a, k) => a + (S.tr?.[c]?.[k]?.n || 0), 0) / Math.max(1, trSumme(S.tr?.[c] || {})) * 2.5); } if (s === "mari" && !kueste) return 0; if (s === "mari" && techFern(S, c, M)) v *= .3; }
  else { if (s === "rohs") v *= P?.w === "rohstoff" ? 1.7 : .8; if (s === "indu" || s === "masc") v *= P?.w === "industrie" ? 1.4 : 1; if (s === "land" || s === "medi") v *= P?.w === "wohlstand" ? 1.4 : .9; if (s === "bild") v *= P?.w === "forschung" ? 1.6 : 1; if (s === "staa") v *= P?.w === "sanierung" ? 1.6 : .9; if (s === "verk") v *= P?.w === "handel" ? 1.4 : .9; }
  return v * (1 + (NACHTECH[M[0]]?.length || 0) * .06);
}
// Ist gerade keine nützliche Technik offen: die Richtung, in der am wenigsten Grundlagen fehlen
const grundLuecke = S => techRat(S).length ? null : MEILENSTEIN.filter(M => !S.w[S.ich].ms.includes(M[0]) && !alleZiele(S, S.ich).includes(M[0]) && !techFern(S, S.ich, M) && !techVor(S, S.ich, M).length).map(M => ({ k: M[1], n: M[4], f: M[2] - VORFELD - S.w[S.ich].t[M[1]], m: STRANG[TSTRANG[M[0]]][1] === "mil" && !imKrieg(S, S.ich) ? .3 : 0 })).filter(x => x.f > 1e-6).sort((a, b) => a.f + a.m - b.f - b.m)[0] || null;
// Verfügbare Techniken, die dem eigenen Land gerade am meisten nützen, zuerst
const techRat = S => merk("techrat", () => { const Z = alleZiele(S, S.ich); return techOffen(S, S.ich).filter(M => !Z.includes(M[0]) && !techFern(S, S.ich, M)).map(M => [M, techWert(S, S.ich, M)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); });
const kiTechWahl = (S, c) => { let b = null, w = 0; const Z = alleZiele(S, c); for (const M of techOffen(S, c)) if (!Z.includes(M[0])) { const x = kiUrteil(S, techWert(S, c, M)); if (x > w) { w = x; b = M; } } return b; };
function kiForscht(S, c, dt) {                                       // andere Länder besetzen ihre Plätze nach denselben Regeln
  if (!S.fz[c] && S.fzp?.[c]?.length) S.fz[c] = S.fzp[c].shift(); const n = alleZiele(S, c).length; if (n >= forschPlaetze(S, c) || Math.random() > (n ? .35 : .7) * dt || n && kennzahlen(S, c).quote > 130) return; const M = kiTechWahl(S, c); if (M) { if (S.fz[c]) (S.fzp[c] ??= []).push(M[0]); else S.fz[c] = M[0]; }
}
function techSchritt(S, L, dt, AB) {
  technikStart(S); const C = Object.keys(LAND).filter(c => S.n[c].lebt && !S.n[c].exil && S.w[c]), m = mon(S), welt = {}; for (const c of C) for (const id of S.w[c].ms) welt[id] = (welt[id] || 0) + 1 / C.length;
  for (const c of C) {
    const w = S.w[c], ich = c === S.ich, T = S.tp[c] ??= {}; if (!ich) kiForscht(S, c, dt); else if (S.fauto !== false && !techZiele(S, c).length && Math.random() < .4 * dt) { const N = S.fzp[c]?.find(x => techVorr(S, c, x) !== "pause"), W = !N && !alleZiele(S, c).length && kiTechWahl(S, c); if (W) { S.fz[c] = W[0]; melde(S, L, `${S.kab?.forschung?.name || "Dein Forschungsministerium"} beginnt von sich aus ein Projekt: ${W[4]}.`, 1, "land", c); } } const Z = techZiele(S, c), kr = Math.min(1.1, forschKraft(S, c) + .25);
    for (const M of MEILENSTEIN) {
      const id = M[0]; if (w.ms.includes(id) || techVor(S, c, M).length) continue; let v = 0; if (Z.includes(id)) v = techTempo(S, c, M) / techDauer(M); else if (w.t[M[1]] >= M[2] && m >= AB.get(M)) v = .3 * kr * (.6 + (welt[id] || 0)) / techDauer(M); if (!v) continue;
      const p = (T[id] || 0) + v * dt; if (p < .9995) { T[id] = +p.toFixed(4); continue; } delete T[id]; w.ms.push(id); M[6](S, c); const erst = !(S.erst ??= {})[id]; if (erst) S.erst[id] = c;
      if (ich || erst || MAECHTE.has(c)) melde(S, L, `${ich ? "Deine Forscher erreichen" : gross(LAND[c].nom) + (mz(c) ? " erreichen" : " erreicht")}: ${M[4]}.${ich ? ` ${M[5]}.` : ""}${erst ? " Das ist weltweit das erste Mal." : ""}`, ich ? 3 : erst ? 2 : 0, ich ? "land" : "nation", c);
    }
  }
}
// Projekte im Vorrang verschieben oder pausieren: Taten für „staat“
Object.assign(STAAT, {
  fzv: { n: v => { const [id, x] = v.split("-"); return `${techM(id)?.[4]}: ${VORR[x]?.[2]}`; }, zu: (S, v) => { const [id, x] = v.split("-"); return !techM(id) || !VORR[x] ? "Das gibt es nicht" : !alleZiele(S, S.ich).includes(id) ? "Daran wird nicht geforscht" : techVorr(S, S.ich, id) === x ? "Gilt schon" : ""; }, w: (S, v) => ({ voll: "40 % schneller, dafür doppelte Kosten", spar: "40 % langsamer, dafür halbe Kosten", normal: "Normales Tempo zu normalen Kosten", pause: "Kostet nichts, der Fortschritt bleibt, der Platz wird frei" })[v.split("-")[1]], los: (S, v) => { const [id, x] = v.split("-"); S.fzv ??= {}; if (x === "normal") delete S.fzv[id]; else S.fzv[id] = x; return `${techM(id)[4]}: ${VORR[x][2]}`; } },
  fauto: { n: v => +v ? "Forschungsministerium wählt Projekte selbst" : "Neue Forschungsprojekte nur auf Befehl", zu: (S, v) => (S.fauto !== false) === !!+v ? "Gilt schon" : "", w: (S, v) => +v ? "Ist kein Projekt mehr im Gang, beginnt das Ministerium das passendste" : "Freie Plätze bleiben leer, bis du etwas auswählst", los: (S, v) => { S.fauto = !!+v; return STAAT.fauto.n(v); } },
  fzhoch: { n: v => `${techM(v)?.[4]} an die erste Stelle`, zu: (S, v) => !alleZiele(S, S.ich).includes(v) ? "Daran wird nicht geforscht" : S.fz[S.ich] === v ? "Steht schon vorn" : "", w: () => "Bekommt zuerst einen Platz und läuft über das normale Budget", los: (S, v) => { const c = S.ich, Z = [v, ...alleZiele(S, c).filter(x => x !== v)]; S.fz[c] = Z[0]; S.fzp[c] = Z.slice(1); return `${techM(v)[4]} steht jetzt an erster Stelle`; } }
});
const technikText = (t, v) => { if (t === "fauto") return +v ? "Das Forschungsministerium soll neue Projekte selbst wählen" : "Neue Forschungsprojekte nur noch auf Befehl"; v = String(v); const [id, x] = v.split("-"), n = techM(id)?.[4]; return t === "fzhoch" ? `Setzt das Forschungsprojekt ${n} an die erste Stelle` : { voll: `Gebt dem Forschungsprojekt ${n} Vorrang`, spar: `Führt das Forschungsprojekt ${n} im Sparbetrieb weiter`, normal: `Führt das Forschungsprojekt ${n} mit normalem Budget weiter`, pause: `Pausiert das Forschungsprojekt ${n}` }[x]; };
// „Erforscht bessere Panzer“: die nächste Stufe dieser Waffe, sofern sie schon möglich ist
const STUFWORT = [["sabw", /panzerabwehr|flugabwehr|flak|abwehrwaffen/], ["spz", /panzer/], ["sinf", /infanterie|gewehre?|handfeuerwaffen/], ["sluf", /flugzeug|jaeger|bomber|luftwaffe/], ["sart", /artillerie|geschuetz|kanone/], ["smar", /schiffe?|u boot|uboot|zerstoerer|kreuzer|marine|flotte/], ["smot", /lastwagen|motorisiert/]];
function techWunsch(S, t) { if (!/^ (bitte |jetzt |dann )*(erforscht|forscht|entwickelt|entwerft) /.test(t)) return null; const geht = M => M && ["offen", "ziel"].includes(techStand(S, S.ich, M).st), w = techM(TECHWORT.find(x => x[1].test(t))?.[0]); if (geht(w)) return w; const s = STUFWORT.find(x => x[1].test(t))?.[0], M = s && [2, 3, 4, 5].map(n => techM(s + n)).find(M => M && techStand(S, S.ich, M).st !== "da"); return geht(M) ? M : null; }
const textTech = t => MEILENSTEIN.filter(M => t.includes(platt(M[4]).trimEnd() + " ")).sort((a, b) => b[4].length - a[4].length)[0] || techM(TECHWORT.find(x => x[1].test(t))?.[0]);
function technikAus(S, t) {
  if (/ (forschungsprojekte|projekte) /.test(t) && / (forschung\w*|forscher\w*) /.test(t + " ") && / (selbst|automatisch) /.test(t)) return [lenkA("staat", "fauto", / (nicht|kein|keine) /.test(t) ? 0 : 1)]; if (/ neue forschungsprojekte nur (noch )?auf befehl /.test(t)) return [lenkA("staat", "fauto", 0)];                                          // Text zu laufenden Projekten
  if (!/ (forschungsprojekt|forschungsziel|forschung an|projekt) /.test(t)) return []; const M = textTech(t); if (!M) return []; const A = (...x) => [lenkA("staat", ...x)];
  if (/ erste stelle /.test(t)) return A("fzhoch", M[0]); if (/ (pausiert?|unterbrecht|haltet) /.test(t)) return A("fzv", M[0] + "-pause"); if (/ sparbetrieb /.test(t)) return A("fzv", M[0] + "-spar"); if (/ vorrang /.test(t)) return A("fzv", M[0] + "-voll"); if (/ (normalem? budget|fortsetzen|setzt .* fort|wieder auf) /.test(t)) return A("fzv", M[0] + "-normal"); return [];
}

// --- Anordnung im Baum: Spalte nach Stand und Vorgängern, Zeile je Strang ---
const BAUMSPALTE = {}; { const sp = id => BAUMSPALTE[id] ??= (() => { const M = TECHID.get(id), v = (VORAUS[id] || []).map(sp); return Math.max(M[2] < 1 ? 0 : M[2] < 1.55 ? 1 : M[2] < 2.2 ? 2 : M[2] < 3 ? 3 : M[2] < 3.9 ? 4 : M[2] < 4.8 ? 5 : M[2] < 5.8 ? 6 : M[2] < 6.8 ? 7 : M[2] < 8 ? 8 : 9, ...v.map(x => x + 1)); })(); for (const M of MEILENSTEIN) sp(M[0]); }
const BKW = 196, BKH = 86, BAX = 236, BAY = 100;
function baumPlan(filter) {                                          // filter: alle, mil, ziv oder ein Strang
  const Z = STK.filter(s => filter === "alle" || STRANG[s][1] === filter || s === filter), P = {}, R = []; let y = 0; for (const s of Z) { const voll = {}; let h = 0; for (const M of MEILENSTEIN.filter(M => TSTRANG[M[0]] === s).sort((a, b) => a[2] - b[2])) { const x = BAUMSPALTE[M[0]], z = voll[x] = (voll[x] ?? -1) + 1; P[M[0]] = { x: x * BAX + 16, y: y + 30 + z * BAY }; h = Math.max(h, z + 1); } R.push({ s, y, h: 30 + h * BAY }); y += 30 + h * BAY + 10; }
  const breit = Math.max(...Object.values(P).map(p => p.x)) + BKW + 16; return { P, R, w: breit, h: y, K: Object.keys(P).flatMap(id => (VORAUS[id] || []).filter(v => P[v]).map(v => [v, id])) };
}
