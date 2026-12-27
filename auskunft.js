// Fragen in eigenen Worten: Das Spiel antwortet sofort aus dem Spielstand, auch ohne KI-Spielleitung. Es vergeht keine Zeit.
// frageAntwort gibt null zurück, wenn die Frage nicht sicher erkannt ist. x ist die Antwort, T sind passende Befehle zum Antippen.
const ERKL = {
  "Versorgung|Nachschub|Versorgung der Truppen": "Wie viel Essen, Treibstoff und Munition ankommt. Hängt an Bahnen, Straßen, Lagern und der Entfernung zur Hauptstadt. Unter 60 kämpfen Truppen schlechter und verlieren Zustand.",
  "Moral|Moral des Landes": "Wie entschlossen die Truppen sind. Siege, gute Versorgung und Pausen heben sie, Verluste und Hunger senken sie.",
  "Erfahrung": "Wächst durch Gefechte und Übungen. Erfahrene Einheiten kämpfen besser. Neue Rekruten senken den Schnitt.",
  "Gesundheit|Stärke": "Anteil der Soldaten und Fahrzeuge, die einsatzfähig sind. Verstärken füllt sie auf.",
  "Einsatzbereitschaft|Zustand": "Wie frisch der Verband ist. Märsche und Gefechte ermüden, Ruhe bei guter Versorgung erholt.",
  "Kampfwert": "Alles zusammen: Einheiten, Technik, Erfahrung, Moral, Zustand und Versorgung.",
  "Angriff": "Stärke, wenn dieser Verband angreift. Gelände, Wetter und Befestigungen kommen dazu.",
  "Verteidigung": "Stärke, wenn der Verband angegriffen wird. In Provinzen: Bonus durch Gelände und Befestigungen.",
  "Geschwindigkeit|Marschtempo|Tempo": "Strecke im Monat über freies Land. Straßen, Bahn, Gelände, Wetter und Nachschub ändern sie.",
  "Reichweite": "So weit kommen Schiffe vom nächsten Hafen und Flieger von ihrem Flugplatz.",
  "Infrastruktur": "Straßen, Bahnen und Brücken. Sie beschleunigen Truppen, Nachschub und Handel.",
  "Zufriedenheit|Zufrieden": "Wie zufrieden die Menschen sind. Niedrige Werte bringen Streiks und Unruhen.",
  "Stabilität": "Wie fest die Regierung sitzt. Unter 40 drohen Krisen und Regierungswechsel.",
  "Widerstand": "Gegenwehr in besetzten Gebieten. Er senkt den Ertrag und führt zu Anschlägen. Truppen, Hilfe und eine örtliche Verwaltung senken ihn.",
  "Bauplätze frei": "Jede Provinz hat Platz für eine bestimmte Zahl an Gebäudestufen. Große Städte haben mehr.",
  "Bautrupps frei": "So viele Bauten können im ganzen Land zugleich laufen. Zivilindustrie und Technik bringen mehr.",
  "Strom für Betriebe|Energie|Energieversorgung": "Reicht der Strom nicht, laufen Fabriken langsamer. Kraftwerke helfen.",
  "Industriewert": "Leistung der Betriebe in dieser Provinz. Sie zählt zur Industrie des Landes.",
  "Treibstoff": "Anteil des Ölbedarfs der Truppen, der gedeckt ist. Ohne Öl stehen Panzer, Flieger und Schiffe.",
  "Ersatzteile": "Ohne Stahl, Kautschuk und Aluminium verschleißen Fahrzeuge schneller.",
  "Befestigung": "Bunker geben Verteidigern einen Bonus. Artillerie und Bomber mindern ihn.",
  "Technologiestufe": "Stufe der Ausrüstung. Jede Stufe bringt etwa 10 % mehr Angriff und Verteidigung. Alte Einheiten lassen sich modernisieren.",
  "Unterhalt": "Laufende Kosten im Monat für Sold, Betrieb und Wartung.",
  "Lufthoheit": "Wer den Himmel über einer Provinz beherrscht. Sie hilft im Gefecht und schützt vor Bombern.",
  "Schutz der Handelswege": "Anteil der Einfuhr über See, der ankommt. Feindliche Flotten und U-Boote senken ihn.",
  "Lebensstandard": "Einkommen, Versorgung und Wohnen. Er hebt die Zufriedenheit.",
  "Wunsch nach Eigenständigkeit": "Hohe Werte führen zu Autonomieforderungen und Aufständen.",
  "Engste Stelle": "Hier hängen die meisten Einheiten an der schwächsten Strecke. Ein Ausbau an dieser Stelle hilft allen dahinter.",
  "Belastung hier": "Links die Einheiten, deren Nachschub durch diese Provinz läuft, rechts was Bahn und Straßen schaffen.",
};
// Was die Zufriedenheit drückt, in Punkten: Die Simulation rechnet einmal mit und einmal ohne die Last
function zufrGruende(S, c = S.ich) {
  const w = S.w[c], st = w.steuer, summe = (X, ges = 1) => { const z = gruppenZiel(S, c, X); return GK.reduce((s, k) => s + (z[k] + (ges ? gesetzDruck(S, c, k) : 0)) * GEWICHT[k], 0); }, ist = summe({}), ohne = q => summe({ w: { ...w, ...q } }) - ist, pc = x => `${zahl1(x)} %`, o = [
    [`Preise steigen um ${pc(w.infl)} im Jahr`, ohne({ infl: Math.min(w.infl, 4) })], [`${pc(w.alo)} sind ohne Arbeit`, ohne({ alo: Math.min(w.alo, 5) })], ["Lebensmittel fehlen", summe({ satt: 1 }) - ist], ["der Krieg", summe({ frieden: 1 }) - ist],
    [`die Einkommensteuer von ${pc(st.ein)}`, ohne({ steuer: { ...st, ein: Math.min(st.ein, 16) } })], [`die Verbrauchssteuer von ${pc(st.verbrauch)}`, ohne({ steuer: { ...st, verbrauch: Math.min(st.verbrauch, 9) } })], [`die Gewinnsteuer von ${pc(st.gewinn)}`, ohne({ steuer: { ...st, gewinn: Math.min(st.gewinn, 26) } })],
    ["Betriebe stehen teilweise still", ohne({ last: 1 })], ["Gesetze, die Freiheiten oder Löhne einschränken", summe({}, 0) - ist], ["die schlechte Moral", Math.max(0, 55 - S.n[c].moral) * .28], ["die unbeliebte Regierung", Math.max(0, 50 - S.pol[c].bel) * .12]];
  return { ziel: ist, L: o.filter(x => x[1] >= .3).sort((a, b) => b[1] - a[1]) };
}
// Kampfkraft eines fremden Landes gegen die eigene, so ungenau, wie die Aufklärung es zulässt
function kraftVergleich(S, c) { const u = unschaerfe(S, c), q = staerke(S, c) * (1 + (hashZahl(S.spiel + c + S.jahr + S.monat + "k") - .5) * 2 * u) / Math.max(.1, staerke(S, S.ich)); return { q, t: q > 2.5 ? "viel stärker als du" : q > 1.25 ? "stärker als du" : q > .8 ? "etwa so stark wie du" : q > .4 ? "schwächer als du" : "viel schwächer als du", unsicher: u > .1 }; }
const mitVz = x => x > 0 ? `+${x}` : String(x).replace("-", "−");
const ANLEITUNG = [
  [/ (bau\w*|errichte\w*) /, "Tipp auf der Karte eine deiner Provinzen an, dann „Bauen“, und wähl ein Gebäude. Du kannst auch schreiben, zum Beispiel „Baut eine Fabrik in ORT“."],
  [/ (greif\w*|angreif\w*|erober\w*|besetz\w*|krieg) /, "Tipp auf der Karte einen Verband an, dann „Angreifen“ und die Provinz daneben. Vorher siehst du die Aussicht. Im Frieden musst du dem Land erst den Krieg erklären."],
  [/ (beweg\w*|verleg\w*|verschieb\w*|zieh\w*|schick\w*|steuer\w*) .*(truppen?|verb\w*|arme\w*|einheit\w*|flotte\w*|schiffe?|soldaten) /, "Tipp auf der Karte einen Verband an und dann das Ziel. Du siehst Weg und Dauer, bevor du bestätigst."],
  [/ (ausbild\w*|bild\w*|rekrutier\w*|stell\w*|bekomm\w*) .*(truppen?|soldaten|einheit\w*|panzer\w*|infanterie|divisionen?|armee) /, "Tipp eine Provinz mit Kaserne oder Werk an, dann „Ausbilden“, und wähl die Einheit. Oder schreib „Stellt 1 Infanterie auf“."],
  [/ (forsch\w*|erforsch\w*|technik\w*|technologi\w*) /, "Tipp unten auf „Forschung“, wähl eine Technik im Forschungsbaum und dann „Erforschen“. Ein Projekt läuft über mehrere Runden."],
  [/ (spar\w*|geld|verdien\w*|einnahmen|schulden|reich) /, "Tipp unten auf „Wirtschaft“ und dann auf „Finanzen“. Dort wählst du eine Strategie wie „Sparen“ und änderst die Steuern."],
  [/ (handel\w*|kauf\w*|verkauf\w*|importier\w*|exportier\w*) /, "Tipp unten auf „Wirtschaft“ und dann auf „Handel“. Wähl eine Ware und ein Land. Oder schreib „Kauft Öl aus Rumänien“."],
  [/ (buendnis\w*|verbuend\w*|partner|freund\w*) /, "Verbessere zuerst die Beziehungen und handle mit dem Land. Dann schreib „Bietet … ein Bündnis an“. Die Aussicht siehst du unter „Regierung“ und „Diplomatie“."],
  [/ frieden /, "Schreib „Schließt Frieden mit …“ oder verhandle unter „Regierung“ und „Diplomatie“ mit dem Land."],
  [/ (speicher\w*|sicher\w*) /, "Das Spiel sichert jede Runde von selbst. Weitere Spielstände findest du oben im Menü."]];
