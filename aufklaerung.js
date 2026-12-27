// Kriegsnebel. Vier Stufen je Provinz: 3 eigenes oder verbündetes Gebiet, 2 aktuell aufgeklärt, 1 früher aufgeklärt (Stand in S.sicht), 0 unbekannt.
// Aktuell sieht man durch eigene Truppen nebenan, Streifen, Radar, Flieger in der Nähe, Flotten vor der Küste und ein gutes Bild vom ganzen Land (Agenten, Verträge, Technik).
const uhrzeit = S => mon(S) + (S.regeln?.schritt === "woche" ? (S.woche || 0) / 4 : 0);
let NEBEL = {};
function sichtNetz(S) {
  let h = 0; for (const a of S.arm || []) if (a.c === S.ich) h = (h * 31 + a.i * 7 + (a.see ?? 0) * 3 + (a.bef === "pat" ? 1 : 0) + (a.weg ? 2 : 0)) % 1e9; const key = S.rn + "|" + uhrzeit(S) + "|" + h; if (NEBEL.key === key && NEBEL.S === S && NEBEL.sp === S.spiel) return NEBEL.D; const E = (S.arm || []).filter(a => a.c === S.ich);
  const D = new Uint8Array(REG.length), sehe = i => { if (D[i] < 2) D[i] = 2; }, ich = S.ich, klar = {}; for (let i = 0; i < REG.length; i++) { const c = S.b[i]; if (c === ich || S.regeln?.info === "voll" || verb(S, ich, c)) D[i] = 3; else if (klar[c] ??= kenntVon(S, c) >= 58 ? 2 : 1, klar[c] === 2) D[i] = 2; }
  for (const a of E) { if (a.bord != null) continue; if (a.l) { const w = luftWeite(S, a) * .35; if (!a.weg) for (let i = 0; i < REG.length; i++) if (D[i] < 2 && km(a.i, i) <= w) D[i] = 2; } else if (a.see != null || a.f) { const z = flottenZone(a); for (const i in MEER.hafen) if (MEER.hafen[i][5] === z) sehe(+i); } else { sehe(a.i); for (const j of REG[a.i].nb) { sehe(j); if (a.bef === "pat") for (const n of REG[j].nb) sehe(n); } } }
  for (const [i, w] of radarOrte(S, ich)) for (let j = 0; j < REG.length; j++) if (D[j] < 2 && km(i, j) <= w) D[j] = 2;
  for (const i in S.sicht || {}) if (D[i] < 1) D[i] = 1; NEBEL = { key, S, sp: S.spiel, D }; return D;
}
const sichtStufe = (S, i) => sichtNetz(S)[i];
// Am Ende jeder Runde: Was gerade zu sehen ist, wird mit Datum gemerkt. Danach veraltet es
function sichtMerken(S) {
  if (!S.arm) return; const D = sichtNetz(S), T = {}, d = +uhrzeit(S).toFixed(2); S.sicht ??= {}; for (const a of S.arm) if (a.c !== S.ich && a.see == null && a.bord == null && D[a.i] === 2) { const q = armSchaetz(S, a); (T[a.i] ??= []).push([a.c, artVon(a), Math.max(1, q.n || Math.round(armStark(a) / 3) * 3 || 1), q.stufe]); }
  for (let i = 0; i < REG.length; i++) if (D[i] === 2) S.sicht[i] = { d, c: S.b[i], ...(T[i] ? { A: T[i].slice(0, 6) } : {}) }; else if (D[i] === 3) delete S.sicht[i]; for (const i in S.sicht) if (d - S.sicht[i].d > 24) delete S.sicht[i]; NEBEL = {};
}
const altZeit = (S, d) => { const m = Math.max(0, uhrzeit(S) - d); return m < .2 ? "gerade eben" : m < 1 ? `vor ${Math.round(m * 4)} ${Math.round(m * 4) === 1 ? "Woche" : "Wochen"}` : `vor ${Math.round(m)} ${Math.round(m) === 1 ? "Monat" : "Monaten"}`; };
const standDatum = d => { const w = Math.round((d % 1 + 1) % 1 * 4) % 4, m = Math.floor(d + .01); return `${w ? w + 1 + ". Woche " : ""}${monatName(m)}`; };
// Satz zum Stand der Aufklärung: { st, t }
function sichtText(S, i) { const st = sichtStufe(S, i), x = S.sicht?.[i]; return { st, t: st === 3 ? "Vollständig bekannt" : st === 2 ? "Aktuell aufgeklärt" : st === 1 && x ? `Veraltet, Stand ${standDatum(x.d)} (${altZeit(S, x.d)})` : "Unbekannt. Streifen, Flieger, Radar oder Agenten schaffen Klarheit" }; }
// Zuletzt gesehene Truppen in Gebieten, die gerade niemand sieht
function altMarken(S) { const D = sichtNetz(S), O = []; for (const i in S.sicht || {}) if (D[i] === 1 && S.sicht[i].A) { const G = {}; for (const [c, art, n] of S.sicht[i].A) { const k = c + "|" + art; (G[k] ??= { i: +i, c, art, n: 0, d: S.sicht[i].d }).n += n; } O.push(...Object.values(G)); } return O; }
