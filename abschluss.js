// Rundenabschluss: Kosten vor dem Abschluss, Haushaltsprognose, Status jeder Aktion, Termine der Großprojekte.
// Begriffe, die überall gleich heißen: „einmalig“ (fällig in dieser Runde), „laufend“ (jeden Monat), „Baukosten“ (jeden Monat, bis das Projekt fertig ist).
// S.hplan: Prognose vor dem letzten Abschluss. S.habr: tatsächlicher Abschluss der letzten Runde, bei Quartalen die Summe aus drei Monaten.
const RUNDENNAME = { woche: ["Woche", "Wochenabschluss"], monat: ["Monat", "Monatsabschluss"], quartal: ["Quartal", "Quartalsabschluss"] };
const rundenName = S => RUNDENNAME[S.regeln?.schritt] || RUNDENNAME.monat;

// --- Baukosten: was ein Projekt im nächsten Monat voraussichtlich kostet ---
function bauRate(S, p) {
  // projektSchritt setzt im Exil alle Zahlungen aus und hebt bei Rückkehr nur die Exilpause auf.
  if (S.n[p.c].exil) return 0;
  if (p.pause && !p.exil) return p.kosten * .004;
  const soll = Math.min(1 - p.f, 1 / p.d * p.tempo * bauTempo(S, p.c) * exProj(S, p) * klemm(p.q ?? 1, .1, 1)), rest = Math.max(0, p.kosten - p.bez);
  return Math.min(rest, rest * soll / Math.max(1e-9, 1 - p.f)) * (p.tempo > 1 ? 1.25 : 1);
}
const bauLuft = (S, c) => klemm(1 - (mangelVon(S, c, "fa") + mangelVon(S, c, "ing")) / 2, .2, 1);   // fehlende Fachkräfte bremsen von Anfang an
const bauRateNeu = (S, typ) => bauKosten(S, S.ich, typ) / PROJEKT[typ].d * bauTempo(S, S.ich) * bauLuft(S, S.ich), bauDauer = (S, typ) => Math.max(1, Math.ceil(PROJEKT[typ].d / bauTempo(S, S.ich) / bauLuft(S, S.ich) - .02));

