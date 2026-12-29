// Finanzen für alle Länder: Sold nach Lohnniveau, Friedensheer, Rücklagen und Haushaltsziele. Spieler und andere Länder nutzen dieselben Funktionen.
// Haushaltsziel zu Beginn als Anteil der Einnahmen. Entscheidend sind Krieg, Wohlstand und Größe
const HKLASSE = { krieg: ["Land im Krieg", -.02], stark: ["Starke Friedenswirtschaft", .19], mittel: ["Mittlere Friedenswirtschaft", .115], schwach: ["Schwache Friedenswirtschaft", .06] };
function haushaltsKlasse(S, c) {
  if (imKrieg(S, c)) return "krieg"; const bip = bipVon(S, c), pk = bip / Math.max(.01, popVon(S, c));
  return bip > 2e4 && pk > 200 || pk > 430 && bip > 2500 ? "stark" : bip < 500 || pk < 100 ? "schwach" : "mittel";
}
// Ein Soldat kostet, was Arbeit und Waren im Land kosten. Vorher zahlte Nepal denselben Sold wie die USA
const lohnNiveau = (S, c) => merk("ln" + c, () => +klemm((bipVon(S, c) / Math.max(.01, popVon(S, c)) / 600) ** .5, .3, 1.1).toFixed(3));
// Je größer das Heer im Verhältnis zur Wirtschaft, desto mehr zahlen Gemeinden und Betriebe mit. Jede weitere Division kostet trotzdem immer etwas
const heerSanft = (x, g) => g > 0 ? g * (1 - Math.exp(-x / g)) : 0;
// Ämter und Sozialkassen richten sich nach den Menschen und ihrem Wohlstand von 1939. Wächst die Wirtschaft darüber hinaus, wachsen sie nur halb so schnell mit
const grundBip = (S, c) => merk("gb" + c, () => { const B = wBasis(); let s = 0; for (let i = 0; i < REG.length; i++) if (S.b[i] === c) s += S.pop[i] * B.pk[i] * besF(S, i); return s; });
const verwaltungsBasis = (S, c, bip) => { const g = grundBip(S, c); return bip > g ? g + (bip - g) * .5 : bip; };
const saldoAnteil = (S, c) => S.w[c].sp ?? 0;                                                    // letzter Monatssaldo als Anteil der Einnahmen
// Neue Verbände entstehen nur, soweit der Haushalt sie trägt. Im Frieden ab einem Überschuss, im Krieg auch mit Defizit
const heerGeld = (S, c) => { const s = saldoAnteil(S, c); return imKrieg(S, c) ? klemm((s + .2) / .2, 0, 1) : klemm(s / .08, 0, 1); };
// Droht Gefahr? Verbündete im Krieg oder ein feindseliger Nachbar mit starkem Heer
const bedrohtVon = (S, c) => merk("bd" + c, () => { const vz = x => c === S.ich ? S.bez[x] ?? 0 : x === S.ich ? S.bez[c] ?? 0 : vb(S, c, x), H = S.n[c].heer; return kiNachbarn(S, c).find(x => !verb(S, c, x) && S.n[x].heer > H * .6 && (vz(x) < -25 || vz(x) < 5 && feinde(S, x).length && drangVon(S, x) > 1.4)) || mitglieder(S, c).find(x => x !== c && imKrieg(S, x)) || ""; });
// Größe des Heers im Frieden: etwas über dem Stand von 1939, dazu alles, was ausdrücklich ausgebildet wurde
function friedensZiel(S, c, voll) { const n = S.n[c], grund = voll - heerPlus(S, c); const h0 = n.h0 ?? n.heer; return feinde(S, c).length || bedrohtVon(S, c) ? voll : Math.min(grund, Math.max(h0 * 1.1, grund * .55)) + heerPlus(S, c); }
// Defizit: zuerst die Rücklage bis auf eine Monatsausgabe, erst dann Kredit. Überschuss: erst Rücklage auffüllen, dann Schulden tilgen
function saldoBuchen(w, h) {
  if (h.saldo < 0) { const g = Math.min(Math.max(0, w.gold - h.aus), -h.saldo); w.gold -= g; w.schuld += -h.saldo - g; w.kredit = runde4(-h.saldo - g); }
  else { const t = Math.min(w.schuld, h.saldo * (w.gold < h.aus * 3 ? .15 : .6)); w.schuld -= t; w.gold += h.saldo - t; w.kredit = 0; }
  if (w.gold < 0) { w.kredit = runde4((w.kredit || 0) - w.gold); w.schuld -= w.gold; w.gold = 0; } w.sp = +(h.saldo / Math.max(1e-6, h.ein)).toFixed(4); w.aus1 = runde4(h.aus);
}
// Steuerkurs einer Regierung, die ihren Haushalt im Griff behalten will. Andere Länder immer, das eigene nur mit Auftrag an das Finanzministerium
function steuerKurs(S, c, grenzen, max = 48, dt = 1) {
  const w = S.w[c], n = S.n[c], s = saldoAnteil(S, c), kr = imKrieg(S, c), ziel = HKLASSE[haushaltsKlasse(S, c)][1], G = grenzen || [kr ? -.05 : 0, ziel + (kr ? .1 : .08)], lo = G[0]; let hi = G[1], d = 0;
  // Volle Kasse ohne Schulden: Mehr Überschuss braucht der Staat nicht
  if (!kr && w.schuld < 1e-6 && w.gold > 12 * (w.aus1 ?? 1e9)) hi = Math.max(lo, hi * .3);
  if (s < lo && w.steuer.ein < max) d = kr ? .8 : .5; else if (s > hi) d = s > hi + .1 ? -.8 : -.4; if (!d) return 0; d *= dt;
  if (d < 0 && w.steuer.ein <= 6) { if (w.steuer.verbrauch <= 8) return 0; w.steuer.verbrauch = +Math.max(8, w.steuer.verbrauch + d).toFixed(2); n.moral = klemm(n.moral - d * .45, 5, 100); return d; }
  w.steuer.ein = +(w.steuer.ein + d).toFixed(2); if (d > 0) w.steuer.verbrauch = +Math.min(25, w.steuer.verbrauch + .2 * dt).toFixed(1); n.moral = klemm(n.moral - d * .45, 5, 100); return d;
}

