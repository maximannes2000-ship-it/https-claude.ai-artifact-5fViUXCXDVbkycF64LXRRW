// Langfristige Ziele und Komfort: Siegweg Stabilität, Rekorde (S.rek eigene, S.wrek der Welt), Verwaltungsmodi (S.verw), Hafenregion und Energiezentrum.
SIEGWEG.stabil = { n: "Sieg durch Stabilität", t: "Führe ein ruhiges, geeintes Land mit einer Regierung, der die Menschen vertrauen", b: S => { const p = S.pol[S.ich], au = besitz(S, S.ich).map(i => S.au?.[i] || 0); return [["Politische Stabilität", p.stab, 80, ""], ["Zustimmung zur Regierung", p.bel, 62, ""], ["Zufriedenheit der Bevölkerung", p.zufr, 65, ""], ["Moral im Kabinett", S.kmoral ?? 50, 62, ""], ["Stärkster Wunsch nach Unabhängigkeit in einer Provinz", Math.max(0, ...au), 40, "", 1], ["Laufende Kriege", feinde(S, S.ich).filter(x => !S.n[x].exil).length, 0, "", 1], ["Monate seit Spielbeginn", mon(S) - (S.anfang?.m ?? 0), 60, ""]]; } };

// --- Rekorde ---
// n Name, v Wert, f Anzeige, ab: weniger ist besser, d: ab diesem Zuwachs gibt es eine Meldung
const REKORD = {
  bip: { n: "Höchste Wirtschaftsleistung im Jahr", v: (S, z) => z.bip, f: x => fmtGeld(x), d: .1 }, kopf: { n: "Höchste Wirtschaftsleistung je Kopf", v: (S, z) => z.bip / Math.max(.01, z.pop), f: x => Math.round(x).toLocaleString("de-DE") + " $", d: .1 },
  pop: { n: "Größte Bevölkerung", v: (S, z) => z.pop, f: x => zahl1(x) + " Mio.", d: .1 }, alo: { n: "Niedrigste Arbeitslosigkeit", v: S => S.w[S.ich].alo, f: x => zahl1(x) + " %", ab: 1, d: .25 }, gold: { n: "Größte Reserven", v: S => S.w[S.ich].gold, f: x => fmtGeld(x), d: .25 }, quote: { n: "Niedrigste Schuldenquote", v: (S, z) => z.quote, f: x => Math.round(x) + " %", ab: 1, d: .25 },
  zufr: { n: "Zufriedenste Bevölkerung", v: S => S.pol[S.ich].zufr, f: x => Math.round(x) + " von 100", d: .1 }, stab: { n: "Höchste Stabilität", v: S => S.pol[S.ich].stab, f: x => Math.round(x) + " von 100", d: .1 }, heer: { n: "Größtes Heer", v: S => S.n[S.ich].heer, f: x => Math.round(x) + " Einheiten", d: .2 }, reg: { n: "Größtes Staatsgebiet", v: S => besitz(S, S.ich).length, f: x => `${x} ${x === 1 ? "Provinz" : "Provinzen"}`, d: .1 },
  technik: { n: "Meiste erforschte Techniken", v: S => S.w[S.ich].ms.length, f: x => `${x} Techniken`, d: .2 }, rang: { n: "Bester Platz beim Gesamteinfluss", v: S => weltPlaetze(S).ges || 99, f: x => `Platz ${x}`, ab: 1, d: .01 }, frieden: { n: "Längste Friedenszeit", v: S => S.friedm || 0, f: x => monatsZahl(Math.floor(x)), d: 99 },
};
const WREKORD = { bip: ["Größte Wirtschaft", (S, c) => kennzahlen(S, c).bip, x => fmtGeld(x)], kopf: ["Reichstes Land je Kopf", (S, c) => { const z = kennzahlen(S, c); return z.bip / Math.max(.01, z.pop); }, x => Math.round(x).toLocaleString("de-DE") + " $"], heer: ["Größtes Heer", (S, c) => S.n[c].heer, x => Math.round(x) + " Einheiten"], see: ["Stärkste Flotte", (S, c) => seeWert(S, c), x => zahl1(x) + " Punkte"], technik: ["Meiste Techniken", (S, c) => S.w[c].ms.length, x => `${x} Techniken`], reg: ["Größtes Reich", (S, c) => besitz(S, c).length, x => `${x} Provinzen`] };
function rekordMonat(S, L, dt) {
  const ich = S.ich, m = mon(S); if (S.n[ich].lebt && !S.n[ich].exil) { S.friedm = feinde(S, ich).some(x => !S.n[x].exil) ? 0 : +((S.friedm || 0) + dt).toFixed(2); const z = kennzahlen(S, ich), neu = !S.rek, R = S.rek ??= {}, W = [];
    for (const k in REKORD) { const K = REKORD[k], v = +K.v(S, z).toPrecision(5), a = R[k]; if (!a) { R[k] = { v, m, g: v }; continue; } if (K.ab ? v < a.v : v > a.v) { const s = Math.abs(v - a.g) / Math.max(1e-9, Math.abs(a.g)); a.v = v; a.m = m; if (s >= K.d && !(a.w > m - 12)) { a.g = v; a.w = m; W.push(`${K.n}, ${K.f(v)}`); } } }
    if (!neu && W.length) melde(S, L, `Neuer Landesrekord: ${W.slice(0, 2).join("; ")}.`, 1, "land", ich); }
  S.wrek ??= {}; if (m % 3 === 0 || !Object.keys(S.wrek).length) for (const k in WREKORD) for (const c in LAND) if (S.n[c].lebt && !S.n[c].exil) { const v = +WREKORD[k][1](S, c).toPrecision(5), a = S.wrek[k]; if (!a || v > a.v) S.wrek[k] = { v, c, m }; }
}

