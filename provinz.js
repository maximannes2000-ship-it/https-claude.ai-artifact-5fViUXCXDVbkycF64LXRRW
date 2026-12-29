// Provinzwirtschaft: Bauplätze und Gebäude je Region, dazu die Produktionswarteschlangen für Gebäude, Einheiten und Industriegüter.
// S.geb[i]: { fabrik: 2, …, L: Unterhalt im Jahr } zählt nur, was im Spiel gebaut wurde. Der Bestand von 1939 (gebStart) steckt schon in der Wirtschaft.
// S.gx[i]: daraus berechnete Wirkung { f, agr, roh, inf, ene, str }. S.ws: Warteschlange aller Länder in Reihenfolge. S.gut[c]: Vorrat an Industriegütern in Monaten.
// Alle Länder bauen nach denselben Regeln, Kosten, Plätzen und Voraussetzungen.
const BAUT = {
  fabrik: { n: "Zivilindustrie", e: "Zivilindustrie", kat: "wirtschaft", k: .0495, d: 1.5, u: .03, stahl: .16, str: 1, t: "Wirtschaftskraft der Provinz +6 %, mehr Industrie und Baukapazität", re: /(fabrik(en)?|werkshallen?|zivilindustrie|industrieanlagen?)/ },
  ruest: { n: "Rüstungsindustrie", e: "Rüstungsindustrie", kat: "verteidigung", k: .05, d: 2, u: .05, stahl: .2, str: 1.5, t: "Alle Einheiten des Landes entstehen 4 % schneller", re: /(ruestungsindustrie|ruestungswerke?|ruestungsfabrik(en)?|waffenfabrik(en)?|munitionsfabrik(en)?)/ },
  fahrz: { n: "Panzerwerk", e: "ein Panzerwerk", kat: "verteidigung", k: .05, d: 2, u: .05, stahl: .2, str: 1.5, t: "Ein Platz mehr für Panzer und mechanisierte Truppen, dort 5 % schneller", re: /(fahrzeugfabrik(en)?|fahrzeugwerke?|panzerwerke?|panzerfabrik(en)?|autofabrik(en)?)/ },
  artw: { n: "Artilleriewerk", e: "ein Artilleriewerk", kat: "verteidigung", k: .045, d: 1.75, u: .05, stahl: .2, str: 1.5, t: "Ein Platz mehr für Artillerie, Panzerabwehr und Flugabwehr, dort 5 % schneller", re: /(artilleriewerke?|artilleriefabrik(en)?|geschuetzfabrik(en)?|geschuetzwerke?)/ },
  flugw: { n: "Flugzeugwerk", e: "ein Flugzeugwerk", kat: "verteidigung", k: .055, d: 2.25, u: .05, stahl: .15, str: 1.5, t: "Ein Platz mehr für Flugzeuge, dort 5 % schneller", re: /(flugzeugwerke?|flugzeugfabrik(en)?)/ },
  werft: { n: "Werft", e: "eine Werft", kat: "verteidigung", k: .06, d: 2.5, u: .05, stahl: .25, str: 1, t: "Ein Platz mehr für Kriegsschiffe und Reparaturen. Ab Stufe 2 auch Schlachtschiffe und Träger", re: /(marinewerft(en)?|kriegswerft(en)?|werft(en)?)/ },
  kaserne: { n: "Kaserne", e: "eine Kaserne", kat: "verteidigung", k: .02, d: 1, u: .08, stahl: .08, str: 0, t: "Ein Platz mehr für Infanterie, motorisierte Truppen und Aufklärung, Verteidigung der Provinz +8 %, neue Einheiten sind erfahrener", re: /(kasernen?|garnison(en)?)/ },
  strasse: { n: "Straßennetz", e: "ein Straßennetz", kat: "infra", k: .02, d: 1, u: .04, stahl: .06, str: 0, t: "Truppen kommen in der Provinz 8 % schneller voran, Infrastruktur +3", re: /(strassennetze?|landstrassen?|fernstrassen?|strassen(?! und (schienen|bahnen)))/ },
  knoten: { n: "Eisenbahn", e: "eine Eisenbahn", kat: "infra", k: .035, d: 1.75, u: .04, stahl: .2, str: 0, t: "Infrastruktur +6, mehr Nachschub, schnellere Transporte und ein Bauplatz mehr", re: /(verkehrsknoten|eisenbahnknoten|eisenbahnnetze?|eisenbahn(en)?|bahnstrecken?|gueterbahnhoefe?|gueterbahnhof|bahnhoefe?|bahnhof)/ },
  bruecke: { n: "Brücken", e: "Brücken", kat: "infra", k: .012, d: 0.75, u: .03, stahl: .16, str: 0, t: "Der Fluss bremst Truppen und Nachschub weniger", re: /(bruecken?)/ },
  hafen: { n: "Marinehafen", e: "einen Marinehafen", kat: "infra", k: .035, d: 2, u: .035, stahl: .15, str: 0, t: "Wirtschaftskraft +2 %, mehr Laderaum, Nachschub über See", re: /(marinehafen|marinehaefen|hafenanlagen?|kaianlagen?|hafen|haefen)/ },
  flugpl: { n: "Flugplatz", e: "einen Flugplatz", kat: "verteidigung", k: .025, d: 1.25, u: .06, stahl: .1, str: 0, t: "Flieger wirken in der Nähe stärker, Nachschub kommt auch aus der Luft", re: /(flugpl(a|ae)tze?|flughaefen|flughafen|luftwaffenst(ue|ue)tzpunkte?)/ },
  kraft: { n: "Kraftwerk", e: "ein Kraftwerk", kat: "infra", k: .04, d: 2.25, u: .035, stahl: .12, str: -2.5, t: "Strom für 2,5 weitere Betriebe, Energieversorgung +10", re: /(kraftwerke?|elektrizitaetswerke?)/ },
  raff: { n: "Raffinerie", e: "eine Raffinerie", kat: "wirtschaft", k: .045, d: 2, u: .035, stahl: .16, str: .5, t: "Aus jeder Tonne Öl wird mehr Treibstoff, das Land braucht 2 % weniger Öl", re: /(raffinerien?|oelraffinerien?|hydrierwerke?)/ },
  mine: { n: "Bergwerk", e: "ein Bergwerk", kat: "wirtschaft", k: .04, d: 2, u: .035, stahl: .14, str: .5, t: "Rohstoffe aus der Provinz +12 %", re: /(bergwerke?|minen?|zechen?|foerdertuerme?|bohrtuerme?)/ },
  hof: { n: "Landwirtschaft", e: "landwirtschaftliche Betriebe", kat: "wirtschaft", k: .022, d: 1.25, u: .03, stahl: .05, str: 0, t: "Lebensmittel aus der Provinz +10 %", re: /(landwirtschaftliche betriebe|agrarbetriebe?|gutshoefe?|gutshof|musterhoefe?|bauernhoefe?)/ },
  lager: { n: "Versorgungslager", e: "ein Versorgungslager", kat: "infra", k: .02, d: 1, u: .04, stahl: .08, str: 0, t: "Truppen in der Provinz und nebenan bleiben besser versorgt, weniger Ernte verdirbt", re: /(versorgungslager|lagerh(ae|a)us(er)?|lagerhaeuser|depots?|vorratslager)/ },
  schule: { n: "Berufsschule", e: "eine Berufsschule", kat: "gesellschaft", k: .02, d: 1.5, u: .1, stahl: .03, str: 0, t: "Bildet jeden Monat Facharbeiter und Ingenieure aus, Betriebe dort leisten mehr", re: /(berufsschulen?|fachschulen?|lehrwerkstaetten?|lehrwerkstatt)/ },
  uni: { n: "Universität", e: "eine Universität", kat: "forschung", k: .035, d: 2.5, u: .12, stahl: .03, str: 0, t: "Bildet Akademiker aus und beschleunigt die Forschung des Landes", re: /(universitaeten|universitaet|hochschulen?)/ },
  forsch: { n: "Forschungszentrum", e: "ein Forschungszentrum", kat: "forschung", k: .04, d: 2, u: .14, stahl: .05, str: .5, t: "Laufende Forschung kommt 5 % schneller voran, zwei Stufen im Land bringen einen Forschungsplatz", re: /(forschungszentr(um|en)|forschungsinstitute?|forschungsanlagen?|laboratorien|labore?)/ },
  klinik: { n: "Krankenhaus", e: "ein Krankenhaus", kat: "gesellschaft", k: .022, d: 1.5, u: .1, stahl: .04, str: 0, t: "Die Menschen sind zufriedener, angeschlagene Verbände erholen sich schneller", re: /(krankenhaeuser|krankenhaus|kliniken|klinik|lazarette?)/ },
  bunker: { n: "Befestigungsanlage", e: "eine Befestigungsanlage", kat: "verteidigung", k: .03, d: 1.5, u: .03, stahl: .22, str: 0, t: "Verteidigung der Provinz +15 %", re: /(befestigungsanlagen?|festungswerke?|bunker(anlagen?|linie)?|festung(en)?)/ },
  flak: { n: "Flugabwehrstellung", e: "eine Flugabwehrstellung", kat: "verteidigung", k: .015, d: 0.75, u: .05, stahl: .18, str: 0, t: "Luftangriffe richten 15 % weniger Schaden an, feindliche Flieger wirken hier schwächer", re: /(flugabwehrstellung(en)?|flakstellung(en)?|flaktuerme?)/ },
  radar: { n: "Radarstation", e: "eine Radarstation", kat: "verteidigung", k: .02, d: 1.25, u: .1, stahl: .06, str: .5, t: "Zeigt fremde Verbände im Umkreis und warnt vor Luftangriffen", re: /(radarstation(en)?|radaranlagen?|funkmessstation(en)?)/ },
}, BK = Object.keys(BAUT), STMAX = 5;
const PLURAL = Object.fromEntries(BK.map(k => [k, "Stufen " + BAUT[k].n]));
const GEBGRUPPE = { "Wirtschaft": ["fabrik", "mine", "raff"], "Infrastruktur": ["knoten", "strasse", "bruecke", "flugpl"], "Militär": ["kaserne", "ruest", "fahrz", "artw", "flugw", "werft", "bunker", "flak", "radar"], "Versorgung": ["kraft", "hof", "lager", "hafen"], "Gesellschaft": ["schule", "uni", "forsch", "klinik"] };
// Industriegüter: eine Einheit ist der Bedarf des ganzen Landes für einen Monat. k: Kosten als Anteil der Jahreswirtschaft, res: Rohstoffe je Monatsbedarf (Anteil am Monatsbedarf des Landes)
const GUT = {
  masch: { n: "Werkzeugmaschinen", k: .0009, res: { stahl: .05, wolfram: .06 }, t: "Baustellen und Fertigung laufen 15 % schneller, solange der Vorrat reicht", wann: "nur wenn gebaut wird", re: /(werkzeug)?maschinen/ },
  kons: { n: "Konsumgüter", k: .0011, res: { baumwolle: .08, holz: .03 }, t: "Die Menschen sind jeden Monat etwas zufriedener", wann: "jeden Monat", re: /konsumgueter|haushaltsgueter|kleidung|haushaltswaren/ },
  waff: { n: "Kriegsmaterial", k: .0008, res: { stahl: .05, kupfer: .05 }, t: "Kampfkraft +8 %, Modernisierung geht doppelt so schnell", wann: "nur im Krieg und beim Umrüsten", re: /kriegsmaterial|waffen und munition|munition|waffen/ },
  lkw: { n: "Lastwagen", k: .0007, res: { stahl: .04, kautschuk: .06 }, t: "Versorgung der Truppen +12 Punkte", wann: "nur im Krieg", re: /lastwagen|lkws?|lastkraftwagen/ }
}, GK_ = Object.keys(GUT), GUTMAX = 24;

