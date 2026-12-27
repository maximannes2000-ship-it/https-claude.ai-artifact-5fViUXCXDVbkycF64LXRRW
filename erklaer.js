// Erklärungen zu Spielwerten: Wer auf einen unterstrichenen Wert tippt oder mit der Maus darauf zeigt, liest, was er bedeutet und wie man ihn ändert.
// Dazu die Zeile mit laufenden Vorhaben neben dem Rundenabschluss und die einklappbare Kartenlegende.
{
const $ = id => document.getElementById(id), { esc } = UI.bau;
const KARTEI = {}; for (const k in ERKL) for (const n of k.split("|")) KARTEI[n] = ERKL[k];
const wort = e => { const t = (e.matches("li") ? [...e.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join("") : e.textContent).trim(); return KARTEI[t] ? t : KARTEI[t.split(",")[0]] ? t.split(",")[0] : ""; };
const ORTE = "dt, .bz_ > span, .blick > li"; let blase = null;
const markiere = () => { for (const e of document.querySelectorAll("#dSeite :is(" + ORTE + "):not([data-er]), #blatt :is(" + ORTE + "):not([data-er])")) { const w = wort(e); e.dataset.er = w; if (w) { e.title = KARTEI[w]; e.tabIndex = 0; } } };
let warte = 0; new MutationObserver(() => { if (!warte) warte = requestAnimationFrame(() => { warte = 0; markiere(); }); }).observe(document.body, { childList: true, subtree: true });
const weg = () => { blase?.remove(); blase = null; };
const zeig = e => { const w = e.dataset.er; weg(); blase = document.createElement("div"); blase.id = "blase"; blase.role = "status"; blase.innerHTML = `<b>${esc(w)}</b>${esc(KARTEI[w])}`; (e.closest("dialog") || document.body).append(blase); const r = e.getBoundingClientRect(), b = blase.getBoundingClientRect(); blase.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left)) + "px"; blase.style.top = (r.bottom + b.height + 10 > innerHeight ? Math.max(8, r.top - b.height - 6) : r.bottom + 6) + "px"; };
document.addEventListener("click", e => { const t = e.target.closest?.("[data-er]"); if (t?.dataset.er && !e.target.closest("button,a,summary")) { if (blase?.dataset.w === t.dataset.er) return weg(); zeig(t); blase.dataset.w = t.dataset.er; } else weg(); });
// Ein gesperrter Knopf sagt beim Antippen, was fehlt. Er selbst meldet keinen Klick, deshalb zählt die Stelle
document.addEventListener("click", e => { if (e.target.closest?.("button:enabled")) return; const b = [...(e.target.closest?.("dialog, #blatt, main, body") || document.body).querySelectorAll("button:disabled[title]")].find(x => { const r = x.getBoundingClientRect(); return r.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); if (!b) return; b.dataset.er = b.textContent.trim(); KARTEI[b.dataset.er] = b.title[0].toUpperCase() + b.title.slice(1) + (/[.!?]$/.test(b.title) ? "" : "."); zeig(b); });
document.addEventListener("keydown", e => { if (e.key === "Escape") weg(); if (e.key === "Enter" && e.target.dataset?.er) zeig(e.target); }); document.addEventListener("scroll", weg, true);

// --- Was gerade läuft: Märsche, Bauten, Ausbildung, Forschung, Gefechte ---
UI.laeuft = S => {
  if (!S?.arm || !S.n[S.ich].lebt) return []; const o = [], A = armVon(S, S.ich).filter(a => a.weg), J = [...wsLaeuft(S)].filter(q => q.c === S.ich), E = wsEnde(S), j = uhrzeit(S), rest = q => rundenText(S, Math.max(.1, (E.get(q) ?? j) - j)), naechst = L => L.slice().sort((a, b) => (E.get(a) ?? 1e9) - (E.get(b) ?? 1e9))[0], B = J.filter(q => q.t === "geb"), T = J.filter(q => q.t === "ein"), G = (S.gef || []).filter(g => g.c === S.ich || g.v === S.ich), F = alleZiele(S, S.ich)[0];
  if (G.length) o.push({ n: `${G.length} ${G.length > 1 ? "Gefechte" : "Gefecht"}`, t: REG[G[0].i].n, geh: "gefechte", rot: 1 });
  if (A.length) { const a = A.slice().sort((x, y) => armRestAlles(S, x) - armRestAlles(S, y))[0]; o.push({ n: `${A.length} ${A.length > 1 ? "Märsche" : "Marsch"}`, t: `${armName(a)}, ${rundenText(S, armRestAlles(S, a))}`, geh: "verbaende" }); }
  if (B.length) { const q = naechst(B); o.push({ n: `${B.length} ${B.length > 1 ? "Bauten" : "Bau"}`, t: `${BAUT[q.k].n}, ${rest(q)}`, f: q.f, geh: "ws" }); }
  if (T.length) { const q = naechst(T); o.push({ n: `${T.length} in Ausbildung`, t: `${TYP[q.k].n}, ${rest(q)}`, f: q.f, geh: "ws" }); }
  if (F) { const M = techM(F); if (M) o.push({ n: "Forschung", t: M[4], geh: "baum" }); } return o;
};
const alt = UI.zeigAb; UI.zeigAb = () => { alt(); const S = UI.S, z = $("laufend"); if (!z) return; const L = S && !UI.beschaeftigt ? UI.laeuft(S) : []; z.innerHTML = L.map(x => `<button data-geh="${x.geh}"${x.rot ? ' class="rot"' : ""}><b>${esc(x.n)}</b><small>${esc(x.t)}</small>${x.f != null ? `<i style="width:${Math.round(x.f * 100)}%"></i>` : ""}</button>`).join(""); };

// --- Legende ein- und ausklappen ---
let zu = false; try { zu = localStorage.getItem("stabskarte-legende") === "zu"; } catch {} const leg = $("legende"); const setz = () => leg.classList.toggle("zu", zu); new MutationObserver(() => { if (leg.classList.contains("zu") !== zu) setz(); }).observe(leg, { attributes: true, childList: true });
leg.addEventListener("click", e => { if (!e.target.closest("b") && !zu) return; zu = !zu; try { localStorage.setItem("stabskarte-legende", zu ? "zu" : "auf"); } catch {} setz(); });
}