// --- Beschaffung: Die Anweisung kostet nichts, die Ware schon ---
function beschaffung(S, a) {
  const k = a.name, B = warenBilanz(S, k), preis = einheitWert(S, k); if (a.vk) return { q: 0, wert: 0, dev: 0, monat: 0 };
  const q = a.min ? Math.max(0, B.b * Math.max(6, a.min) - B.lager) : 0, m = +a.wert || (a.min ? B.fehl : B.fehl || B.b * .1), monat = a.einmal ? 0 : m * preis, wert = a.einmal ? m * preis : q * preis;
  return { q: a.einmal ? m : q, m: a.einmal ? 0 : m, wert, dev: wert * .2, monat };
}
// Kosten einer geprüften Aktion in Worten: kurz für die Spalte, lang für die Zeile darunter
function kostenText(S, q) {
  const a = q.a, k = q.k ? fmtGeld(q.k) : "";
  if (a.art === "projekt" && PROJEKT[a.typ]) return { kurz: `${fmtGeld(bauKosten(S, S.ich, a.typ))} gesamt`, lang: `Heute wird nichts fällig. Baukosten etwa ${fmtGeld(bauRateNeu(S, a.typ))} im Monat, ${bauDauer(S, a.typ)} Monate lang, danach Betrieb für ${fmtGeld(bauKosten(S, S.ich, a.typ) * PROJEKT[a.typ].u / 12)} im Monat` };
  if (provArt(a) && !q.k && provGeld(S, a).K) return provKostenText(S, a);
  if (a.art === "kauf" && !a.vk) { const X = beschaffung(S, a); return X.wert + X.monat < .0005 ? { kurz: "kostenlos", lang: "Der Vorrat reicht schon, es muss nichts gekauft werden" } : { kurz: `Ware ${fmtGeld(X.wert || X.monat)}${X.wert ? "" : " im Monat"}`, lang: `Die Anweisung selbst kostet nichts.${X.wert ? ` ${a.einmal ? "Einmal" : "Zum Auffüllen"} ${mengeText(a.name, X.q)} für etwa ${fmtGeld(X.wert)}${a.einmal ? "" : ", verteilt über mehrere Monate"}.` : ""}${X.monat > .0005 ? ` Dazu laufend etwa ${fmtGeld(X.monat)} im Monat für den Bedarf.` : ""} Ein Fünftel davon geht von deinen Devisen ab, den Rest zahlen die Betriebe` }; }
  if (a.art === "strat" && /^tech:/.test(a.name || "")) { const Z = techZiele(S, S.ich), M = techM(a.name.slice(5)), z = M && Z.length && Z.length < forschPlaetze(S, S.ich) && !Z.includes(M[0]) ? zielRate(S, S.ich, techM(Z[0])) : 0; return z > .0005 ? { kurz: `${fmtGeld(z)} im Monat`, lang: "Das erste Projekt zahlt das Forschungsbudget, jedes weitere kostet zusätzlich" } : { kurz: "Forschungsbudget", lang: "" }; }
  if (a.art === "lenk" && /^staat:heil/.test(a.name || "")) { const L = schadenOffen(S, a.name.split(":")[2]); return { kurz: `${fmtGeld(L.reduce((s, x) => s + repKosten(S, x.i, x.k), 0))} gesamt`, lang: "Heute wird nichts fällig, bezahlt wird mit dem Fortschritt der Reparatur" }; }
  if (a.art === "lenk" && /^staat:til/.test(a.name || "")) return { kurz: `${fmtGeld(Math.min(S.w[S.ich].schuld, kennzahlen(S, S.ich).bip * (+a.name.split(":")[2] || 1) / 100))} einmalig`, lang: "Senkt die Schulden um denselben Betrag" };
  if (a.art === "kauf") return { kurz: "bringt Geld", lang: "" };
  if (a.art === "vorhaben") return { kurz: `${k || "kostenlos"}${k ? " einmalig" : ""}`, lang: `Danach laufend etwa ${fmtGeld(kennzahlen(S, S.ich).bip * .0022 / 12)} im Monat` };
  if (a.art === "rat") return { kurz: `${fmtGeld(ratSchaetzung(S))} im Monat`, lang: "Gehälter für fünf Fachleute, je nach Besetzung" };
  if (a.art === "anwerben") { const x = findeEx(S, a.name); return { kurz: k ? `${k} einmalig` : "kostenlos", lang: x ? `Dazu Gehalt von ${fmtGeld(x.gehalt * (+a.wert || 1) / 12000)} im Monat. Bei einer Absage wird nichts fällig` : "" }; }
  if (a.art === "ruestung") return { kurz: `${k} einmalig`, lang: "Danach kosten die Truppen jeden Monat Sold" };
  const F = folgeKosten(S, a); if (F > .0005) return { kurz: k ? `${k} einmalig` : "keine Zahlung heute", lang: `Danach laufend etwa ${fmtGeld(F)} im Monat` }; if (F < -.0005) return { kurz: k ? `${k} einmalig` : "kostenlos", lang: `Spart etwa ${fmtGeld(-F)} im Monat` };
  return { kurz: k ? `${k} einmalig` : "kostenlos", lang: "" };
}
// Was ein Befehl später jeden Monat kostet (oder spart), auch wenn heute nichts fällig wird
function folgeKosten(S, a) {
  const bip = kennzahlen(S, S.ich).bip; if (a.art === "forschungsbudget") { const w = S.w[S.ich]; return (klemm(w.fb + klemm(+a.wert || .3, -3, 3), 0, 4) - w.fb) / 100 * bip / 12; }
  if (a.art === "lenk" && a.name === "decke") return gehandelt(S).reduce((s, k) => { const B = warenBilanz(S, k); return B.fehl > B.b * .02 ? s + verteilung(S, k, B.fehl).teile.reduce((q, y) => q + y.q * y.o.netto, 0) : s; }, 0);
  if (a.art === "strat" && a.name === "netz") { const N = S.netz?.[a.ziel], v = netzKosten(S); (S.netz ??= {})[a.ziel] = { l: (N?.l || 0) + 1 }; const n = netzKosten(S); if (N) S.netz[a.ziel] = N; else delete S.netz[a.ziel]; return n - v; }
  if (a.art === "truppe" && truppeTeil(a)[0] === "aufl") return -einUnterhalt(S, truppeTeil(a)[1]) * mengeA(a);
  return 0;
}
// Kosten eines ganzen Satzes für Knöpfe: bei einer Aktion genau, bei mehreren die Summe
function satzKosten(S, D) {
  if (D.unklar || !D.aktionen.length) return { kurz: "", lang: "" }; const P = pruefeListe(S, D.aktionen); if (P.length === 1) return kostenText(S, P[0]); let g = 0, e = 0; for (const q of P) { e += q.k; if (q.a.art === "projekt" && PROJEKT[q.a.typ]) g += bauKosten(S, S.ich, q.a.typ); else if (provArt(q.a)) g += provGeld(S, q.a).K; }
  return { kurz: g ? `${fmtGeld(g + e)} gesamt` : e ? `${fmtGeld(e)} einmalig` : "kostenlos", lang: g ? `${e ? `Heute fällig: ${fmtGeld(e)}` : "Heute wird nichts fällig"}, der Rest mit dem Fortschritt` : "" };
}
const ratSchaetzung = S => { const K = Object.values(S.kab || {}), g = K.length ? K.reduce((s, k) => s + (k.gehalt || 0), 0) / K.length : 12; return 5 * g * .6 / 12 * 18 / 1000 * stab_(S); };