// --- Bestand, Plätze, Strom ---
// Beim Teilen einer Provinz blieb die große Industrie am stärksten Ort: dort zählt das Gewicht der ganzen früheren Provinz
let gebMemo = null, hgMemo = null;
const hauptGewicht = j => { if (!hgMemo) { const F = {}; REG.forEach((r, i) => (F[stamm(i)] ??= []).push(i)); hgMemo = REG.map(r => r.v); for (const s in F) if (F[s].length > 1) { const b = F[s].reduce((a, i) => REG[i].v > REG[a].v ? i : a, +s); hgMemo[b] = +F[s].reduce((a, i) => a + REG[i].v, 0).toFixed(2); } } return hgMemo[j]; };
const gebStart = (i, k) => { gebMemo ??= REG.map((r0, j) => { const r = { ...r0, v: hauptGewicht(j) }, B = wBasis(), pop = B.pop[j], roh = RK.filter(q => !["nahrung", "uran", "holz"].includes(q) && B.f[q][j] > 0).length, fa = klemm(Math.round(r.v / 2.4 + Math.log2(1 + pop) * .25), 0, 4), st = dichteStart(j); return { fabrik: fa, hof: klemm(Math.round(B.f.nahrung[j] / Math.max(.02, pop * .25) + Math.log2(1 + pop) * .2 - .4), 0, 3), mine: Math.min(3, roh), kraft: Math.ceil(fa / 2), knoten: klemm(Math.round(st + r.v / 6), 0, 3), hafen: r.c ? r.v >= 3 ? 2 : 1 : 0, schule: klemm(Math.round(fa / 2), 0, 2), ruest: r.v >= 4 ? 1 : 0, fahrz: r.v >= 5 ? 1 : 0, flugw: r.v >= 5 ? 1 : 0, werft: r.c && r.v >= 3 ? r.v >= 6 ? 2 : 1 : 0, flugpl: r.v >= 5 ? 2 : r0.v >= 1.3 || HAUPTORTE().has(j) || FLUGORTE.has(r.n) ? 1 : 0, lager: r.v >= 4 ? 1 : 0, klinik: klemm(Math.round(Math.log2(1 + pop) * .5 - .4), 0, 2), uni: r.v >= 5 ? 1 : 0, kaserne: r.v >= 2 ? 1 : 0, bunker: 0, artw: r.v >= 4 ? 1 : 0, strasse: klemm(Math.round(st + r.v / 8), 0, 3), bruecke: FLUSS[r.n] ? st > 1 || r.v >= 4 ? 2 : 1 : 0, raff: B.f.oel[j] > 0 || r.v >= 5 ? 1 : 0, forsch: 0, flak: 0, radar: 0 }; }); return gebMemo[i][k]; };
const HAUPTORTE = () => new Set(Object.keys(LAND).map(c => LAND[c].haupt)), FLUGORTE = new Set("Hawaii|Alaska|Island|Kreta|Zypern|Sizilien|Sardinien|Tripolitanien|Kyrenaika|Aden|Singapur|Alexandria|Natal|Senegal|Pernambuco|Azoren|Kanaren|Midway|Darwin|Neuguinea|Neubritannien|Formosa|Hainan|Port Sudan|Eritrea|Somalia|Kenia|Leopoldville|Neufundland|Grönland|Norrland|Narvik|Murmansk|Lappland|Masuren|Königsberg|Hinterpommern|Wilna|Lublin|Tarnopol|Krim|Ostanatolien|Teheran|Belutschistan|Wladiwostok|Tschita|Karafuto|Kunming|Lanzhou|Xinjiang|Fidschi|Salomonen|Samoa|Marokko|Tunesien|Korsika|Apulien|Stavanger|Trondheim".split("|"));
const dichteStart = j => Math.tanh(wBasis().pop[j] * 1e6 / Math.max(1, REG[j].a * 100) / 90) * 2;
// S.geb zählt Stufen seit Spielbeginn, nach einem Rückbau auch negativ. S.gz[i][k]: { d: Schaden 0 bis 1, aus: stillgelegt }.
// gebStufe: gebaute Stufen. gebWirk: davon arbeiten gerade. gebNeu: Unterschied zum Bestand von 1939, der schon in der Wirtschaft steckt
const gebRoh = (S, i, k) => S.geb?.[i]?.[k] || 0, gebStufe = (S, i, k) => klemm(gebStart(i, k) + gebRoh(S, i, k), 0, STMAX);
const gebWirk = (S, i, k) => { const z = S.gz?.[i]?.[k], s = gebStufe(S, i, k); return z ? z.aus ? 0 : s * (1 - (z.d || 0)) : s; }, gebNeu = (S, i, k) => S.gz?.[i]?.[k] ? gebWirk(S, i, k) - gebStart(i, k) : gebRoh(S, i, k);
const gebOrte = S => S.gz ? new Set([...Object.keys(S.geb || {}), ...Object.keys(S.gz)]) : Object.keys(S.geb || {});
const imBau = (S, i, k) => (S.ws || []).filter(q => q.t === "geb" && !q.rep && q.i === i && (!k || q.k === k)).reduce((s, q) => s + 1, 0);
function bauPlaetze(S, i) {                                           // Bauplätze: Bestand, freies Land, dazu mehr bei guter Anbindung
  const alt = BK.reduce((s, k) => s + gebStart(i, k), 0), ges = alt + 6 + Math.min(4, Math.round(Math.log2(1 + wBasis().pop[i]))) + Math.min(3, Math.max(0, gebRoh(S, i, "knoten"))) + ((S.rx?.[i]?.inf || 0) >= 20 ? 1 : 0), belegt = BK.reduce((s, k) => s + gebStufe(S, i, k), 0);
  return { ges, belegt, bau: imBau(S, i), frei: ges - belegt - imBau(S, i) };
}
function stromVon(S, i) { const G = S.geb?.[i]; if (!G && !S.gz?.[i]) return { da: 2, weg: 0, q: 1 }; let da = 2, weg = 0; for (const k of BK) { const n = gebNeu(S, i, k), s = BAUT[k].str * n; if (s < 0) da -= s * lageGut(i, k) * (spezIst(S, i, "energie") ? 1.3 : 1); else weg += s; } for (const j of REG[i].nb) if (S.b[j] === S.b[i] && S.geb[j]?.kraft >= SPEZAB && spezIst(S, j, "energie")) da += 1.5; return { da, weg: Math.max(0, weg), q: weg <= da ? 1 : da > 0 && weg > 0 ? klemm(da / weg, .3, 1) : klemm(1 + (da - Math.max(0, weg)) * .1, .3, 1) }; }
// Wirkung der neuen Gebäude einer Region. Fabriken brauchen Strom und profitieren von Verkehr, Schulen und Bergwerken vor Ort
function gebRechne(S, i) {
  const G = S.geb?.[i]; if (S.gz?.[i]) gzPutz(S, i); if (!S.gz?.[i] && (!G || !BK.some(k => G[k]))) { if (S.gx) delete S.gx[i]; if (G) delete S.geb[i]; return; }
  const n = k => gebNeu(S, i, k), verl = k => n(k) < 0 ? n(k) / Math.max(1, gebStart(i, k)) : 0, w = S.w[S.b[i]], st = stromVon(S, i).q, zus = 1 + Math.min(.4, n("knoten") * .08 + n("schule") * .06 + (gebStufe(S, i, "mine") >= 2 ? .05 : 0)), kohle = n("kraft") ? .6 + .4 * Math.max(w?.deck.kohle ?? 1, w?.deck.gas ?? 1) : 1;
  (S.gx ??= {})[i] = { f: +((n("fabrik") < 0 ? verl("fabrik") * .5 : n("fabrik") * .06 * lageGut(i, "fabrik") * (spezIst(S, i, "industrie") ? 1.15 : 1) * st * kohle * zus) - (st < 1 && stromVon(S, i).da <= 0 ? (1 - st) * .3 : 0) + n("knoten") * .01 + n("hafen") * .02 * lageGut(i, "hafen") + n("kraft") * .005).toFixed(4), agr: +((n("hof") < 0 ? verl("hof") * .5 : n("hof") * .1 * lageGut(i, "hof")) + n("lager") * .02 + (spezIst(S, i, "agrar") ? .12 : 0)).toFixed(3), roh: +((n("mine") < 0 ? verl("mine") * .8 : n("mine") * .12 * (.6 + .4 * st)) + (spezIst(S, i, "bergbau") ? .12 : 0)).toFixed(4), inf: r1(n("strasse") * 3 + n("knoten") * 6 * lageGut(i, "knoten") + (spezIst(S, i, "verkehr") ? 8 : 0)), ene: n("kraft") * 10, str: st };
}
const gxVon = (S, i, k) => S.gx?.[i]?.[k] || 0;
const gebSumme = (S, c, k) => { let s = 0; for (const i of gebOrte(S)) if (S.b[i] === c) s += gebNeu(S, +i, k); return s; };
const wehrBau = (S, i) => 1 + gebNeu(S, i, "bunker") * .15 * lageGut(i, "bunker") + gebNeu(S, i, "kaserne") * .08;

