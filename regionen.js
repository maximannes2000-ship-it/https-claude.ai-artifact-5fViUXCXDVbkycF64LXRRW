// Regionen: eigene Werte, Förderung, Steueraufschläge, Autonomie, Abstimmungen, Gebietsabkommen, neue und vereinigte Staaten.
// Muss vor regeln.js geladen werden. Die Karte selbst (REG) steht in karte.js, Besitz in S.b, rechtmäßiger Eigentümer in REG[i].o.

// --- Mögliche neue Staaten: Code|Name|mit Artikel|Genitiv|Namensraum|Erdteil|Regionen. Leere Felder folgen aus dem Namen ---
const RESERVE = Object.fromEntries(`SVN|Slowenien|||sl|Europa|Slowenien
HRV|Kroatien|||sl|Europa|Kroatien
BIH|Bosnien und Herzegowina||von Bosnien und Herzegowina|sl|Europa|Bosnien
SRB|Serbien|||sl|Europa|Serbien
MNE|Montenegro|||sl|Europa|Montenegro
KOS|Kosovo|das Kosovo|des Kosovo|sl|Europa|Kosovo
MKD|Nordmazedonien|||sl|Europa|Mazedonien
MDA|Moldau|||ro|Europa|Bessarabien
BLR|Belarus||von Belarus|ru|Europa|Minsk,Brest
GEO|Georgien|||ru|Asien und Ozeanien|Georgien
ARM|Armenien|||ru|Asien und Ozeanien|Armenien
AZE|Aserbaidschan|||tr|Asien und Ozeanien|Baku
KAZ|Kasachstan|||ru|Asien und Ozeanien|Westkasachstan,Karaganda,Alma-Ata
UZB|Usbekistan|||tr|Asien und Ozeanien|Usbekistan
TKM|Turkmenistan|||tr|Asien und Ozeanien|Turkmenistan
KGZ|Kirgisistan|||tr|Asien und Ozeanien|Kirgisien
TJK|Tadschikistan|||tr|Asien und Ozeanien|Tadschikistan
LUX|Luxemburg|||de|Europa|Luxemburg
PAK|Pakistan|||ar|Asien und Ozeanien|Pandschab,Belutschistan
BGD|Bangladesch||von Bangladesch|in|Asien und Ozeanien|Ostbengalen
KHM|Kambodscha|||vn|Asien und Ozeanien|Kambodscha
LAO|Laos||von Laos|vn|Asien und Ozeanien|Laos
TWN|Taiwan|||cn|Asien und Ozeanien|Formosa
CYP|Zypern|||gr|Europa|Zypern
ISR|Israel|||en|Asien und Ozeanien|Haifa und Tel Aviv
PSE|Palästina|||ar|Asien und Ozeanien|Westjordanland und Gaza
JOR|Jordanien|||ar|Asien und Ozeanien|Transjordanien
LBN|Libanon|der Libanon|des Libanon|ar|Asien und Ozeanien|Libanon
KWT|Kuwait|||ar|Asien und Ozeanien|Kuwait
QAT|Katar|||ar|Asien und Ozeanien|Katar
ARE|Vereinigte Arabische Emirate|die Vereinigten Arabischen Emirate|der Vereinigten Arabischen Emirate|ar|Asien und Ozeanien|Emirate
OMN|Oman|der Oman|des Oman|ar|Asien und Ozeanien|Oman
BTN|Bhutan|||in|Asien und Ozeanien|Bhutan
PNG|Papua-Neuguinea|||en|Asien und Ozeanien|Neuguinea
SOL|Salomonen|die Salomonen|der Salomonen|en|Asien und Ozeanien|Salomonen
SEN|Senegal|der Senegal|des Senegal|fr|Afrika|Senegal
MRT|Mauretanien|||ar|Afrika|Mauretanien
MLI|Mali|||fr|Afrika|Französisch-Sudan
NER|Niger|der Niger|des Niger|fr|Afrika|Niger
GIN|Guinea|||fr|Afrika|Guinea
CIV|Elfenbeinküste|die Elfenbeinküste|der Elfenbeinküste|fr|Afrika|Elfenbeinküste
BFA|Burkina Faso|||fr|Afrika|Obervolta
TGO|Togo|||fr|Afrika|Togo
BEN|Benin|||fr|Afrika|Dahomey
SLE|Sierra Leone|||en|Afrika|Sierra Leone
CMR|Kamerun|||fr|Afrika|Kamerun
GAB|Gabun|||fr|Afrika|Gabun
COG|Republik Kongo|die Republik Kongo|der Republik Kongo|fr|Afrika|Französisch-Kongo
CAF|Zentralafrikanische Republik|die Zentralafrikanische Republik|der Zentralafrikanischen Republik|fr|Afrika|Ubangi-Schari
TCD|Tschad|der Tschad|des Tschad|fr|Afrika|Tschad
SSD|Südsudan|der Südsudan|des Südsudan|en|Afrika|Südsudan
ERI|Eritrea|||it|Afrika|Eritrea
DJI|Dschibuti|||fr|Afrika|Dschibuti
SOM|Somalia|||ar|Afrika|Somalia,Britisch-Somaliland
UGA|Uganda|||en|Afrika|Uganda
RWA|Ruanda|||fr|Afrika|Ruanda
BDI|Burundi|||fr|Afrika|Burundi
ZMB|Sambia|||en|Afrika|Nordrhodesien
MWI|Malawi|||en|Afrika|Njassaland
ZWE|Simbabwe|||en|Afrika|Südrhodesien
NAM|Namibia|||de|Afrika|Südwestafrika
BWA|Botswana|||en|Afrika|Betschuanaland
LSO|Lesotho|||en|Afrika|Lesotho
SWZ|Eswatini|||en|Afrika|Swasiland
ESH|Westsahara|die Westsahara|der Westsahara|es|Afrika|Spanisch-Sahara
HND|Honduras||von Honduras|es|Amerika|Honduras
SLV|El Salvador|||es|Amerika|El Salvador
NIC|Nicaragua|||es|Amerika|Nicaragua
CRI|Costa Rica|||es|Amerika|Costa Rica
PAN|Panama|||es|Amerika|Panama
HTI|Haiti|||fr|Amerika|Haiti
JAM|Jamaika|||en|Amerika|Jamaika
SUR|Suriname|||nl|Amerika|Suriname`.split("\n").map(z => { const [c, n, nom, gen, sp, teil, r] = z.split("|"); return [c, { n, nom: nom || n, gen: gen || (/[sxz]$/.test(n) ? "von " + n : n + "s"), sp, teil, r: r.split(",") }]; }));
// Heutige Zugehörigkeit, wo sie nicht schon aus den Listen oben oder den früheren Kolonien folgt
const HEUTIG = { FRA: "Französisch-Guayana", POL: "Pommern,Schlesien,Masuren", SOV: "Königsberg,Karafuto", UKR: "Lemberg,Wolhynien,Karpatenukraine,Krim", LTU: "Wilna", GRC: "Dodekanes", CHN: "Tibet,Harbin,Jehol,Kanton,Wuhan,Peking,Schantung,Mukden,Schanghai", YEM: "Aden", IND: "Kaschmir,Ostpandschab", INC: "Saigon,Tonkin" };
const NAMEN_HEUTE = { SOV: ["Russland", "Russland", "Russlands"], THA: ["Thailand", "Thailand", "Thailands"], IRN: ["Iran", "der Iran", "des Iran"], BUR: ["Myanmar", "Myanmar", "Myanmars"], CEY: ["Sri Lanka", "Sri Lanka", "Sri Lankas"], CAM: ["Guatemala", "Guatemala", "Guatemalas"], DOM: ["Dominikanische Republik", "die Dominikanische Republik", "der Dominikanischen Republik"] };
let HEUTE = null; const heuteKarte = () => { if (HEUTE) return HEUTE; const H = {}, setz = (c, l) => l.forEach(n => { if (RID[n] == null) throw new Error("Provinz " + n); H[RID[n]] = c; }); for (const c in RESERVE) setz(c, RESERVE[c].r); for (const c in HEUTIG) setz(c, HEUTIG[c].split(",")); return HEUTE = REG.map((r, i) => H[i] || (KOLONIE.includes(r.k) ? r.k : START_O[i])); };

