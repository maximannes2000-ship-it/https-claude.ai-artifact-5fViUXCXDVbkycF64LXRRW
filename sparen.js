// Sparen: rechnet jeden Vorschlag an einer Kopie durch, mit denselben Regeln wie die Runde. Nichts davon geschieht von selbst.
// Einsparung = Verbesserung des laufenden Saldos im Monat. Wird nach regeln.js geladen.
const SPARWORT = / (spar\w*|einspar\w*|sparmassnahm\w*|sparplan|kuerzungen) /, sparMerk = { k: "", L: [] };
// Fragt jemand nach Möglichkeiten zum Sparen, ohne selbst eine zu nennen?
const istSparfrage = t => { const p = platt(String(t).replace(/[?!.]+/g, " ")); return SPARWORT.test(p) && !/ (sparbetrieb|treibstoff|sprit|strom|energie|rohstoff\w*|oel|kohle|stahl|sparkassen?) /.test(p) && (/ (such|find|pruef|zeig|schlag|mach|nenn|wo|wie|was|welche|ueberleg|moeglichkeit|vorschlaeg)\w* /.test(p) || p.trim().split(" ").length <= 3); };
function sparFolge(a) {
  if (a.art === "steuern") return "Drückt die Stimmung"; if (a.art === "forschungsbudget") return "Neue Technik kommt später"; if (/^ende:prog/.test(a.name || "")) return "Die Wirkung des Programms endet"; if (/^aufl:/.test(a.name || "")) return "Weniger Soldaten an der Front"; return "";
}
function sparRat(S) {
  const c = S.ich, w = S.w[c], k = [S.spiel, S.rn, mon(S), S.befehle, w.gold, w.fb, S.n[c].heer, S.vorhaben.length, Object.values(w.steuer).join(), S.pol[c].zufr].join("|"); if (sparMerk.k === k) return sparMerk.L;
  const X = S.tr?.[c] || {}, T = [["Senkt das Forschungsbudget", "Forschungsbudget senken"], ...S.vorhaben.map(v => [`Beendet das Programm ${v.name}`, `Programm „${v.name}“ beenden`])];
  for (const q of Object.keys(EIGEN)) T.push([`Erhöht die ${EIGEN[q][0]} um 2 Punkte`, `${EIGEN[q][0]} um 2 Punkte erhöhen`]);
  for (const q of LBK.filter(q => (X[q]?.n || 0) >= 2).sort((a, b) => X[b].n - X[a].n).slice(0, 2)) { const n = Math.max(1, Math.min(6, Math.round(X[q].n * .08))); T.push([`Löst ${n} ${TYP[q].n} auf`, `${n} × ${TYP[q].n} auflösen`]); }
  const vor = haushaltsPlan(S).monat, L = [];
  for (const [t, n] of T) { const D = deute(S, t); if (D.unklar || !D.aktionen.length || pruefeListe(S, D.aktionen).some(x => !x.ok) || D.aktionen.some(a => erledigt(S, a))) continue; const K = structuredClone(S); try { befehl(K, D.aktionen, 6, leer()); } catch { continue; } const s = haushaltsPlan(K).monat - vor; if (s > Math.max(1e-4, haushalt(S, c).ein * .002)) L.push({ t, n, s: +s.toPrecision(3), f: sparFolge(D.aktionen[0]) }); }
  L.sort((a, b) => b.s - a.s); return Object.assign(sparMerk, { k, L }).L;
}
function sparText(S) {
  const F = finanzBild(S), L = sparRat(S), G = F.aus.slice(0, 2).map(([n, v]) => `${n} (${fmtGeld(v)})`); return `Am meisten kosten im Monat ${aufz(G)}. ` + (L.length ? `Am meisten bringen: ${L.slice(0, 3).map(x => `„${x.t}“, etwa ${fmtGeld(x.s)} im Monat`).join("; ")}. ` : "Größere Einsparungen gibt es gerade nicht. ") + "Alles steht unter „Wirtschaft“ und „Sparen“.";
}
// Wie viele Runden reicht das Geld noch? Infinity, wenn der Haushalt im Plus ist
function geldReicht(S) { const H = kernPlan(S); return H.runde >= -1e-6 ? Infinity : Math.max(0, S.w[S.ich].gold) / -H.runde; }
// --- Ratschläge, die zur Kasse passen ---
// Defizit als Anteil der Wirtschaftsleistung im Jahr. Ab 6 % treibt es die Preise spürbar, dann rät niemand mehr zu neuen Dauerkosten
const ENGAB = .06, defizit = S => Math.max(0, -kernPlan(S).monat * 12 / Math.max(1e-6, bipVon(S, S.ich))), kasseEng = S => defizit(S) > ENGAB;
// Im Frieden gilt schon Geldnot als knapp, dieselbe Schwelle wie in der Aufgabenliste. Im Krieg darf der Staat mehr ausgeben, als er einnimmt
const geldKnapp = S => kasseEng(S) || !feinde(S, S.ich).length && geldNot(S);
const projektStau = S => projekte(S).filter(q => q.grund && !q.pause).length;                 // Projekte, denen Leute oder Material fehlen
const sparTipps = S => sparRat(S).filter(x => (!feinde(S, S.ich).length || !/^Löst /.test(x.t)) && (kasseEng(S) || !/^Beendet das Programm /.test(x.t)));   // mitten im Krieg rät niemand zum Auflösen
// Trägt die Kasse den Bau bis zum Ende? Rücklage und laufender Überschuss müssen die ganze Bauzeit reichen
function bauDrin(S, a, H = haushaltsPlan(S)) {
  const w = S.w[S.ich];
  if (w.kredit > 0) return false;
  const G = provGeld(S, a), tempo = wsV(S, { t: "geb", c: S.ich, i: a.ziel, k: a.name });
  // Nur bis zum Bauende fließen Überschüsse in die Finanzierung ein.
  // Was laufende Bauten noch kosten, ist schon verplant. Dafür zählt der Überschuss ohne Baukosten
  const D = dauerLast(S); return G.K + bauRest(S) - D.rest <= Math.max(0, w.gold) * .8 + Math.max(0, H.monat + H.bau - D.rate) * (G.d / tempo);
}
// Der nächste sinnvolle Bau, wenn ein Bautrupp frei ist und das Geld reicht, sonst null
function bauRat(S) { const n = wsLinien(S, S.ich).geb - [...wsLaeuft(S)].filter(q => wsBahn(q) === "geb").length; if (n < 1 || S.w[S.ich].kredit > 0) return null;
  const H = haushaltsPlan(S);
  const W = wsVon(S, S.ich, "geb").filter(q => !q.pause), voll = b => W.some(q => q.i === b.i && q.k === b.k) || W.filter(q => q.i === b.i).length >= JEPROV;   // dort würde der neue Auftrag nur warten
  return bauVorschlaege(S, 8).filter(b => !voll(b)).slice(0, 3).find(b => bauDrin(S, { art: "bau", name: b.k, ziel: b.i, wert: 1 }, H)) || null; }
