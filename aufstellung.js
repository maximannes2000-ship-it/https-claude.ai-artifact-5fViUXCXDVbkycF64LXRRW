// Aufstellung der Streitkräfte zu Spielbeginn und Garnisonen: Wo stehen Heer, Flotte und Flieger eines Landes, wenn keine Front sie braucht?
// Grundlage sind die bekannten Standorte vom September 1939 (Scapa Flow, Kiel, Toulon, San Diego, Kure …). Ab der ersten Runde entscheiden Spieler und Stab.
// h Heer, f Häfen, l Flugplätze: Provinz und Gewicht. Fehlt ein Land oder ein Eintrag, zählen die wichtigsten eigenen Provinzen.
let garnisonen = null; const GARNISON = () => garnisonen ??= (() => {
  const T = {
    GER: { h: "Berlin-Brandenburg 1, Bayern .6, Wien .6, Hamburg und Holstein .5, Baden-Württemberg .8, Rheinland-Pfalz 1.2, Nordrhein-Westfalen 1", f: "Hamburg und Holstein 3, Bremen und Oldenburg 3, Pommern 1, Königsberg .6", l: "Berlin-Brandenburg 2, Schlesien 2, Königsberg 1.5, Nordrhein-Westfalen 1.5, Bayern 1, Niedersachsen 1" },
    GBR: { h: "London 2.4, Südwestengland 1.6, Yorkshire 1.2, Schottland 1, Nordirland .5, Kairo 1.6, Haifa und Tel Aviv 1, Nordwestgrenze 1.6, Pandschab 1.4, Delhi 1, Bombay .8, Madras .6, Kalkutta .8, Singapur 1.2, Rangun .5, Kenia .4, Aden .3", f: "Schottland 3, Highlands 2.5, Südwestengland 2.2, London 1.2, Yorkshire 1, Kairo 2, Singapur 1, Ceylon .7", l: "London 3, Ostanglien 2, Yorkshire 1.6, Schottland 1, Kairo 1, Singapur .6, Pandschab .6" },
    FRA: { h: "Elsass 2.4, Lothringen 3, Nordfrankreich 2.4, Champagne 2.2, Savoyen 1.2, Nizza .8, Paris 1.2, Algier .8, Marokko .7, Tunesien .8, Syrien .6, Tonkin .5", f: "Bretagne 2.5, Marseille 3, Oran 1.4, Tunesien .7, Senegal .4, Saigon .4", l: "Paris 2, Champagne 2, Nordfrankreich 1.4, Marseille 1, Algier .7" },
    ITA: { h: "Piemont 2, Lombardei 1, Venetien .8, Triest 1.2, Rom 1, Neapel .8, Sizilien .9, Sardinien .5, Albanien 1.2, Tripolitanien 1.4, Kyrenaika 1.2, Addis Abeba .8, Eritrea .6", f: "Kalabrien 3, Neapel 1.6, Piemont 1.6, Sizilien 1.2, Triest .5, Dodekanes .4, Eritrea .4", l: "Rom 1.5, Lombardei 1.4, Sizilien 1.4, Apulien 1, Tripolitanien .8" },
    JPN: { h: "Hsinking 2, Harbin 1.6, Tsitsihar 1.2, Mukden 1, Seoul .8, Tokio 1.4, Osaka .8, Kyushu .7, Hokkaido .6, Formosa .5, Peking 1, Schantung .7", f: "Hiroshima 3, Tokio 2.6, Kyushu 2, Osaka 1.2, Schanghai .8, Formosa .6", l: "Tokio 1.5, Kyushu 1.4, Wuhan 1.2, Hsinking 1.2, Formosa .8" },
    USA: { h: "Virginia 1.2, Neuengland .7, New York 1, Georgia und Carolina 1, Südtexas 1.2, Kalifornien 1, Washington .9, Chicago .8, Kansas .7, Hawaii .8, Luzon .8", f: "Kalifornien 4, Virginia 1.8, Hawaii 1.4, Washington 1, New York .6, Luzon .6", l: "Virginia 1.2, Kalifornien 1.2, Südtexas 1, Hawaii .8, Luzon .6" },
    SOV: { h: "Kiew 1.8, Winniza 1.6, Minsk 2, Witebsk 1.6, Leningrad 1.6, Moskau 1.6, Odessa 1, Charkow .8, Georgien .8, Baku .5, Usbekistan .5, Wladiwostok 1.4, Chabarowsk 1.4, Tschita 1.4, Burjatien .6", f: "Leningrad 2.4, Krim 1.8, Wladiwostok 1.4, Murmansk .8", l: "Moskau 1.6, Kiew 1.6, Minsk 1.6, Leningrad 1, Wladiwostok 1, Tschita 1" },
    POL: { h: "Warschau 1, Lemberg .5", l: "Warschau 2, Lodz 1, Lublin 1" },
    CHN: { h: "Tschungking 1.4, Changsha 1.6, Xian 1.2, Kwangsi 1.2, Tschengtu .8, Kunming .7, Lanzhou .5" },
    NLD: { h: "Holland 2, Friesland 1, Java 1, Surabaja .6, Sumatra .5", f: "Holland 2, Surabaja 1.6", l: "Holland 2, Java 1" },
    TUR: { h: "Istanbul 2, Ankara 1, Smyrna .8, Ostanatolien .8, Trapezunt .5", f: "Istanbul 2, Smyrna 1" },
    ESP: { h: "Madrid 1.4, Katalonien 1, Andalusien 1, Nordspanien .8", f: "Galicien 2, Valencia 1.6, Andalusien 1.4" },
    SWE: { f: "Stockholm 2, Göteborg 1.4, Småland 1.2" }, NOR: { f: "Oslo 1.6, Bergen 1.4, Trondheim .7" }, GRC: { f: "Athen 2, Saloniki .7" }, YUG: { f: "Dalmatien 2, Montenegro 1.4" }, AUS: { f: "Sydney 2, Melbourne 1" }, CAN: { f: "Atlantikprovinzen 2, British Columbia 1" }, BRA: { f: "Rio de Janeiro 2, Bahia .7" }, ARG: { f: "Buenos Aires 2, La Pampa 1.2" }
  }, o = {};
  for (const c in T) { o[c] = {}; for (const k in T[c]) o[c][k] = T[c][k].split(", ").map(s => { const q = s.lastIndexOf(" "), i = REG.findIndex(r => r.n === s.slice(0, q)); if (i < 0) throw Error("Aufstellung: " + s); return [i, +s.slice(q + 1)]; }); } return o;
})();
// Garnisonen eines Landes als [Provinz, Gewicht], nur eigenes Gebiet
function garnison(S, c, art) {
  const L = (GARNISON()[c]?.[art] || []).filter(([i]) => S.b[i] === c && (art !== "f" || hatHafen(i)) && (art !== "l" || flugfeld(S, i))); if (L.length) return L; const E = [];
  for (let i = 0; i < REG.length; i++) if (S.b[i] === c && (art !== "f" || hatHafen(i)) && (art !== "l" || flugfeld(S, i))) E.push([i, (istKern(i, c) ? .5 : .15) + REG[i].v * .12 + (LAND[c].haupt === i ? .5 : 0) + (art === "f" ? gebStufe(S, i, "hafen") * .3 + gebStufe(S, i, "werft") * .3 : 0)]);
  return E.sort((a, b) => b[1] - a[1]).slice(0, art === "h" ? 10 : 5);
}
// Verteilt n Verbände auf Orte nach Gewicht, jeder Ort bekommt erst dann den nächsten, wenn er dran ist
function verteilen(L, n) { const da = L.map(() => 0), o = []; for (let k = 0; k < n; k++) { let b = 0, w = -1; L.forEach(([, g], j) => { const x = g / (da[j] + 1); if (x > w) { w = x; b = j; } }); da[b]++; o.push(L[b][0]); } return o; }
// Zu Beginn liegt höchstens ein Fünftel der Verbände am selben Ort. Der Rest steht an der übrigen Front und in den Garnisonen
function entzerren(S, c, A) {
  const max = Math.max(1, Math.ceil(A.length * .2)), da = {}, zu = []; for (const a of [...A].sort((x, y) => armZahl(y) - armZahl(x))) (da[a.i] = (da[a.i] || 0) + 1) > max && (da[a.i]--, zu.push(a)); if (!zu.length) return;
  const F = []; for (let i = 0; i < REG.length; i++) if (S.b[i] === c) { const g = REG[i].nb.reduce((s, j) => s + (S.b[j] !== c && krieg(S, c, S.b[j]) ? 1 : 0), 0); if (g) F.push([i, 1 + g * .4 + REG[i].v * .05]); }
  const L = [...F, ...garnison(S, c, "h").filter(([i]) => !F.some(x => x[0] === i))]; for (const a of zu) { let b = -1, w = 0; for (const [i, g] of L) { const n = da[i] || 0; if (n >= max) continue; const x = g / (1 + n * 1.6); if (x > w) { w = x; b = i; } } if (b < 0) return; da[b] = (da[b] || 0) + 1; a.i = a.hh = b; }
}
function aufstellen(S, c) {
  const heer = armVon(S, c).filter(a => !artVon(a)); zuteilen(S, c, heer, armPlan(S, c)).forEach(([a, i]) => { a.i = a.hh = i; }); entzerren(S, c, heer);
  for (const [art, f] of [["f", 1], ["l", 2]]) { const A = armVon(S, c).filter(a => artVon(a) === f).sort((x, y) => armZahl(y) - armZahl(x)), L = garnison(S, c, art); if (A.length && L.length) verteilen(L, A.length).forEach((i, j) => { A[j].i = A[j].hh = i; delete A[j].see; }); }
}
// Besitz neuer Teilprovinzen, der von der Stammprovinz abweicht: niederländische und französische Kolonien. Ältere Spielstände werden einmal angepasst
const BESITZNEU = { "Suriname": "NLD", "Französisch-Guayana": "FRA", "Dschibuti": "FRA" };
function besitzNeu(S) { if (S.bk) return; S.bk = 1; for (const n in BESITZNEU) { const i = REG.findIndex(r => r.n === n), c = BESITZNEU[n]; if (S.b[i] === (n === "Dschibuti" ? "ITA" : "GBR") && S.n[c].lebt && !S.n[c].exil) S.b[i] = c; } }
