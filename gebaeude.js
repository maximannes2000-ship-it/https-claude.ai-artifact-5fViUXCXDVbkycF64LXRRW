// Zustand der Gebäude: Schaden, Stilllegung, Rückbau, Reparatur, Flüsse und die Vorschau, was ein Ausbau in der Provinz und im Land ändert.
// S.gz[i][k]: { d: Schaden 0 bis 1, aus: 1 stillgelegt }. Alles, was fehlt oder ruht, wirkt über gebNeu sofort auf Wirtschaft, Versorgung und Truppen.

// --- Große Flüsse: Ohne Brücken kommen Truppen und Nachschub dort langsamer voran ---
const FLUSS = Object.fromEntries(Object.entries({
  Rhein: "Nordrhein-Westfalen|Hessen|Baden-Württemberg|Rheinland-Pfalz|Holland|Elsass-Lothringen", Elbe: "Hamburg und Holstein|Sachsen|Sachsen-Anhalt|Niedersachsen", Moldau: "Böhmen", Donau: "Bayern|Wien|Oberösterreich|Budapest|Slowakei|Serbien|Bukarest|Dobrudscha", Oder: "Schlesien|Pommern|Berlin-Brandenburg", Weichsel: "Danzig-Korridor|Krakau|Warschau|Lublin", Warthe: "Posen|Lodz", Bug: "Brest", Dnister: "Bessarabien|Lemberg", Memel: "Litauen", Düna: "Lettland",
  Dnjepr: "Smolensk|Kiew|Dnjepropetrowsk", Don: "Woronesch|Rostow", Wolga: "Kalinin|Stalingrad|Gorki|Kasan|Kuibyschew", Newa: "Leningrad", Düna_: "Archangelsk", Ural: "Westkasachstan", Irtysch: "Omsk", Ob: "Nowosibirsk", Jenissei: "Krasnojarsk", Angara: "Irkutsk", Lena: "Jakutien", Amur: "Chabarowsk", Syrdarja: "Usbekistan", Kura: "Georgien",
  Seine: "Paris|Normandie", Loire: "Loire", Rhone: "Lyon|Marseille", Garonne: "Toulouse|Bordeaux", Maas: "Belgien|Ardennen", Themse: "London", Severn: "Midlands", Po: "Piemont|Lombardei|Venetien", Tiber: "Rom", Ebro: "Nordspanien", Tajo: "Madrid|Lissabon", Guadalquivir: "Andalusien", Duero: "Porto", Save: "Kroatien|Slowenien",
  Nil: "Oberägypten|Kairo|Sudan", Kongo: "Leopoldville|Stanleyville|Französisch-Kongo", Niger: "Nordnigeria|Französisch-Sudan|Niger", Sambesi: "Nordrhodesien|Mosambik", Oranje: "Oranje-Freistaat", Euphrat: "Bagdad|Basra|Syrien", Tigris: "Mossul und Kirkuk",
  Indus: "Pandschab", Ganges: "Delhi|Bihar|Kalkutta|Ostbengalen", Brahmaputra: "Assam", Irrawaddy: "Mandalay|Rangun", Mekong: "Laos|Kambodscha|Saigon", Menam: "Bangkok", "Roter Fluss": "Tonkin", Jangtse: "Wuhan|Schanghai|Tschungking|Tschengtu", "Gelber Fluss": "Lanzhou|Schantung|Suiyuan", Perlfluss: "Kanton", Yalu: "Pjöngjang", Songhua: "Harbin",
  Mississippi: "Missouri|Louisiana", Missouri: "Dakota", Ohio: "Ohio und Michigan", Hudson: "New York", Potomac: "Virginia", Colorado: "Arizona und Neumexiko", Columbia: "Oregon", "Sankt-Lorenz-Strom": "Québec|Ontario", Paraná: "Buenos Aires|Córdoba und Santa Fe|Paraguay", Amazonas: "Amazonas|Pará", Orinoco: "Caracas", Murray: "Südaustralien",
}).flatMap(([f, l]) => l.split("|").map(n => [n, f.replace("_", "")])));
FLUSS.Archangelsk = "Nördliche Dwina";
for (const z of `Rhein:Baden,Elsass,Westfalen;Main:Franken;Elbe:Dresden;Weser:Bremen und Oldenburg;Donau:Transdanubien,Vojvodina,Oltenien;Theiß:Szeged,Banat;Oder:Oberschlesien;Weichsel:Kielce und Krakau;Memel:Nowogrodek;Dnister:Tarnopol;Morava:Nisch;Mariza:Plowdiw,Thrakien;Po:Emilia;Mosel:Lothringen;Marne:Champagne;Loire:Poitou;Isère:Savoyen;Ebro:Aragonien;Duero:Altkastilien;Guadiana:Estremadura,La Mancha;Dnjepr:Gomel,Saporoschje,Poltawa;Desna:Tschernigow,Brjansk;Südlicher Bug:Winniza,Nikolajew;Düna:Witebsk;Wolchow:Nowgorod;Wolga:Rschew,Rybinsk,Saratow,Astrachan,Iwanowo;Oka:Tula,Kaluga,Rjasan,Orel;Donez:Belgorod,Woroschilowgrad;Kuban:Krasnodar;Kama:Molotow,Ischewsk;Wjatka:Kirow;Ural:Tschkalow;Syrdarja:Ksyl-Orda;Amudarja:Karakalpakien;Ob:Barnaul,Tomsk,Surgut,Berjosowo;Jenissei:Minussinsk,Norilsk;Angara:Bratsk;Lena:Nordjakutien;Amur:Blagoweschtschensk,Nikolajewsk;Jangtse:Nanking,Anhui,Kham;Gan:Nantschang;Gelber Fluss:Loyang,Yenan,Ningsia;Sungari:Hsinking,Tsitsihar;Indus:Sindh,Multan,Nordwestgrenze;Ganges:Lucknow;Godavari:Andhra;Mahanadi:Orissa;Saluen:Tenasserim;Euphrat:Deir ez-Zor;Karun:Chusistan;Nil:Alexandria,Kordofan;Niger:Timbuktu;Kongo:Äquatorprovinz,Kivu;Kasai:Kasai;Sambesi:Beira;Limpopo:Nordtransvaal;Ohio:Ohio,Indiana,Kentucky;Mississippi:Minnesota,Wisconsin,Iowa,Mississippi,Arkansas;Missouri:Nebraska,Süddakota,Montana,Kansas;Tennessee:Tennessee;Columbia:Washington;Snake River:Idaho;Rio Grande:Südtexas,Neumexiko;Sankt-Lorenz-Strom:Montréal;Yukon:Yukon,Fairbanks;Mackenzie:Nordalberta;Orinoco:Orinoco,Llanos;Amazonas:Iquitos;Madeira:Rondônia,Beni;Magdalena:Barranquilla;Uruguay:Salto;Paraná:Paraná;Paraguay:Campo Grande;Murray:Broken Hill`.split(";")) { const [f, l] = z.split(":"); for (const n of l.split(",")) FLUSS[n] = f; }
// Tempo über den Fluss: ohne Brücken 70 %, ab zwei wirksamen Stufen voll
const flussTempo = (S, i) => FLUSS[REG[i].n] ? .7 + .3 * Math.min(1, gebWirk(S, i, "bruecke") / Math.max(1, Math.min(2, gebStart(i, "bruecke")))) + Math.max(0, gebWirk(S, i, "bruecke") - 2) * .04 : 1;