// --- Welche Länder gibt es in dieser Partie? ---
// S.neuL: Staaten, die es zusätzlich gibt [{ c, n, f }], S.recht: Region → neuer rechtmäßiger Eigentümer, S.freiZ: frühere Kolonien
const LAND0 = {}; let eigKey = null, landNr = 0;
const farbeNeu = c => { const h = Math.round(hashZahl(c + "farbe") * 360), s = 24 + hashZahl(c + "s") * 16, l = 52 + hashZahl(c + "l") * 14, a = s / 100 * Math.min(l, 100 - l) / 100, f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
const START_O = [], ZUSATZ = new Set();
function eigentum(S) {
  const F = S?.freiZ || [], N = S?.neuL || [], heute = S?.regeln?.grenzen === "heute", R = S?.recht || {}, key = JSON.stringify([heute, F, N, R]);
  if (S?.b && S.b.length < REG.length) regErweitern(S); if (S?.b) besitzNeu(S); if (key === eigKey) return; eigKey = key; landNr++;
  for (const c of ZUSATZ) delete LAND[c]; ZUSATZ.clear(); for (const c in LAND0) Object.assign(LAND[c], LAND0[c]);
  if (heute) for (const c in NAMEN_HEUTE) { const [name, nom, gen] = NAMEN_HEUTE[c]; LAND0[c] ??= { name: LAND[c].name, nom: LAND[c].nom, gen: LAND[c].gen, alias: LAND[c].alias }; Object.assign(LAND[c], { name, nom, gen, alias: [...LAND0[c].alias, LAND0[c].name.toLowerCase()] }); }
  const H = heute ? heuteKarte() : null; AKTIV.clear(); F.forEach(z => AKTIV.add(z)); REG.forEach((r, i) => { UREIGEN[i] = H ? H[i] : START_O[i]; });
  for (const e of N) {
    const X = RESERVE[e.c], n = X?.n || e.n, idx = X ? X.r.map(x => RID[x]) : e.r, gr = idx.reduce((a, b) => wBasis().pop[b] > wBasis().pop[a] ? b : a), pop = idx.reduce((s, i) => s + wBasis().pop[i], 0);
    LAND[e.c] = { c: e.c, name: n, nom: X?.nom || n, gen: X?.gen || (/[sxzß]$/.test(n) ? "von " + n : n + "s"), farbe: farbeNeu(e.c + n), heer: Math.max(2, Math.min(18, Math.round(2 + pop * .45))), eff: .85, moral: 66, block: null, flotte: REG[gr].c && pop > 2 ? 1 : 0, drang: 0, alias: [], haupt: gr, neu: 1 };
    ZUSATZ.add(e.c); CHEF[e.c] = { form: "dem", r: "liberal", sp: X?.sp || CHEF[e.alt]?.sp || "en", wahl: 48 }; if (e.c === "ARE") MZ.add(e.c); else if (e.c === "SOL") MZ.add(e.c);
  }
  REG.forEach((r, i) => { r.o = R[i] && LAND[R[i]] ? R[i] : AKTIV.has(r.k) && !H ? r.k : UREIGEN[i]; });
  WS = null; wsNeu(); namenNeu();
}
// Neue Partie: Grundlage für die gewählten Grenzen und den Beginn mit einer einzelnen Region ("R12")
function grenzBasis(code, regeln) {
  const heute = regeln.grenzen === "heute", x = { regeln, freiZ: heute ? [...KOLONIE] : [], neuL: heute ? Object.keys(RESERVE).map(c => ({ c })) : [], recht: {} };
  if (/^R\d+$/.test(code)) { const i = +code.slice(1); eigentum(x); const alt = REG[i].o, r = staatFuer(x, i, alt); x.neuL.push(r.e); for (const j of r.R) x.recht[j] = r.e.c; code = r.e.c; }
  eigentum(x); return { code, ...x };
}
// Welcher Staat entsteht aus dieser Region? Bekannte Staaten nehmen alle ihre Gebiete mit, die demselben Land gehören
function staatFuer(S, i, alt) {
  const da = new Set((S.neuL || []).map(e => e.c)), c = Object.keys(RESERVE).find(c => !da.has(c) && RESERVE[c].r.includes(REG[i].n)); if (c) return { e: { c }, R: RESERVE[c].r.map(n => RID[n]).filter(j => (S.b ? S.b[j] : REG[j].o) === alt) };
  let k = 1; while (da.has("X" + k)) k++; return { e: { c: "X" + k, n: REG[i].n, r: [i], alt }, R: [i] };
}
// Ältere Spielstände kennen nur die 308 Stammregionen: Teilregionen folgen ihrem Stamm, die Bevölkerung bleibt in der Summe gleich
function regErweitern(S) {
  const B = wBasis(), n = S.b.length, z = i => zoneVon(REG[i]), alt = {}, neu = {}; if (S.pop) { for (let i = 0; i < n; i++) alt[z(i)] = (alt[z(i)] || 0) + S.pop[i]; for (let i = 0; i < REG.length; i++) neu[z(i)] = (neu[z(i)] || 0) + B.pop[i]; }
  for (let i = n; i < REG.length; i++) { S.b[i] = S.b[REG[i].m]; if (S.wurf) S.wurf[i] = +Math.random().toFixed(3); } if (S.pop) S.pop = REG.map((r, i) => runde4(B.pop[i] * alt[z(i)] / neu[z(i)]));
}
const regName = i => ortName(i);
const IM = /^(Baskenland|Kosovo|Danzig-Korridor|Jemen|Tschad|Pandschab|Ostpandschab|Hedschas|Ogaden|Libanon|Sudan|Südsudan|Französisch-Sudan|Französisch-Kongo|Oranje-Freistaat|Transvaal|Westkap|Ostkap|Westjordanland.*|Irak|Iran|Ural|Altai|Yukon|Hadramaut|Banat|Languedoc|Poitou|Peloponnes|Chaco Boreal|Kham)$/, INDER = /^(Slowakei|Karpatenukraine|Ukraine|Lombardei|Mongolei|Steiermark.*|Bretagne|Normandie|Westschweiz|Ostschweiz|Elfenbeinküste|Goldküste|Kyrenaika|Wojwodina|Dobrudscha|Bukowina|Mandschurei|Innere Mongolei|Moldau|Türkei|Schweiz|Champagne|Auvergne|Emilia|Vojvodina|La Mancha|Estremadura|Niederlausitz|Äquatorprovinz|La Pampa|Westmongolei|Ostmongolei|Nordwestgrenze|Toskana)$/, INDEN = /^(Midlands|Ardennen|Salomonen|Shan-Staaten|Atlantikprovinzen|Nordwest-Territorien|Azoren|Kanaren|Philippinen|Highlands|Goldfields|Llanos|Visayas|Molukken)$/;
const inReg = i => { if (i >= 1000) return `im Seegebiet ${seeName(i)}`; const n = REG[i].n; return n === "Sueskanal" ? "am Sueskanal" : IM.test(n) ? "im " + n : INDER.test(n) ? "in der " + n : INDEN.test(n) ? "in den " + n : "in " + n; };

// --- Eigene Werte einer Region ---
// S.rx[i]: { f Wirtschaft, inf, agr, ene, soz, steu Aufschlag in Punkten, tf Folge davon, auto seit, vor letzte Abstimmung }, S.au[i]: Wunsch nach Eigenständigkeit 0 bis 100
const EIGENSINN = { Katalonien: 78, Baskenland: 76, Schottland: 50, Wales: 42, Nordirland: 58, Kroatien: 72, Slowenien: 60, Mazedonien: 60, Kosovo: 72, Bosnien: 52, Montenegro: 52, Bayern: 50, Québec: 62, Korsika: 55, Sizilien: 48, Sardinien: 48, Flandern: 50, "Elsass-Lothringen": 46, Lemberg: 72, Wolhynien: 68, Wilna: 60, Karpatenukraine: 66, Siebenbürgen: 58, Bessarabien: 62, "Danzig-Korridor": 55, "Tschetschenien und Dagestan": 72, Georgien: 62, Armenien: 60, Baku: 56, Taschkent: 50, Usbekistan: 52, Turkmenistan: 52, Kirgisien: 48, Tadschikistan: 50, "Alma-Ata": 46, Tibet: 80, Xinjiang: 66, Kaschmir: 70, Ostbengalen: 62, Pandschab: 58, Assam: 50, "Shan-Staaten": 62, Ostanatolien: 62, "Mossul und Kirkuk": 64, Täbris: 54, Ostnigeria: 60, Katanga: 58, Ogaden: 64, Eritrea: 66, Südsudan: 70, Südwestafrika: 60, Betschuanaland: 56, Lesotho: 72, Swasiland: 66, Natal: 40, Luxemburg: 74, Island: 60, Grönland: 40, Alaska: 26, Hawaii: 36, Texas: 34, Louisiana: 26, Schlesien: 40, Masuren: 36, Aden: 54, Kreta: 42, Tirol: 50, Venetien: 34, Galicien: 48, Panama: 40, Formosa: 60, Celebes: 46, "West-Neuguinea": 52, "Kuwait": 60 };
const eigensinn = i => { const r = REG[i], v = EIGENSINN[r.n] || EIGENSINN[r.alt] || i >= TEILAB && EIGENSINN[REG[r.m].n]; if (v) return v; for (const c in RESERVE) if (RESERVE[c].r.includes(r.n)) return 54; return Math.round(12 + hashZahl(r.n + "ident") * 24); };
const EIGENS = REG_ => REG_; let eigensinnMemo = null; const ident = (S, i) => { eigensinnMemo ??= REG.map((_, j) => eigensinn(j)); const c = S.b[i], r = REG[i]; return Math.min(100, (r.neu || LAND[c]?.haupt === i ? 6 : LAND[c]?.neu && r.o === c ? Math.min(22, eigensinnMemo[i]) : eigensinnMemo[i]) + (r.o !== c ? 34 : 0)); };
const rfaktor = (S, i) => { const x = S.rx?.[i]; return (x ? 1 + (x.f || 0) + (x.tf || 0) : 1) + (S.gx?.[i]?.f || 0); };
const kolonieUnfrei = (S, i) => KOLONIE.includes(REG[i].k) && !S.freiZ.includes(REG[i].k) && REG[i].o !== REG[i].k;
const roheBip = (S, i) => S.pop[i] * wBasis().pk[i] * besF(S, i) * rfaktor(S, i);
const regBip = (S, i) => { const w = S.w[S.b[i]]; return roheBip(S, i) * w.prod * w.last; };
const dichteZahl = (S, i) => S.pop[i] * 1e6 / Math.max(1, REG[i].a * 100);   // Menschen je km²
function regWerte(S, i) {
  const c = S.b[i], w = S.w[c], p = S.pol[c], x = S.rx?.[i] || {}, r = REG[i], bip = regBip(S, i), kopf = bip / Math.max(.001, S.pop[i]), land = kennzahlen(S, c), rel = kopf / Math.max(1, land.bip / Math.max(.001, land.pop)), stadt = Math.tanh(dichteZahl(S, i) / 90), au = S.au?.[i] || 0;
  const roh = RK.filter(k => k !== "nahrung" && (k !== "uran" || uranZeit(S))).map(k => [k, wBasis().f[k][i] + (S.fund || []).filter(f => f.i === i && f.k === k).reduce((s, f) => s + f.q, 0)]).filter(q => q[1] > 0), brenn = roh.some(q => ["kohle", "oel", "gas"].includes(q[0]));
  const infra = klemm(w.infra + (stadt - .45) * 18 + (x.inf || 0) + gxVon(S, i, "inf") + (hashZahl(r.n + "inf") - .5) * 8, 3, 100), ene = klemm(48 + w.infra * .25 + (brenn ? 14 : 0) + ((w.ene || 1) - 1) * 60 + (x.ene || 0) + gxVon(S, i, "ene") - (1 - Math.min(w.deck.kohle ?? 1, w.deck.oel ?? 1)) * 60, 2, 100);
  const alo = klemm(w.alo * (1.5 - .5 * Math.min(1.8, rel)) * (.85 + hashZahl(r.n + "alo") * .3) - (x.f || 0) * 8, .2, 45), leben = klemm(Math.sqrt(kopf / 900) * 82 + (infra - 50) * .12 + (x.soz || 0) * .5 - (alo - 5) * .5, 2, 100);
  const zust = klemm(p.zufr + (rel - 1) * 14 - Math.max(0, au - 30) * .35 - (x.steu || 0) * 1.6 + (x.soz || 0) + (x.auto ? 7 : 0) - (r.o !== c ? 22 : 0) + (hashZahl(r.n + "zu") - .5) * 8, 2, 98);
  return { i, c, pop: S.pop[i], bip, kopf, rel, ind: r.v * rfaktor(S, i), land: S.pop[i] && wBasis().f.nahrung[i] * (1 + (x.agr || 0) + gxVon(S, i, "agr")) / (S.pop[i] * .25), roh, infra, ene, alo, zust, leben, ident: ident(S, i), au, auto: !!x.auto, steu: x.steu || 0, dichte: dichteZahl(S, i) };
}
const auWort = a => a >= 80 ? "drängend" : a >= 55 ? "stark" : a >= 30 ? "spürbar" : "gering";

// --- Maßnahmen für eine Region. k: Anteil der regionalen Wirtschaftsleistung, d: Bauzeit in Monaten ---
const GEB = {
  foerder: { n: "Wirtschaft fördern", kat: "wirtschaft", k: .05, d: 6, t: "Wirtschaftskraft der Provinz +5 %, mehr Arbeit", s: r => `Fördert die Wirtschaft in ${r}`, fn: x => x.f = +Math.min(.5, (x.f || 0) + .05).toFixed(3), zu: x => (x.f || 0) >= .5 ? "Mehr geht hier nicht" : "" },
  bahn: { n: "Straßen und Bahnen", kat: "infra", k: .045, d: 9, t: "Infrastruktur der Provinz +10, Wirtschaftskraft +3 %", s: r => `Baut Straßen und Bahnen in ${r} aus`, fn: x => { x.inf = Math.min(40, (x.inf || 0) + 10); x.f = +Math.min(.5, (x.f || 0) + .03).toFixed(3); }, zu: x => (x.inf || 0) >= 40 ? "Das Netz ist dicht genug" : "" },
  land: { n: "Landwirtschaft fördern", kat: "wirtschaft", k: .02, d: 6, t: "Lebensmittel aus der Provinz +10 %", s: r => `Fördert die Landwirtschaft in ${r}`, fn: x => x.agr = +Math.min(.6, (x.agr || 0) + .1).toFixed(2), zu: x => (x.agr || 0) >= .6 ? "Die Felder tragen, was sie können" : "" },
  strom: { n: "Stromversorgung", kat: "infra", k: .035, d: 8, t: "Energieversorgung der Provinz +15, Wirtschaftskraft +2 %", s: r => `Baut die Stromversorgung in ${r} aus`, fn: x => { x.ene = Math.min(45, (x.ene || 0) + 15); x.f = +Math.min(.5, (x.f || 0) + .02).toFixed(3); }, zu: x => (x.ene || 0) >= 45 ? "Jedes Dorf hat Strom" : "" },
  sozial: { n: "Schulen und Kliniken", kat: "gesellschaft", k: .025, d: 5, t: "Zustimmung und Lebensstandard steigen, der Wunsch nach Eigenständigkeit sinkt", s: r => `Baut Schulen und Kliniken in ${r}`, fn: (x, S, i) => { x.soz = Math.min(24, (x.soz || 0) + 6); auPlus(S, i, -10); }, zu: x => (x.soz || 0) >= 24 ? "Die Versorgung ist sehr gut" : "" },
  auto: { n: "Autonomie gewähren", kat: "innen", t: "Eigenes Parlament. Der Wunsch nach Unabhängigkeit sinkt stark, ein Teil der Steuern bleibt in der Provinz", s: r => `Gewährt ${r} Autonomie`, zu: x => x.auto ? "Ist schon autonom" : "" },
  autoweg: { n: "Autonomie aufheben", kat: "innen", t: "Alle Steuern fließen wieder an den Staat, aber der Zorn wächst", s: r => `Hebt die Autonomie in ${r} auf`, zu: x => x.auto ? "" : "Ist nicht autonom" },
  steuer: { n: "Regionale Steuern", kat: "finanzen", t: "Aufschlag bringt Geld und Ärger, Nachlass zieht Betriebe an", s: (r, a) => `Setzt den Steueraufschlag in ${r} auf ${String(a.wert).replace("-", "−")} Punkte` },
  abst: { n: "Volksabstimmung", kat: "innen", t: "Die Menschen entscheiden über Verbleib oder Unabhängigkeit", s: r => `Lasst ${r} über die Unabhängigkeit abstimmen` },
  unabh: { n: "In die Unabhängigkeit entlassen", kat: "innen", t: "Ein neuer Staat entsteht und bleibt euch freundlich gesinnt", s: r => `Gründet aus ${r} einen eigenen Staat` },
  kauf: { n: "Gebiet kaufen", kat: "aussen", t: "Kauf durch Vertrag, ohne einen Schuss", s: (r, a, S) => `Kauft ${r} von ${dativ(S.b[a.ziel])}` },
  verkauf: { n: "Gebiet verkaufen", kat: "aussen", t: "Das andere Land zahlt und übernimmt", s: (r, a) => `Verkauft ${r} an ${akk(a.mit)}` },
  tausch: { n: "Gebiete tauschen", kat: "aussen", t: "Zwei Provinzen wechseln den Staat", s: (r, a) => `Tauscht ${regName(a.gegen)} gegen ${r}` },
  volk: { n: "Abstimmung über den Anschluss", kat: "aussen", t: "Mit Zustimmung der dortigen Regierung entscheiden die Menschen, ob sie zu euch gehören wollen", s: r => `Schlagt eine Volksabstimmung in ${r} über den Beitritt zu uns vor` },
  fusion: { n: "Zu einem Staat vereinigen", kat: "aussen", t: "Beide Länder werden eins, mit Gebieten, Vorräten, Truppen und Schulden", s: (r, a) => `Schließt euch mit ${dativ(a.ziel)} zu einem Staat zusammen` }
};
const rx = (S, i) => (S.rx ??= {})[i] ??= {}, auPlus = (S, i, d) => { S.au ??= {}; S.au[i] = r1(klemm((S.au[i] || 0) + d, 0, 100)); if (!S.au[i]) delete S.au[i]; };
const regionenStart = S => { S.rx ??= {}; S.au ??= {}; S.rproj ??= []; S.recht ??= {}; S.neuL ??= []; S.regeln.gebiete ??= "regionen"; S.regeln.grenzen ??= "historisch"; for (let i = 0; i < REG.length; i++) if (S.au[i] == null && !kolonieUnfrei(S, i)) { const v = ident(S, i) - 48; if (v > 0) S.au[i] = r1(v * .7); } };
const gebKosten = (S, a) => { const X = GEB[a.name]; if (a.name === "fusion") return Math.max(1, Math.round(pSkala(S, S.ich) * .001)); if (!X || REG[a.ziel] == null) return 0; if (X.k) return +Math.max(.05, roheBip(S, a.ziel) * S.w[S.b[a.ziel]].prod * X.k).toPrecision(2); if (a.name === "kauf") return gebietPreis(S, S.b[a.ziel], a.ziel).geld || 0; return a.name === "abst" ? +Math.max(.05, regBip(S, a.ziel) * .001).toPrecision(2) : 0; };
function gebSperre(S, a) {
  const X = GEB[a.name], i = a.ziel, ich = S.ich; if (!X) return "Unbekannte Maßnahme";
  if (a.name === "fusion") return !S.n[i]?.lebt || S.n[i].exil ? "Dieses Land gibt es nicht mehr" : krieg(S, ich, i) ? "Ihr seid im Krieg" : "";
  if (REG[i] == null) return "Unbekannte Provinz"; const x = S.rx?.[i] || {}, mein = S.b[i] === ich;
  if (["kauf", "tausch", "volk"].includes(a.name)) { const c = S.b[i]; if (mein) return "Gehört schon dir"; if (krieg(S, ich, c)) return "Ihr seid im Krieg"; if (LAND[c].haupt === i) return "Die Hauptstadt gibt niemand her"; return a.name === "tausch" && (S.b[a.gegen] !== ich || LAND[ich].haupt === a.gegen) ? "Dieses Gebiet kannst du nicht eintauschen" : ""; }
  if (!mein) return "Gehört dir nicht"; if (S.rproj?.some(p => p.i === i && p.typ === a.name)) return "Läuft schon"; if (X.zu) { const z = X.zu(x); if (z) return z; }
  if (["abst", "unabh", "verkauf", "auto"].includes(a.name) && LAND[ich].haupt === i) return "Das ist die Hauptstadtregion"; if (["abst", "unabh"].includes(a.name) && kolonieUnfrei(S, i)) return ""; if (a.name === "abst" && x.vor != null && mon(S) - x.vor < 24) return `Letzte Abstimmung ist zu frisch, wieder ab ${monatName(x.vor + 24)}`;
  if (a.name === "steuer") { if (x.auto) return "Autonome Provinzen bestimmen ihre Steuern selbst"; if ((x.steu || 0) === a.wert) return "Gilt schon"; } if (a.name === "verkauf") return !S.n[a.mit]?.lebt ? "Kein Käufer genannt" : krieg(S, ich, a.mit) ? "Ihr seid im Krieg" : ""; return "";
}
function gebWirkung(S, a) {
  const X = GEB[a.name], pro = x => `Aussicht ${Math.round(x * 100)} %`; if (!X) return "";
  if (a.name === "fusion") return `${X.t}. ${pro(fusionP(S, S.ich, a.ziel))}`; if (a.name === "steuer") { const d = a.wert - (S.rx?.[a.ziel]?.steu || 0), g = regBip(S, a.ziel) * d / 1200; return `${g >= 0 ? "+" : ""}${fmtGeld(g)} im Monat, ${d > 0 ? "Zustimmung sinkt" : "Zustimmung steigt"}`; }
  if (a.name === "kauf") { const P = gebietPreis(S, S.b[a.ziel], a.ziel); return P.nein || `Die Regierung verlangt etwa ${fmtGeld(P.geld)}`; } if (a.name === "verkauf") { const g = verkaufPreis(S, a.mit, a.ziel); return g ? `Bringt etwa ${fmtGeld(g)}` : "Kein Interesse"; }
  if (a.name === "tausch") return pro(tauschP(S, a)); if (a.name === "volk") return `Zustimmung der Regierung: ${pro(volkP(S, a.ziel))}, danach stimmen die Menschen ab, Umfrage etwa ${Math.round(anschlussStimmen(S, a.ziel, S.ich) * 100)} % dafür`; if (a.name === "abst") return `Umfrage: etwa ${Math.round(losStimmen(S, a.ziel) * 100)} % für die Unabhängigkeit`;
  return X.t + (X.d ? `, fertig in ${X.d} Monaten` : "");
}
const gebName = (S, a) => { const X = GEB[a.name]; return `${X?.n || a.name}: ${a.name === "fusion" ? LAND[a.ziel]?.name : regName(a.ziel)}${a.name === "steuer" ? ` ${a.wert > 0 ? "+" : a.wert < 0 ? "−" : ""}${Math.abs(a.wert)}` : ""}`; };
const gebText = (S, name, ziel, mehr = {}) => GEB[name].s(typeof ziel === "number" ? regName(ziel) : "", { ziel, ...mehr }, S);

// --- Gebiete als Vertragsgegenstand ---
// Wert für das Land, dem die Region gehört. Kernland, volkreiche und ruhige Gebiete sind teuer, unruhiger Fernbesitz ist günstiger
function gebietWert(S, i, c) { const w = S.w[c], kern = istKern(i, c), p = S.pol[c], au = S.au?.[i] || 0, arm = klemm(kennzahlen(S, c).quote / 100, 0, 1.5); return Math.max(.5, S.pop[i] * wBasis().pk[i] * w.prod * (kern ? 7 : 2.2) * (1.25 - au / 160) * (1 + (p.e.nation - 50) / 160) * (1 - arm * .15) + S.pop[i] * 8 + REG[i].a * (kern ? .03 : .008)); }
const nutzwert = (S, i, c) => { const nah = REG[i].nb.some(j => S.b[j] === c); return S.pop[i] * wBasis().pk[i] * S.w[c].prod * (nah ? 1.9 : 1.1) * (REG[i].k === c || REG[i].o === c ? 2.4 : 1) * (1 - (S.au?.[i] || 0) / 200); };
function gebietPreis(S, c, i) {                                    // was will c für die Provinz i?
  const p = S.pol[c], kern = istKern(i, c), bez = c === S.ich ? 0 : S.bez[c]; if (S.n[c].exil) return { nein: "Eine Exilregierung kann nichts verkaufen" }; if (LAND[c].haupt === i) return { nein: "Die Hauptstadt gibt niemand her" };
  if (bez < -25) return { nein: `Das Verhältnis zu ${dativ(c)} ist dafür zu schlecht` }; if (kern && bez < 45 - (S.au?.[i] || 0) * .3) return { nein: `${gross(LAND[c].nom)} ${mz(c) ? "verkaufen" : "verkauft"} kein Kernland an euch. Dafür braucht es viel mehr Vertrauen` }; if (kern && p.e.nation > 72) return { nein: `${p.name} lehnt den Verkauf von Kernland grundsätzlich ab` };
  return { geld: Math.ceil(gebietWert(S, i, c) * (1.25 - bez / 250)) };
}
const verkaufPreis = (S, c, i) => { const w = S.w[c]; if (!S.n[c]?.lebt || S.n[c].exil || S.bez[c] < -40) return 0; return Math.floor(Math.min(w.gold * .5 + kennzahlen(S, c).bip * .01, nutzwert(S, i, c) * (.9 + S.bez[c] / 400))); };
const tauschP = (S, a) => { const c = S.b[a.ziel], P = gebietPreis(S, c, a.ziel); return P.nein && !istKern(a.gegen, S.ich) ? 0 : klemm(.45 + S.bez[c] / 200 + Math.log(Math.max(.05, nutzwert(S, a.gegen, c) * 1.2 / gebietWert(S, a.ziel, c))) * .5, 0, .95); };
const volkP = (S, i) => { const c = S.b[i], p = S.pol[c]; return S.n[c].exil ? 0 : klemm(.02 + S.bez[c] / 260 + (S.au?.[i] || 0) / 220 + (p.e.verh + p.e.reform - 110) / 300 + (p.form === "dem" ? .06 : -.1) - (istKern(i, c) ? .12 : 0) - (p.e.nation - 50) / 240, 0, .9); };
const losStimmen = (S, i) => { const x = regWerte(S, i); return klemm(.1 + x.ident * .0032 + x.au * .0034 - (x.zust - 50) * .004 - (x.auto ? .09 : 0) - (kolonieUnfrei(S, i) ? -.22 : 0), .03, .97); };
const anschlussStimmen = (S, i, neu) => { const c = S.b[i], a = kennzahlen(S, c), b = kennzahlen(S, neu), x = regWerte(S, i); return klemm(.06 + Math.log2(Math.max(.2, b.bip / b.pop / Math.max(1, a.bip / a.pop))) * .09 + (REG[i].o === neu || REG[i].k === neu ? .5 : 0) + (REG[i].z === REG[LAND[neu].haupt].z ? .3 : 0) + (REG[i].nb.some(j => S.b[j] === neu) ? .1 : 0) + x.au * .0022 - (x.zust - 50) * .004 + (S.pol[neu].form === "dem" ? .05 : -.04) - (S.regeln.verlauf === "historisch" ? .05 : 0), .02, .97); };
// Eine Region wechselt rechtmäßig den Staat, samt Menschen, Betrieben, Rohstoffen und Anteil an den Schulden
function uebertrage(S, L, i, neu, still) {
  const alt = S.b[i]; if (alt === neu) return; const A = S.w[alt], N = S.w[neu], teil = klemm(roheBip(S, i) / Math.max(1, kennzahlen(S, alt).bip / Math.max(.05, A.prod * A.last)), 0, .9), d = runde4(A.schuld * teil * .5), g = S.pop[i] * wBasis().pk[i];
  A.schuld = runde4(Math.max(0, A.schuld - d)); N.schuld = runde4(N.schuld + d); A.bip0 = runde4(Math.max(.5, A.bip0 - g * (istKern(i, alt) ? 1 : .55))); N.bip0 = runde4(N.bip0 + g); S.b[i] = neu; S.recht[i] = neu; if (UREIGEN[i] === neu && !(AKTIV.has(REG[i].k) && REG[i].k !== neu)) delete S.recht[i]; eigentum(S); L.wechsel.push({ i, alt, neu, von: null, ...(still ? { still: 1 } : {}) });
  if (S.rx[i]) { delete S.rx[i].auto; delete S.rx[i].steu; } S.rproj = S.rproj.filter(p => p.i !== i); auPlus(S, i, -100); auPlus(S, i, Math.max(0, ident(S, i) - 48) * .5); S.angebote = S.angebote.filter(a => a.i !== i); if (S.unab[REG[i].k] != null && REG[i].k === neu) delete S.unab[REG[i].k];
}
function neuerStaat(S, L, i, alt = S.b[i]) {                       // gibt den Code des neuen Staats zurück oder ""
  if (kolonieUnfrei(S, i)) { const z = REG[i].k; if (halter(S, z) === alt && befreie(S, L, z)) { regionenStart(S); return z; } }
  const { e, R } = staatFuer(S, i, alt), G = R.filter(j => j !== LAND[alt].haupt); if (!G.length || besitz(S, alt).length <= G.length || S.neuL.length > 110) return ""; if (!RESERVE[e.c]) e.r = G;
  const A = S.w[alt], teil = klemm(G.reduce((s, j) => s + roheBip(S, j), 0) * A.prod * A.last / Math.max(1, kennzahlen(S, alt).bip), 0, .9); S.neuL.push(e); for (const j of G) S.recht[j] = e.c; eigentum(S); const c = e.c, n0_ = S.n[alt];
  S.n[c] = { lebt: true, heer: Math.max(2, Math.min(LAND[c].heer, r1(n0_.heer * .25 + 1))), bonus: 0, moral: 74, technik: Math.max(1, n0_.technik * .9), schanze: 0, flotte: LAND[c].flotte ? .5 : 0, block: null, exil: false }; S.bez[c] = 0; S.dipl[c] = +Math.random().toFixed(3); for (const j of G) { S.b[j] = c; L.wechsel.push({ i: j, alt, neu: c, von: null }); if (S.rx[j]) { delete S.rx[j].auto; delete S.rx[j].steu; } if (S.au[j]) S.au[j] = 0; }
  if (!RESERVE[c]) LAND[c].haupt = i; S.pol[c] = politikNeu(S, c); PKM.delete(S); landWirtschaft(S, c); Object.assign(S.pol[c], { seit: mon(S), stab: 58, zufr: 62 }); if (S.pol[c].form === "dem") S.pol[c].wahl = mon(S) + 24;
  const Z = S.w[c]; Z.prod = A.prod; Z.infra = klemm(A.infra - 4, 10, 95); Z.t = Object.fromEntries(Object.entries(A.t).map(([k, v]) => [k, +(v * .92).toFixed(2)])); const g = A.gold * teil * .5, d = A.schuld * teil * .6; A.gold = runde4(A.gold - g); Z.gold = runde4(g); A.schuld = runde4(A.schuld - d); Z.schuld = runde4(d); for (const k of RK) { const q = runde4(Math.min(Z.lager[k], A.lager[k] * Math.min(.5, teil))); A.lager[k] = runde4(A.lager[k] - q); Z.lager[k] = q; }
  n0_.heer = Math.max(1, n0_.heer - S.n[c].heer * .6); S.rproj = S.rproj.filter(p => !G.includes(p.i)); S.angebote = S.angebote.filter(a => !G.includes(a.i)); if (alt === S.ich) for (const x in S.bez) if (x !== c && S.n[x].lebt) S.bez[x] = klemm(S.bez[x] + 2, -100, 100); return c;
}
const fusionP = (S, a, b) => { const B = a === S.ich ? S.bez[b] : vb(S, a, b), A = macht(S, a), M = macht(S, b), p = S.pol[b], nah = grenzt(S, a, b); if (S.n[b].exil || krieg(S, a, b)) return 0; return klemm((B - 72) / 55 + (verb(S, a, b) ? .12 : -.25) + (M < A * .35 ? .12 : M > A * .8 ? -.35 : -.08) + (nah ? .08 : -.15) + (p.form === S.pol[a].form ? .06 : -.12) - (p.e.nation - 45) / 130 + (kennzahlen(S, a).bip / kennzahlen(S, a).pop > kennzahlen(S, b).bip / kennzahlen(S, b).pop * 1.3 ? .1 : 0) + (S.pol[b].stab < 35 ? .08 : 0) + (LAND[b].neu ? .08 : 0), 0, .85); };
function vereinige(S, L, a, b) {
  const A = S.w[a], B = S.w[b], ga = kennzahlen(S, a).bip, gb = kennzahlen(S, b).bip, n = S.n[b]; for (const k of RK) { A.bed[k] = runde4((A.bed[k] * ga + B.bed[k] * gb) / Math.max(1, ga + gb)); A.lager[k] = runde4(A.lager[k] + B.lager[k]); B.lager[k] = 0; for (const f of ["imp", "exp"]) { A[f][k] = runde4((A[f][k] || 0) + (B[f][k] || 0)); B[f][k] = 0; } }
  A.prod = +((A.prod * ga + B.prod * gb) / Math.max(1, ga + gb)).toFixed(5); A.infra = +((A.infra * ga + B.infra * gb) / Math.max(1, ga + gb)).toFixed(2); A.bip0 = runde4(A.bip0 + B.bip0); A.gold = runde4(A.gold + B.gold); A.schuld = runde4(A.schuld + B.schuld); A.tonn = +(A.tonn + B.tonn).toFixed(3); A.lauf = runde4(A.lauf + B.lauf); A.werk.push(...B.werk); B.gold = B.schuld = 0; B.werk = [];
  for (const x of armVon(S, b)) { x.nr = armNr(S, a, artVon(x)); x.c = a; armIdx.L = null; } S.n[a].heer += n.heer; if (S.tr?.[a] && S.tr[b]) { trAbgleich(S, b); for (const k of LK) if (S.tr[b][k]) trPlus(S, a, k, S.tr[b][k].n, S.tr[b][k].e); seeAbgleich(S, a); for (const k of SK) if (S.tr[b][k]) { trPlus(S, a, k, S.tr[b][k].n, S.tr[b][k].e); delete S.tr[b][k]; } S.tr[a].fz = Math.max(S.n[a].flotte, n.flotte); } S.n[a].flotte = Math.min(3, Math.max(S.n[a].flotte, n.flotte)); S.n[a].bonus += n.bonus; for (let i = 0; i < REG.length; i++) if (S.b[i] === b) { S.b[i] = a; L.wechsel.push({ i, alt: b, neu: a, von: null }); if (REG[i].o === b) { S.recht[i] = a; if (S.au[i] == null && ident(S, i) > 50) S.au[i] = 8; } } else if (REG[i].o === b) S.recht[i] = a;
  eigentum(S); Object.assign(n, { lebt: false, heer: 0, wieder: 1, block: null }); delete n.opfer; for (const k in S.kriege) if (k.split("|").includes(b)) { const f = k.split("|").find(x => x !== b); delete S.kriege[k]; if (f !== a && S.n[f].lebt) S.kriege[paar(a, f)] = 1; } S.liefer = S.liefer.filter(l => l.von !== b && l.an !== b); for (const k of ["handel", "embargo", "nap", "koop", "zoll", "gzoll"]) delete S[k][b]; S.proj.forEach(p => { if (p.c === b) p.c = a; }); S.angebote = S.angebote.filter(x => x.c !== b && x.z !== b); S.inv = (S.inv || []).filter(x => x.c !== b); S.pol[a].stab = r1(klemm(S.pol[a].stab - 6, 0, 100));
}

// --- Ausführen ---
function abstimmung(S, L, i, neu) {                                // neu: Anschluss an dieses Land, sonst Unabhängigkeit. Gibt Text zurück
  const c = S.b[i], p = klemm((neu ? anschlussStimmen(S, i, neu) : losStimmen(S, i)) + (Math.random() - .5) * .14, .02, .98), ja = p > .5, pr = `${(p * 100).toFixed(1).replace(".", ",")} %`; rx(S, i).vor = mon(S);
  if (!ja) { auPlus(S, i, -22); const t = `Volksabstimmung ${inReg(i)}: ${pr} für ${neu ? "den Anschluss" : "die Unabhängigkeit"}. Die Provinz bleibt bei ${dativ(c)}.`; melde(S, L, t, c === S.ich || neu === S.ich ? 3 : 1, "krise", c); return { ja, t }; }
  if (neu) { uebertrage(S, L, i, neu); const t = `Volksabstimmung ${inReg(i)}: ${pr} für den Anschluss an ${akk(neu)}. Die Grenze wird neu gezogen.`; melde(S, L, t, c === S.ich || neu === S.ich ? 3 : 2, "krise", neu); return { ja, t }; }
  const z = neuerStaat(S, L, i); if (!z) return { ja: false, t: `Die Abstimmung ${inReg(i)} blieb ohne Folge.` }; const t = `Volksabstimmung ${inReg(i)}: ${pr} für die Unabhängigkeit. ${gross(LAND[z].nom)} ${mz(z) ? "sind" : "ist"} jetzt ein eigener Staat.`; melde(S, L, t, c === S.ich ? 3 : 2, "krise", z); if (c === S.ich) { S.bez[z] = 35; merke(S, z, "Du hast unsere Abstimmung geachtet", 20); } return { ja, t, z };
}
function fuehreGebiet(S, L, a, k) {                                // k: bereits gebuchte Kosten. ok 0 mit zurueck: Kosten wieder gutschreiben
  const X = GEB[a.name], i = a.ziel, ich = S.ich, r = typeof i === "number" ? regName(i) : "", zu = gebSperre(S, a), nein = t => ({ t, ok: 0, zurueck: 1 }); if (zu) return nein(`${r || LAND[i]?.name || "Provinz"}: ${zu}`); const x = typeof i === "number" ? rx(S, i) : {}, c = typeof i === "number" ? S.b[i] : i;
  if (X.d) { S.rproj.push({ i, typ: a.name, von: mon(S), f: 0, k }); return { t: `${X.n} in ${r} begonnen, fertig etwa ${monatName(mon(S) + X.d)}`, ok: 1 }; }
  if (a.name === "auto") { x.auto = mon(S) + 1; delete x.steu; auPlus(S, i, -45); gruppen(S, ich, { reg: 4, mil: -1 }); chronik(S, `Du gewährst ${r} Autonomie.`, "land", ich); return { t: `${r} ist jetzt autonom`, ok: 1 }; }
  if (a.name === "autoweg") { delete x.auto; auPlus(S, i, 34); gruppen(S, ich, { reg: -6, mil: 1 }); chronik(S, `Du hebst die Autonomie von ${r} auf.`, "land", ich); return { t: `Die Autonomie von ${r} ist aufgehoben`, ok: 1 }; }
  if (a.name === "steuer") { const alt = x.steu || 0; x.steu = klemm(rund(a.wert), -8, 8); if (!x.steu) delete x.steu; return { t: `Steueraufschlag in ${r} von ${alt} auf ${x.steu || 0} Punkte`, ok: 1 }; }
  if (a.name === "abst") { const e = abstimmung(S, L, i); return { t: e.t.replace(/\.$/, ""), ok: 1 }; }
  if (a.name === "unabh") { const z = neuerStaat(S, L, i); if (!z) return nein(`Aus ${r} lässt sich gerade kein eigener Staat bilden`); S.bez[z] = 45; merke(S, z, "Du hast uns friedlich in die Unabhängigkeit entlassen", 30); chronik(S, `Aus ${r} wird mit deiner Zustimmung ein eigener Staat: ${LAND[z].name}.`, "dipl", z); return { t: `${gross(LAND[z].nom)} ${mz(z) ? "sind" : "ist"} jetzt ein eigener Staat`, ok: 1 }; }
  if (a.name === "kauf") { const P = gebietPreis(S, c, i); if (P.nein) return nein(`${r}: ${P.nein}`); S.w[c].gold = runde4(S.w[c].gold + k); uebertrage(S, L, i, ich); S.bez[c] = r1(klemm(S.bez[c] + 3, -100, 100)); merke(S, c, `Ihr habt den Kauf von ${r} fair bezahlt`, 6); chronik(S, `Du kaufst ${r} von ${dativ(c)} für ${fmtGeld(k)}.`, "dipl", c); return { t: `${r} für ${fmtGeld(k)} von ${dativ(c)} gekauft`, ok: 1 }; }
  if (a.name === "verkauf") { const g = verkaufPreis(S, a.mit, i); if (g < 1) return nein(`${gross(LAND[a.mit].nom)} ${mz(a.mit) ? "haben" : "hat"} kein Interesse an ${r}`); zahle(S, a.mit, ich, g); uebertrage(S, L, i, a.mit); gruppen(S, ich, { reg: -4, mil: -3, unt: 1 }); chronik(S, `Du verkaufst ${r} an ${akk(a.mit)} für ${fmtGeld(g)}.`, "dipl", a.mit); return { t: `${r} für ${fmtGeld(g)} an ${akk(a.mit)} verkauft`, ok: 1 }; }
  if (a.name === "tausch") { if (S.dipl[c] >= tauschP(S, a)) return nein(`${gross(LAND[c].nom)} ${mz(c) ? "lehnen" : "lehnt"} den Tausch ab`); uebertrage(S, L, i, ich); uebertrage(S, L, a.gegen, c); merke(S, c, "Wir haben Gebiete im Einvernehmen getauscht", 8); chronik(S, `Gebietstausch mit ${dativ(c)}: ${regName(a.gegen)} gegen ${r}.`, "dipl", c); return { t: `${regName(a.gegen)} gegen ${r} getauscht`, ok: 1 }; }
  if (a.name === "volk") { if ((S.dipl[c] + .37) % 1 >= volkP(S, i)) { S.bez[c] = r1(klemm(S.bez[c] - 9, -100, 100)); merke(S, c, `Du wolltest uns ${r} nehmen`, -6); return nein(`${gross(LAND[c].nom)} ${mz(c) ? "erlauben" : "erlaubt"} keine Abstimmung in ${r}`); } const e = abstimmung(S, L, i, ich); return { t: e.t.replace(/\.$/, ""), ok: e.ja ? 1 : 0 }; }
  if (a.name === "fusion") { if ((S.dipl[i] + .19) % 1 >= fusionP(S, ich, i)) { S.bez[i] = r1(klemm(S.bez[i] - 4, -100, 100)); return nein(`${gross(LAND[i].nom)} ${mz(i) ? "lehnen" : "lehnt"} einen Zusammenschluss ab, das Land will eigenständig bleiben`); } vereinige(S, L, ich, i); melde(S, L, `${gross(LAND[i].nom)} und ${LAND[ich].nom} schließen sich zu einem Staat zusammen.`, 3, "dipl", ich); return { t: `Vereinigt mit ${dativ(i)}`, ok: 1 }; }
  return nein("Das geht nicht");
}

// --- Jeder Monat ---
function regionenMonat(S, L, dt) {
  regionenStart(S); const ich = S.ich, m = mon(S), an = S.regeln.gebiete !== "staaten";
  S.rproj = S.rproj.filter(p => { if (S.b[p.i] !== ich) return false; const w = S.w[ich], st = w.deck.stahl ?? 1; p.f = +(p.f + dt / GEB[p.typ].d * (["bahn", "strom"].includes(p.typ) ? .5 + .5 * st : 1)).toFixed(4); if (p.f < .999) return true; GEB[p.typ].fn(rx(S, p.i), S, p.i); melde(S, L, `${GEB[p.typ].n} ${inReg(p.i)} abgeschlossen. ${GEB[p.typ].t}.`, 1, "proj", ich); return false; });
  for (const c in S.w) if (S.w[c].regio) S.w[c].regio = 0;
  for (const k in S.rx) { const x = S.rx[k], i = +k, c = S.b[i], w = S.w[c]; if (!w) continue; const s = x.steu || 0, z = x.auto ? -6 : s; if (z) w.regio = runde4((w.regio || 0) + regBip(S, i) * z / 1200); if (s || x.tf) { x.tf = +klemm((x.tf || 0) + (-s * .012 - (x.tf || 0)) * .06 * dt, -.12, .12).toFixed(4); if (!s && Math.abs(x.tf) < .001) delete x.tf; } if (x.soz) { x.soz = +(x.soz - .03 * dt).toFixed(2); if (x.soz <= 0) delete x.soz; } if (!Object.keys(x).length) delete S.rx[k]; }
  if (!an) return; const zahm = S.regeln.verlauf === "historisch" ? .45 : S.regeln.verlauf === "offen" ? 1.3 : 1, haupt = {}; for (const c in S.n) haupt[c] = 0; for (const c of S.b) haupt[c]++;
  for (let i = 0; i < REG.length; i++) {
    const c = S.b[i], n = S.n[c]; if (!n?.lebt || haupt[c] < 2 || LAND[c].haupt === i || kolonieUnfrei(S, i)) continue; const p = S.pol[c], w = S.w[c], x = S.rx[i] || {}, id = ident(S, i), alt = S.au[i] || 0;
    const d = (id - 46) / 46 + (47 - p.zufr) / 55 + (x.steu || 0) * .09 + (w.alo > 10 ? .15 : 0) + (p.stab < 35 ? .3 : 0) + (n.exil ? .6 : 0) + (p.e.auto > 75 ? .12 : 0) - (x.auto ? 1.3 : 0) - (x.soz || 0) * .03 - (alt > 70 ? .1 : 0) - .12; if (d <= 0 && !alt) continue;
    auPlus(S, i, d * dt * (d > 0 ? 3.4 : 1.8) * (.5 + Math.random()) * zahm); const neu = S.au[i] || 0; if (REG[i].o !== c || neu < 45) continue; const mein = c === ich;
    if (alt < 45 && neu >= 45 && (mein || MAECHTE.has(c))) melde(S, L, `${gross(inReg(i))} wächst der Wunsch nach Eigenständigkeit.${mein ? ` ${x.steu > 0 ? "Vor allem der Steueraufschlag ärgert die Menschen" : id > 55 ? "Viele fühlen sich zuerst ihrer Provinz verbunden" : "Die Unzufriedenheit mit der Regierung ist groß"}.` : ""}`, mein ? 3 : 0, mein ? "land" : "krise", c);
    if (mein) { if (neu >= 78 && !S.angebote.some(a => a.art === "region") && !(x.ruhe > m)) { const los = x.auto || neu >= 97; S.angebote.push({ id: ++S.pnr, art: "region", c: ich, i, form: los ? "abst" : "auto", bis: m + 3, t: los ? `${regName(i)} verlangt eine Volksabstimmung über die Unabhängigkeit. Lehnst du ab, gibt es Streiks und Proteste.` : `${regName(i)} fordert ein eigenes Parlament. Autonomie beruhigt die Lage, kostet aber einen Teil der Steuern.` }); melde(S, L, S.angebote[S.angebote.length - 1].t, 3, "land", ich); } }
    else if (neu >= 100 || neu > 88 && (p.stab < 25 || n.exil) && Math.random() < .3 * dt) {
      if (!x.auto && (p.e.reform + p.e.verh > 85 || Math.random() < .5)) { rx(S, i).auto = m + 1; auPlus(S, i, -50); melde(S, L, `${regName(i)} erhält Autonomie innerhalb von ${dativ(c)}.`, 1, "krise", c); }
      else if (S.neuL.filter(e => !RESERVE[e.c]).length < 10 && Math.random() < (p.form === "dem" || p.stab < 35 ? .5 : .12) * zahm) abstimmung(S, L, i); else { auPlus(S, i, -30); p.protest = Math.min(60, (p.protest || 0) + 8); melde(S, L, `Unruhen ${inReg(i)}: ${gross(LAND[c].nom)} ${mz(c) ? "schlagen" : "schlägt"} eine Bewegung für mehr Eigenständigkeit nieder.`, 1, "krise", c); } }
  }
  if (S.regeln.verlauf !== "historisch") weltGebiete(S, L, dt, m);
}
// Gebietsgeschäfte und Zusammenschlüsse der anderen, dazu Kaufangebote an dich
function weltGebiete(S, L, dt, m) {
  const v = 1, ich = S.ich, C = Object.keys(LAND).filter(c => c !== ich && S.n[c].lebt && !S.n[c].exil && !imKrieg(S, c));
  if (Math.random() < .05 * v * dt && C.length > 5) { const G = []; for (let i = 0; i < REG.length; i++) { const c = S.b[i]; if (C.includes(c) && c !== ich && !istKern(i, c) && LAND[c].haupt !== i && !kolonieUnfrei(S, i)) G.push(i); } const i = aus(G); if (i != null) { const c = S.b[i], K = C.filter(b => b !== c && vb(S, b, c) > 5 && nutzwert(S, i, b) * 1.6 > gebietWert(S, i, c) && S.w[b].gold > gebietWert(S, i, c) * 1.3).sort((a, b) => nutzwert(S, i, b) - nutzwert(S, i, a))[0]; if (K) { const g = Math.round(gebietWert(S, i, c)); zahle(S, K, c, g); uebertrage(S, L, i, K); vbPlus(S, K, c, 6); melde(S, L, `Gebietsabkommen: ${gross(LAND[K].nom)} ${mz(K) ? "kaufen" : "kauft"} ${regName(i)} von ${dativ(c)} für ${fmtGeld(g)}.`, 2, "dipl", K); } } }
  if (Math.random() < .02 * v * dt * (S.regeln.verlauf === "offen" ? 1.6 : 1)) { const P = []; for (const a of C) for (const b of C) if (a !== b && macht(S, a) > macht(S, b) && grenzt(S, a, b) && vb(S, a, b) > 60 && !(MAECHTE.has(b) && MAECHTE.has(a)) && kennzahlen(S, b).bip < kennzahlen(S, a).bip * .6 && kennzahlen(S, b).bip < 3500) { const p = fusionP(S, a, b); if (p > .15) P.push([p, a, b]); } P.sort((x, y) => y[0] - x[0]); if (P[0] && Math.random() < P[0][0]) { const [, a, b] = P[0]; vereinige(S, L, a, b); melde(S, L, `${gross(LAND[b].nom)} und ${LAND[a].nom} schließen sich zu einem Staat zusammen.`, 2, "dipl", a); } }
  if (S.angebote.length < 4 && Math.random() < .03 * v * dt) { const G = besitz(S, ich).filter(i => i !== LAND[ich].haupt && !kolonieUnfrei(S, i)), i = aus(G); if (i != null) { const K = C.filter(c => S.bez[c] > -10 && !S.embargo[c] && REG[i].nb.some(j => S.b[j] === c) && verkaufPreis(S, c, i) > S.pop[i] * wBasis().pk[i] * S.w[ich].prod * .6)[0]; if (K) { const g = verkaufPreis(S, K, i); S.angebote.push({ id: ++S.pnr, art: "gebiet", c: K, i, geld: g, bis: m + 2, t: `${gross(LAND[K].nom)} ${mz(K) ? "wollen" : "will"} dir ${regName(i)} für ${fmtGeld(g)} abkaufen. Für dich ist das Gebiet etwa ${fmtGeld(gebietWert(S, i, ich))} wert.` }); } } }
}
function regionNein(S, a) { const x = rx(S, a.i); x.ruhe = mon(S) + 6; auPlus(S, a.i, -6); gruppen(S, S.ich, { reg: -5, mit: -1 }); S.pol[S.ich].protest = Math.min(60, (S.pol[S.ich].protest || 0) + 10); x.tf = +klemm((x.tf || 0) - .04, -.12, .12).toFixed(4); S.n[S.ich].moral = klemm(S.n[S.ich].moral - 2, 5, 100); }
function antwortRegion(S, L, a, ja) {
  if (a.art === "gebiet") { if (!ja) return `${gross(LAND[a.c].nom)} ${mz(a.c) ? "nehmen" : "nimmt"} die Absage zur Kenntnis.`; if (S.b[a.i] !== S.ich || S.n[a.c].exil || !S.n[a.c].lebt) return "Das Angebot gilt nicht mehr."; zahle(S, a.c, S.ich, a.geld); uebertrage(S, L, a.i, a.c); S.bez[a.c] = r1(klemm(S.bez[a.c] + 6, -100, 100)); chronik(S, `Du verkaufst ${regName(a.i)} an ${akk(a.c)} für ${fmtGeld(a.geld)}.`, "dipl", a.c); return `${regName(a.i)} gehört jetzt zu ${dativ(a.c)}. Du erhältst ${fmtGeld(a.geld)}.`; }
  if (S.b[a.i] !== S.ich) return "Die Provinz gehört dir nicht mehr."; if (!ja) { regionNein(S, a); chronik(S, `Du lehnst die Forderung aus ${regName(a.i)} ab.`, "land", S.ich); return `${gross(inReg(a.i))} wird gestreikt und protestiert.`; }
  if (a.form === "auto") return fuehreGebiet(S, L, { name: "auto", ziel: a.i }, 0).t + "."; return abstimmung(S, L, a.i).t;
}

// --- Freitext ---
// Städte der Karte als Ortsangabe. Nur mit einem Ortswort davor („in Prag“, „greift Prag an“), damit „Essen“ oder „Split“ nichts Falsches auslösen. Gibt es den Namen mehrfach, zählt zuerst das eigene Land, dann die größere Stadt.
let STN = null; const STADT_DAZU = { koeln: "Essen", ruhrgebiet: "Essen", bonn: "Essen", aachen: "Essen", krakow: "Krakau", stettin: "Stettin" }, STADT_NEIN = new Set(["van", "bar", "split", "como", "david", "george", "salvador", "columbia", "natal", "essen", "halle"]);
const STADT_VOR = "(?:in|nach|bei|von|aus|um|auf|ueber|gegen|bis|ab|fuer|stadt|region|provinz|raum|und|oder|sowie|grossraum|(?:an)?greift|greife|erobert|erobere|besetzt|besetze|sichert|sichere|verteidigt|verteidige|haltet|bombardiert|bombardiere|befestigt|befestige|befreit|befreie|nehmt|raeumt|staerkt|verstaerkt|modernisiert|versorgt|entwickelt|erschliesst|gebt|gib|tretet|attackiert|stuermt|ueberfallt)";
function stadtNamen() {
  if (STN) return STN; STN = new Map(); const zu = (n, i, g) => { const l = STN.get(n) || STN.set(n, []).get(n); if (!l.some(x => x[0] === i)) l.push([i, g]); }, L = new Set(NAMEN.map(x => x[0])), R = new Set(REG.flatMap(r => [r.n, r.alt]).filter(Boolean).map(n => platt(n).trim()));
  MEER.orte.forEach((o, i) => { for (let k = 0; k < (o || []).length; k += 4) { const n = platt(o[k]).trim(); if (n.length > 2 && !R.has(n) && !L.has(n)) zu(n, i, o[k + 3]); } });
  for (const [n, r] of [["dortmund", "Westfalen"], ["shanghai", "Schanghai"], ["halle", "Sachsen-Anhalt"], ["calais", "Nordfrankreich"], ["duenkirchen", "Nordfrankreich"], ["dover", "London"], ["portsmouth", "Südwestengland"], ["suez", "Sueskanal"], ["suezkanal", "Sueskanal"], ["pearl harbor", "Hawaii"], ["verdun", "Lothringen"], ["dieppe", "Normandie"], ["cherbourg", "Normandie"], ["scapa flow", "Schottland"], ["utrecht", "Holland"], ["tallinn", "Estland"], ["wyborg", "Karelien"]]) { const i = REG.findIndex(x => x.n === r); if (i >= 0 && !STN.has(n) && !R.has(n)) zu(n, i, 2); }
  for (const n in STADT_DAZU) if (!STN.has(n) && !R.has(n)) for (const [i, g] of STN.get(platt(STADT_DAZU[n]).trim()) || []) zu(n, i, g); return STN;
}
function stadtOrte(S, t, o) {
  const N = stadtNamen(), W = t.trim().split(" "); let p = 0;
  for (let k = 0; k < W.length; k++) { const q = p; p += W[k].length + 1; if (!k) continue; const n = N.has(W[k] + " " + W[k + 1]) ? W[k] + " " + W[k + 1] : W[k], l = N.get(n); if (!l || !new RegExp(`^${STADT_VOR}$`).test(W[k - 1]) || STADT_NEIN.has(n) && !/^(in|nach|bei|aus|stadt)$/.test(W[k - 1])) continue; const i = [...l].sort((a, b) => (S.b[b[0]] === S.ich) - (S.b[a[0]] === S.ich) || b[1] - a[1])[0][0]; if (!o.some(x => x.i === i)) o.push({ i, p: q }); }
  return o;
}
let REGN = null; const regionAus = (S, text) => merk("ra" + text, () => regionAusR(S, text)).slice(), regionAusR = (S, text) => { REGN ??= REG.flatMap((r, i) => [r.n, r.alt].filter(Boolean).map(n => [platt(n).trim(), i])).sort((a, b) => b[0].length - a[0].length); let t = berichtige(platt(text)); const o = []; for (const [n, i] of REGN) { if (!t.includes(n.slice(0, 4))) continue; const p = t.indexOf(` ${n} `); if (p >= 0 && !o.some(x => x.i === i)) { o.push({ i, p }); t = t.slice(0, p + 1) + "#".repeat(n.length) + t.slice(p + 1 + n.length); } } return stadtOrte(S, t, o).sort((a, b) => a.p - b.p).map(x => x.i); };
function gebietAus(S, text) {
  const t = platt(text), ich = S.ich, R = regionAus(S, text), l = genannt(text).l.filter(c => c !== ich), mein = R.filter(i => S.b[i] === ich), fremd = R.filter(i => S.b[i] !== ich), A = (name, ziel, x = {}) => [{ art: "gebiet", name, ziel, ...x }];
  if (/zu einem (staat|land)|vereinig\w* (euch|uns|mit)|schliesst euch mit .* zusammen|zusammenschluss mit|fusion/.test(t) && l.length && !/ nationen/.test(t)) return l.filter(x => x !== S.ich).flatMap(x => A("fusion", x));
  if (/volksabstimmung|referendum|abstimm/.test(t)) { if (fremd.length && /beitritt|anschluss|zu uns|anschliess/.test(t)) return A("volk", fremd[0]); if (mein.length) return mein.slice(0, 2).flatMap(i => A("abst", i)); return []; }
  if (/ tausch/.test(t) && mein.length && fremd.length) return A("tausch", fremd[0], { gegen: mein[0] });
  if (/ (kauf|kauft|kaufen|erwerbt|erwerbe|abkauf\w*|kaufe)\b/.test(t) && !/verkauf/.test(t) && !rohAus(t).length) { const c = l.find(c => R.some(i => S.b[i] === c) || KOLONIE.includes(c) && !S.freiZ.includes(c)), i = fremd[0]; if (i != null && !/ (handel|waren|gueter|technik|lizenz)/.test(t)) return A("kauf", i); }
  if (/ verkauf\w*| tretet .* ab| abtret/.test(t) && mein.length && l.length && !rohAus(t).length) return A("verkauf", mein[0], { mit: l.find(c => !mein.some(i => LAND[c].haupt === i)) || l[0] });
  if (!mein.length) return []; const je = (name, x) => mein.slice(0, 3).flatMap(i => A(name, i, x));
  if (/steueraufschlag|regionale\w* steuer|steuernachlass|steuer\w* in /.test(t)) { const z = /(auf|um|von)?\s*([+−-]?)\s*(\d{1,2})\s*(punkt|prozent|%)/i.exec(text), nach = /nachlass|senk|weniger|runter/.test(t), i = mein[0], v = z ? +z[3] * (z[2] && z[2] !== "+" || /nachlass/.test(t) ? -1 : 1) : nach ? -3 : 3; return je("steuer", { wert: klemm(/ um /.test(t) && z ? (S.rx?.[i]?.steu || 0) + (nach ? -Math.abs(v) : v) : v, -8, 8) }); }
  if (/autonomie|selbstverwaltung|eigenes parlament|autonom/.test(t)) return je(/ heb\w*|aufheb|entzieh|nehmt|abschaff/.test(t) ? "autoweg" : "auto"); if (/eigenen staat|unabhaengig|loslass/.test(t)) return kolonieUnfrei(S, mein[0]) ? [{ art: "autonomie", ziel: REG[mein[0]].k }] : je("unabh");
  if (/schule|klinik|krankenhaus|sozial|wohnung/.test(t) && !/universit/.test(t)) return je("sozial"); if (/strom|energie|kraftwerk|elektri/.test(t)) return je("strom"); if (/landwirt|bauern|ernte|felder/.test(t)) return je("land"); if (/strasse|bahn|schiene|infrastruktur|verkehr|bruecke/.test(t)) return je("bahn"); if (/foerder|investier|wirtschaft|industrie|fabrik|betrieb/.test(t)) return je("foerder"); return [];
}
// Vorschläge zum Antippen: Regionen, in denen gerade am meisten zu tun ist
function regionenListe(S) {
  regionenStart(S); if (S.regeln.gebiete === "staaten") return []; const E = besitz(S, S.ich).map(i => regWerte(S, i)), o = [], neu = (name, i) => { const a = { art: "gebiet", name, ziel: i }; if (!gebSperre(S, a)) o.push({ t: gebText(S, name, i), n: `${regName(i)}: ${GEB[name].n}`, art: "gebiet", i: GEB[name].t }); };
  for (const x of [...E].sort((a, b) => b.au - a.au).slice(0, 3)) if (x.au > 30 && x.i !== LAND[S.ich].haupt) { neu("auto", x.i); neu("sozial", x.i); } for (const x of [...E].sort((a, b) => a.leben - b.leben).slice(0, 3)) { neu("sozial", x.i); neu("strom", x.i); neu("bahn", x.i); } for (const x of [...E].sort((a, b) => b.bip - a.bip).slice(0, 3)) { neu("foerder", x.i); neu("bahn", x.i); } for (const x of [...E].sort((a, b) => b.land * b.pop - a.land * a.pop).slice(0, 2)) neu("land", x.i);
  return [...new Map(o.map(x => [x.t, x])).values()];
}
const gebNutzen = (S, a, B) => { const i = a.ziel, X = a.name; if (typeof i !== "number") return [8, "Ein großer Schritt"]; const x = regWerte(S, i); return { foerder: [30 + (x.alo - 4) * 1.5 + (1 - Math.min(1.2, x.rel)) * 20, "Dort fehlt Arbeit"], bahn: [28 + (55 - x.infra) * .6, "Dort sind die Wege schlecht"], land: [22 + (B.satt < 1 ? 25 : 0), "Das sichert die Ernährung"], strom: [26 + (60 - x.ene) * .5, "Dort fehlt Strom"], sozial: [26 + (55 - x.zust) * .7 + x.au * .2, "Die Menschen dort fühlen sich vergessen"], auto: [x.au * .8, "Sonst droht der Bruch"], abst: [x.au > 85 ? 40 : 4, "Das Volk soll entscheiden"] }[X] || [12, "Das will gut überlegt sein"]; };

// --- Kartenansichten: Wert je Region, fünf Stufen einer Farbe. bez und stab sind zweiseitig ---
let ansichtRoh = "alle";
// Reihenfolge wie in der Auswahl. Die ersten 13 sind die Hauptansichten
const ANSICHT = { "": ["Politische Karte"], mil: ["Militärkarte"], infra: ["Infrastrukturkarte", x => x.infra, v => Math.round(v)], industrie: ["Industriekarte"], roh: ["Rohstoffkarte"], vers: ["Versorgungskarte"], handel: ["Handelskarte"], bez: ["Diplomatiekarte"], zufr: ["Zufriedenheitskarte"], dichte: ["Bevölkerungskarte", x => x.dichte, v => `${v < 10 ? v.toFixed(1).replace(".", ",") : Math.round(v)} je km²`], wetter: ["Wetterkarte"], bau: ["Bauprojektkarte"], aufk: ["Aufklärungskarte"],
  bund: ["Bündnisse"], wid: ["Besatzung und Widerstand"], bip: ["Wirtschaftskraft", x => x.kopf, v => `${Math.round(v)} $ je Kopf`], stab: ["Politische Stabilität"], leben: ["Lebensstandard", x => x.leben, v => Math.round(v)], luft: ["Lufthoheit"], see: ["Seekontrolle"] };
const STUFENFARBE = ["#e9e0c2", "#bccbb0", "#86aca2", "#4a8389", "#1e5563"], ZWEISEITIG = ["#b5432f", "#dc9a7e", "#ddd5bd", "#8fb0b8", "#33708a"], KEINWERT = "#d3cab0";
// Genaue Werte gibt es für eigene, verbündete und gut aufgeklärte Provinzen
const provKlar = (S, i) => S.b[i] === S.ich || S.regeln?.info === "voll" || verb(S, S.ich, S.b[i]) || kenntVon(S, S.b[i]) >= 58 || radarSieht(S, S.ich, i) || sichtStufe(S, i) >= 2 && kenntVon(S, S.b[i]) >= 40;
function ansichtDaten(S, art) {                                    // { farbe: i => Farbe, legende: [[Farbe, Text]] }
  const N = REG.length, V = new Array(N).fill(null), je = {}, land = f => { for (let i = 0; i < N; i++) { const c = S.b[i]; V[i] = je[c] ??= [f(c)]; V[i] = V[i][0]; } };
  if (art === "bez" || art === "stab") { const F = ZWEISEITIG, gr = art === "bez" ? [-40, -10, 15, 45] : [25, 40, 55, 70]; land(c => art === "stab" ? S.pol[c].stab : c === S.ich ? null : krieg(S, S.ich, c) ? -100 : S.bez[c]); const q = v => gr.filter(g => v >= g).length; return { farbe: i => V[i] == null ? "#f0b91c" : F[q(V[i])], legende: art === "bez" ? [["#f0b91c", "Du"], [F[0], "Feindlich"], [F[1], "Angespannt"], [F[2], "Neutral"], [F[3], "Gut"], [F[4], "Eng"]] : [[F[0], "Am Kippen"], [F[1], "Unsicher"], [F[2], "Mittel"], [F[3], "Stabil"], [F[4], "Sehr stabil"]] }; }
  if (art === "industrie") { const F = STUFENFARBE, W = i => provKlar(S, i) ? ["fabrik", "ruest", "fahrz", "flugw", "artw", "werft", "raff", "kraft", "mine"].reduce((s, k) => s + gebWirk(S, i, k), 0) : null, C = {}, v = i => C[i] === undefined ? C[i] = W(i) : C[i]; return { farbe: i => { const x = v(i); return x == null ? KEINWERT : F[[1, 4, 8, 13].filter(g => x >= g).length]; }, wert: i => { const x = v(i); return x == null ? "" : String(Math.round(x)); }, legende: [[F[0], "Keine Werke"], [F[1], "1 bis 3 Werksstufen"], [F[2], "4 bis 7"], [F[3], "8 bis 12"], [F[4], "Ab 13, Industriezentrum"], [KEINWERT, "Nicht bekannt"]] }; }
  if (art === "zufr") { const F = ZWEISEITIG, C = {}, v = i => C[i] ??= regWerte(S, i).zust; return { farbe: i => F[[30, 45, 60, 75].filter(g => v(i) >= g).length], wert: i => String(provKlar(S, i) ? Math.round(v(i)) : Math.round(v(i) / 10) * 10), legende: [[F[0], "Unter 30, Unruhen drohen"], [F[1], "Ab 30, unzufrieden"], [F[2], "Ab 45, gemischt"], [F[3], "Ab 60, zufrieden"], [F[4], "Ab 75, sehr zufrieden"]] }; }
  if (art === "wetter") { const F = { klar: "#e9dfb4", regen: "#8fb0b8", schlamm: "#a5845a", schnee: "#f4f6f4", frost: "#a9c4dc", hitze: "#e0a04c", monsun: "#3f7d86" }; return { farbe: i => F[wetter(S, i)], wert: i => WETTER[wetter(S, i)][0], legende: Object.entries(WETTER).map(([k, w]) => [F[k], w[1] < 1 ? `${w[0]}, Marsch ${Math.round((w[1] - 1) * 100)} %`.replace("-", "−") : w[0]]) }; }
  if (art === "bau") { const J = {}, D_ = {}; for (const q of S.ws || []) if (q.t === "geb" && q.i != null && provKlar(S, q.i)) (J[q.i] ??= []).push(q); for (let i = 0; i < N; i++) if (provKlar(S, i) && Object.values(S.gz?.[i] || {}).some(z => z.d > .05)) D_[i] = 1; const frei = i => S.b[i] === S.ich && bauPlaetze(S, i).frei > 0; return { farbe: i => J[i] ? J[i].some(q => q.q !== 0 && q.f > 0) ? "#3f7d49" : "#c9a227" : D_[i] ? "#b5432f" : frei(i) ? "#cfe0c0" : KEINWERT, wert: i => J[i] ? `${BAUT[J[i][0].k].n} ${Math.round(J[i][0].f * 100)} %${J[i].length > 1 ? ` +${J[i].length - 1}` : ""}` : D_[i] ? "beschädigt" : "", legende: [["#3f7d49", "Hier wird gebaut"], ["#c9a227", "Auftrag wartet"], ["#b5432f", "Beschädigt, nichts im Bau"], ["#cfe0c0", "Freie Bauplätze"], [KEINWERT, "Voll oder fremd"]] }; }
  if (art === "aufk") { const F = ["#5d5a52", "#b9a36a", "#6fa8b8", "#2f6f9f"], N_ = sichtNetz(S); return { farbe: i => F[N_[i]], wert: i => N_[i] === 1 && S.sicht?.[i] ? altZeit(S, S.sicht[i].d) : "", legende: [[F[3], "Eigenes Gebiet und Partner"], [F[2], "Aktuell aufgeklärt"], [F[1], "Veraltet, mit Alter der Meldung"], [F[0], "Unbekannt"]] }; }
  if (art === "wid") { const F = ZWEISEITIG, f = i => REG[i].o === S.b[i] ? KEINWERT : F[4 - [20, 35, 50, 70].filter(g => widerstand(S, i) >= g).length]; return { farbe: f, wert: i => REG[i].o === S.b[i] ? "" : String(Math.round(widerstand(S, i))), legende: [[F[4], "Unter 20, ruhig"], [F[3], "Ab 20"], [F[2], "Ab 35, Produktion leidet"], [F[1], "Ab 50, Sabotage"], [F[0], "Ab 70, offener Aufstand"], [KEINWERT, "Nicht besetzt"]] }; }
  if (art === "mil") { const F = STUFENFARBE, W = new Array(N).fill(0); for (const a of S.arm || []) if (!a.f && armSichtbar(S, a)) W[a.i] += armSchaetz(S, a).n; const f = i => W[i] >= 12 ? F[4] : W[i] >= 6 ? F[3] : W[i] >= 2.5 ? F[2] : W[i] > 0 ? F[1] : KEINWERT; return { farbe: f, legende: [[KEINWERT, "Nichts bekannt"], [F[1], "Bis 2 Einheiten"], [F[2], "3 bis 5"], [F[3], "6 bis 11"], [F[4], "Ab 12"]] }; }
  if (art === "vers") { const F = ZWEISEITIG, C = {}; const v = i => { const c = S.b[i]; if (c !== S.ich && !verb(S, S.ich, c)) return null; return C[i] ??= versorgung(S, c, i); }; return { farbe: i => { const x = v(i); return x == null ? KEINWERT : F[[45, 60, 75, 90].filter(g => x >= g).length]; }, legende: [[F[0], "Unter 45, Truppen hungern"], [F[1], "Ab 45"], [F[2], "Ab 60"], [F[3], "Ab 75"], [F[4], "Ab 90, voll versorgt"], [KEINWERT, "Fremdes Gebiet"], ["#2e8b4a", "Versorgungslinie läuft"], ["#e0a21b", "Linie fast voll"], ["#d2321a", "Linie überlastet"]], wert: i => { const x = v(i); return x == null ? "" : String(Math.round(Math.min(100, x))); } }; }
  if (art === "luft" || art === "see") { const F = ZWEISEITIG, C = {}, q = i => C[i] === undefined ? C[i] = art === "luft" ? luftHoheit(S, i) : REG[i].c ? seeKontrolle(S, S.ich, seeZone(i)).q : -1 : C[i]; return { farbe: i => { const x = q(i); return x === -1 || x == null ? KEINWERT : F[[.25, .42, .58, .75].filter(g => x >= g).length]; }, legende: [[F[4], art === "luft" ? "Eigene Lufthoheit" : "Wir beherrschen die See"], [F[3], "Vorteil für uns"], [F[2], "Umkämpft"], [F[1], "Vorteil für den Gegner"], [F[0], art === "luft" ? "Feindliche Lufthoheit" : "Der Gegner beherrscht die See"], [KEINWERT, art === "luft" ? "Keine Flieger" : "Keine Kriegsschiffe oder Binnenland"]] }; }
  if (art === "handel") { const w = S.w[S.ich], P = {}; for (const c in LAND) P[c] = (w.partner[c] || 0) + (S.w[c]?.partner?.[S.ich] || 0); for (const l of S.liefer) if (l.von === S.ich) P[l.an] += 1e-6; else if (l.an === S.ich) P[l.von] += 1e-6; const M = Math.max(1e-6, ...Object.values(P)), F = STUFENFARBE, f = c => c === S.ich ? "#f0b91c" : S.embargo[c] || krieg(S, S.ich, c) ? "#b5432f" : P[c] > M * .4 ? F[4] : P[c] > M * .1 ? F[3] : P[c] > 0 ? F[2] : S.handel[c] ? F[1] : KEINWERT; return { farbe: i => f(S.b[i]), legende: [["#f0b91c", "Du"], [F[4], "Wichtigste Partner"], [F[3], "Viel Handel"], [F[2], "Etwas Handel"], [F[1], "Nur Abkommen"], [KEINWERT, "Kein Handel"], ["#b5432f", "Embargo oder Krieg"], ["#ffe27a", "Handelsweg, sicher"], ["#ff5a36", "Handelsweg, bedroht"]] }; }
  let F = STUFENFARBE, name;
  if (art === "roh") { const f = wBasis().f, K = RK.filter(k => k !== "nahrung" && k !== "uran" && k !== "holz" && k !== "stahl"), L = ansichtRoh === "alle" ? K : [ansichtRoh]; for (let i = 0; i < N; i++) { let s = 0; for (const k of L) s += (f[k][i] + (S.fund || []).filter(q => q.i === i && q.k === k).reduce((a, q) => a + q.q, 0)) * ROH[k][2]; V[i] = s > 0 ? s : null; } name = v => fmtGeld(v) + " im Jahr"; }
  else { const [, f, n] = ANSICHT[art]; for (let i = 0; i < N; i++) V[i] = S.w[S.b[i]] ? f(regWerte(S, i)) : null; name = n; }
  const s = V.filter(v => v != null).sort((a, b) => a - b), gr = [.2, .4, .6, .8].map(q => s[Math.floor(s.length * q)] ?? 0), q = v => gr.filter(g => v >= g).length; return { farbe: i => V[i] == null ? KEINWERT : F[q(V[i])], wert: i => V[i] == null ? "" : art === "roh" ? RK.filter(k => k !== "nahrung" && k !== "uran" && (ansichtRoh === "alle" || k === ansichtRoh) && regWerte(S, i).roh.some(r => r[0] === k)).slice(0, 3).map(k => ROH[k][0]).join(", ") : String(name(V[i])), legende: [...(art === "roh" ? [[KEINWERT, "Nichts bekannt"]] : []), [F[0], `unter ${name(gr[0])}`], ...[1, 2, 3, 4].map(j => [F[j], `ab ${name(gr[j - 1])}`])] };
}