// --- Kosten, Voraussetzungen, Dauer ---
const bautKosten = (S, i, k) => +Math.max(.05, roheBip(S, i) * S.w[S.b[i]].prod * BAUT[k].k * (1 + .15 * (gebStufe(S, i, k) + imBau(S, i, k)))).toPrecision(2);
function bautSperre(S, i, k, n = 1) {
  const B = BAUT[k]; if (!B) return "Dieses Gebäude gibt es nicht"; if (REG[i] == null) return "Unbekannte Provinz"; const s = gebStufe(S, i, k) + imBau(S, i, k), P = bauPlaetze(S, i), hat = q => gebStufe(S, i, q) + imBau(S, i, q);
  if (s >= STMAX) return `Höchste Ausbaustufe erreicht`; if (s >= Math.max(eignStufe(i, k), gebStart(i, k))) return `Für mehr als Stufe ${eignStufe(i, k)} ist die Lage zu schlecht: ${GART[gelArt(i)][0]}`; if (P.frei < 1) return "Kein Bauplatz frei. Eine Eisenbahn schafft neuen Platz"; if (P.frei < n && k !== "knoten") return `Nur noch ${P.frei} ${P.frei === 1 ? "Bauplatz" : "Bauplätze"} frei`;
  { const T = bautTech(S, S.b[i], k, s + n); if (T) return T; } if (k === "hafen" && !REG[i].c) return "Hier gibt es keine Küste"; if (k === "mine" && !rohHier(S, i).length) return "Hier sind keine Rohstoffe bekannt";
  if (k === "bruecke" && !FLUSS[REG[i].n]) return "Hier fließt kein großer Fluss"; if (["ruest", "fahrz", "artw", "flugw"].includes(k) && hat("fabrik") < 2) return "Braucht Zivilindustrie der Stufe 2"; if (k === "fahrz" && hat("knoten") < 1) return "Braucht eine Eisenbahn"; if (k === "raff" && !REG[i].c && hat("knoten") < 1) return "Braucht eine Eisenbahn oder eine Küste für den Öltransport"; if (k === "forsch" && hat("uni") < 1) return "Braucht zuerst eine Universität"; if (k === "radar" && !S.w[S.b[i]].ms?.includes("funk") && gebStart(i, "radar") < 1) return `Muss erst erforscht werden: ${techM("funk")[4]}`; if (k === "werft" && !REG[i].c) return "Hier gibt es keine Küste"; if (k === "werft" && hat("hafen") < 1) return "Braucht zuerst einen Marinehafen"; if (k === "uni" && wBasis().pop[i] < .8) return "Hier leben zu wenige Menschen für eine Universität"; if (k === "uni" && hat("schule") < 1) return "Braucht zuerst eine Berufsschule"; if (k === "fabrik" && s >= 2 && hat("knoten") < 1) return "Ab Stufe 3 braucht es eine Eisenbahn"; if (k === "fabrik" && s >= 3 && hat("schule") < 1) return "Ab Stufe 4 braucht es eine Berufsschule"; if (k === "kraft" && s >= 3 && S.w[S.b[i]].t.ene < 1.5) return "Ab Stufe 4 fehlt Forschung bei Energie (1,5)"; if (k === "bunker" && hat("kaserne") < 1) return "Braucht zuerst eine Kaserne";
  return "";
}
const rohHier = (S, i) => RK.filter(k => !["nahrung", "holz"].includes(k) && (k !== "uran" || uranZeit(S)) && (wBasis().f[k][i] > 0 || (S.fund || []).some(f => f.i === i && f.k === k)));
// Was fehlt noch, damit das Gebäude voll wirkt? Hinweis, kein Verbot
// Nebenan steht ein überlegener Feind: Betriebe wären hier wahrscheinlich bald verloren. Der Spieler wird nur vor Truppen gewarnt, die er sieht
const WEHRBAU = new Set(["strasse", "bruecke", "bunker", "kaserne", "flak", "flugpl", "lager", "radar", "klinik"]);
function verlustNah(S, i) {
  const c = S.b[i], F = new Set(REG[i].nb.filter(j => S.b[j] && S.b[j] !== c && krieg(S, c, S.b[j]) && !S.n[S.b[j]].exil)); if (!F.size || !S.arm) return false; const nah = new Set([i, ...REG[i].nb]); let wir = 0, die = 0;
  for (const a of S.arm) if (!a.f && !a.l) { if (F.has(a.i) && krieg(S, c, a.c) && (c !== S.ich || armSichtbar(S, a))) die += armKraft(S, a); else if (nah.has(a.i) && (a.c === c || verb(S, a.c, c))) wir += armKraft(S, a); } return die > wir * 1.3;
}
function bautHinweis(S, i, k) {
  const B = BAUT[k], gefahr = !WEHRBAU.has(k) && verlustNah(S, i) ? "Nebenan steht wohl ein überlegener Feind, der Bau könnte verloren gehen" : "";
  if (B.str <= 0) return gefahr;
  const s = stromVon(S, i), bau = (S.ws || []).filter(q => q.t === "geb" && q.i === i), da = s.da + bau.filter(q => q.k === "kraft").length * 2.5, weg = s.weg + bau.reduce((x, q) => x + Math.max(0, BAUT[q.k].str), 0) + B.str;
  if (weg <= da) return gefahr;
  const anteil = Math.round(klemm(da / weg, .3, 1) * 100);
  return gefahr ? `${gefahr}. Ohne neues Kraftwerk reicht der Strom nur für ${anteil} % der Leistung`
    : `Ohne neues Kraftwerk fehlt Strom, die Betriebe dort laufen dann nur zu ${anteil} %`;
}
const wsTempo = (S, c) => bauTempo(S, c) * (1 + eigen(S, c, "bau")) * ((S.gut?.[c]?.masch || 0) > 0 ? 1.15 : 1);
const wsLinien = (S, c) => { const ind = Math.max(0, industrie(S, c)); return { geb: 2 + Math.min(4, Math.floor(ind / 14)),  gut: 1 + Math.min(2, Math.floor(ind / 30)) + Math.min(2, Math.floor(gebSumme(S, c, "fabrik") / 6)) }; };
const gutKosten = (S, c, k, n = 1) => +(S.w[c].bip0 * S.w[c].prod * GUT[k].k * n).toPrecision(3);
const WSART = { geb: "Baustellen", ein: "Rüstung", gut: "Industriegüter", mod: "Rüstung" };
const wsName = q => q.t === "geb" ? `${q.rep ? "Reparatur: " : ""}${BAUT[q.k].n} ${inReg(q.i)}` : q.t === "gut" ? `${GUT[q.k].n} für ${monatsZahl(q.n)}` : q.t === "mod" ? `${TYP[q.k].n} modernisieren${q.u ? ` (${ehWort(q.n)})` : ""}` : `${q.n} × ${TYP[q.k].n}`;
const wsOrt = q => q.i != null ? REG[q.i].n : "";
const wsBahn = q => q.t === "mod" ? "ein" : q.t;
const wsVon = (S, c = S.ich, bahn) => (S.ws || []).filter(q => q.c === c && (!bahn || wsBahn(q) === bahn));
const JEPROV = 2;                                                    // so viele Baustellen arbeiten in einer Provinz zugleich
// Welche Aufträge laufen gerade? Baustellen und Güter belegen Linien, Einheiten belegen Plätze in ihrer Produktionsstätte. Wer oben steht, kommt zuerst
function wsLaeuft(S, c = S.ich, W = (S.ws || []).filter(q => q.c === c), L = wsLinien(S, c), K = W.some(q => wsBahn(q) === "ein") ? kapazitaet(S, c) : null) {
  const n = { geb: 0, gut: 0 }, p = {}, je = {}, o = new Set(); for (const q of W) { if (q.pause) continue; const b = wsBahn(q); if (b !== "ein") { if (n[b] < L[b] && (b !== "geb" || (je[q.i] = (je[q.i] || 0) + 1) <= JEPROV)) { n[b]++; o.add(q); } continue; } const ort = TYP[q.k].ort, x = einPlaetze(q, K, S); if (q.ort) { const g = ortKap(S, q.i, ort), s = q.i + ort; if (S.b[q.i] !== c || (p[s] || 0) + x > g) continue; if ((p[ort] || 0) + x <= K[ort]) p[s] = (p[s] || 0) + x; } if ((p[ort] || 0) + x <= K[ort]) { p[ort] = (p[ort] || 0) + x; o.add(q); } } return o;
}
const wsV = (S, q) => prioTempo(S, q) * typTempo(q) * (wsBahn(q) === "ein" ? einTempo(S, q.c, q) * (q.c === S.ich && S.kab ? 1 + (minister(S, "verteidigung") - 1) * .4 : 1) * (q.i != null && (spezIst(S, q.i, "ruestung") || TYP[q.k]?.see && spezIst(S, q.i, "hafen")) ? 1.1 : 1) : wsTempo(S, q.c));                // Tempo eines Auftrags, 1 = Plan
function wsAuf(S, c, q) { S.ws ??= []; S.wnr = (S.wnr || 0) + 1; const x = { id: S.wnr, c, f: 0, bez: 0, seit: mon(S), rn: S.rn, ...q }; S.ws.push(x); return x; }
// Bei Wochenrunden darf der offene Rest erst die Wochenzahlung begrenzen.
const wsRate = (S, q, L = wsLaeuft(S, q.c), t = 1) => L.has(q) ? Math.min((q.K - q.bez) / (q.endlos ? 1 : Math.min(1, t)), q.K / q.d * wsV(S, q) * klemm(q.q ?? 1, .1, 1)) : 0;
const wsKosten = S => { const L = wsLaeuft(S); return [...L].reduce((s, q) => s + wsRate(S, q, L), 0); };
const uhr = S => mon(S) + (S.regeln?.schritt === "woche" ? (S.woche || 0) / 4 : 0);       // Spielzeit in Monaten, bei Wochenrunden mit Vierteln
// Voraussichtliches Ende, auch für Wartende: die Linien arbeiten der Reihe nach ab
function wsEnde(S, c = S.ich) {
  const o = new Map(), W = wsVon(S, c), jetzt = uhr(S), takt4 = S.regeln?.schritt === "woche" ? 4 : 1; let offen = W.filter(q => { if (q.pause) o.set(q, null); return !q.pause; }); if (!offen.length) return o;
  const L = wsLinien(S, c), K = kapazitaet(S, c), rest = new Map(offen.map(q => [q, Math.max(0, 1 - q.f - .03) * q.d / wsV(S, q) / klemm(q.q ?? 1, .2, 1)])); let z = 0;
  for (let n = 0; offen.length && n < 300; n++) { const A = [...wsLaeuft(S, c, offen, L, K)]; if (!A.length) break; const d = Math.min(...A.map(q => rest.get(q))); z += d; for (const q of A) { const r = rest.get(q) - d; rest.set(q, r); if (r < 1e-6) o.set(q, Math.max(Math.floor(jetzt * takt4) + 1, Math.ceil((jetzt + z) * takt4 - .02 * takt4)) / takt4); } offen = offen.filter(q => !o.has(q)); }
  for (const q of offen) o.set(q, mon(S) + 99); return o;
}