// --- Alte Spielstände: Rüstungswerke, die im Spiel gebaut wurden, waren Plätze für Artillerie ---
function gebStand(S) {
  if (S.gv >= 2) return; S.gv = 2; S.gz ??= {}; for (const i in S.geb || {}) { const G = S.geb[i]; if (G.ruest) { G.artw = (G.artw || 0) + G.ruest; delete G.ruest; } } for (const q of S.ws || []) if (q.t === "geb" && q.k === "ruest") q.k = "artw"; landRaff(S);
}
const landRaff = S => { for (const c in S.w) { const n = Math.max(0, gebSumme(S, c, "raff")); if (n > 0) S.w[c].raff = +Math.min(.2, n * .02).toFixed(3); else delete S.w[c].raff; } };
function gzPutz(S, i) { const Z = S.gz[i]; for (const k in Z) { if (Z[k].d < .02) delete Z[k].d; if (!Z[k].d && !Z[k].aus || gebStufe(S, i, k) < 1) delete Z[k]; } if (!Object.keys(Z).length) delete S.gz[i]; }
const gzVon = (S, i, k) => S.gz?.[i]?.[k] || {}, gebD = (S, i, k) => gzVon(S, i, k).d || 0;
const schadenListe = (S, c = S.ich) => { const o = []; for (const i in S.gz || {}) if (S.b[i] === c) for (const k in S.gz[i]) if (S.gz[i][k].d) o.push({ i: +i, k, d: S.gz[i][k].d }); return o.sort((a, b) => b.d - a.d); };