// --- Vier Finanzstrategien des Spielers. S.fin = { st } oder nichts, dann gelten die eigenen Werte ---
// ziel: gewünschter Saldo als Anteil der Einnahmen, von bis. bud: Budgets der Ministerien in Prozent der Einnahmen. fb: Forschung in Prozent der Wirtschaftsleistung
const FINST = {
  sparen: { n: "Sparen", t: "Schulden abbauen und Rücklagen bilden", ziel: [.12, .3], bud: { bau: 5, rep: 5, trupp: 2, forsch: 2, handel: 10, vers: 2 }, heer: 0, gut: "Schulden sinken, Preise bleiben ruhig", schl: "Wirtschaft und Heer wachsen kaum" },
  ausgleich: { n: "Ausgeglichen", t: "Nachhaltig entwickeln", ziel: [.03, .15], bud: { bau: 10, rep: 10, trupp: 5, forsch: 5, handel: 15, vers: 5 }, heer: 1, gut: "Ausbau aus laufenden Einnahmen", schl: "Kein Bereich wächst besonders schnell" },
  wachstum: { n: "Wachstum", t: "Wirtschaft und Infrastruktur ausbauen", ziel: [-.02, .08], bud: { bau: 25, rep: 10, trupp: 2, forsch: 10, handel: 15, vers: 5 }, heer: 0, bau: "industrie", gut: "Mehr Bauten und Forschung", schl: "Kaum Überschuss, die Rücklage wächst nicht" },
  krieg: { n: "Kriegswirtschaft", t: "Militärische Produktion zuerst", ziel: [-.08, .05], bud: { bau: 10, rep: 10, trupp: 40, forsch: 5, handel: 15, vers: 15 }, heer: 1, bau: "wehr", gut: "Mehr Truppen und Nachschub", schl: "Höhere Steuern, der Unterhalt bleibt auch danach" },
};
const finVon = S => FINST[S.fin?.st] || null, finZiel = S => (finVon(S) || FINST.ausgleich).ziel;
// Stellt Budgets und Schwerpunkte ein. Welche Bereiche selbst handeln, entscheidet weiter der Spieler. Nur die Finanzverwaltung übernimmt dann die Steuern
function strategieSetz(S, k) {
  const F = FINST[k]; if (!F) { delete S.fin; return "Du stellst alle Werte selbst ein."; } S.fin = { st: k, seit: mon(S) }; for (const b in F.bud) autoVon(S, b).b = F.bud[b];
  if (F.bau) autoVon(S, "bau").p = F.bau; autoSetz(S, "finanz", "mod", "auto"); if (S.verw !== "hand") S.autoheer = !!F.heer; return `Neue Finanzstrategie: ${F.n}.`;
}
// So viel dürfen die Ministerien im Monat zusätzlich binden: was der Haushalt über dem Ziel übrig hat, dazu ein kleiner Teil einer großen Rücklage. Nie auf Kredit
function autoFrei(S) { const w = S.w[S.ich], H = haushaltsPlan(S), aus = H.laufend + H.bau; return Math.max(0, H.monat - (w.gold > 3 * aus ? finZiel(S)[0] : Math.max(0, finZiel(S)[0])) * H.ein + Math.max(0, w.gold - 6 * aus) / 30); }
// Laufende Bauten enden von selbst. Reichen Rücklage und Überschuss für den Rest, zählen sie nicht als Dauerdefizit
const bauRest = S => wsVon(S, S.ich).filter(q => !q.pause).reduce((s, q) => s + Math.max(0, q.K - q.bez), 0) + projekte(S).filter(p => !p.pause).reduce((s, p) => s + Math.max(0, p.kosten - p.bez), 0);
// Daueraufträge beginnen nach jeder Lieferung neu. Ihre Rate bleibt im Haushalt, ihr Rest gehört nicht zu den befristeten Kosten
function dauerLast(S) { if (!S.ws?.some(q => q.c === S.ich && q.endlos && !q.pause)) return { rate: 0, rest: 0 }; const L = wsLaeuft(S), D = wsVon(S, S.ich).filter(q => q.endlos && !q.pause); return { rate: D.reduce((s, q) => s + wsRate(S, q, L), 0), rest: D.reduce((s, q) => s + Math.max(0, q.K - q.bez), 0) }; }
function kernPlan(S) {
  const H = haushaltsPlan(S); if (H.bau <= 1e-6) return H;
  const D = dauerLast(S), rest = bauRest(S) - D.rest, befristet = H.bau - D.rate, kern = H.monat + befristet;
  if (befristet <= 1e-6 || rest > Math.max(0, S.w[S.ich].gold) * .8 + Math.max(0, kern) * rest / befristet) return H;
  return { ...H, monat: kern, runde: kern * H.t - H.einmal, bau: D.rate, gedeckt: D.rate > 0 && kern < 0 ? 0 : rest };
}
// Geldnot: Die Rücklage reicht keine drei Monate, oder das Defizit liegt klar unter dem Ziel und die Rücklage unter einem halben Jahr
function geldNot(S) { const w = S.w[S.ich], H = kernPlan(S), aus = H.laufend + H.bau; return H.monat < 0 && (w.gold < -H.monat * 3 || w.gold < aus * 6 && H.monat / Math.max(1e-6, H.ein) < finZiel(S)[0] - .05); }

