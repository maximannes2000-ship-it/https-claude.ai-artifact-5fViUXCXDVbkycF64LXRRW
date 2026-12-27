// Befehle mit Bedingung: „Wenn Frankreich angreift, verteidigt Lothringen“. Der Stab merkt sie sich in S.wenn und legt den Befehl auf die Aktionsliste,
// sobald die Bedingung eintritt. Er kostet dann dasselbe wie jeder andere Befehl und lässt sich vorher streichen. Ohne eingetretene Bedingung geschieht nichts.
const WENNMAX = 12, WENNWORT = "wenn|falls|sobald|sofern", WENNLEER = /,?\s*\b(wenn|falls|sofern)\s+(es\s+)?(irgendwie\s+)?(möglich|moeglich|nötig|noetig|erforderlich|es geht|machbar)\b\s*,?/gi, AUCHWENN = /,?\s*\b(auch|selbst|sogar)\s+wenn\b[^,.;!?\n]*,?/gi;
const ohneFloskel = x => x.replace(WENNLEER, " ").replace(AUCHWENN, " ").replace(/\s{2,}/g, " ").trim();
// Teilt einen Satz in Bedingung und Befehl. null: keine Bedingung
function wennTeile(satz) {
  const x = ohneFloskel(satz).replace(/[.!\s]+$/, ""); let m = new RegExp(`^(?:und |dann |aber )?(?:${WENNWORT})\\s+(.+?)\\s*,\\s*(?:dann |so )?(.+)$`, "i").exec(x); if (m) return { b: m[1], x: gross(m[2].trim()) };
  m = new RegExp(`^(.+?)\\s*(?:,|\\s)\\s*(?:aber )?(?:erst |nur )?(?:${WENNWORT})\\s+(.+)$`, "i").exec(x); return m ? { b: m[2], x: gross(m[1].trim()) } : new RegExp(`(^|\\s)(${WENNWORT})\\s`, "i").test(x) ? { b: "", x: "" } : null;
}
const monatsKosten = S => haushaltsPlan(S).laufend || 0, monatsBedarf = (S, k) => S.w[S.ich].verb?.[k] ?? bedarf(S, S.ich, k) / 12;
// k Art, c Land, i Provinz, r Ware, u unter (1) oder über (0), v Wert. test: ist es so weit? L ist das Rundenergebnis, falls gerade eine Runde lief
const BEDART = {
  angriff: { n: b => b.c ? `${LAND[b.c].name} ${mz(b.c) ? "greifen" : "greift"} dich an` : "Ein anderes Land greift dich an", test: (S, b, L) => { const F = feinde(S, S.ich); return F.some(c => (!b.c || c === b.c) && !(b.alt || []).includes(c)) || !!L && ((L.gehalten || []).some(x => !b.c || x.c === b.c) || L.wechsel.some(x => x.alt === S.ich && x.neu !== S.ich && (!b.c || x.neu === b.c))); } },
  frieden: { n: b => b.c ? `Mit ${dativ(b.c)} herrscht Frieden` : "Du bist mit niemandem mehr im Krieg", test: (S, b) => b.c ? !krieg(S, S.ich, b.c) : !feinde(S, S.ich).length },
  besiegt: { n: b => `${LAND[b.c].name} ${mz(b.c) ? "sind" : "ist"} besiegt`, test: (S, b) => !S.n[b.c].lebt || !!S.n[b.c].exil },
  verloren: { n: b => `${REG[b.i].n} geht verloren`, test: (S, b) => S.b[b.i] !== S.ich },
  erobert: { n: b => `${REG[b.i].n} gehört dir`, test: (S, b) => S.b[b.i] === S.ich },
  geld: { n: b => b.v == null ? b.u ? "Das Geld wird knapp (weniger als zwei Monatsausgaben)" : "Es ist genug Geld da (mehr als sechs Monatsausgaben)" : `Dein Vermögen liegt ${b.u ? "unter" : "über"} ${fmtGeld(b.v)}`, test: (S, b) => { const g = S.w[S.ich].gold, v = b.v ?? monatsKosten(S) * (b.u ? 2 : 6); return b.u ? g < v : g > v; } },
  ware: { n: b => `${ROH[b.r][0]} reicht ${b.u ? "weniger" : "länger"} als ${b.v === 1 ? "einen Monat" : `${b.v} Monate`}`, test: (S, b) => { const n = monatsBedarf(S, b.r), m = n > 1e-9 ? S.w[S.ich].lager[b.r] / n : 1e9; return b.u ? m < b.v || S.w[S.ich].deck[b.r] < .97 : m > b.v; } },
  wert: { n: b => `${{ zufr: "Zufriedenheit", stab: "Stabilität", alo: "Arbeitslosigkeit", infl: "Inflation" }[b.r]} ${b.u ? "unter" : "über"} ${String(b.v).replace(".", ",")}${b.r === "alo" || b.r === "infl" ? " %" : ""}`, test: (S, b) => { const x = b.r === "zufr" || b.r === "stab" ? S.pol[S.ich][b.r] : S.w[S.ich][b.r]; return b.u ? x < b.v : x > b.v; } }
};
const BEDBEISPIEL = "Bedingungen, die der Stab versteht: „Wenn Frankreich angreift, …“, „Wenn das Geld knapp wird, …“, „Wenn das Öl knapp wird, …“, „Wenn Bayern verloren geht, …“ oder „Sobald Frieden mit Polen ist, …“.";
function bedAus(S, text) {
  const t = platt(text), G = genannt(text), c = G.l.find(x => x !== S.ich), i = G.r[0], u = !/ (ueber|mehr als|hoeher|steigt|steigen|reicht|genug|genuegend|ausreichend|voll|uebersteigt|wieder da) | geld (wieder )?da /.test(t), zahl = /(\d+(?:[.,]\d+)?)/.exec(text), v = zahl ? +zahl[1].replace(",", ".") : null;
  if (/ (nicht|kein\w*|nie\w*) /.test(t) && !/ kein (krieg|geld) /.test(t)) return null;
  if (/ (vermoegen|geld|kasse|staatskasse|haushalt|mio|mrd|millionen|milliarden) /.test(t)) { if (/ kein geld /.test(t)) return { k: "geld", u: 1 }; const w = v == null ? null : v * (/ (mrd|milliarden?) /.test(t) ? 1000 : / (tsd|tausend) /.test(t) ? .001 : 1); if (w == null && !/ (knapp|ausgeht|alle|leer|reicht|genug|genuegend|fehlt|ausreichend|da) /.test(t)) return null; return { k: "geld", u: u ? 1 : 0, ...(w == null ? {} : { v: w }) }; }
  { const r = / (zufriedenheit|stimmung) /.test(t) ? "zufr" : / stabilitaet /.test(t) ? "stab" : / arbeitslos\w* /.test(t) ? "alo" : / (inflation|preise) /.test(t) ? "infl" : ""; if (r) return v == null ? null : { k: "wert", r, v, u: / (unter|weniger|faellt|sinkt) /.test(t) ? 1 : / (ueber|mehr|steigt) /.test(t) ? 0 : r === "zufr" || r === "stab" ? 1 : 0 }; }
  { const r = rohAus(t)[0] || (/ (benzin|treibstoff) /.test(t) ? "oel" : / (essen|lebensmittel) /.test(t) ? "nahrung" : ""); if (r) return v != null && !/ monate? /.test(t) ? null : { k: "ware", r, u: u ? 1 : 0, v: v ?? (u ? 2 : 6) }; }
  if (/ (frieden|friede|waffenstillstand) /.test(t) || / krieg .*(vorbei|zu ende|endet|beendet|aus) /.test(t) || / kein krieg /.test(t)) return { k: "frieden", ...(c ? { c } : {}) };
  if (c && i == null && / (besiegt|kapituliert|geschlagen|faellt|aufgibt|zusammenbricht) /.test(t)) return { k: "besiegt", c };
  if (/ (angreif\w*|angegriffen|angriff|ueberfaellt|ueberfallen|einmarschier\w*|krieg|attackier\w*) /.test(t)) return / (wir|ich) .*(angreifen|angreife|einmarschieren) /.test(t) ? null : { k: "angriff", ...(c ? { c } : {}), alt: feinde(S, S.ich) };
  if (i != null && / (verloren\w*|verlieren|verliere|faellt|fallen|besetzt|erobert wird) /.test(t) && S.b[i] === S.ich) return { k: "verloren", i };
  if (i != null && / (erobert\w*|eingenommen|unser|uns|besetzt|faellt|erobern) /.test(t) && S.b[i] !== S.ich) return { k: "erobert", i };
  return null;
}
// Liest einen Befehl mit Bedingung. { b, x } zum Merken, { rat } wenn etwas fehlt, null wenn der Text keiner ist
function wennAus(S, text) {
  if (!S || /[.;!?\n]\s*\S/.test(String(text).replace(/\b(Mio|Mrd|Tsd)\.(?=\s)/gi, "$1")) || /\?\s*$/.test(text)) return null; const W = wennTeile(text); if (!W) return null; if (!W.b) return { rat: `Schreib zuerst die Bedingung, dann ein Komma und den Befehl. ${BEDBEISPIEL}` };
  const b = bedAus(S, W.b); if (!b) return { rat: `Diese Bedingung kann der Stab nicht überwachen. ${BEDBEISPIEL}` }; const D = deute(S, W.x); if (D.unklar) return { rat: `Die Bedingung ist klar, der Befehl „${W.x}“ nicht. ${D.rat || "Schreib ihn so, wie du ihn auch ohne Bedingung geben würdest."}`, bk: 1 };
  return { b, x: W.x, da: BEDART[b.k].test(S, b) };
}
function wennMerken(S, W) { S.wenn ||= []; const s = JSON.stringify({ ...W.b, alt: 0 }) + W.x; if (S.wenn.some(q => JSON.stringify({ ...q.b, alt: 0 }) + q.x === s)) return "Diesen Befehl hat sich der Stab schon gemerkt."; if (S.wenn.length >= WENNMAX) return `Der Stab merkt sich höchstens ${WENNMAX} solche Befehle. Streich zuerst einen unter „Regierung“ und „Aufträge“.`; const id = 1 + S.wenn.reduce((m, q) => Math.max(m, q.id), 0); S.wenn.push({ id, b: W.b, x: W.x, rn: S.rn }); return ""; }
const wennName = q => `${BEDART[q.b.k].n(q.b)}: ${q.x}`;
// Nach jeder Runde: eingetretene Bedingungen holen und aus dem Merkzettel nehmen
function wennFaellig(S, L) { if (!S.wenn?.length) return []; const F = S.wenn.filter(q => BEDART[q.b.k].test(S, q.b, L)); if (F.length) S.wenn = S.wenn.filter(q => !F.includes(q)); return F; }
// Vorschläge, die zur Lage passen, als Knöpfe auf der Seite „Aufträge“
function wennVorschlaege(S) {
  const ich = S.ich, N = nachbarn(S).filter(c => c !== ich && !krieg(S, ich, c) && !verb(S, ich, c)).sort((a, b) => S.bez[a] - S.bez[b])[0], F = feinde(S, ich)[0], o = [];
  if (N) o.push(`Wenn ${LAND[N].name} ${mz(N) ? "angreifen" : "angreift"}, sichert die Grenze ${zuLandWort(N)}`); o.push("Wenn das Öl knapp wird, deckt alle Fehlmengen", "Wenn das Geld knapp wird, erhöht die Einkommensteuer um 2 Punkte"); if (F) o.push(`Sobald mit ${dativ(F)} Frieden herrscht, holt alle Truppen nach Hause`);
  return o.filter(x => { const W = wennAus(S, x); return W && !W.rat && !W.da && !(S.wenn || []).some(q => q.x === W.x); });
}
const wennListe = (S, esc) => { const V = wennVorschlaege(S); return `<h3>Wenn-Befehle</h3><p>Der Stab legt sie auf die Aktionsliste, sobald die Bedingung eintritt. Schreib zum Beispiel „Wenn das Öl knapp wird, kauft Öl“.</p>${S.wenn?.length ? `<ul class="liste">${S.wenn.map(q => `<li><b>${esc(q.x)}</b><span>${esc(BEDART[q.b.k].n(q.b))}</span><div class="zwei"><button class="klein" data-tat="wennweg" data-id="${q.id}">Streichen</button></div></li>`).join("")}</ul>` : ""}${V.length ? `<details${S.wenn?.length ? "" : " open"}><summary>Vorschläge</summary><div class="zwei">${V.map(x => `<button class="klein" data-tat="wennneu" data-x="${esc(x)}">${esc(x)}</button>`).join("")}</div></details>` : ""}`; };