// --- Treffer: Kämpfe, Luftangriffe und Sabotage beschädigen Gebäude. art: bevorzugte Ziele ---
function gebTreffer(S, i, x, n = 1, L = null, wodurch = "", art = null) {
  S.gz ??= {}; const K = BK.filter(k => gebStufe(S, i, k) > 0 && gebD(S, i, k) < .95), hit = []; if (!K.length) return hit; const W = K.map(k => gebStufe(S, i, k) * (art?.includes(k) ? 5 : ["bunker", "flak"].includes(k) ? .4 : 1));
  for (let j = 0; j < n; j++) { let r = Math.random() * W.reduce((a, b) => a + b, 0), q = 0; while (r > W[q] && q < K.length - 1) r -= W[q++]; const k = K[q], Z = (S.gz[i] ??= {})[k] ??= {}, vor = Z.d || 0; Z.d = +Math.min(.95, vor + x * (1 - vor * .4)).toFixed(3); hit.push(k); }
  gebRechne(S, i); if (S.b[i] === S.ich && L) melde(S, L, `${wodurch} ${wodurch.endsWith("e") && !/ngriffe$/.test(wodurch) ? "beschädigen" : "beschädigen"} ${inReg(i)}: ${aufz([...new Set(hit)].map(k => `${BAUT[k].n} (${Math.round(gebD(S, i, k) * 100)} %)`))}.`, 2, "land", S.ich, i); return hit;
}
const gebUnterhalt = (S, i) => { const G = S.geb?.[i], L = G?.L || 0, Z = S.gz?.[i]; if (!L || !Z) return Math.max(0, L); let n = 0, a = 0; for (const k of BK) if (G[k] > 0) { n += G[k]; if (Z[k]?.aus) a += G[k]; } return n ? L * (1 - .8 * a / n) : L; };
// Kosten und Dauer einer Reparatur nach der Schwere des Schadens
const repKosten = (S, i, k) => +Math.max(.02, bautKosten(S, i, k) * .55 * gebD(S, i, k) * Math.max(1, gebStufe(S, i, k)) ** .5).toPrecision(2), repDauer = (S, i, k) => +Math.max(.25, BAUT[k].d * .45 * gebD(S, i, k)).toFixed(2);
const repLaeuft = (S, i, k) => (S.ws || []).some(q => q.rep && q.i === i && q.k === k);
const repAuftrag = (S, c, i, k) => wsAuf(S, c, { t: "geb", rep: gebD(S, i, k), k, i, K: repKosten(S, i, k), d: repDauer(S, i, k) });
function gebHeil(S, L, q) { const Z = S.gz?.[q.i]?.[q.k]; if (Z) { Z.d = +Math.max(0, (Z.d || 0) - q.rep).toFixed(3); } gebRechne(S, q.i); if (q.c === S.ich) melde(S, L, `Repariert: ${BAUT[q.k].n} ${inReg(q.i)}.`, 1, "proj", q.c, q.i); }
// Je Schritt: kleine Schäden behebt die Provinz selbst, an der Front nicht
function gzMonat(S, L, dt) {
  gebStand(S); for (const i in S.gz) { const c = S.b[i], front = REG[i].nb.some(j => krieg(S, c, S.b[j])); if (!front) for (const k in S.gz[i]) if (S.gz[i][k].d) S.gz[i][k].d = +Math.max(0, S.gz[i][k].d - .02 * dt).toFixed(3); } landRaff(S);
}
// Andere Länder reparieren nach denselben Regeln, das Wichtigste zuerst
function kiReparatur(S, c, max = 1) { let n = 0; for (const x of schadenListe(S, c)) { if (n >= max) break; if (x.d < .12 || repLaeuft(S, x.i, x.k) || REG[x.i].nb.some(j => krieg(S, c, S.b[j])) && x.d < .3) continue; repAuftrag(S, c, x.i, x.k); n++; } return n; }