const FRAGEWORT = /^ (und |aber |sag mal |bitte )?(wie|was|warum|wieso|weshalb|wer|wen|wem|wo|woran|womit|wann|welche\w*|mit wem|gegen wen|an was|bin ich|sind wir|haben wir|habe ich|hab ich|kann ich|koennen wir|reicht|reichen|fehlt|fehlen|gibt es) /;
function frageAntwort(S, text) {
  if (!S?.n?.[S.ich]?.lebt || /[.;!?\n]\s*\S/.test(String(text).trim())) return null; const t = platt(String(text).replace(/\?/g, " ")); if (!FRAGEWORT.test(t) || fragtStab(t)) return null;
  steuerungStart(S); const c = S.ich, w = S.w[c], p = S.pol[c], G = genannt(text), z = G.l.find(x => x !== c), r = Math.round, ein = (x, a, b) => `${x} ${x === 1 ? a : b}`, grenze = x => LAND[x] && grenzt(S, c, x), A = (x, ...T) => ({ x, T: T.flat().filter(Boolean) }), wie = / wie (viel|viele|gross|hoch|stark|lange|steht|stehen|geht|gut|schlecht) /.test(t), F = feinde(S, c).filter(x => !S.n[x].exil);
  if (/^ (und |aber |sag mal |bitte )?(wie|womit|wo) (kann |koennen |soll |geht |muss |macht man |mache ich )?/.test(t) && !wie && / (ich|man|wir|geht) /.test(t) && !/ (gewinn\w*|sieg\w*) /.test(t)) { const a = ANLEITUNG.find(([re]) => re.test(t)); if (a) return A(a[1].replace("ORT", REG[LAND[c].haupt].n)); }
  if (/ (gewinn\w*|sieg\w*|spielziel|ziel des spiels) /.test(t) && !z && / (ich|man|wir|spiel\w*|sieg\w*) /.test(t)) { const L = Object.keys(SIEGWEG).map(k => [k, wegStand(S, k).p]).sort((a, b) => b[1] - a[1]).slice(0, 3); return A(`Es gibt ${Object.keys(SIEGWEG).length} Wege zum Sieg. Am weitesten bist du hier: ${aufz(L.map(([k, q]) => `${SIEGWEG[k].n} (${q} %)`))}. Was dafür noch fehlt, steht unter „Weltkarte“ und „Ziele“.`); }
  // Truppen und Gegner
  if (/ was (kostet|kosten|braucht) | wie (teuer|lange dauert) /.test(t)) { const ty = TK.find(k => new RegExp(` ${TYP[k].re.source} `).test(t)), b = ty ? null : BK.find(k => new RegExp(` (${BAUT[k].re.source}) `).test(t)), s = ty ? `Stellt 1 ${TYP[ty].n} auf` : b ? bautText(b, bauVorschlaege(S, 40).find(x => x.k === b)?.i ?? LAND[c].haupt) : ""; if (s) { const R = ratZeile(S, s), n = ty ? TYP[ty].n : BAUT[b].n; if (R) return A(`${n}: ${R.kosten}. ${R.mehr ? `${R.mehr}.` : ""}`.replace(/\.\.$/, "."), s); const q = pruefeListe(S, deute(S, s).aktionen)[0]; return A(`${n} geht gerade nicht${q?.grund ? `: ${q.grund.replace(/^\d+ × [^:]+: /, "").replace(/\.$/, "")}` : ""}.`); } }
  if (/ (soldaten|truppen|armee|heer|divisionen|einheiten|schiffe|flotte|flugzeuge|luftwaffe|panzer|verbaende) /.test(t) && (/ wie (viele?|gross|stark) /.test(t) || / wo (sind|steht|stehen) /.test(t)) && !z) {
    armStart(S); const L = armVon(S, c), n = a => L.filter(x => artVon(x) === a).reduce((s, x) => s + x.eh.length, 0), leute = L.reduce((s, x) => s + x.eh.reduce((q, u) => q + (TYP[u.k]?.ps || 0) * (u.p ?? 1), 0), 0), orte = [...new Map(L.filter(a => artVon(a) === (/ (schiffe|flotte) /.test(t) ? 1 : / (flugzeuge|luftwaffe) /.test(t) ? 2 : 0)).sort((a, b) => b.eh.length - a.eh.length).map(a => [ortName(ortVon(a)), 1])).keys()].slice(0, 3);
    return A(`Dein Heer hat ${ehWort(n(0))}, die Flotte ${ehWort(n(1))} und die Luftwaffe ${ehWort(n(2))}, zusammen rund ${r(leute).toLocaleString("de-DE")} Tausend Leute.${orte.length ? ` Die größten Verbände stehen hier: ${aufz(orte)}.` : ""}`); }
  if (/ (mit wem|gegen wen) .*krieg | (bin ich|sind wir) .*krieg | wer sind (meine|unsere) (feinde|gegner) /.test(t) && !z) return A(F.length ? `Du bist im Krieg mit ${aufz(F.map(dativ))}.` : "Du bist mit niemandem im Krieg.");
  if (/ (bedroh\w*|gefaehrlich\w*|staerkste\w* (gegner|feind|nachbar|rivale)|hass\w*|feindlich\w*|angreifen) /.test(t) && !z && / (wer|welche\w*|wo) /.test(t)) {
    const L = Object.keys(LAND).filter(x => x !== c && S.n[x].lebt && !S.n[x].exil && !verb(S, c, x) && (krieg(S, c, x) || (S.bez[x] || 0) < -15)).map(x => ({ x, g: (krieg(S, c, x) ? 100 : -S.bez[x]) * (grenze(x) ? 1.6 : 1) * Math.min(2, .4 + kraftVergleich(S, x).q) })).sort((a, b) => b.g - a.g).slice(0, 3);
    return A(L.length ? `${L.map(({ x }) => `${LAND[x].name}: ${krieg(S, c, x) ? "im Krieg mit dir" : `Beziehung ${mitVz(r(S.bez[x]))}`}${grenze(x) ? ", grenzt an dein Land" : ""}, ${kraftVergleich(S, x).t}`).join(". ")}.` : (q => `Niemand ist dir gerade feindlich gesinnt.${q ? ` Das stärkste Land an deiner Grenze ist ${LAND[q].nom}, ${kraftVergleich(S, q).t}.` : ""}`)(Object.keys(LAND).filter(x => x !== c && S.n[x].lebt && !S.n[x].exil && !verb(S, c, x) && grenze(x)).sort((a, b) => staerke(S, b) - staerke(S, a))[0]), L.some(({ x }) => grenze(x)) ? "Befestigt die Grenzen" : ""); }
  if (z && S.n[z].lebt && (/ (stark|staerker|stark ist|besieg\w*|schlag\w*|gewinn\w*|erober\w*|angreifen|ueberleg\w*) /.test(t))) { const K = kraftVergleich(S, z), Z = ziele(S, z).slice(0, 2), fr = krieg(S, c, z); return A(`${gross(LAND[z].nom)} ${mz(z) ? "sind" : "ist"} ${K.t}${K.unsicher ? ", das ist nur eine grobe Schätzung" : ""}. ${verb(S, c, z) ? "Ihr seid verbündet." : `${Z.length ? `Beste Aussicht hättest du bei ${aufz(Z.map(q => `${REG[q.i].n} (${rund(q.p * 100)} %)`))}.` : "Deine Truppen erreichen dort gerade keine Provinz."}${fr ? "" : " Ihr seid im Frieden, ein Angriff wäre eine Kriegserklärung."}`}`, K.unsicher && !verb(S, c, z) ? `Baut ein Agentennetz in ${dativ(z).replace(/^(der|den|dem) /, "$1 ")} auf` : ""); }
  if (z && S.n[z].lebt && / (denkt|haelt|mag|moegen|verhaeltnis|beziehung\w*|steht|stehen|hass\w*|sauer|boese) /.test(t)) return A(`${LAND[z].name}: Beziehung ${mitVz(r(S.bez[z] || 0))} von 100. ${haltung(S, z)}.`, verb(S, c, z) || krieg(S, c, z) ? "" : `Verbessert die Beziehungen zu ${dativ(z)}`);
  if (/ (verbuendete\w*|buendnis|partner|freunde) /.test(t) && !z && / (wer|welche\w*|haben|habe|bin|sind) /.test(t)) { const M = mitglieder(S).filter(x => x !== c); if (M.length) return A(`Mit dir verbündet: ${aufz(M.map(x => LAND[x].name))}.`); const C = Object.keys(LAND).filter(x => x !== c && S.n[x].lebt && !S.n[x].exil).sort((a, b) => buendnisP(S, b) - buendnisP(S, a))[0]; return A(`Du hast noch keine Verbündeten. Die beste Aussicht hast du bei ${dativ(C)} (${rund(buendnisP(S, C) * 100)} %).`); }
  // Menschen und Regierung
  if (/ (zufrieden\w*|unzufrieden\w*|stimmung|streik\w*|protest\w*|unruhe\w*) /.test(t) && !z) { const Q = zufrGruende(S), d = Q.ziel - p.zufr, G2 = [...GK].sort((a, b) => p.g[a] - p.g[b]).slice(0, 2);
    return A(`Die Zufriedenheit liegt bei ${r(p.zufr)} von 100 und ${d > 1 ? "steigt gerade" : d < -1 ? "sinkt gerade" : "bleibt etwa gleich"}.${Q.L.length ? ` Am meisten drückt: ${aufz(Q.L.slice(0, 3).map(([n, q]) => `${n} (−${zahl1(q)})`))}.` : " Nichts drückt sie stark."} Am unzufriedensten: ${aufz(G2.map(k => `${GRUPPE[k]} (${r(p.g[k])})`))}.`, d < 1 || p.zufr < 60 ? bessereLaune(S) : []); }
  if (/ wahl(en)? /.test(t) && / wann /.test(t)) return A(p.wahl != null ? `Die nächste Wahl ist im ${monatName(p.wahl)}. Die Zustimmung zur Regierung liegt bei ${r(p.bel)} von 100.` : "In deinem Land wird nicht gewählt. Mit „Führt freie Wahlen ein“ kannst du das ändern.");
  if (/ minister\w* | kabinett /.test(t) && / (wer|welche\w*) /.test(t)) { const L = Object.keys(AMT).filter(a => S.kab?.[a]); return A(L.length ? `Besetzt sind ${L.length} von ${Object.keys(AMT).length} Ämtern, darunter ${aufz(L.slice(0, 4).map(a => `${S.kab[a].name} (${AMT[a]})`))}. Alle unter „Regierung“ und „Kabinett“.` : "Dein Kabinett ist noch leer. Unter „Regierung“ und „Kabinett“ besetzt du die Ämter."); }
  if (/ (einwohner|menschen|bevoelkerung) /.test(t) && / wie (viele?|gross|hoch) /.test(t) && !z) return A(`In deinem Land leben ${zahl1(kennzahlen(S, c).pop)} Millionen Menschen.`);
  if (/ (provinzen|regionen|gebiete) /.test(t) && / wie viele /.test(t) && !z) { const B = besitz(S, c), f = B.filter(i => REG[i].o !== c).length; return A(`Du hast ${ein(B.length, "Provinz", "Provinzen")}${f ? `, davon ${f} besetzt` : ""}.`); }
  // Wirtschaft
  const W = rohAus(t)[0]; if (W && !z && (/ wie (viel|viele|lange|hoch|steht) | (reicht|reichen|genug|vorrat|vorraete|fehlt|fehlen|knapp|haben wir|habe ich) /.test(t))) { const D = leisteDetail(S, W); return A(`${D.n}: ${D.bestand} auf Lager, ${D.aend} ${D.je}. ${D.satz}`, D.taten); }
  if (/ (fehlt|fehlen|knapp|mangel) /.test(t) && !z && t.split(" ").length < 10) { const L = gehandelt(S).filter(k => ROH[k][4] >= .02 && bedarf(S, c, k) > 1e-8 && (w.deck[k] ?? 1) < .97); return A(L.length ? `Es fehlt: ${aufz(L.map(k => `${ROH[k][0]} (${r(w.deck[k] * 100)} % des Bedarfs)`))}.` : "Gerade fehlt dir kein wichtiger Rohstoff.", L.length ? "Deckt alle Fehlmengen" : ""); }
  if (/ (inflation|teuerung|preise|preisanstieg) /.test(t) && !W && !z) return A(`Die Preise steigen um ${zahl1(w.infl)} % im Jahr. ${w.infl > 8 ? "Das schadet Wirtschaft und Stimmung." : w.infl > 4 ? "Das drückt auf die Stimmung." : "Das ist wenig."}`, w.infl > 4 ? "Gebt dem zivilen Aufbau Vorrang vor der Rüstung" : "");
  if (/ (arbeitslos\w*|ohne arbeit) /.test(t) && !z) return A(`${zahl1(w.alo)} % der Menschen sind ohne Arbeit.${w.alo > 5 ? " Neue Fabriken schaffen Stellen." : " Das ist wenig."}`, w.alo > 5 ? "Baut ein Industriegebiet" : "");
  if (/ (steuern?|steuersaetze) /.test(t) && / (wie|welche\w*|was) /.test(t) && !z) return A(`Einkommensteuer ${zahl1(w.steuer.ein)} %, Gewinnsteuer ${zahl1(w.steuer.gewinn)} %, Verbrauchssteuer ${zahl1(w.steuer.verbrauch)} %. Ändern kannst du sie unter „Wirtschaft“ und „Finanzen“.`);
  if (/ (geld|vermoegen|kasse|haushalt|schulden|pleite|einnahmen|ausgaben|defizit|ueberschuss) /.test(t) && !z && !istSparfrage(text)) { const H = haushaltsPlan(S), g = geldReicht(S); return A(`In der Kasse sind ${fmtGeld(w.gold)}. Im Monat nimmst du ${fmtGeld(H.ein)} ein und gibst ${fmtGeld(H.ein - H.monat)} aus, das macht ${H.monat >= 0 ? "ein Plus" : "ein Minus"} von ${fmtGeld(Math.abs(H.monat))}.${g < Infinity ? ` So reicht das Geld noch ${rundenText(S, g * takt(S))}.` : ""} Die Schulden betragen ${fmtGeld(w.schuld)}.`, H.monat < 0 ? sparTipps(S).slice(0, 3).map(x => x.t) : []); }
  if (/ (woran|was|an was|welche\w*) .*(forsch\w*|erforsch\w*) /.test(t) && !z) { const L = alleZiele(S, c); return A(L.length ? `Deine Forscher arbeiten an: ${aufz(L.map(id => `${techM(id)[4]} (noch ${techRund(S, c, techM(id))})`))}.` : "Gerade läuft kein Forschungsprojekt.", techZiele(S, c).length < forschPlaetze(S, c) ? forschTexte(S).slice(0, 2) : []); }
  if (/ (gebaut|bauen wir|baustellen?|ausgebildet|in arbeit|produziert) /.test(t) && / (was|welche\w*|wie viele?) /.test(t) || / wann .* fertig /.test(t)) { const E = wsEnde(S), L = [...wsVon(S).map(q => alsAuftrag_(S, q, E)), ...projekte(S).map(q => ({ n: q.name, p: q.f, t: terminText(S, q) }))]; return A(L.length ? `In Arbeit ${L.length === 1 ? "ist ein Auftrag" : `sind ${L.length} Aufträge`}: ${L.slice(0, 5).map(q => `${q.n} (${r((q.p || 0) * 100)} %, ${q.t[0].toLowerCase() + q.t.slice(1)})`).join(", ")}.` : "Gerade wird nichts gebaut oder ausgebildet."); }
  // Begriffe
  if (/^ (was (ist|sind|heisst|bedeutet|bringt|bringen)|wozu|wofuer) /.test(t)) { const k = Object.keys(ERKL).find(q => q.split("|").some(n => t.includes(platt(n)))); if (k) return A(`${k.split("|")[0]}: ${ERKL[k]}`); }
  return null;
}