const DAUERLAST = new Set(["industrie", "projekt", "vorhaben", "ruestung", "flotte", "truppe", "bau", "foerderung"]);
// "" passt, sonst der Grund, warum der Rat gerade schaden würde
function ratSperre(S, text) {
  const D = deute(S, text); if (D.unklar || !D.aktionen.length) return ""; if (D.aktionen.some(a => a.art === "angriff") && !D.aktionen.some(a => a.art === "angriff" && landDa(S, S.ich, a.ziel))) return "Für einen Angriff stehen unsere Truppen nicht nah genug.";
  const P = pruefeListe(S, D.aktionen.map(a => ({ ...a }))); if (P.length && !P.some(x => x.ok)) return P[0].geld ? "Dafür reicht das Geld gerade nicht." : `Mein Vorschlag geht gerade nicht: ${String(P[0].grund || "Es fehlen die Voraussetzungen").replace(/\.$/, "")}.`;
  if (D.aktionen.some(a => DAUERLAST.has(a.art)) && geldKnapp(S)) return kasseEng(S) ? `Das Defizit liegt schon bei ${Math.round(defizit(S) * 100)} % der Wirtschaftsleistung. Neue Vorhaben müssen warten.` : "Der Staat gibt mehr aus, als er einnimmt, und die Rücklage ist klein. Neue Vorhaben müssen warten.";
  if (!feinde(S, S.ich).length) { const k = P.reduce((s, x) => s + (x.ok && x.k || 0), 0), da = Math.max(0, S.w[S.ich].gold) + Math.max(0, haushaltsPlan(S).runde); if (k > Math.max(da, haushalt(S, S.ich).ein * .01)) return `Das kostet ${fmtGeld(k)}, in der Kasse sind nur ${fmtGeld(Math.max(0, S.w[S.ich].gold))}. Der Rest käme auf Kredit.`; }   // im Frieden rät niemand zu Ausgaben auf Kredit
  if (D.aktionen.some(a => a.art === "projekt") && projektStau(S) > 1) return `Schon ${projektStau(S)} Projekte kommen nur langsam voran. Ein weiteres würde alle bremsen.`; return "";
}