// --- Handgriffe des Spielers im Provinzfenster. Wirkung ab dem nächsten Rundenabschluss, der Text sagt, was geschah ---
const bauMoeglich = (S, i, k, c = S.ich) => S.b[i] !== c ? "Gehört dir nicht" : S.n[c].exil ? "Deine Regierung ist im Exil" : bautSperre(S, i, k);
function gebTat(S, i, k, tat) {
  provinzStart(S); const c = S.ich, n = BAUT[k].n, ort = inReg(i); if (S.b[i] !== c) return { ok: 0, t: "Gehört dir nicht." };
  if (tat === "bau" || tat === "schlange") { const zu = bauMoeglich(S, i, k); if (zu) return { ok: 0, t: zu + "." }; const q = wsAuf(S, c, { t: "geb", k, i, K: bautKosten(S, i, k), d: BAUT[k].d }); if (tat === "bau") wsVorn(S, q); const e = wsEnde(S).get(q); q.e0 = q.e1 = e; return { ok: 1, q, t: `${n} ${ort}: ${wsLaeuft(S).has(q) ? "Der Bau beginnt mit dieser Runde" : "steht in der Warteschlange"}, fertig etwa ${monatName(e)}.` }; }
  if (tat === "rep") { if (!gebD(S, i, k)) return { ok: 0, t: "Es ist nichts beschädigt." }; if (repLaeuft(S, i, k)) return { ok: 0, t: "Die Reparatur läuft schon." }; const q = repAuftrag(S, c, i, k); wsVorn(S, q); q.e0 = q.e1 = wsEnde(S).get(q); return { ok: 1, q, t: `${n} ${ort} wird repariert, ${fmtGeld(q.K)}.` }; }
  const Z = (S.gz[i] ??= {})[k] ??= {}; if (tat === "aus") { if (Z.aus) return { ok: 0, t: "Ruht schon." }; Z.aus = 1; gebRechne(S, i); return { ok: 1, t: `${n} ${ort} ruht jetzt. Ein Teil des Unterhalts entfällt.` }; } if (tat === "an") { delete Z.aus; gebRechne(S, i); return { ok: 1, t: `${n} ${ort} arbeitet wieder.` }; }
  if (tat === "ab") { if (gebStufe(S, i, k) < 1) return { ok: 0, t: "Hier steht nichts." }; if (imBau(S, i, k)) return { ok: 0, t: "Brich zuerst den laufenden Ausbau ab." }; const G = S.geb[i] ??= {}, neu = (G[k] || 0) > 0, geld = +(bautKosten(S, i, k) * .15 * (1 - gebD(S, i, k))).toPrecision(2); if (neu) { const alle = BK.reduce((s, x) => s + Math.max(0, G[x] || 0), 0); G.L = runde4((G.L || 0) * (1 - 1 / alle)); } G[k] = (G[k] || 0) - 1; if (!G[k]) delete G[k]; S.w[c].gold = runde4(S.w[c].gold + geld); gebRechne(S, i); return { ok: 1, t: `${n} ${ort} ist um eine Stufe kleiner. Das Material bringt ${fmtGeld(geld)}.` }; }
  return { ok: 0, t: "" };
}
// Ganz nach vorn unter den Baustellen
function wsVorn(S, q) { const W = S.ws, j = W.indexOf(q), v = W.findIndex(x => x.c === q.c && wsBahn(x) === "geb"); if (j > v) { W.splice(j, 1); W.splice(v, 0, q); } }
// Reihenfolge innerhalb einer Provinz: tauscht mit dem Nachbarn derselben Provinz
function wsOrtTausch(S, id, um) { const L = S.ws.filter(q => q.c === S.ich && q.t === "geb"), q = L.find(x => x.id === id); if (!q) return false; const E = L.filter(x => x.i === q.i), z = E[E.indexOf(q) + um]; if (!z) return false; const a = S.ws.indexOf(q), b = S.ws.indexOf(z); [S.ws[a], S.ws[b]] = [z, q]; return true; }