// --- Vorschau: zwölf Runden mit den heutigen Aufträgen und Steuern, gebucht wie in der echten Runde ---
function finanzPrognose(S, n = 12, P = []) {
  const c = S.ich, neu = geplanteBaukosten(S, P), H = haushaltsPlan(S, P, neu), t = takt(S), w = { gold: S.w[c].gold - H.einmal, schuld: S.w[c].schuld }, m = uhr(S), E = wsEnde(S), o = [{ r: 0, gold: S.w[c].gold, schuld: S.w[c].schuld, saldo: 0 }], fremd = (S.w[c].goldf || 0) / Math.min(1, t) + (S.w[c].handg || 0);
  const L = wsLaeuft(S), W = [...L].filter(q => q.t !== "geb").map(q => ({ rate: wsRate(S, q, L, t), rest: Math.max(0, q.K - q.bez), bis: E.get(q) ?? Infinity, endlos: q.endlos }))
    .concat(projekte(S).map(p => ({ rate: bauRate(S, p), rest: Math.max(0, p.kosten - p.bez) * (p.tempo > 1 ? 1.25 : 1), bis: Infinity, endlos: p.pause })));   // Großprojekte enden, sobald sie bezahlt sind
  const gebaeude = gebaeudePlan(S, neu, t);
  for (const q of neu) if (!q.stufe) W.push({ ...q, bis: Infinity });
  const ohneAuftraege = H.ein - H.laufend;
  if (w.gold < 0) { w.schuld -= w.gold; w.gold = 0; }
  for (let r = 1; r <= n; r++) {
    // Am Bauende nur den offenen Betrag buchen. Daueraufträge laufen weiter.
    const geb = gebaeude();
    let zahlung = geb.alt + geb.neu;
    for (const x of W) {
      if (x.endlos) { zahlung += x.rate * t; continue; }
      const betrag = x.bis <= m + r * t ? x.rest : Math.min(x.rest, x.rate * t);
      zahlung += betrag;
      x.rest -= betrag;
    }
    const saldo = ohneAuftraege * t - zahlung;
    w.gold += fremd * t;
    saldoBuchen(w, { saldo, ein: H.ein * t, aus: H.laufend + zahlung / t });
    o.push({ r, gold: w.gold, schuld: w.schuld, saldo });
  }
  return o;
}
// --- Lohnt sich ein Bau? Rechnet die Wirtschaft mit und ohne eine weitere Stufe durch, mit denselben Formeln wie die Runde ---
function investition(S, i, k) {
  provinzStart(S); const c = S.b[i], w = S.w[c], ruhe = RUHE; RUHE = null; const vor = JSON.stringify([S.geb[i] ?? null, S.gz?.[i] ?? null, w.raff ?? null, S.gx?.[i] ?? null]), I = gebInfo(S, i, k), mess = () => ({ bip: bipVon(S, c), h: haushalt(S, c, 0), roh: RK.reduce((s, r) => s + foerderung(S, c, r) * ROH[r][2] * S.preis[r], 0) / 12 }); let a, b;
  try { a = mess(); const G = S.geb[i] ??= {}; G[k] = (G[k] || 0) + 1; landRaff(S); gebRechne(S, i); b = mess(); } finally { const [G, Z, r, x] = JSON.parse(vor); if (G) S.geb[i] = G; else delete S.geb[i]; if (Z) S.gz[i] = Z; else delete S.gz[i]; if (r == null) delete w.raff; else w.raff = r; if (x) (S.gx ??= {})[i] = x; else if (S.gx) delete S.gx[i]; landRaff(S); RUHE = ruhe; }
  const bip = b.bip - a.bip, ein = b.h.ein - a.h.ein, netto = b.h.saldo - a.h.saldo - I.unterhalt, jahre = netto > 1e-9 ? I.K / netto / 12 : Infinity;
  return { K: I.K, unterhalt: I.unterhalt, bip, roh: Math.max(0, b.roh - a.roh), ein, netto, jahre, urteil: jahre < 8 ? "Lohnt sich schnell" : jahre < 20 ? "Lohnt sich auf lange Sicht" : ein > I.unterhalt ? "Trägt sich gerade so" : "Bringt dem Staat kein Geld, aber andere Vorteile" };
}
