// Eigenständige Strategie jeder Nation. S.kip[c]: { w Wirtschaftsziel, m militärische Ausrichtung, f Forschungsrichtung, i Entwicklungsregion, r Rivale, g Wunschpartner, risk, seit, wegen }.
// Jede Regierung prüft ihren Plan jedes halbe Jahr oder in einer Krise. Die Schwierigkeit ändert nur, wie gut sie ihre Lage beurteilt. Geld, Bauzeiten und Rohstoffe sind bei allen gleich.
const KIW = { rohstoff: "Rohstoffe sichern", industrie: "Industrie ausbauen", handel: "den Handel ausweiten", wohlstand: "den Lebensstandard heben", forschung: "in der Forschung aufholen", sanierung: "den Haushalt sanieren" };
const KIM = { land: "ein bewegliches Heer", luft: "die Luftwaffe", see: "die Flotte", abwehr: "die Verteidigung des eigenen Landes", spar: "möglichst wenig Rüstung" };
const kiFehler = S => ({ einfach: .7, normal: .3, realistisch: .16, schwer: .06 })[S.regeln.ki] ?? .3;       // Fehlurteil: 0 wäre vollkommen
const kiUrteil = (S, x) => x * (1 + (Math.random() - .5) * 2 * kiFehler(S));
const kiBeste = (S, P) => P.map(([x, k]) => [x + (Math.random() - .5) * 1.6 * kiFehler(S), k]).sort((a, b) => b[0] - a[0])[0]?.[1];
const kiPlan = (S, c) => S.kip?.[c];