// --- Vorschau: rechnet die Provinz einmal mit und einmal ohne die Änderung durch, mit denselben Formeln wie die Runde ---
function gebMessen(S, i) {
  const c = S.b[i], W = regWerte(S, i), K = kapazitaet(S, c), w = S.w[c], pz1 = x => String(Math.round(x * 10) / 10).replace(".", ","), F = foerderung(S, c, "nahrung"), R = W.roh.length ? 1 + gxVon(S, i, "roh") : 0, o = {};
  const z = (id, n, v, f, land) => o[id] = { n, v, f, land }; z("bip", "Wirtschaftsleistung der Provinz im Jahr", regBip(S, i), fmtGeld); z("arb", "Beschäftigte in der Industrie", Math.round(S.pop[i] * 1e3 * .06 * (1 + gxVon(S, i, "f")) * Math.min(1, REG[i].v / 4 + .15)) * 1e3, x => zahlTsd(x)); z("agr", "Ernte der Provinz", 1 + (S.rx?.[i]?.agr || 0) + gxVon(S, i, "agr"), x => Math.round(x * 100) + " %"); if (R) z("roh", "Rohstoffförderung der Provinz", R, x => Math.round(x * 100) + " %"); z("inf", "Infrastruktur", W.infra, x => Math.round(x) + " von 100"); z("ene", "Energieversorgung", W.ene, x => Math.round(x) + " von 100"); z("str", "Strom für Betriebe", stromVon(S, i).q, x => Math.round(x * 100) + " %"); z("wehr", "Verteidigung der Provinz", wehrBau(S, i), x => Math.round(x * 100) + " %"); z("vers", "Versorgung der Truppen hier", versorgung(S, c, i), x => Math.round(x) + " von 100"); z("weg", "Marschtempo in der Provinz", wegInfra(S, i) * GART[gelArt(i)][1], x => Math.round(x * 100) + " %"); if (gebWirk(S, i, "flak")) z("flak", "Schutz vor Luftangriffen", luftSchutz(S, i), x => Math.round(x * 100) + " %"); else z("flak", "Schutz vor Luftangriffen", 0, x => Math.round(x * 100) + " %"); z("radar", "Reichweite der Aufklärung", radarWeite(S, i), x => x ? `${Math.round(x)} km` : "keine");
  z("fach", "Ausbildung von Fachkräften im Land", 10 + gebNeu(S, i, "schule") + gebNeu(S, i, "uni"), x => Math.round(x * 10) + " %", 1); z("ges", "Zufriedenheit durch Krankenhäuser", Math.max(0, gebNeu(S, i, "klinik")) * S.pop[i] / Math.max(.1, popVon(S, c)) * 4, x => "+" + pz1(Math.min(8, x)), 1); z("ind", "Industriekapazität", industrie(S, c), pz1, 1); z("nah", "Lebensmittel im Monat", F / 12, x => menge("nahrung", x), 1); for (const k in ORT) z("ort" + k, `Plätze: ${ORT[k][0]}`, K.fremd?.[k] ? 0 : K[k], x => String(x), 1); z("ruest", "Tempo der Rüstung", einTempo(S, c, { k: "art" }), x => Math.round(x * 100) + " %", 1); z("ein", "Tempo in den Kasernen", einTempo(S, c, { k: "inf" }), x => Math.round(x * 100) + " %", 1); z("bau", "Bautrupps", wsLinien(S, c).geb, x => String(x), 1); z("oel", "Ölverbrauch im Monat", bedarf(S, c, "oel") / 12, x => menge("oel", x), 1); z("fpl", "Forschungsplätze", forschPlaetze(S, c), x => String(x), 1); z("fto", "Tempo der Forschung", 1 + klemm(gebSumme(S, c, "forsch") * .05, -.2, .4), x => Math.round(x * 100) + " %", 1);
  return o;
}
// ziel: um so viele Stufen mehr oder weniger, oder "rep" ohne Schaden. Liefert [Name, jetzt, danach, gut] für alles, was sich ändert
function gebVorschau(S, i, k, ziel = 1) {
  provinzStart(S); const c = S.b[i], vor = JSON.stringify([S.geb[i] ?? null, S.gz?.[i] ?? null, S.w[c].raff ?? null, S.gx?.[i] ?? null]), a = gebMessen(S, i); let b; try { if (ziel === "rep") { if (S.gz[i]?.[k]) delete S.gz[i][k].d; } else if (ziel === "aus") ((S.gz[i] ??= {})[k] ??= {}).aus = 1; else if (ziel === "an") { if (S.gz[i]?.[k]) delete S.gz[i][k].aus; } else { const G = S.geb[i] ??= {}; G[k] = (G[k] || 0) + ziel; } landRaff(S); gebRechne(S, i); b = gebMessen(S, i); }
  finally { const [G, Z, r, x] = JSON.parse(vor); if (G) S.geb[i] = G; else delete S.geb[i]; if (Z) S.gz[i] = Z; else delete S.gz[i]; if (r == null) delete S.w[c].raff; else S.w[c].raff = r; if (x) (S.gx ??= {})[i] = x; else if (S.gx) delete S.gx[i]; landRaff(S); }
  return gebVergleich(a, b);
}
function gebVergleich(a, b) {
  const o = []; for (const id in a) { const x = a[id], y = b[id]; if (!y) continue; if (Math.abs(y.v - x.v) < 1e-9 || x.f(x.v) === y.f(y.v)) continue; o.push({ n: x.n, vor: x.f(x.v), nach: y.f(y.v), gut: (y.v > x.v) !== (id === "oel"), land: !!x.land }); } return o;
}
// Alles für das Aktionsfenster eines Gebäudes
function gebInfo(S, i, k) {
  provinzStart(S); const c = S.b[i], B = BAUT[k], s = gebStufe(S, i, k), bau = imBau(S, i, k), Z = gzVon(S, i, k), K = bautKosten(S, i, k), sperre = bautSperre(S, i, k), M = wsMaterial(S, { c, t: "geb", k, K }), d = Math.max(takt(S), Math.ceil(B.d / wsTempo(S, c) / takt(S) - .02) * takt(S));
  return { k, n: B.n, s, bau, d: Z.d || 0, aus: !!Z.aus, wirk: gebWirk(S, i, k), K, M: Object.entries(M).filter(x => x[1] > 1e-7), dauer: d, unterhalt: K * B.u / 12, sperre, lage: lageText(i, k), hinweis: sperre ? "" : bautHinweis(S, i, k), t: B.t, max: Math.max(eignStufe(i, k), gebStart(i, k)), alt: gebStart(i, k) };
}
// Baustellen einer Provinz in ihrer Reihenfolge, mit Fortschritt und Restdauer
function ortSchlange(S, i, c = S.ich) { const E = wsEnde(S, c), L = wsLaeuft(S, c), m = mon(S) + (S.regeln.schritt === "woche" ? (S.woche || 0) / 4 : 0); return wsVon(S, c, "geb").filter(q => q.i === i).map(q => { const e = E.get(q); return { q, n: q.rep ? `${BAUT[q.k].n} reparieren` : `${BAUT[q.k].n} Stufe ${Math.min(STMAX, gebStufe(S, i, q.k) + 1 + wsVon(S, c, "geb").filter(x => x.i === i && x.k === q.k && !x.rep && S.ws.indexOf(x) < S.ws.indexOf(q)).length)}`, p: q.f, an: L.has(q), rest: q.pause ? "pausiert" : e == null || e > m + 90 ? "wartet" : `noch ${rundenText(S, Math.max(.1, e - m))}` }; }); }

