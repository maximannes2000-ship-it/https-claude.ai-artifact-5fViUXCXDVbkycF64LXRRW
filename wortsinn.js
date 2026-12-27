// Verneinung und Umschreibung im Freitext. „Greift Frankreich nicht an“ darf nie einen Angriff auslösen.
// Jeder Satzteil wird für sich gelesen. In einem verneinten Teil bleiben nur Taten übrig, die etwas beenden, begrenzen oder abwehren.
const NEINWORT = / (nicht|nie|niemals|keinesfalls|keineswegs|unterlasst|verzichtet|kein|keine|keinen|keinem|keiner|keinerlei) /, NEINSATZ = / (damit|sodass|so dass|dass|weil|wenn|falls|solange|bevor|bis|ob|obwohl) .*(nicht|nie|kein\w*) /, NEINFLOSKEL = / nicht (nur|mehr als|weniger als|laenger als|zuletzt) | keine? (kosten|muehen?) (scheuen|scheut) | nicht (benoetigt|genutzt|gebraucht|rentabl|verbuendet|besetzt|ausgelastet|noetig|notwendig)\w* /g;
const istNein = t => !NEINSATZ.test(t) && NEINWORT.test(t.replace(NEINFLOSKEL, "  "));
const istAuftrag = t => /^ (bitte |jetzt |dann |lieber |stattdessen |dafuer )*(\w{2,}t|gib|nimm|tut) /.test(t);
// Teilt einen Satz mit Verneinung: [[Teil, verneint]]. „Greift nicht an, sondern baut Bunker“ enthält einen echten Auftrag
function neinTeile(x) {
  if (!istNein(platt(x))) return [[x, false]]; const o = []; let nach = false;
  for (const [j, s] of x.split(/(,?\s+sondern\s+|,?\s+aber\s+|,?\s+stattdessen\s+|,?\s+und\s+|,\s+)/i).entries()) { if (j % 2) { nach = /sondern|aber|stattdessen/i.test(s); continue; } if (!s.trim()) continue; const t = platt(s), n = istNein(t), eigen = n || nach || istAuftrag(t); if (o.length && !eigen) o[o.length - 1][0] += " und " + s; else o.push([s, n]); }
  return o;
}
// Taten, die auch in einem verneinten Satz gemeint sein können
const neinErlaubt = a => a.art === "austritt" || a.art === "frieden" || a.art === "lenk" && /^(ende:|nichts:|arm:(ab|halt|stopp|ruhe|stell|auto:0|amod:0|fuell:0)(:|$)|staat:(asyl:zu|wehr:frei|druck:0|[a-z]+:(0|aus|weg|nein)(:|$)))/.test(a.name || "") || a.art === "truppe" && /^aufl/.test(a.name || "");
// Umschreibungen, die dasselbe meinen wie ein Befehl, den der Stab schon kennt
const folgtStab = t => /^ ((macht|tut) (bitte |alles |das )*was .*(stab|minister\w*|berater\w*) .*|(uebernehmt|befolgt|folgt) (alle |den |die |dem )*(vorschlaege?n?|vorschlag|empfehlung\w*|rat)( .*)?|(setzt|nehmt) (alle |den |die )*(vorschlaege|empfehlungen) .*(um|an)|macht? (du|ihr)( mal)?|entscheidet selbst) $/.test(t) && !/ nicht | keine /.test(t), fragtStab = t => /^ (was|welche\w*) /.test(t) && / (tun|machen|mache|naechste\w*|sinnvoll|raet\w*|empfiehl\w*|empfehl\w*|lohnt)[ ?]/.test(t);   // „Macht, was der Stab vorschlägt“ und „Was soll ich tun?“
// Ein örtlicher Auftrag darf bei einem fremden oder unbekannten Ort nicht landesweit gelten.
function istGebaeudereparatur(t) {
  if (/ (schiffe?|flotten?|u boote?|kriegsschiffe?|flugzeuge?|panzer) /.test(t)) return false;
  if (/ (behebt|beseitigt) /.test(t) && !/ (schaeden|kriegsschaeden) /.test(t)) return false;
  const auftrag = t.replace(/^ (bitte |jetzt |dann )+/, " ");
  return /^ (repariert|repariere|reparier|reparieren|behebt|beseitigt|flickt|ausbessern) /.test(auftrag)
    || /^ (setzt .* instand|baut .* wieder auf) $/.test(auftrag);
}
function reparaturHinweis(S, text, t) {
  if (!istGebaeudereparatur(t)) return "";
  const R = regionAus(S, text);
  if (R.some(i => S.b[i] !== S.ich)) return "Du kannst nur in eigenen Provinzen reparieren. Nenne eine Provinz, die du kontrollierst.";
  if (!R.length && t.includes(" in ")) {
    const L = genannt(text).l.filter(c => c !== S.ich);   // „in Polen“: gemeint sind die Provinzen dieses Landes, die man selbst hält
    if (L.length === 1) { const E = besitz(S, S.ich).filter(i => REG[i].o === L[0]); if (E.length) return schadenListe(S, S.ich).some(x => E.includes(x.i)) ? "" : `In deinen Provinzen in ${dativ(L[0])} ist nichts beschädigt.`; }
    const ort = t.split(" in ").pop().trim().replace(/^ganz /, "");
    if (ort !== platt(LAND[S.ich].name).trim() && ort !== platt(dativ(S.ich)).trim() && !/^((allen|saemtlichen) (eigenen |unseren )?(provinzen|regionen|gebieten)|(unserem|meinem|eigenen) land)$/.test(ort))
      return "Ich kann den Reparaturort nicht zuordnen. Nenne eine eigene Provinz oder schreibe „Repariert alle Schäden“.";
  }
  if (R.length === 1 && !schadenListe(S, S.ich).some(x => x.i === R[0])) return `${REG[R[0]].n}: Dort ist nichts beschädigt.`;
  return "";
}
// Was man auf der Karte oder in einem Fenster selbst einstellt: Der Stab sagt, wo, statt etwas anderes zu tun
function wegweiser(S, A) {
  const t = platt(A); if (/[.;!?\n]\s*\S/.test(A) || / nicht /.test(t)) return "";
  if (/^ (reisst|reiss) .* (ab|nieder|ein) $/.test(t) || /^ (baut|bau) .* (zurueck|ab) $/.test(t) && !regionAus(S, A).every(i => S.b[i] !== S.ich) || /^ (entfernt|verschrottet|schliesst|legt) (die |das |den |eine?n? )?(\w*)(kaserne|fabrik|werft|kraftwerk|raffinerie|panzerwerk|flugzeugwerk|artilleriewerk|radarstation|flugplatz)\w* /.test(t) && !/ an $/.test(t)) return "Gebäude legst du in der Provinz still oder baust sie zurück: Tipp die Provinz an, dann „Bauen“ und das Gebäude. Beides steht dort unter den weiteren Möglichkeiten.";
  if (/^ ((tut |macht )?nichts( tun)?|weiter|naechste runde|runde beenden|abwarten|wartet( ab)?) $/.test(t)) return "Dafür brauchst du keinen Befehl: Tipp auf „Runde beenden“.";
  if (/^ (blockiert|belagert) /.test(t) && !/ handel /.test(t) || / seeblockade /.test(t)) { const c = genannt(A).l.find(x => x !== S.ich); if (c) return krieg(S, S.ich, c) ? `Eine Blockade entsteht durch deine Flotten: Tipp eine Flotte an und schick sie in ein Seegebiet vor der Küste. Je stärker du dort bist, desto weniger Handel kommt durch.` : `Eine Seeblockade gibt es nur im Krieg. Im Frieden geht „Verhängt ein Embargo gegen ${LAND[c].name}“.`; }
  if (/^ (spart|spare|sparen) (an |beim |bei )?(stahl|kupfer|holz|gummi|kautschuk|aluminium|eisenerz|baumwolle|wolfram) $/.test(t)) return "Material sparst du, indem du Bauten und Truppenaufträge pausierst („Wirtschaft“ und „Aufträge“). Fehlendes holt „Deckt alle Fehlmengen“ aus dem Handel.";
  if (/ finanzstrategie /.test(t) || /^ (stellt|setzt|schaltet) .*(strategie|finanzen) .*(sparen|ausgeglichen|wachstum|kriegswirtschaft) $/.test(t)) return "Die Finanzstrategie wählst du unter „Wirtschaft“ und „Finanzen“: Sparen, Ausgeglichen, Wachstum oder Kriegswirtschaft.";
  if (/^ automatisiert /.test(t) || / minister (sollen|duerfen|koennen) .*(selbst|allein|automatisch|entscheiden|uebernehmen)/.test(t) || /^ (delegiert|uebergebt|ueberlasst) .*minister/.test(t)) return "Tipp unter „Regierung“ und „Kabinett“ auf ein Porträt. Dort stellst du jeden Minister auf „Automatisch“ und gibst ihm ein Budget.";
  if (/^ (lasst|lass) (die |meine |unsere )*minister .*(alles|machen|entscheiden|arbeiten|regieren) /.test(t)) return "Tipp unter „Regierung“ und „Kabinett“ auf ein Porträt. Dort stellst du jeden Minister auf „Automatisch“ und gibst ihm ein Budget.";
  if (/^ (verlegt|zieht|schickt|bringt|verschiebt) .*(truppen|soldaten|armee|heer|verbaende|divisionen|korps) .*(westen|osten|norden|sueden) /.test(t) && !regionAus(S, A).length && !genannt(A).l.some(x => x !== S.ich)) return `Nenn dem Stab eine Provinz als Ziel, zum Beispiel „Verlegt 2 Korps nach ${REG[LAND[S.ich].haupt].n}“. Auf der Karte geht es auch: Tipp einen Verband an und dann das Ziel.`;
  const hinweis = reparaturHinweis(S, A, t);
  if (hinweis) return hinweis;
  if (/^ (gebt|gib|geben) (weniger|kein|nicht so viel) geld (mehr )?aus $/.test(t)) return "Wo du am meisten sparst, steht unter „Wirtschaft“ und „Finanzen“. Dort wählst du auch die Strategie „Sparen“, dann senkt der Stab die Ausgaben für dich.";
  if (/^ (schafft|schaffe|bekaempft|bekaempfe|senkt|verringert) .*(arbeitsplaetze|arbeitslosigkeit|stellen|jobs) $/.test(t)) return `${zahl1(S.w[S.ich].alo)} % der Menschen sind ohne Arbeit. ${S.w[S.ich].alo > 5 ? "Neue Stellen bringen „Baut ein Industriegebiet“ und „Startet ein Programm: Infrastrukturprogramm“." : "Das ist wenig, hier musst du nichts tun."}`;
  if (/ (atomkraftwerk|kernkraftwerk|atomreaktor|elektroauto|internet|computer|smartphone|satellit)\w* /.test(t) && S.jahr < 1950) return "Das gibt es in deiner Zeit noch nicht. Strom bringt „Baut ein Kraftwerk“, neue Technik findest du unter „Forschung“.";
  if (/^ (schuetzt|rettet|bewahrt) (die |unsere |den )?(umwelt|natur|waelder|wald|tiere|fluesse|klima) $/.test(t)) return "Umweltschutz kennt das Spiel nicht. Den Menschen helfen zum Beispiel „Startet ein Programm: Gesundheitswesen“ oder „Startet ein Programm: Nahverkehr“.";
  if (/^ (stoppt|bekaempft|senkt|bremst|beendet|verhindert) (die |den |unsere |diese )?(inflation|teuerung|preissteigerung\w*|preisanstieg|geldentwertung) $/.test(t)) return "Gegen steigende Preise helfen „Deckt alle Fehlmengen“, „Gebt dem zivilen Aufbau Vorrang vor der Rüstung“ und höhere Steuern. Schnell, aber mit Nebenwirkungen, wirkt „Deckelt Preise und Mieten“.";
  if (/^ (bitte |jetzt )?(baut|bau|baue|errichtet) (\S+ ){1,4}in \S+( \S+)? $/.test(t) && !regionAus(S, A).length && BK.some(k => new RegExp(` (${BAUT[k].re.source}) `).test(t))) { const L = genannt(A).l; if (L.length === 1 && L[0] !== S.ich && !besitz(S, S.ich).some(i => REG[i].k === L[0])) return `In ${dativ(L[0]).replace(/^(der|den|dem) /, "$1 ")} kannst du nicht bauen, nur in deinen eigenen Provinzen. Ein Handelsabkommen oder eine Finanzhilfe hilft beiden Ländern.`; }
  if (/^ (greift|versenkt|jagt|beschiesst|bekaempft|zerstoert) .*(schiffe?|flotten?|u boote?|kriegsschiffe?|frachter|handelsschiffe?) (an )?$/.test(t)) { const c = genannt(A).l.find(x => x !== S.ich); return c && !krieg(S, S.ich, c) ? `Schiffe kannst du nur im Krieg angreifen, und mit ${dativ(c)} bist du im Frieden.` : "Seegefechte führst du auf der Karte: Tipp eine Flotte an und schick sie in das Seegebiet, in dem die fremden Schiffe liegen."; }
  if (/^ (verkauft|exportiert) (alle |unsere |die )?(ueberschuess\w*)( waren| rohstoffe| gueter| vorraete)? $/.test(t)) return "Im Moment ist von keiner Ware mehr als ein Zehntel übrig. Was da ist, siehst du unter „Wirtschaft“ und „Handel“.";
  if (/^ (entlasst|entlasse) .* in die (unabhaengigkeit|freiheit) $/.test(t)) { const c = genannt(A).l.find(x => x !== S.ich); if (c && !KOLONIE.includes(c)) return `${gross(LAND[c].nom)} ${mz(c) ? "lassen" : "lässt"} sich so nicht freigeben, das geht nur bei Kolonien. Einzelne Provinzen kannst du in einem Vertrag abtreten.`; }
  if (/^ (zieht|holt|ruft) .*(truppen|soldaten|armee|heer|verbaende|divisionen) .*(aus|von) .* (ab|zurueck|heim|heraus|raus) $/.test(t) && (regionAus(S, A).length || genannt(A).l.some(x => x !== S.ich))) { const c = genannt(A).l.find(x => x !== S.ich) || REG[regionAus(S, A)[0]].o; return `Einzelne Verbände schickst du auf der Karte weg: Tipp einen an und dann das Ziel. „Holt alle Truppen nach Hause“ ruft alle zurück.${c !== S.ich && besitz(S, S.ich).some(i => REG[i].o === c) ? ` Willst du das besetzte Gebiet aufgeben, schreib „Gebt ${LAND[c].name} zurück“.` : ""}`; }
  if (/ friedens(gespraech\w*|verhandlung\w*|angebot\w*|konferenz) | (bietet|bittet|ersucht) .* frieden | (schliesst|macht) frieden mit | beendet (den|diesen|unseren) krieg /.test(t)) { const L = genannt(A).l.filter(x => x !== S.ich), F = feinde(S, S.ich); if (L.length === 1 && !krieg(S, S.ich, L[0]) && !verb(S, S.ich, L[0])) return `Mit ${dativ(L[0])} bist du schon im Frieden. Mehr Sicherheit gibt „Bietet ${LAND[L[0]].name} einen Nichtangriffspakt an“.`; if (!L.length && !F.length) return "Du bist mit niemandem im Krieg."; }
  if (/^ (subventioniert|verbilligt|bezuschusst) .*(lebensmittel|brot|nahrung\w*|getreide|essen) $/.test(t)) return "Billigeres Essen erreichst du mit „Baut Agrarbetriebe in der besten Region“ oder „Kauft Nahrung“. Schnell, aber mit Nebenwirkungen, wirkt „Deckelt Preise und Mieten“.";
  if (/^ (fordert|verlangt) .*(rueckgabe|zurueck|gebiet\w*|herausgabe) /.test(t)) return "Mit einer Forderung allein gibt niemand Land ab. Unter „Regionen“ kannst du dem Besitzer eine Provinz abkaufen, wenn er zustimmt.";
  if (/^ (erobert|erobere|bombardiert|bombardiere|greift|besetzt|nehmt) /.test(t)) { const R = regionAus(S, A); if (R.length && !genannt(A).l.length && R.every(i => S.b[i] === S.ich)) return `${REG[R[0]].n} gehört dir schon.`; }
  return "";
}
function umschreiben(S, satz) {
   let s = satz.trim(); const t = platt(s), ware = RK.find(k => t.includes(" " + platt(ROH[k][0]).trim() + " ")) || rohAus(t)[0], W = ware && ROH[ware][0], neinT = istNein(t), typ = TK.some(k => new RegExp(` ${TYP[k].re.source} `).test(t));
  if (/^ (verlegt|schickt|bringt|sendet|marschiert) (alle |die |unsere |mehr )*(truppen|soldaten|armee|heer|verbaende|divisionen) (nach|an|in|gegen) /.test(t) && !regionAus(S, s).length) { const c = genannt(s).l.find(x => x !== S.ich); if (c && krieg(S, S.ich, c)) return "Schickt alle Truppen an die Front"; }
  if (/^ (sucht|suche|erkundet|bohrt) .*(oel|erz|erze|eisenerz|kohle|rohstoff\w*|gold|gas|vorkommen|bodenschaetz\w*) /.test(t)) return "Startet eine geologische Untersuchung";
  if (/^ (erhoeht|steigert|foerdert|hebt) (die )?geburten\w* /.test(t)) return "Startet ein Programm: Familienhilfe";
  if (/ schulpflicht /.test(t) && /^ (fuehrt|verlaengert|erhoeht) /.test(t)) return "Startet ein Programm: Bildungsoffensive";
  if (/^ (verbietet|beendet|stoppt) (die )?kinderarbeit /.test(t)) return "Startet ein Programm: Förderung guter Arbeit";
  if (reparaturHinweis(S, s, t)) return null;
  // Reparieren meint die Schäden am Ort, nicht neue Förderung oder Industrie
  if (istGebaeudereparatur(t)) { const R = regionAus(S, s).filter(i => S.b[i] === S.ich); if (R.length === 1 && schadenListe(S, S.ich).some(x => x.i === R[0])) return `Repariert alle Schäden in ${REG[R[0]].n}`; }
  if (istGebaeudereparatur(t) && t.includes(" in ") && !regionAus(S, s).length) { const L = genannt(s).l.filter(c => c !== S.ich), E = L.length === 1 ? [...new Set(schadenListe(S, S.ich).map(x => x.i))].filter(i => REG[i].o === L[0]).slice(0, 4) : []; if (E.length) return `Repariert alle Schäden in ${aufz(E.map(i => REG[i].n))}`; }
  // Fremde Betriebe sind Ziel der Bomber. Im Krieg trifft es die stärkste Industrie, die der Gegner hat
  if (/^ (bombardiert|bombardiere|bombt|zerbombt) .*(fabrik\w*|industrie\w*|werke?|werften|kraftwerke?|raffinerien?|ruestung\w*) /.test(t) && !regionAus(S, s).length) { const c = genannt(s).l.find(x => x !== S.ich); if (c) { const Z = besitz(S, c).sort((a, b) => roheBip(S, b) - roheBip(S, a)), i = krieg(S, S.ich, c) ? Z[0] : null; return `Bombardiert ${i != null ? REG[i].n : LAND[c].name}`; } }
  if (/^ (schickt|sendet|verlegt|bringt) (alle |die |unsere |mehr |ein paar )*(u boote?|schiffe|kriegsschiffe|zerstoerer|kreuzer) /.test(t) && / (in|nach|vor|ins) /.test(t)) return s.replace(/^\s*\S+\s+(?:(?:alle|die|unsere|mehr|ein paar)\s+)*\S+/i, "Verlegt die Flotte");
  if (/^ (sucht|suche|findet|gewinnt|werbt) .*handelspartner\w* /.test(t) && !genannt(s).l.some(c => c !== S.ich)) { const L = Object.keys(LAND).filter(c => c !== S.ich && S.n[c].lebt && !S.n[c].exil && !S.handel[c] && !S.embargo[c] && !krieg(S, S.ich, c)).map(c => ({ c, w: handelP(S, c) * macht(S, c), p: handelP(S, c) })).filter(x => x.p > .3).sort((a, b) => b.w - a.w).slice(0, 2); if (L.length) return `Schließt ein Handelsabkommen mit ${aufz(L.map(x => dativ(x.c)))}`; }
  if (/^ (unterstuetzt|helft|hilft) .* gegen /.test(t) && genannt(s).l.filter(c => c !== S.ich).length > 1) return s.replace(/\s+gegen\s.*$/i, "");   // Der Gegner des anderen ist nicht der Empfänger der Hilfe
  if (/^ (speichert|lagert|hortet|bevorratet|legt) .*(nahrung\w*|lebensmittel\w*|getreide|essen) /.test(t)) return "Kauft Nahrung";
  if (/^ (baut|foerdert|staerkt|verbessert) (mehr |die |unsere )*(landwirtschaft|bauernhoefe|farmen|agrarbetriebe) (aus )?$/.test(t)) return "Baut Agrarbetriebe in der besten Region";
  if (/^ (baut|errichtet) (ein |mehr |neue? )*(forschungszentr\w*|forschungslabor\w*|labore?) $/.test(t)) return `Baut ein Forschungszentrum in ${REG[bauVorschlaege(S, 40).find(x => x.k === "forsch")?.i ?? LAND[S.ich].haupt].n}`;
  if (/^ hoert auf anzugreifen $/.test(t)) return "Brecht alle Angriffe ab";
  { const m = /^h(?:ö|oe)rt?\s+auf,?\s+(.+?)\s+zu\s+(\p{L}+)\s*$/iu.exec(s); if (m) { const v = platt(m[2]).trim(); if (/^bauen|produzieren|herstellen|aufstellen|ausbilden$/.test(v)) return `Baut keine ${m[1].replace(/^(die|den|das|neuen?|weitere\w*)\s+/i, "")} mehr`; if (/^(kaufen|importieren)$/.test(v) && W) return `Stoppt die Importe von ${W}`; if (/^(verkaufen|exportieren)$/.test(v) && W) return `Stoppt den Verkauf von ${W}`; if (/^(angreifen|kaempfen|anzugreifen)$/.test(v)) return "Brecht alle Angriffe ab"; return null; } }
  { const m = /^h(?:ö|oe)rt?\s+mit\s+(?:de[rmn]\s+)?(.+?)\s+auf\s*$/iu.exec(s); if (m) return /angriff|kampf|offensive/i.test(m[1]) ? "Brecht alle Angriffe ab"  : /forsch/i.test(m[1]) ? "Senkt das Forschungsbudget" : `Stoppt ${m[1]}`; }
  if (W && !typ && (neinT && / (verkauft|exportiert|liefert) /.test(t) || / (verbietet|untersagt|beendet) .*(export|ausfuhr|verkauf)\w* /.test(t))) return `Stoppt den Verkauf von ${W}`;
  if (W && !typ && (neinT && / (kauft|importiert|beschafft) /.test(t) || / (verbietet|untersagt|beendet) .*(import|einfuhr)\w* /.test(t))) return `Stoppt die Importe von ${W}`;
  if (neinT && / (stellt|bildet|rekrutiert|hebt) /.test(t) && / (truppen|soldaten|einheiten|divisionen) /.test(t) || / (stoppt|beendet) (die |jede |unsere )?(aufruestung|truppenaufstellung|aushebungen?|ausbildung|ausbildung (von|der|neuer) (neuen )?(truppen|soldaten|einheiten)) $/.test(t)) return "Neue Truppen nur noch auf Befehl";
  if (/^ ruestet (weiter |massiv |bitte )?ab $/.test(t)) return `Löst ${Math.max(1, Math.round(S.n[S.ich].heer * .08))} Infanteriedivisionen auf`;
  if (/^ baut weniger /.test(t) && typ) return s.replace(/weniger/i, "keine") + " mehr";
  if (neinT && typ && /^ (baut|produziert|stellt|bildet) /.test(t) && !/ mehr /.test(t)) return s.replace(/\s+(her|auf|aus)$/i, "") + " mehr";
  if (/^ (beendet|stoppt) (den|diesen|unseren) krieg mit /.test(t) || neinT && / krieg /.test(t) && / mehr /.test(t) && / mit /.test(t)) { const L = genannt(s).l.filter(c => c !== S.ich); if (L.length) return `Schließt Frieden mit ${aufz(L.map(dativ))}`; }
  return s;
}
