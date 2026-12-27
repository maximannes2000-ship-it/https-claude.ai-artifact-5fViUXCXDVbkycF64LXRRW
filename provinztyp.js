// Provinztypen: Wofür eine Provinz im Land steht. Er folgt aus der Ausgangslage von 1939 (Hauptstadt, größte Stadt, Industrie, Ernte, Bodenschätze, Küste, Verkehrswege, Hochschulen).
// Wirkung über drei Wege, die es im Spiel schon gibt: passende Gebäude wirken stärker (lageGut), Aufträge dort laufen schneller (typTempo), Verluste treffen das Land härter (typVerlust).
const PTYP = {
  haupt: { n: "Hauptstadt", k: ["uni", "klinik", "forsch"], t: "Sitz der Regierung. Geht sie verloren, brechen Stabilität und Moral ein", b: "Alle Bauten entstehen hier 10 % schneller", geb: .1 },
  stadt: { n: "Großstadt", k: ["fabrik", "klinik", "schule"], t: "Viele Menschen, viel Gewerbe", b: "Kasernen bilden hier 15 % schneller aus", ein: { kas: .15 } },
  indu: { n: "Industrieregion", k: ["fabrik", "ruest", "kraft"], t: "Fabriken und Werke für das ganze Land", b: "Panzer, Geschütze und Flugzeuge entstehen hier 15 % schneller", ein: { fahr: .15, ruest: .15, flug: .15 } },
  agrar: { n: "Landwirtschaftsregion", k: ["hof", "lager"], t: "Ernährt die Städte", b: "Landwirtschaft wirkt hier stärker" },
  berg: { n: "Bergbauregion", k: ["mine", "raff"], t: "Rohstoffe für Industrie und Heer", b: "Bergwerke und Raffinerien wirken hier stärker" },
  kueste: { n: "Küstenregion", k: ["hafen", "werft"], t: "Tor zum Meer für Handel und Marine", b: "Schiffe entstehen hier 15 % schneller", ein: { werft: .15 } },
  knoten: { n: "Verkehrsknotenpunkt", k: ["knoten", "strasse", "lager"], t: "Hier laufen Straßen und Bahnen zusammen", b: "Verkehrswege entstehen hier 25 % schneller", bau: ["knoten", "strasse", "bruecke", "lager"], bauz: .25 },
  forsch: { n: "Forschungsstandort", k: ["uni", "forsch", "schule"], t: "Hochschulen und Labore", b: "Universitäten und Forschungszentren wirken hier stärker" },
}, PTYPBONUS = .12;
// Städte mit etwa 700 000 Einwohnern und mehr um 1939 und Städte mit alten oder führenden Hochschulen
const GROSSST = new Set("Hamburg|Wien|Köln|Duisburg|München|Leipzig|Essen|Dresden|Breslau|Frankfurt|Frankfurt am Main|Manchester|Glasgow|Liverpool|Leeds|Marseille|Lyon|Mailand|Turin|Neapel|Genua|Barcelona|Amsterdam|Rotterdam|Kopenhagen|Bukarest|Budapest|Leningrad|Charkow|Baku|Gorki|Odessa|Taschkent|Rostow am Don|Istanbul|Alexandria|Johannesburg|Kapstadt|Casablanca|Bombay|Kalkutta|Madras|Haiderabad|Karatschi|Rangun|Singapur|Bangkok|Saigon|Manila|Batavia|Surabaja|Schanghai|Peking|Tientsin|Wuhan|Kanton|Mukden|Harbin|Nanking|Tschungking|Hongkong|Osaka|Nagoya|Kobe|Yokohama|Seoul|Sydney|Melbourne|Montreal|Toronto|New York|Chicago|Philadelphia|Detroit|Los Angeles|Cleveland|Baltimore|St. Louis|Boston|Pittsburgh|San Francisco|Rio de Janeiro|São Paulo|Rosario|Recife|Guadalajara|Lodz".split("|"));
const HOCHSCH = new Set("Göttingen|Heidelberg|Freiburg|Freiburg im Breisgau|Cambridge|Oxford|Edinburgh|Straßburg|Toulouse|Grenoble|Uppsala|Lund|Krakau|Pisa|Bologna|Padua|Zürich|Leiden|Gent|Coimbra|Salamanca|Tomsk|Kasan|Kyoto|Sendai|Szeged|Debrecen|Klausenburg|Aarhus|Turku|Princeton|Berkeley|Boston|Córdoba|La Plata|Haifa|Madison|Minneapolis|Lemberg|Brünn|Montpellier".split("|"));
let ptypMemo = null;
function provTyp(i) {
  if (ptypMemo) return ptypMemo[i]; const B = wBasis(), HA = new Set(Object.values(LAND).map(l => l.haupt)), jeLand = {}; REG.forEach((r, j) => (jeLand[r.z] ??= []).push(j)); ptypMemo = REG.map(() => null);
  const roh = RK.filter(k => !["nahrung", "holz", "uran"].includes(k)), welt = Object.fromEntries(RK.map(k => [k, B.f[k].reduce((s, x) => s + x, 0) || 1])), stadt = (j, M) => { const O = MEER.orte[j] || []; let n = 0; for (let q = 0; q < O.length; q += 4) if (M.has(O[q])) n++; return n; };
  for (const c in jeLand) { const L = jeLand[c], schnitt = f => Math.max(1e-6, L.reduce((s, j) => s + f(j), 0) / L.length), fa = j => REG[j]._v ?? REG[j].v, mF = schnitt(fa), mN = L.reduce((s, j) => s + B.f.nahrung[j], 0) / Math.max(.01, L.reduce((s, j) => s + B.pop[j], 0));
    for (const j of L) { if (HA.has(j)) { ptypMemo[j] = "haupt"; continue; } const g = [
      ["indu", gebStart(j, "fabrik") * .32 + Math.min(1, fa(j) / mF / 2.4) * (gebStart(j, "fabrik") > 1 ? .5 : .1)], ["stadt", stadt(j, GROSSST) ? 1.2 + stadt(j, GROSSST) * .1 : 0], ["berg", Math.min(1.15, roh.reduce((s, k) => s + B.f[k][j] / welt[k], 0) * 26)],
      ["agrar", Math.min(1.1, (["wueste", "berge"].includes(gelArt(j)) ? .7 : 1.05) * B.f.nahrung[j] / Math.max(.01, B.pop[j]) / Math.max(1e-6, mN) * .37)], ["kueste", REG[j].c && MEER.hafen[j] ? .52 + gebStart(j, "werft") * .35 + (gebStart(j, "hafen") > 1 ? .2 : 0) : 0], ["knoten", REG[j].nb.length > 5 && gebStart(j, "knoten") > 0 || REG[j].nb.length > 7 ? .16 + REG[j].nb.length * .04 + gebStart(j, "knoten") * .1 : .1], ["forsch", stadt(j, HOCHSCH) ? 1.05 : 0]];
      ptypMemo[j] = g.sort((x, y) => y[1] - x[1])[0][0]; } }
  return ptypMemo[i];
}
const typPasst = (i, k) => PTYP[provTyp(i)].k.includes(k);
// Tempo eines Auftrags am Ort: Gebäude und Einheiten
function typTempo(q) { if (q.i == null) return 1; const T = PTYP[provTyp(q.i)]; if (q.t === "geb") return 1 + (T.geb || 0) + (T.bau?.includes(q.k) ? T.bauz : 0); return 1 + (T.ein?.[TYP[q.k]?.ort] || 0); }
// Zeichen des Provinztyps für Karte und Fenster
const PTYPZ = { haupt: "M12 2l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.200l-6.100 3.400 1.400-6.800L2.200 9.100l6.900-.800z", stadt: "M3 21V9h6v12M9 21V4h7v17M16 21v-9h5v9M5 12h2M5 16h2M11 8h3M11 12h3M11 16h3", indu: "M3 21V11l5 3v-3l5 3V5h3v16M16 21V9h5v12zM3 21h18", agrar: "M12 22V8M12 12q-5 0-6-5 5 0 6 5q0-5 6-5-1 5-6 5M12 18q-5 0-6-5 5 0 6 5q0-5 6-5-1 5-6 5M12 7q-2-2 0-5 2 3 0 5", berg: "M4 5q8-4 16 0M12 3v18M5 21l4-6M19 21l-4-6", kueste: "M12 7v14M8 10h8M4 14q1 7 8 7t8-7M12 7a2 2 0 100-4 2 2 0 000 4", knoten: "M6 21L10 3M18 21L14 3M8 8h8M7 13h10M6 18h12", forsch: "M9 3h6M10 3v7l-6 10q0 1 1 1h14q1 0 1-1l-6-10V3M7 16h10" };
const ptypBild = t => `<svg class="ptyp" viewBox="0 0 24 24" aria-hidden="true"><path d="${PTYPZ[t]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