// Was laufende Bauten in dieser Runde wirklich noch kosten. Wer vor dem Rundenende fertig wird, zahlt nur den offenen Betrag
function bauFaellig(S, t, geb = gebaeudePlan(S, [], t)().alt) {
  const L = wsLaeuft(S), E = wsEnde(S), bis = uhr(S) + t;
  return geb + [...L].filter(q => q.t !== "geb").reduce((s, q) => { const rate = wsRate(S, q, L, t) * t, rest = Math.max(0, q.K - q.bez); return s + (q.endlos ? rate : (E.get(q) ?? Infinity) <= bis ? rest : Math.min(rest, rate)); }, 0)
    + projekte(S).reduce((s, p) => s + projektFaellig(S, p, t), 0);
}
const projektFaellig = (S, p, t) => p.pause ? bauRate(S, p) * t : Math.min(Math.max(0, p.kosten - p.bez) * (p.tempo > 1 ? 1.25 : 1), bauRate(S, p) * t);

// --- Prognose: ein Monat laufend, dazu was einmalig fällig wird ---
// Geplante Aufträge für Rundenbudget und Finanzkurve mit derselben Rate und Kostengrenze.
function geplanteBaukosten(S, P) {
  const neu = [], gesehen = new Set();
  let plan;
  for (const { ok, a } of P) {
    if (a.art === "bau") {
      // Wie in befehl zählt je Provinz und Gebäudetyp nur der erste Auftrag.
      const key = a.ziel + ":" + a.name;
      if (gesehen.has(key)) continue;
      gesehen.add(key);
      if (!ok) continue;
      plan ??= { ...S, ws: [...(S.ws || [])] };
      if (provSperre(plan, a)) continue;
      const { stufen } = provGeld(plan, a);
      plan.ws.push(...stufen);
      const aktiv = wsLaeuft(plan);
      for (const stufe of stufen) neu.push({ stufe, rate: wsRate(plan, stufe, aktiv), rest: stufe.K });
      continue;
    }
    if (!ok) continue;
    if (a.art === "projekt" && PROJEKT[a.typ]) neu.push({ rate: bauRateNeu(S, a.typ), rest: bauKosten(S, S.ich, a.typ) });
    else if (provArt(a)) neu.push({ rate: provRateNeu(S, a), rest: provGeld(S, a).K, endlos: a.endlos });
  }
  return neu;
}
// Quartale laufen wie in rundeRechnen in drei Monatsschritten. Nur die Vorschau wird fortgeschrieben.
function gebaeudePlan(S, neu, t) {
  const alt = wsVon(S, S.ich, "geb").filter(q => !q.pause).map(q => ({ ...q }));
  const geplant = neu.filter(x => x.stufe).map(x => ({ ...x.stufe }));
  const neue = new Set(geplant), dt = Math.min(1, t);
  let offen = alt.concat(geplant);
  // Wie wsSchritt: Facharbeiter begrenzen das Tempo. Einen bereits erfassten Engpass nicht doppelt abziehen.
  if (offen.length) {
    const fach = 1 - mangelVon(S, S.ich, "fa");
    for (const q of offen) q.q = Math.min(q.q ?? 1, fach);
  }
  return () => {
    const kosten = { alt: 0, neu: 0 };
    for (let j = 0; j < t && offen.length; j++) {
      const aktiv = wsLaeuft(S, S.ich, offen);
      for (const q of aktiv) {
        const rest = Math.max(0, q.K - q.bez), rate = wsRate(S, q, aktiv, dt) * dt;
        // Wie wsSchritt kleine Restbeträge im letzten Schritt mitbezahlen.
        const betrag = rest - rate < Math.max((q.q ?? 1) > .9 ? .03 * q.K : 0, rate * .12) ? rest : Math.min(rest, rate);
        kosten[neue.has(q) ? "neu" : "alt"] += betrag;
        q.bez += betrag;
      }
      offen = offen.filter(q => q.bez < q.K);
    }
    return kosten;
  };
}
function haushaltsPlan(S, P = [], neu = geplanteBaukosten(S, P)) {
  const ich = S.ich, h = haushalt(S, ich, 0), A = P.filter(q => q.ok), t = takt(S), bauAlt = projekte(S).reduce((s, p) => s + bauRate(S, p), 0) + wsKosten(S), bauNeu = neu.reduce((s, q) => s + q.rate, 0);
  const steuer = A.filter(q => q.a.art === "steuern").reduce((s, q) => s + (q.a.wert || 0) / 100 * EIGEN[q.a.name][1] * h.bip / 12, 0), prog = A.filter(q => q.a.art === "vorhaben").length * h.bip * .0022 / 12 + A.filter(q => q.a.art === "rat").length * ratSchaetzung(S);
  const V = heerVorschau(S, ich, t), ein = h.ein + steuer, laufend = h.aus - h.projekte + prog + V.heer - h.heer + V.ersatz - h.ersatz, bau = bauAlt + bauNeu, einmal = A.reduce((s, q) => s + q.k, 0), monat = ein - laufend - bau, geb = gebaeudePlan(S, neu, t)(), altR = bauFaellig(S, t, geb.alt), neuR = geb.neu + neu.filter(q => !q.stufe).reduce((s, q) => s + (q.endlos ? q.rate * t : Math.min(q.rest, q.rate * t)), 0), dev = A.filter(q => q.a.art === "kauf" && !q.a.vk).reduce((s, q) => s + beschaffung(S, q.a).dev, 0);
  return { ein, laufend, bau, bauAlt, bauNeu, einmal, monat, altR, neuR, runde: (ein - laufend) * t - altR - neuR - einmal, steuer, dev, t, heer: V.heer, ersatz: V.ersatz };
}
// Woher das Geld kommt und wohin es geht, ein Monat ohne neue Aktionen. Beide Listen ergeben zusammen genau die Haushaltsprognose
function finanzBild(S) {
  const c = S.ich, w = S.w[c], h = haushalt(S, c, 0), H = haushaltsPlan(S), st = steuerEin(w, h.bip) || 1, da = L => L.filter(x => Math.abs(x[1]) > 1e-6).sort((a, b) => b[1] - a[1]);
  const ein = da([...Object.keys(EIGEN).map(k => [EIGEN[k][0], h.steuern * steuerEin({ ...w, steuer: { ...Object.fromEntries(Object.keys(EIGEN).map(x => [x, 0])), [k]: w.steuer[k] } }, h.bip) / st]), ["Zölle", h.zoelle], ["Beteiligungen und Betriebe", h.kapital], ["Provinzen", h.regio]]);
  const aus = da([["Heer und Flotte", H.heer], ["Verwaltung und Kabinett", h.verwaltung], ["Soziales", h.sozial], ["Zinsen", h.zinsen], ["Programme", h.programme], ["Forschung", h.forschung], ["Baukosten", H.bau], ["Unterhalt von Gebäuden", h.unterhalt], ["Ersatz für Verluste", H.ersatz], ["Zuschüsse an Betriebe", h.zuschuss]]);
  const satz = H.monat < 0 && kernPlan(S).gedeckt ? `Du gibst im Monat ${fmtGeld(-H.monat)} mehr aus, als du einnimmst. Das liegt an laufenden Bauten, sie kosten noch ${fmtGeld(kernPlan(S).gedeckt)}. Dein Vermögen reicht dafür.` : H.monat >= 0 ? `Du nimmst im Monat ${fmtGeld(H.monat)} mehr ein, als du ausgibst.` : `Du gibst im Monat ${fmtGeld(-H.monat)} mehr aus, als du einnimmst. Einen Teil zahlst du aus dem Vermögen, der Rest wird zu Schulden.`;
  return { ein, aus, satz, monat: H.monat, sumEin: H.ein, sumAus: H.laufend + H.bau, punkt: Object.fromEntries(Object.keys(EIGEN).map(k => [k, 2 / 100 * EIGEN[k][1] * h.bip / 12])) };
}
function prognoseZeilen(S, H) {
  const f = schaetzFehler(S) * (H.laufend + H.bau) * H.t, g = x => `${x > 0 ? "+" : ""}${fmtGeld(x)}`, n = rundenName(S)[0], o = [];
  o.push(["Einnahmen im Monat", fmtGeld(H.ein)], ["Laufende Ausgaben im Monat", fmtGeld(H.laufend)], ["Baukosten im Monat", H.bau > .0005 ? `${fmtGeld(H.bau)}${H.bauNeu > .0005 ? `, davon neu ${fmtGeld(H.bauNeu)}` : ""}` : "keine"], ["Laufender Saldo im Monat", g(H.monat)], ["Einmalig in dieser Runde", H.einmal > .0005 ? fmtGeld(H.einmal) : "nichts"], [`Prognose für ${n === "Woche" ? "diese Woche" : n === "Quartal" ? "dieses Quartal" : "diesen Monat"}`, `${g(H.runde + f)}, geschätzt von ${S.kab?.finanz ? S.kab.finanz.name : "Beamten ohne Minister"}`]);
  if (H.dev > .0005) o.push(["Devisen für neue Vorräte", `etwa ${fmtGeld(H.dev)}, verteilt über mehrere Monate`]); return o;
}
// --- Tatsächlicher Abschluss einer Runde ---
function bucheAbschluss(S) { const h = S.w[S.ich].haus; if (!h) return; const a = S.habr ??= { m: 0 }; for (const k in h) if (k !== "bip") a[k] = runde4((a[k] || 0) + h[k]); a.m++; }
function abschlussText(S) {
  const a = S.habr, H = S.hplan; if (!a?.m) return []; const lauf = a.aus - a.projekte - a.sonder, g = x => `${x > 0 ? "+" : ""}${fmtGeld(x)}`, o = [`${rundenName(S)[1]}: Einnahmen ${fmtGeld(a.ein)}, laufende Ausgaben ${fmtGeld(lauf)}, Baukosten ${fmtGeld(a.projekte)}, einmalige Kosten ${fmtGeld(a.sonder)}. Saldo ${g(a.saldo)}.`];
  if (H) { const d = a.saldo - H.v, D = [["die Einnahmen", a.ein - H.ein * H.t], [H.ersatz != null && a.ersatz - H.ersatz * H.t > (lauf - H.laufend * H.t) * .5 ? "laufende Ausgaben, vor allem Ersatz nach Kämpfen" : "laufende Ausgaben", H.laufend * H.t - lauf], ["Baukosten", H.bau * H.t - a.projekte], ["einmalige Kosten", H.einmal - a.sonder]].sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0]; o.push(Math.abs(d) < Math.max(.0005, a.aus * .01) ? `Die Prognose lag bei ${g(H.v)} und traf fast genau.` : `Die Prognose lag bei ${g(H.v)}. ${Math.abs(D[1]) > Math.abs(d) * .3 && Math.sign(D[1]) === Math.sign(d) ? `Die Abweichung kommt vor allem durch ${D[0]} (${g(D[1])}).` : "Dein Finanzministerium hat sich verschätzt."}`); }
  return o;
}