// --- Luftschutz und Radar ---
const luftSchutz = (S, i) => Math.min(.8, gebWirk(S, i, "flak") * .15 + REG[i].nb.reduce((s, j) => s + (S.b[j] === S.b[i] ? gebWirk(S, j, "flak") * .03 : 0), 0));
const radarWeite = (S, i) => { const r = gebWirk(S, i, "radar"); return r > 0 ? 250 + r * 150 : 0; };
function radarOrte(S, c) { const o = []; for (const i of gebOrte(S)) if (S.b[i] === c && gebStufe(S, +i, "radar") > 0) { const w = radarWeite(S, +i); if (w) o.push([+i, w]); } return o; }
const radarSieht = (S, c, j) => radarOrte(S, c).some(([i, w]) => km(i, j) <= w);

// Erst nach der Fertigstellung messen. Auch Strommangel und Schäden zählen.
function bauErgebnis(S, i, k, vorher) {
  if (S.gz?.[i]?.[k]?.aus) return "Der Betrieb ist stillgelegt. Nimm ihn wieder in Betrieb, damit der Ausbau wirkt.";
  const werte = gebVergleich(vorher, gebMessen(S, i));
  const auswahl = [werte.find(x => x.gut), werte.find(x => !x.gut) || werte.filter(x => x.gut)[1]].filter(Boolean);
  return auswahl.length ? auswahl.map(x => x.n + ": " + x.vor + " → " + x.nach + ".").join(" ") : "Grundwirkung: " + BAUT[k].t + ".";
}