// --- Verwaltungsmodi: ein Schalter für alles, was Minister, Stab und Ministerien selbst tun dürfen ---
const VERW = {
  hand: { n: "Alles selbst steuern", t: "Nichts geschieht ohne dich: kein Wachstum des Heers, keine Forschung ohne Befehl, keine Entscheidungen der Minister", s: S => { S.deleg.kats = []; S.autoheer = false; S.automod = false; S.fauto = false; S.armstab = false; for (const k in AUTOV) autoSetz(S, k, "an", 0); } },
  teil: { n: "Minister helfen mit", t: "Minister kümmern sich um Verkehr, Forschung und Gesellschaft, der Stab verteilt die Verbände. Wirtschaft, Finanzen und Außenpolitik bleiben bei dir", s: S => { S.deleg.kats = ["infra", "forschung", "gesellschaft"].filter(k => KAT[k]); S.deleg.budget = 50; S.autoheer = true; S.automod = true; S.fauto = true; S.armstab = true; S.autofuell = true; for (const k in AUTOV) autoSetz(S, k, "an", ["rep", "bau", "forsch"].includes(k)); } },
  auto: { n: "Fast alles abgeben", t: "Minister nutzen in allen Bereichen freie Aktionen. Krieg, Gebiete und Neuwahlen bleiben immer deine Entscheidung", s: S => { S.deleg.kats = Object.keys(KAT); S.deleg.budget = 75; S.autoheer = true; S.automod = true; S.fauto = true; S.armstab = true; S.autofuell = true; for (const k in AUTOV) autoSetz(S, k, "an", 1); } },
};
const verwBild = S => JSON.stringify([[...S.deleg.kats].sort(), S.autoheer !== false, !!S.automod, S.fauto !== false, S.armstab !== false]);
function verwModus(S) { steuerungStart(S); const T = { deleg: {} }, jetzt = verwBild(S); return Object.keys(VERW).find(k => { VERW[k].s(T); return verwBild(T) === jetzt; }) || "eigen"; }
function verwSetzen(S, k) { steuerungStart(S); VERW[k].s(S); }
Object.assign(STAAT, { verw: { n: v => `Verwaltung: ${VERW[v]?.n}`, zu: (S, v) => !VERW[v] ? "Das gibt es nicht" : verwModus(S) === v ? "Gilt schon" : "", w: (S, v) => VERW[v].t, los: (S, v) => { verwSetzen(S, v); return `Verwaltung: ${VERW[v].n}`; } } });
const verwAus = t => !/ (verwaltung|verwaltungsmodus|steuerung) /.test(t) || !/ (stellt?|setzt?|schaltet?|wechselt?|uebernehmt) /.test(t) ? null : / (manuell\w*|von hand|selbst) /.test(t) ? "hand" : / (teilautomatisch\w*|teilweise|halbautomatisch\w*) /.test(t) ? "teil" : / (automatisch\w*|vollautomatisch\w*) /.test(t) ? "auto" : null;
const verwText = k => ({ hand: "Stellt die Verwaltung auf manuell", teil: "Stellt die Verwaltung auf teilautomatisch", auto: "Stellt die Verwaltung auf automatisch" })[k];

// --- Zusätzliche Regionstypen ---
Object.assign(RSPEZ.industrie, { n: "Industriezentrum", k: ["fabrik", "schule"] }); RSPEZ.agrar.n = "Landwirtschaftszentrum"; RSPEZ.bergbau.n = "Bergbauregion"; RSPEZ.verkehr.n = "Handelszentrum"; RSPEZ.verkehr.k = ["knoten", "lager", "flugpl"]; RSPEZ.wissen.n = "Forschungszentrum";
RSPEZ.hafen = { n: "Hafenregion", k: ["hafen", "werft"], t: "Handelsflotte des Landes wächst jeden Monat, und Schiffe werden dort schneller fertig" }; RSPEZ.energie = { n: "Energiezentrum", k: ["kraft"], t: "Kraftwerke dort liefern 30 % mehr Strom und versorgen auch die Nachbarregionen" };
function regionMonat(S, dt) { for (const i in S.geb || {}) if (spezIst(S, +i, "hafen")) { const w = S.w[S.b[i]]; if (w) w.tonn = +(w.tonn + .004 * dt * Math.max(.2, Math.min(1, w.tonn))).toFixed(5); } }