// --- Termine: ursprünglich geplant, heute erwartet, und warum es sich verschoben hat ---
function termineVormerken(S) { for (const p of projekte(S)) { p.plan0 ??= p.seit + p.d; p.plan ??= p.plan0; } }
function terminePruefen(S) {
  for (const p of projekte(S)) { p.plan0 ??= p.seit + p.d; p.plan ??= p.plan0; const n = pEnde(S, p); if (n === p.plan || Math.abs(n - p.plan) === 1 && !p.neuG && !p.pause && (p.wart = (p.wart || 0) + (n > p.plan ? 1 : -1)) * Math.sign(n - p.plan) < 2) { if (n === p.plan) p.wart = 0; continue; } p.wart = 0;   // eine einzelne Schwankung um einen Monat zählt noch nicht
    const g = p.pause ? "Bau pausiert" : (n > p.plan && p.grund) || (p.neuG && n !== p.plan ? p.neuG : n < p.plan ? "Der Bau kam schneller voran als erwartet" : "Die Bauleitung arbeitet langsamer"), V = p.verl ??= [], l = V[V.length - 1]; if (l && l.g === g && Math.sign(n - p.plan) === Math.sign(l.n - l.v)) { l.n = n; l.m = mon(S); } else V.push({ m: mon(S), v: p.plan, n, g }); if (V.length > 8) V.shift(); p.plan = n; delete p.neuG; }
}
const monatsZahl = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? "Monat" : "Monate"}`;
function terminText(S, p) { const n = p.plan ?? pEnde(S, p), u = p.plan0 ?? p.seit + p.d, d = n - u; return p.pause ? `pausiert, ursprünglich ${monatName(u)}` : `fertig etwa ${monatName(n)}${d ? `, ursprünglich ${monatName(u)} (${monatsZahl(d)} ${d > 0 ? "später" : "früher"})` : ", wie geplant"}`; }

// --- Status jeder einzelnen Aktion nach dem Abschluss ---
const STATUS = { ok: "Ausgeführt", lauf: "Gestartet", teil: "Teilweise", nein: "Nicht ausgeführt", unklar: "Nicht verstanden", schief: "Gescheitert", spaeter: "Verschoben", ohne: "Ohne Wirkung" };
// zeilen: Befehle dieser Runde, A: Aktionen mit zeile (ab 1), erg: Ergebnisse mit z (Zeile), spaeter: Zeilen, die auf der Liste bleiben
const WARTET = new Map(), warteGrund = x => WARTET.get(x) || "In diesem Bereich waren alle Aktionen vergeben.";
// Teilt die Aktionsliste: was jetzt läuft und was wartet, weil Aktionen oder Geld fehlen
function teileListe(S, L, A) {
  const P = pruefeListe(S, A), jetzt = [], spaeter = []; WARTET.clear(); L.forEach((x, i) => { const Q = P.filter(q => q.a.zeile === i), voll = Q.length && Q.every(q => q.voll), arm = Q.length && !voll && Q.every(q => q.voll || q.geld); if (arm) WARTET.set(x, `Das Geld reicht in dieser Runde nicht. Nötig wären ${fmtGeld(Q.reduce((s, q) => s + q.k, 0))}.`); (voll || arm ? spaeter : jetzt).push(x); }); return { P, jetzt, spaeter };
}
function ausfuehrung(zeilen, A, erg, spaeter = []) {
  const o = zeilen.map((x, i) => { const n = i + 1, E = erg.filter(e => e.z === n), K = A.filter(a => a.zeile === n), gut = E.filter(e => e.gut).length, r = [...new Set(E.map(e => e.t))]; if (!K.length && typeof UI !== "undefined" && UI.S && istSparfrage(x)) return { x, st: "ok", r: [sparText(UI.S)] }; if (!K.length) return { x, st: "unklar", r: [(typeof UI !== "undefined" && UI.S ? deute(UI.S, x).rat : "") || "Der Stab konnte diesem Satz keine Maßnahme zuordnen. Nenn ein Land oder eine konkrete Maßnahme."] }; if (!E.length) return { x, st: "ohne", r: ["Das hat in dieser Lage nichts verändert, zum Beispiel weil es schon gilt."] };
    // Ein Krieg beginnt und ein Angriff läuft auch dann, wenn er kein Erfolg ist
    const T = E.map(e => e.t || ""), kampf = T.some(t => /^Um .+ wird gekämpft/.test(t)) ? "lauf" : T.some(t => /^Angriff auf .+ gescheitert/.test(t)) ? "schief" : T.every(t => /^Krieg gegen /.test(t)) ? "ok" : ""; if (!gut && kampf) return { x, st: kampf, r };
    return { x, st: gut === E.length ? K.every(a => ["projekt", "vorhaben", "rat", "bau", "gut"].includes(a.art) || a.art === "kauf" && !a.einmal) ? "lauf" : "ok" : gut ? "teil" : "nein", r }; });
  return [...o, ...spaeter.map(x => ({ x, st: "spaeter", r: [warteGrund(x) + " Die Zeile steht weiter auf deiner Aktionsliste."] }))];
}
// Zeilen einzeln deuten, damit jede Aktion weiß, aus welchem Satz sie stammt
// Mehrere Angriffe auf ein Land sind eine Aktion, aber jede Zeile behält ihr eigenes Ziel und Ergebnis
const zeilKey = (S, a) => a.art === "angriff" ? "angriff:" + a.ziel : schluessel(S, a);
function deuteZeilen(S, zeilen, text) {
  if (zeilen.length < 2) { const D = deute(S, text); D.aktionen = D.unklar ? D.aktionen : D.aktionen.map(a => ({ ...a, zeile: 1 })); return D; }
  const Z = zeilen.map(z => deute(S, z)), A = [], da = new Set(); Z.forEach((d, i) => { if (!d.unklar) for (const a of d.aktionen) { const s = zeilKey(S, a); if (da.has(s)) continue; da.add(s); A.push({ ...a, zeile: i + 1 }); } });
  const klar = Z.filter(d => !d.unklar); return { note: klar.length ? klemm(rund(klar.reduce((s, d) => s + d.note, 0) / klar.length), 1, 10) : 3, aktionen: A, unklar: !klar.length, unklarZ: zeilen.filter((_, i) => Z[i].unklar) };
}
// Antwort der KI: Zeilennummern prüfen und fehlende aus dem Regelwerk ergänzen
function ordneZeilen(S, zeilen, A) {
  if (zeilen.length < 2) { for (const a of A) a.zeile = 1; return A; } const M = new Map(), arten = zeilen.map((z, i) => { const d = deute(S, z); if (!d.unklar) for (const a of d.aktionen) { const s = zeilKey(S, a); if (!M.has(s)) M.set(s, i + 1); } return d.unklar ? [] : d.aktionen.map(a => a.art); });
  for (const a of A) { const n = Math.round(+a.zeile); a.zeile = M.get(zeilKey(S, a)) || (n >= 1 && n <= zeilen.length ? n : arten.findIndex(x => x.includes(a.art)) + 1 || 0); } return A;
}
// --- Auskünfte und Seiten, auch ohne KI-Spielleitung erreichbar ---
const SEITENWORT = [["baum", / (technologiebaum|technikbaum|forschungsbaum) /], ["wege", / (siegwege?|siegbedingung\w*|sieg) /], ["wesen", / (staerken|schwaechen|leitbild\w*) /], ["einfluss", / einfluss\w* /], ["spion", / (aufklaerung|spionage|agenten\w*|geheimdienst) /], ["weltrang", / (gesamteinfluss|weltrang\w*) /], ["raenge", / (ranglisten?|machtrang\w*|laendervergleich|welcher platz|auf welchem platz)/], ["nachschub", / (versorgung|nachschub|logistik) /], ["pakte", / (vertraege|pakte|sanktionen) /], ["orgs", / (organisation\w*|staatenbuend\w*)/], ["bilanz", / jahresbilanz/], ["projekte", / (gross)?projekte? /], ["ws", / (produktion|warteschlange|baustellen|bauplaetze) /], ["verbaende", / (verbaende|armeen|armee|flotten?|heer|militaer) /], ["gefechte", / (gefechte?|kaempfe|schlachten|gefechtsberichte?) /], ["truppen", / (truppen|einheiten|streitkraefte) /], ["sparen", / (sparen|einsparungen|sparmoeglichkeiten|einsparmoeglichkeiten) /], ["markt", / (handel|markt|rohstoffmarkt|handelsseite) /], ["forschung", / forschung /], ["kabinett", / (kabinett|minister) /], ["experten", / (fachleute|experten|fachkraefte) /], ["statistik", / statistik\w* /], ["chronik", / chronik /], ["regionen", / (regionen|provinzen) /], ["rziele", / (regierungsziele|ziele) /], ["innen", / innenpolitik /], ["auftraege", / (dauerauftraege|auftraege) /], ["b_dipl", / diplomatie /], ["uebersicht", / uebersicht /], ["b_militaer", / militaerbereich /], ["b_wirtschaft", / (wirtschaft|finanzen|haushalt) /], ["b_regierung", / regierung /], ["meldungen", / (meldungen|nachrichten|glocke) /], ["einstellungen", / (einstellungen|stufe) /]];
function seiteAusText(text) { if (istSparfrage(text) && !/[.;!?\n]\s*\S/.test(text) && text.trim().split(/\s+/).length < 14) return "sparen"; const t = platt(text).replace(/ (die|den|das|der|eine?|unsere?n?|mir|uns|bitte|mal|seite|fuer) /g, " ").replace(/ (die|den|das|der|eine?|unsere?n?|mir|uns|bitte|mal|seite|fuer) /g, " "); if (!/^ *(zeigt?|oeffnet?|geht? zu|wechselt? zu|ruft? .* auf) /.test(t) || t.trim().split(" ").length > 6) return ""; return SEITENWORT.find(([, re]) => re.test(t))?.[0] || ""; }
function auskunft(S, text) {                                        // Fragen, die das Regelwerk aus Tatsachen beantworten kann
  const t = platt(text), Q = frageAntwort(S, text); if (Q) return Q.x;
  if (/ (rangliste|weltrang\w*|welche\w* (platz|rang)|rangplatz)/.test(t)) return `Gesamteinfluss: ${platzIn(S, "ges", S.ich) ? `Platz ${platzIn(S, "ges", S.ich)}` : "ohne Rang"}. ${Object.keys(RANG).filter(k => k !== "ges").map(k => `${RANG[k][0]}: ${platzIn(S, k, S.ich) || "ohne Rang"}`).join(", ")}. Die ganze Rangliste steht unter „Statistiken“ und „Ranglisten“.`;
  if (/ organisation/.test(t)) { weltStart(S); const M = orgsVon(S, S.ich); return (S.orgs.length ? `Es gibt ${S.orgs.length} ${S.orgs.length === 1 ? "Organisation" : "Organisationen"}: ${aufz(S.orgs.slice(0, 6).map(o => `${o.name} (${o.m.length} Mitglieder)`))}. ` : "Noch hat niemand eine internationale Organisation gegründet. ") + (M.length ? `Du gehörst zu ${aufz(M.map(o => o.name))}.` : "Du gehörst zu keiner.") + " Gründen kannst du zum Beispiel mit „Gründet eine Zollunion mit Frankreich“. Alles Weitere steht unter „Regierung“ und „Organisationen“."; }
  if (/ projekt/.test(t)) { const P = projekte(S); return P.length ? P.map(p => `${p.name}: ${Math.round(p.f * 100)} %, ${terminText(S, p)}${p.grund ? `. ${p.grund}` : ""}.`).join(" ") : "Gerade läuft kein Großprojekt."; }
  if (/ (umfrage|meinungsumfrage|zufrieden\w*|unzufrieden\w*|stimmung) /.test(t)) return volksmeinung(S);
  if (istSparfrage(text)) return sparText(S);
  if (/ (haushalt|defizit|finanzen|geld|schulden)/.test(t)) { const H = haushaltsPlan(S); return prognoseZeilen(S, H).map(([a, b]) => `${a}: ${b}`).join(". ") + `. Schulden ${fmtGeld(S.w[S.ich].schuld)}.`; }
  return "";
}