// --- Aufträge des Spielers: bau, gut, truppe. Ohne Kosten beim Beschluss, bezahlt wird mit dem Fortschritt ---
const MENGEMAX = 60, mengeA = a => klemm(Math.round(+a.wert || 1), 1, MENGEMAX);
function bestPlatz(S, k, c = S.ich) { let b = null, w = -1; for (const i of besitz(S, c)) { if (bautSperre(S, i, k)) continue; const x = bautWert(S, i, k); if (x > w) { w = x; b = i; } } return b; }
function bestPlaetze(S, k, n, c = S.ich) { return besitz(S, c).filter(i => !bautSperre(S, i, k)).map(i => [bautWert(S, i, k), i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); }
function bautWert(S, i, k) {                                       // Nutzen je Geld, für Vorschläge und für die anderen Länder
  const w = S.w[S.b[i]], g = roheBip(S, i), st = stromVon(S, i), eg = lageGut(i, k) ** 1.5 * (RSPEZ[regSpez(S, i)?.s]?.k.includes(k) ? 1.15 : 1), kern = REG[i].o === S.b[i] ? 1 : .5, front = REG[i].nb.some(j => S.b[j] !== S.b[i] && (krieg(S, S.b[j], S.b[i]) || (S.b[i] === S.ich ? S.bez[S.b[j]] : vb(S, S.b[i], S.b[j])) < -20)), fehlt = Math.max(0, st.weg + 1 - st.da);
  const heim = istKern(i, S.b[i]) ? 1 : .45, sr = Math.log10(1 + g) * kern, sk = Math.log10(1 + g) * heim; return eg * (WEHRBAU.has(k) || !front || !verlustNah(S, i) ? 1 : .25) * { fabrik: sk * (1.2 - fehlt * .5) * (1 + gxVon(S, i, "inf") * .01), hof: w.deck.nahrung < .99 ? sr * 1.4 : sr * .6, mine: rohHier(S, i).length * (RK.some(r => w.deck[r] < .97 && wBasis().f[r][i] > 0) ? 2 : .55) * kern, kraft: fehlt > 0 ? sk * 1.8 : sk * .12, knoten: sk * (bauPlaetze(S, i).frei < 2 ? 1.2 : .7), hafen: sr * .6, schule: sk * (.6 + fachMangel(S, S.b[i]) * 3), ruest: sk * (imKrieg(S, S.b[i]) ? 1.6 : .3), strasse: front ? 1.1 : sk * .3, bruecke: front ? 1 : .15 * heim, artw: sk * (imKrieg(S, S.b[i]) ? 1.2 : .22), raff: sk * ((w.deck.oel ?? 1) < .97 ? 1.6 : .3), forsch: sk * .4, flak: imKrieg(S, S.b[i]) ? sk * .7 : .08 * heim + sk * .01, radar: front && REG[i].c ? 1 : .15, kaserne: front ? 2 : .2 * heim + sk * .02, bunker: front ? 2.4 : .05 * heim, fahrz: sk * (imKrieg(S, S.b[i]) ? 1.3 : .25), flugw: sk * (imKrieg(S, S.b[i]) ? 1.3 : .25), werft: sk * (REG[i].c ? (imKrieg(S, S.b[i]) ? .9 : .3) * (S.n[S.b[i]].flotte > 0 ? 1 : .4) : 0), flugpl: front ? 1.6 : .15 * heim + sk * .02, lager: front ? 1.4 : .2 * sk, klinik: sk * (.3 + Math.max(0, 55 - (S.pol[S.b[i]]?.zufr ?? 55)) * .03), uni: sk * .45 }[k];
}
function bauVorschlaege(S, n = 4) { const o = []; for (const i of besitz(S, S.ich)) for (const k of BK) if (!bautSperre(S, i, k)) o.push([bautWert(S, i, k), i, k]); const da = {}, r = []; for (const [, i, k] of o.sort((a, b) => b[0] - a[0])) { if ((da[k] = (da[k] || 0) + 1) > 2 || r.some(x => x.i === i)) continue; r.push({ i, k }); if (r.length >= n) break; } return r; }
const bautText = (k, i, n = 1) => `Baut ${n > 1 ? `${n} ${PLURAL[k]}` : BAUT[k].e} ${inReg(i)}`;
const gutText = (k, n) => `Produziert ${GUT[k].n} für ${n} Monate`;
const provArt = a => ["bau", "gut", "truppe"].includes(a.art);
// Bauten, Güter und Ausbildung brauchen keine Aktion: Bautrupps und Werke begrenzen, was zugleich läuft
const provKat = a => a.art === "bau" || a.art === "gut" || TYP[truppeTeil(a)[0]] ? "" : truppeKat(a);
function provSperre(S, a) {
  if (a.art === "truppe") return truppeSperre(S, a); if (a.art === "gut") return !GUT[a.name] ? "Unbekannte Ware" : !S.b.includes(S.ich) ? OHNELAND : (S.gut?.[S.ich]?.[a.name] || 0) + wsVon(S, S.ich, "gut").filter(q => q.k === a.name).reduce((s, q) => s + q.n, 0) + mengeA(a) > GUTMAX ? `Mehr als ${GUTMAX} Monate lassen sich nicht lagern` : "";
  if (a.ziel == null) return S.b.includes(S.ich) ? "Dafür ist gerade nirgends Platz" : OHNELAND; if (S.b[a.ziel] !== S.ich) return "Gehört dir nicht"; return bautSperre(S, a.ziel, a.name, Math.min(mengeA(a), STMAX));
}
function provGeld(S, a) {
  if (a.art === "gut") return { K: gutKosten(S, S.ich, a.name, mengeA(a)), d: gutDauer(mengeA(a)) };
  if (a.art === "truppe") return truppeGeld(S, a);
  const i = a.ziel, k = a.name, d = BAUT[k].d, max = Math.min(mengeA(a), STMAX);
  const stufe = T => ({ c: S.ich, t: "geb", i, k, d, bez: 0, K: bautKosten(T, i, k) });
  const stufen = [stufe(S)];
  if (max > 1) {
    // Jede weitere Stufe wie bei fuehreProv mit den zuvor eingeplanten Baustellen bewerten.
    const plan = { ...S, ws: [...(S.ws || [])] };
    while (stufen.length < max) {
      plan.ws.push(stufen[stufen.length - 1]);
      if (bautSperre(plan, i, k)) break;
      stufen.push(stufe(plan));
    }
  }
  return { K: stufen.reduce((s, q) => s + q.K, 0), d, n: stufen.length, stufen };
}
const gutDauer = n => Math.max(1, Math.round(n * .5));
function provRateNeu(S, a) {                                        // Kosten im ersten Monat, wenn noch ein Platz frei ist
  const G = provGeld(S, a); if (!G.K) return 0; if (a.art === "truppe") { const [x, y] = truppeTeil(a), q = { c: S.ich, t: x === "mod" ? "mod" : "ein", k: x === "mod" ? y : x, n: x === "mod" ? modEinh(S, S.ich, y, truppeTeil(a)[2]).length : mengeA(a) }; return wsLaeuft(S, S.ich, [...wsVon(S), q]).has(q) ? G.K / G.d * einTempo(S, S.ich, q) : 0; }
  if (a.art === "bau") {
    const aktiv = wsLaeuft(S, S.ich, [...wsVon(S), ...G.stufen]);
    return G.stufen.reduce((s, q) => s + wsRate(S, q, aktiv), 0);
  }
  const frei = wsLinien(S, S.ich).gut - [...wsLaeuft(S)].filter(q => wsBahn(q) === "gut").length;
  return frei < 1 ? 0 : G.K / Math.max(1, G.d) * wsTempo(S, S.ich);
}
const provTempo = (S, a) => a.art === "truppe" ? einTempo(S, S.ich, { k: truppeTeil(a)[0] === "mod" ? truppeTeil(a)[1] : truppeTeil(a)[0] }) : a.art === "bau" ? wsV(S, { t: "geb", c: S.ich, i: a.ziel, k: a.name }) : wsTempo(S, S.ich);
// Wie wsEnde mit 3 % Resttoleranz, erst beim Umrechnen in Runden aufrunden.
const bauDauerNeu = (S, a) => .97 * BAUT[a.name].d / provTempo(S, a);
// Rohstoffe für den ganzen Auftrag, in Worten
function provMaterial(S, a) { const G = provGeld(S, a); if (!G.K) return {}; const [x, y] = a.art === "truppe" ? truppeTeil(a) : [a.name]; return wsMaterial(S, { c: S.ich, t: a.art === "bau" ? "geb" : a.art === "gut" ? "gut" : x === "mod" ? "mod" : "ein", k: x === "mod" ? y : x, n: mengeA(a), K: G.K }); }
function provKostenText(S, a) {
  const G = provGeld(S, a), r = provRateNeu(S, a), n = Math.min(G.n || 1, STMAX), M = Object.entries(provMaterial(S, a)).filter(x => x[1] > 1e-7).map(([k, q]) => mengeText(k, q)); if (!G.K) return { kurz: "kostenlos", lang: "" }; const d = a.art === "bau" ? bauDauerNeu(S, a) : Math.max(1, Math.ceil(G.d / provTempo(S, a) - .02));
  return { kurz: `${fmtGeld(G.K)} gesamt`, lang: `Heute wird nichts fällig. ${r ? `Etwa ${fmtGeld(r)} im Monat, Dauer ${rundenText(S, d)}${n > 1 ? " je Stufe" : ""}` : `Wartet auf einen freien Platz, danach ${rundenText(S, d)}`}${M.length ? `. Braucht ${aufz(M)}` : ""}` };
}
const provName = a => a.art === "bau" ? `${mengeA(a) > 1 ? mengeA(a) + " × " : ""}${BAUT[a.name]?.n || a.name}${a.ziel != null && REG[a.ziel] ? " " + inReg(a.ziel) : ""}` : `${a.art === "gut" ? `${GUT[a.name]?.n || a.name} für ${monatsZahl(mengeA(a))}` : truppeName(a)}${a.endlos ? ", immer wieder" : ""}`;
function provWirkung(S, a) { if (a.art === "truppe") return truppeWirkung(S, a); if (a.art === "gut") return `${GUT[a.name].t}. Verbraucht wird ${GUT[a.name].wann}`; const h = a.ziel != null ? bautHinweis(S, a.ziel, a.name) : "", n = bauDauerNeu(S, a); return `${BAUT[a.name].t}, je Stufe etwa ${rundenText(S, n)}${h ? ". " + h : ""}`; }
function fuehreProv(S, L, a) {
  const zu = provSperre(S, a), ich = S.ich; if (zu) return { t: `${provName(a)}: ${zu}`, ok: 0 }; if (a.art === "truppe") return fuehreTruppe(S, a);
  if (a.art === "gut") { const n = mengeA(a), q = wsAuf(S, ich, { t: "gut", k: a.name, n, K: gutKosten(S, ich, a.name, n), d: gutDauer(n), ...(a.endlos ? { endlos: 1 } : {}) }); return { t: `${wsName(q)}: ${wsWann(S, q)}`, ok: 1 }; }
  let g = 0, q; for (let j = 0; j < Math.min(mengeA(a), STMAX); j++) { if (bautSperre(S, a.ziel, a.name)) break; q = wsAuf(S, ich, { t: "geb", k: a.name, i: a.ziel, K: bautKosten(S, a.ziel, a.name), d: BAUT[a.name].d }); g++; } gruppen(S, ich, { reg: .5, ...(BAUT[a.name].kat === "wirtschaft" ? { unt: .5, arb: .5 } : {}) }); return { t: `${g > 1 ? g + " × " : ""}${wsName(q)}: ${wsWann(S, q)}${g < Math.min(mengeA(a), STMAX) ? `. Mehr als ${g} ${g > 1 ? "gehen" : "geht"} hier gerade nicht` : ""}`, ok: 1 };
}
const wsWann = (S, q) => { const e = wsEnde(S, q.c).get(q); q.e0 = q.e1 = e; return `${wsLaeuft(S, q.c).has(q) ? "Bau beginnt" : wsBahn(q) === "ein" ? `wartet auf einen freien Platz (${ORT[TYP[q.k].ort][0]})` : "wartet auf eine freie Linie"}, fertig ${e >= mon(S) + 99 ? "noch offen" : `in etwa ${rundenText(S, Math.max(.05, e - uhr(S)))}`}, zusammen ${fmtGeld(q.K)}`.replace("Bau beginnt", q.t === "geb" ? "Bau beginnt" : q.t === "ein" ? "Aufstellung beginnt" : "Fertigung beginnt"); };
function wsTat(S, id, tat) {
  const W = S.ws, j = W.findIndex(q => q.id === id && q.c === S.ich); if (j < 0) return ""; const q = W[j], b = wsBahn(q), nb = W.map((x, k) => k).filter(k => W[k].c === S.ich && wsBahn(W[k]) === b), p = nb.indexOf(j);
  if (tat === "hoch" && p > 0) { W.splice(j, 1); W.splice(nb[0], 0, q); return `${wsName(q)} hat jetzt Vorrang.`; } if (tat === "runter" && p < nb.length - 1) { [W[j], W[nb[p + 1]]] = [W[nb[p + 1]], q]; return `${wsName(q)} rückt nach hinten.`; }
  if (tat === "pause") { if (q.pause) delete q.pause; else q.pause = 1; return q.pause ? `${wsName(q)} pausiert und kostet nichts.` : `${wsName(q)} geht weiter.`; } if (tat === "endlos") { if (q.endlos) delete q.endlos; else q.endlos = 1; return q.endlos ? "Wird nach Abschluss von selbst neu aufgelegt." : "Läuft nur noch einmal."; }
  if (tat === "weg") { W.splice(j, 1); if (q.t === "mod") modMarke(S); return `${wsName(q)} abgebrochen. ${q.bez > .0005 ? `${fmtGeld(q.bez)} sind schon verbaut.` : "Es war noch nichts bezahlt."}`; } return "";
}

// --- Jeder Schritt: Fortschritt, Bezahlung, Material, Verbrauch der Güter ---
const wsAlt = S => { for (const q of S.ws) if (q.k === "schiff") q.k = "zer"; };
const provinzStart = S => { gebStand(S); if (S.ws?.length) wsAlt(S); S.geb ??= {}; S.gx ??= {}; S.ws ??= []; S.gut ??= {}; for (const c in LAND) S.gut[c] ??= { masch: 0, kons: 0, waff: 0, lkw: 0 }; truppenStart(S); };
function wsSchritt(S, L, dt) {
  provinzStart(S); for (const c in S.w) S.w[c].milk = 0; S.ws = S.ws.filter(q => S.n[q.c]?.lebt && (q.t !== "geb" || S.b[q.i] === q.c)); const LF = {}, LEER = {};
  for (const q of [...S.ws]) {
    if (wsBahn(q) === "ein") { if (q.i == null) q.i = einOrt(S, q.c, q.k); else if (S.b[q.i] !== q.c) { const v = q.f / 2; q.f = +(q.f - v).toFixed(6); q.K = runde4(q.K + q.K * v); const alt = REG[q.i].n; q.i = einOrt(S, q.c, q.k); if (q.c === S.ich) melde(S, L, `${alt} ist verloren. ${wsName(q)} entsteht jetzt ${inReg(q.i)}, die Hälfte der Arbeit war umsonst.`, 2, "proj", q.c); } }   // K wächst mit, damit Bezahltes und Gesamtpreis zusammenpassen
    if (!(LF[q.c] ??= wsLaeuft(S, q.c)).has(q)) { q.grund = q.pause ? "Pausiert" : wsBahn(q) === "ein" ? "Wartet auf einen freien Platz" : "Wartet auf eine freie Linie"; continue; } const w = S.w[q.c], ich = q.c === S.ich, v = wsV(S, q), kas = q.t === "ein" && TYP[q.k].ort === "kas", soll = Math.min(1 - q.f, dt / q.d * v); let x = 1, grund = ""; const M = wsMaterial(S, q); if (q.t === "mod") { const td = logDeckung(S, q.c).teile; if (td < .97) { x = Math.max(.25, td); grund = "Es fehlen Ersatzteile"; } }
    for (const k in M) { const da = w.lager[k] / Math.max(1e-9, M[k] * soll); if (da < x) { x = Math.max(.25, da); grund = `Es fehlt ${ROH[k][0]}`; } } const fm = mangelVon(S, q.c, "fa"); if (!kas && 1 - fm < x) { x = 1 - fm; grund = "Es fehlen Facharbeiter"; } if (!kas && (S.pol[q.c].streik || 0) > 0 && x > .4) { x = .4; grund = "Streik in den Betrieben"; } if (istRuest(q) && (w.mq || 0) > milGrenze(S, q.c) + .1) { const g = klemm(1 - (w.mq - milGrenze(S, q.c) - .1) * 2, .4, 1); if (g < x) { x = g; grund = "Die Rüstung überlastet die Wirtschaft"; } } if (kennzahlen(S, q.c).quote > 220 && x > .5) { x = .5; grund = "Der Staat bekommt kaum noch Kredit"; }
    let f = Math.min(1 - q.f, dt / q.d * v * x); if (1 - q.f - f < Math.max(x > .9 ? .03 : 0, f * .12)) f = 1 - q.f; for (const k in M) entnimm(S, q.c, k, M[k] * f); const zahl = q.f + f >= .9999 ? q.K - q.bez : q.K * f; q.bez = runde4(q.bez + zahl); w.projk = runde4((w.projk || 0) + zahl / dt); if (istRuest(q)) w.milk = runde4(w.milk + zahl / dt); q.f = +Math.min(1, q.f + f).toFixed(6); q.grund = x < .97 ? grund : ""; q.q = +klemm((q.q ?? 1) * .6 + x * .4, 0, 1).toFixed(3); if (x >= .97) q.q = 1; if (q.t === "mod") modFort(S, q); if (q.f >= .9999) wsFertig(S, L, q);
  }
  for (const c in S.gut) { const g = S.gut[c], kr = imKrieg(S, c), W = wsVon(S, c), b = { masch: W.some(q => !q.pause) ? 1 : 0, kons: 1, waff: kr ? 1 : W.some(q => q.t === "mod") ? .5 : 0, lkw: kr ? 1 : 0 }; if (g.kons > 0 && S.n[c].lebt) { const p = S.pol[c]; p.zufr = r1(klemm(p.zufr + .5 * dt, 0, 100)); gruppenFein(S, c, { arb: .25, mit: .25 }, dt); } for (const k of GK_) if (g[k] > 0 && b[k]) { g[k] = +Math.max(0, g[k] - b[k] * dt).toFixed(3); if (!g[k] && c === S.ich && !W.some(q => q.t === "gut" && q.k === k)) melde(S, L, `Der Vorrat an ${dativPl(GUT[k].n)} ist aufgebraucht. ${GUT[k].t.split(",")[0]} gilt nicht mehr.`, 1, "land", c); } }
  gzMonat(S, L, dt); for (const i of gebOrte(S)) gebRechne(S, +i); for (const c in S.w) { let s = 0, sch = 0; S.w[c].gebl = 0; } for (const i in S.geb) { const w = S.w[S.b[i]]; if (!w) continue; w.gebl = runde4(w.gebl + gebUnterhalt(S, +i) / 12); const n = Math.max(0, gebNeu(S, +i, "schule")); const wz = spezIst(S, +i, "wissen") ? 1.25 : 1; if (n) { const teil = S.pop[i] / Math.max(.1, popVon(S, S.b[i])) * wz * lageGut(+i, "schule"); bilde(S, S.b[i], "fa", n * .09 * teil * dt); bilde(S, S.b[i], "ing", n * .05 * teil * dt); } const u = Math.max(0, gebNeu(S, +i, "uni")), c = S.b[i], ant = S.pop[i] / Math.max(.1, popVon(S, c)) * wz * lageGut(+i, "uni"); if (u) { bilde(S, c, "aka", u * .08 * ant * dt); bilde(S, c, "wis", u * .04 * ant * dt); const w_ = S.w[c], r = w_.ff?.[0] || "ind"; w_.t[r] = +(w_.t[r] + Math.min(.004, u * .004 * (.3 + ant)) * dt).toFixed(5); } }
  for (const c in S.w) if (S.n[c].lebt && S.pol[c]) { let h = 0; for (const i in S.geb) if (S.b[i] === c && S.geb[i].klinik) h += Math.max(0, gebNeu(S, +i, "klinik")) * S.pop[i]; if (h) { const p = S.pol[c], z = Math.min(8, h / Math.max(.1, popVon(S, c)) * 4); if (p.zufr < 55 + z) p.zufr = +klemm(p.zufr + z * .06 * dt, 0, 100).toFixed(3); } }
  if (S.ws.some(q => q.c === S.ich)) for (const [q, e] of wsEnde(S)) { if (e == null) continue; if (q.e0 == null) q.e0 = e; if (q.e1 != null && e > q.e1) q.eg = q.grund && !q.grund.startsWith("Wartet") ? q.grund : "andere Aufträge kamen zuerst"; else if (q.e1 != null && e < q.e1 && e <= q.e0) delete q.eg; q.e1 = e; }
  kiSchritt(S, L, dt); kiBaut(S, dt); staatMonat(S, L, dt); truppenMonat(S, L, dt); modMonat(S, L, dt); regionMonat(S, dt); seeMonat(S, L, dt);
}
const dativPl = n => ({ Werkzeugmaschinen: "Werkzeugmaschinen", Konsumgüter: "Konsumgütern", Kriegsmaterial: "Kriegsmaterial", Lastwagen: "Lastwagen" })[n] || n;
function wsMaterial(S, q) {                                         // Rohstoffe für den ganzen Auftrag
  if (q.t === "gut") return Object.fromEntries(Object.entries(GUT[q.k].res).map(([k, x]) => [k, x * q.n * bedarf(S, q.c, k) / 12])); const R = q.t === "geb" ? { stahl: BAUT[q.k].stahl * (q.rep ? .7 : 1) } : TYP[q.k].res, g = q.t === "mod" ? .6 : 1; return Object.fromEntries(Object.entries(R).map(([k, x]) => [k, Math.min(q.K * x * g / Math.max(1e-6, einheitWert(S, k)), bedarf(S, q.c, k) * q.K / Math.max(.05, pSkala(S, q.c)) * x * g * 9)]));
}
function wsFertig(S, L, q) {
  S.ws.splice(S.ws.indexOf(q), 1); const ich = q.c === S.ich; if (q.t === "geb") { if (q.rep) return gebHeil(S, L, q); const vorher = ich ? gebMessen(S, q.i) : null; const G = S.geb[q.i] ??= {}, z = S.gz?.[q.i]?.[q.k]; G[q.k] = (G[q.k] || 0) + 1; if (z?.d) z.d = +(z.d * (1 - 1 / Math.max(1, gebStufe(S, q.i, q.k)))).toFixed(3); G.L = runde4((G.L || 0) + q.K * BAUT[q.k].u); if (q.k === "hafen") S.w[q.c].tonn = +(S.w[q.c].tonn + roheBip(S, q.i) / 1.5e5 + .01).toFixed(4); gebRechne(S, q.i); if (!["ruest", "artw", "fahrz", "bunker", "flak"].includes(q.k)) auPlus(S, q.i, -2); if (ich) { melde(S, L, `Fertig: ${BAUT[q.k].n} ${inReg(q.i)}, jetzt Stufe ${gebStufe(S, q.i, q.k)}. ${bauErgebnis(S, q.i, q.k, vorher)}${S.gx[q.i]?.str < 1 && BAUT[q.k].str > 0 ? " Es fehlt Strom, ein Kraftwerk würde helfen." : ""}`, 2, "proj", q.c); } }
  else if (q.t === "gut") { S.gut[q.c][q.k] = +Math.min(GUTMAX, S.gut[q.c][q.k] + q.n).toFixed(3); if (ich) melde(S, L, `Ausgeliefert: ${wsName(q)}.`, 1, "proj", q.c); } else truppeFertig(S, L, q);
  if (q.endlos && ich) { const r = { t: q.t, k: q.k, n: q.n, d: q.t === "ein" ? einDauer(S, q.k, q.n, q.c, q.ort ? q.i : null) : q.d, i: q.i, ...(q.ort ? { ort: 1 } : {}), ...(q.t === "ein" ? { m: genOrt(S, q.c, q.k, q.i) } : {}), endlos: 1, K: q.t === "gut" ? gutKosten(S, q.c, q.k, q.n) : +(einKosten(S, q.c, q.k, q.n) * (fremd(S, q.c, q.k) ? FREMD : 1)).toPrecision(3) }; const zu = q.t === "ein" ? truppeSperre(S, { name: q.k, wert: q.n }) : ""; if (!zu) wsAuf(S, q.c, r); else melde(S, L, `Die Wiederholung von ${wsName(q)} endet. ${zu}.`, 1, "prod", q.c, q.i); }
}
// Andere Länder bauen nach denselben Regeln: wo es sich lohnt und wenn das Geld reicht
function kiBaut(S, dt) {
  for (const c in LAND) { const n = S.n[c]; if (c === S.ich || !n.lebt || n.exil) continue; if (S.gz && Math.random() < dt) kiReparatur(S, c, MAECHTE.has(c) ? 2 : 1); const z = kennzahlen(S, c), W = wsVon(S, c); if (z.quote > 140 || W.length >= 3 || Math.random() > (MAECHTE.has(c) ? .75 : .2) * dt) continue; const h = haushalt(S, c); if (h.saldo * 12 < -h.bip * .05) continue; const kr = imKrieg(S, c);
    if (Math.random() < .25) { const k = kr ? aus(["waff", "lkw", "masch"]) : kiPlan(S, c)?.w === "wohlstand" ? "kons" : kiPlan(S, c)?.w === "industrie" ? "masch" : aus(["kons", "masch"]); if (S.gut[c][k] < 3) wsAuf(S, c, { t: "gut", k, n: 3, K: gutKosten(S, c, k, 3), d: 2 }); continue; } if (Math.random() < (kr ? .55 : kiPlan(S, c)?.m !== "spar" && (S.w[c].mq || 0) < .1 ? .12 : 0) && kiTruppe(S, c)) continue;
    const E = besitz(S, c), eng = S.arm ? engpaesse(S, c).filter(x => S.b[x.i] === c).slice(0, 2).map(x => x.i) : [], P = E.length > 8 ? [...Array.from({ length: 8 }, () => aus(E)), ...(S.b[kiPlan(S, c)?.i] === c ? [S.kip[c].i] : []), ...eng] : E; let b = null, w = 0; for (const i of new Set(P)) for (const k of BK) { const x = kiUrteil(S, bautWert(S, i, k) * kiBauWert(S, c, i, k)) * (eng.includes(i) && (k === "knoten" || k === "strasse") ? 3 : 1); if (x > w && !bautSperre(S, i, k)) { w = x; b = [i, k]; } } if (b) wsAuf(S, c, { t: "geb", i: b[0], k: b[1], K: bautKosten(S, b[0], b[1]), d: BAUT[b[1]].d }); }
}
// --- Freitext ---
const ZAHLW = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwoelf: 12 };
const zahlVor = (t, re) => { const m = new RegExp(` (\\d{1,2}|${Object.keys(ZAHLW).join("|")}) (neue[rns]? |weitere |moderne |zusaetzliche )?(${re.source})`).exec(t); return m ? ZAHLW[m[1]] || +m[1] : 1; };
function provinzAus(S, text) {
  const t = platt(text), IMM = / (jede runde|jeden monat|jede woche|jedes quartal|fortlaufend|immer wieder|dauerhaft|laufend) /.test(t) ? { endlos: 1 } : null, T = truppenAus(S, t); if (T.length) return IMM ? T.map(a => TYP[truppeTeil(a)[0]] ? { ...a, ...IMM } : a) : T; if (/ (verkauf|kauf|import|export|liefer)\w*/.test(t)) return [];
  if (/ (produzier|fertig|stellt?|herstell|erzeug|bestell)\w* /.test(t)) { const k = GK_.find(k => new RegExp(` (${GUT[k].re.source}) `).test(t)); if (k) { const m = /(\d{1,2}|zwei|drei|vier|sechs|zwoelf) monat/.exec(t); return [{ art: "gut", name: k, wert: m ? ZAHLW[m[1]] || +m[1] : 6, ...IMM }]; } }
  if (!/ (bau|errichte|erweiter|leg|gruende|investier)\w* /.test(t) || / schulen und kliniken /.test(t)) return []; const R = regionAus(S, text).filter(i => S.b[i] === S.ich), best = / (best|geeignet|sinnvoll|passend|lohn)\w*/.test(t), fund = BK.filter(k => new RegExp(` (${BAUT[k].re.source}) `).test(t)).filter((k, _, A) => !(k === "fabrik" && (A.includes("ruest") || A.includes("fahrz") || A.includes("artw") || A.includes("flugw"))) && !(k === "hafen" && A.includes("flugpl") && !/ (hafen|haefen|hafenanlagen?) /.test(t))); if (!fund.length || !R.length && !best) return [];
  { const m = / in (den |die )?(je )?(\d|zwei|drei|vier|fuenf|sechs) (besten|geeignetsten|wichtigsten) (regionen|provinzen) /.exec(t); if (m && !R.length) return fund.slice(0, 2).flatMap(k => bestPlaetze(S, k, Math.min(6, ZAHLW[m[3]] || +m[3])).map(i => ({ art: "bau", name: k, ziel: i, wert: 1, sam: 1 }))); if (/ (in )?(allen|alle) (grenzregionen|grenzprovinzen) /.test(t)) return fund.slice(0, 1).flatMap(k => { const GR = i => REG[i].nb.some(j => S.b[j] !== S.ich), B = bestPlaetze(S, k, 99).filter(GR).slice(0, 6); return B.length ? B : besitz(S, S.ich).filter(GR).slice(0, 1); }).map(i => ({ art: "bau", name: fund[0], ziel: i, wert: 1, sam: 2 })); }
  return fund.slice(0, 4).flatMap(k => (R.length ? R.slice(0, 4) : [bestPlatz(S, k)]).filter(i => i != null).map(i => ({ art: "bau", name: k, ziel: i, wert: Math.min(STMAX, zahlVor(t, BAUT[k].re)) })));
}
function provAusKI(S, a) {                                          // geprüfte Fassung einer Aktion der KI-Spielleitung
  const n = platt(String(a.name || "")).trim(), wert = mengeA(a); if (a.art === "gut") { const k = GUT[n] ? n : GK_.find(k => GUT[k].re.test(n)); return k ? [{ art: "gut", name: k, wert }] : []; }
  if (a.art === "truppe") return truppeAusKI(S, n, a); const k = BAUT[n] ? n : BK.find(k => BAUT[k].re.test(n)), i = regionAus(S, String(a.ziel || ""))[0] ?? (k ? bestPlatz(S, k) : null); return k && i != null ? [{ art: "bau", name: k, ziel: i, wert: Math.min(STMAX, wert) }] : [];
}
const provinzListe = S => S.regeln.gebiete === "staaten" ? [] : bauVorschlaege(S, 8).map(({ i, k }) => ({ t: bautText(k, i), n: `${BAUT[k].n} ${inReg(i)}`, art: "bau", i: `Stufe ${gebStufe(S, i, k) + imBau(S, i, k) + 1}. ${BAUT[k].t}` }));
const gutListe = S => GK_.map(k => ({ t: gutText(k, 6), n: `${GUT[k].n} für 6 Monate`, art: "gut", i: `${GUT[k].t}. Vorrat ${(S.gut?.[S.ich]?.[k] || 0).toFixed(1).replace(".", ",")} Monate` }));
function provNutzen(S, a, B) {                                      // Rat von Ministern und Expertenräten
  if (a.art === "gut") return { kons: [30 + (58 - B.p.zufr) * .6, "Die Regale sind leer"], masch: [wsVon(S).length > 2 ? 40 : 18, "Dann bauen wir schneller"], waff: [12 + B.droht, "Ohne Munition nützt kein Heer"], lkw: [10 + B.droht * .9, "Nachschub entscheidet"] }[a.name] || [10, ""];
  if (a.art === "truppe") { const [x] = truppeTeil(a); return x === "aufl" ? [B.def > .04 && !B.droht ? 34 : 5, "Das Heer ist zu teuer"] : x === "manoever" ? [20 + B.droht * .5, "Übung spart später Blut"] : x === "dok" ? [12, "Eine Frage der Strategie"] : x === "mod" ? [22 + B.droht * .7, "Die Ausrüstung ist veraltet"] : [14 + B.droht - Math.max(0, B.def - .02) * 150, "Die Truppe ist zu schwach"]; }
  if (typeof a.ziel !== "number" || S.b[a.ziel] !== S.ich) return [5, ""]; const x = bautWert(S, a.ziel, a.name), h = bautHinweis(S, a.ziel, a.name); return [klemm(24 + x * 7 - (h ? 10 : 0) - Math.max(0, B.def - .02) * 120, 4, 72), h || { fabrik: "Dort lohnt sich Industrie am meisten", kraft: "Dort fehlt Strom", mine: "Die Rohstoffe liegen vor der Tür", hof: "Das sichert die Ernährung", schule: "Uns fehlen Facharbeiter", knoten: "Das schafft Platz und spart Wege", strasse: "Dann kommen Truppen und Waren schneller voran", raff: "Das streckt unser Öl", forsch: "Forschung zahlt sich aus", hafen: "Mehr Umschlag, mehr Handel" }[a.name] || "Die Grenze braucht Schutz"];
}