function kiNachbarn(S, c) { const o = new Set(); for (const i of besitz(S, c)) for (const j of REG[i].nb) if (S.b[j] !== c) o.add(S.b[j]); return [...o].filter(x => S.n[x].lebt && !S.n[x].exil); }
function kiKrise(S, c) { const w = S.w[c], z = kennzahlen(S, c); return z.quote > 150 ? "die hohen Schulden" : w.deck.nahrung < .9 ? "der Mangel an Lebensmitteln" : RK.some(k => ROH[k][4] > .05 && w.deck[k] < .75) ? `der Mangel an ${ROH[RK.filter(k => ROH[k][4] > .05).sort((a, b) => w.deck[a] - w.deck[b])[0]][0]}` : w.infl > 18 ? "die steigenden Preise" : ""; }
function kiPlane(S, c, wegen = "") {
  const w = S.w[c], n = S.n[c], p = S.pol[c], e = p.e, z = kennzahlen(S, c), F = feinde(S, c).filter(x => !S.n[x].exil), N = kiNachbarn(S, c), E = besitz(S, c), kueste = E.some(i => REG[i].c), alle = Object.keys(LAND).filter(x => x !== c && S.n[x].lebt && !S.n[x].exil);
  const vz = x => x === S.ich ? S.bez[c] : vb(S, c, x), mangel = RK.reduce((s, k) => s + ROH[k][4] * (1 - w.deck[k]), 0), droht = [...new Set([...N, ...F])].filter(x => !verb(S, c, x)).map(x => [S.n[x].heer / Math.max(3, n.heer) * (krieg(S, c, x) ? 2 : klemm((10 - vz(x)) / 60, 0, 1.2)), x]).sort((a, b) => b[0] - a[0])[0] || [0, ""];
  const ziel = kiBeste(S, [[mangel * 9 + ROHARM.filter(k => selbst(S, c, k) < .4).length * .08, "rohstoff"], [.62 + (e.wirt - 50) / 220 + (z.bip / z.pop < 200 ? .1 : 0), "industrie"], [.45 + (kueste ? .12 : 0) + (e.diplo - 50) / 200, "handel"], [.3 + Math.max(0, 58 - p.zufr) / 22, "wohlstand"], [.4 + (e.reform - 50) / 180 + (z.bip / z.pop > 300 ? .15 : 0), "forschung"], [(z.quote - 95) / 45, "sanierung"]]);
  const luf = F.reduce((s, x) => Math.max(s, ((S.tr[x]?.jagd?.n || 0) + (S.tr[x]?.bomb?.n || 0)) / Math.max(4, S.n[x].heer)), 0);
  const mil = kiBeste(S, [[.38 + (e.expan - 40) / 100 + (F.length ? .3 : 0), "land"], [.3 + luf * 4 + (w.t.luf > w.t.waf ? .2 : 0), "luft"], [kueste ? .2 + Math.min(.5, n.flotte * .09) + (N.length ? 0 : .35) : -1, "see"], [.12 + Math.min(.8, droht[0] * .42), "abwehr"], [.7 - droht[0] * .8 - (F.length ? 1 : 0) - (e.nation - 50) / 100, "spar"]]);
  const f = { rohstoff: "ene", industrie: "ind", handel: "nac", wohlstand: w.deck.nahrung < .97 ? "agr" : "med", forschung: RI.filter(k => k !== "ato").sort((a, b) => rueckstand(S, c, a) - rueckstand(S, c, b))[0], sanierung: "ind" }[ziel];
  const wert = i => ({ rohstoff: rohHier(S, i).length + 1, handel: (REG[i].c ? 2 : .6) * Math.log10(2 + roheBip(S, i)), wohlstand: Math.log10(2 + S.pop[i] * 10), forschung: Math.log10(2 + S.pop[i] * 10) })[ziel] || Math.log10(2 + roheBip(S, i));
  const i = E.filter(i => REG[i].o === c).map(i => [kiUrteil(S, wert(i) * (bauPlaetze(S, i).frei > 0 ? 1 : .4)), i]).sort((a, b) => b[0] - a[0])[0]?.[1] ?? E[0];
  const r = droht[0] > .25 ? droht[1] : N.filter(x => !verb(S, c, x)).sort((a, b) => vz(a) - vz(b))[0] || "", g = alle.filter(x => x !== r && !krieg(S, c, x)).map(x => [vz(x) + Math.log10(1 + S.w[x].bip) * 6 + (r && krieg(S, r, x) ? 25 : 0), x]).sort((a, b) => b[0] - a[0])[0]?.[1] || "";
  const alt = S.kip[c]; S.kip[c] = { w: ziel, m: mil, f, i, r, g, risk: Math.round(klemm(e.risiko + (droht[0] > 1 ? -12 : 0) + (p.stab < 35 ? 8 : 0), 0, 100)), seit: mon(S), wegen: wegen || (alt?.w === ziel ? alt.wegen : "") };
  // Der Plan bestimmt Forschung, Zuschüsse und den Vorrang der Betriebe
  w.ff = [...new Set([f, F.length || mil === "abwehr" || mil === "land" ? "waf" : mil === "luft" ? "luf" : mil === "see" ? "nac" : "ind", MAECHTE.has(c) && z.bip > 4e4 && e.nation > 60 ? "ato" : "agr"])].slice(0, 3);
  w.zus = ziel === "sanierung" || z.quote > 120 ? 0 : ziel === "industrie" ? 1 : ziel === "forschung" ? .5 : 0; w.prio = F.length ? "ruest" : mil === "spar" || ziel === "wohlstand" || ziel === "sanierung" ? "zivil" : "mitte"; return alt;
}
function kiSchritt(S, L, dt) {
  S.kip ??= {}; for (const c in LAND) { const n = S.n[c]; if (c === S.ich || !n.lebt || n.exil) { if (c === S.ich) delete S.kip[c]; continue; } const P = S.kip[c], m = mon(S), kr = imKrieg(S, c) ? 1 : 0; let neu = !P || m - P.seit >= 6 + Math.floor(hashZahl(c + "plan") * 4), wegen = "";
    if (P && !neu && m - P.seit >= 2) { const k = kiKrise(S, c); if (k && k !== P.wegen && Math.random() > kiFehler(S)) { neu = true; wegen = k; } if (kr !== (P.kr || 0)) { neu = true; wegen = kr ? "der Krieg" : "das Ende des Krieges"; } }
    if (neu) { kiPlane(S, c, wegen); S.kip[c].kr = kr; if (P && P.w !== S.kip[c].w && MAECHTE.has(c) && wegen) melde(S, L, `${gross(LAND[c].nom)} ${mz(c) ? "ändern" : "ändert"} den Kurs und ${mz(c) ? "wollen" : "will"} jetzt ${KIW[S.kip[c].w]}. Der Grund ist ${wegen}.`, 1, "nation", c); }
    kiGesetze(S, L, c, dt);
    // Krise: Rüstung zurückfahren, solange kein Krieg herrscht
    const z = kennzahlen(S, c); if (!kr && z.quote > 160 && Math.random() > kiFehler(S)) for (const q of wsVon(S, c, "ein")) q.pause = 1; else if (kr || z.quote < 140) for (const q of wsVon(S, c)) if (q.pause) delete q.pause;
  }
}
const KIBAU = { rohstoff: { raff: 2, mine: 2, hof: 1.3, knoten: 1.3 }, industrie: { fabrik: 1.8, kraft: 1.4, schule: 1.2, knoten: 1.2 }, handel: { hafen: 2.2, knoten: 1.3, lager: 1.3 }, wohlstand: { klinik: 2.2, schule: 1.5, hof: 1.4 }, forschung: { uni: 2.4, forsch: 2.6, schule: 1.7 }, sanierung: { fabrik: 1.2, mine: 1.2 }, land: { ruest: 1.5, artw: 1.5, fahrz: 1.6, kaserne: 1.3, strasse: 1.4, bruecke: 1.3 }, luft: { flugw: 2, flugpl: 1.6 }, see: { werft: 2, hafen: 1.3 }, abwehr: { bunker: 1.6, kaserne: 1.6, lager: 1.3, flak: 2, radar: 2 }, spar: { ruest: .4, artw: .4, fahrz: .4, flugw: .4, werft: .4, kaserne: .5 } };
const KITRUPPE = { land: { pz: 1.6, mtp: 1.8, spz: 1.5, mech: 1.5, mot: 1.4, art: 1.2 }, luft: { jagd: 2.2, bomb: 2.2, flak: 1.2, trans: 1.5 }, see: { zer: 2.4, uboot: 2.2, kreuz: 2.2, schlacht: 2, traeger: 2.4 }, abwehr: { inf: 1.6, pak: 1.7, flak: 1.6, art: 1.4 }, spar: { inf: 1.4 } };
const kiBauWert = (S, c, i, k) => { const P = kiPlan(S, c); return P ? (KIBAU[P.w]?.[k] || 1) * (KIBAU[P.m]?.[k] || 1) * (P.i === i ? 1.5 : 1) : 1; };
const kiTruppeWert = (S, c, k) => KITRUPPE[kiPlan(S, c)?.m]?.[k] || 1;
const KIPROJ = { rohstoff: ["bergwerk", "bergwerk", "staudamm"], industrie: ["industrie", "stahlwerk", "kraftwerk", "bahn"], handel: ["hafen", "schiffe", "bahn"], wohlstand: ["wohn", "klinik", "land"], forschung: ["uni", "uni", "kraftwerk"], sanierung: ["industrie"] };
const kiProjekt = (S, c) => { const P = kiPlan(S, c); return P && Math.random() > kiFehler(S) * .6 ? aus(KIPROJ[P.w]) : ""; };
// Was du über die Pläne eines Landes weißt
function kiBild(S, c, k = kenntVon(S, c)) {
  const P = kiPlan(S, c); if (!P || k < 35) return []; const o = [`Die Regierung will ${KIW[P.w]}${P.wegen ? `, Anlass ist ${P.wegen}` : ""}.`]; if (k >= 58) o.push(`Militärisch setzt sie auf ${KIM[P.m]}. Risikobereitschaft ${P.risk > 65 ? "hoch" : P.risk > 40 ? "mittel" : "gering"}, geforscht wird vor allem an ${RICHT[P.f]}.`);
  if (k >= 80) o.push(`Entwickelt wird vor allem ${REG[P.i]?.n}.${P.r ? ` Als größter Rivale gilt ${LAND[P.r].name}` : ""}${P.g ? `${P.r ? ", " : " "}${P.r ? "um" : "Um"} ${LAND[P.g].name} wird geworben` : ""}.`); return o;
}
