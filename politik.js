// Politik: Machthaber, Regierungswechsel, Interessengruppen, Wahlen, Streiks, Kabinett, Reformen.
// Zustand je Land in S.pol, das Kabinett des Spielers in S.kab. dt ist die Länge des Schritts in Monaten.

const STAATSFORM = { dem: "Demokratie", mon: "Monarchie", aut: "Autoritärer Staat", sow: "Kommunistischer Einparteienstaat" };
const RICHTUNG = { links: "sozial", liberal: "liberal", konservativ: "konservativ", national: "nationalistisch", kommunist: "kommunistisch" };
const EIGENSCHAFT = { risiko: "Risikobereitschaft", diplo: "Diplomatiebereitschaft", wirt: "Wirtschaftskompetenz", reform: "Reformbereitschaft", nation: "Nationalismus", auto: "Autoritäre Ausrichtung", expan: "Expansionismus", verh: "Verhandlungsbereitschaft" };
const GRUPPE = { arb: "Arbeitnehmer", unt: "Unternehmer", land: "Landwirtschaft", mil: "Militär", mit: "Mittelschicht", wohl: "Wohlhabende", gew: "Gewerkschaften", par: "Politische Parteien", reg: "Regionale Interessengruppen" };
const GK = Object.keys(GRUPPE), GEWICHT = { arb: .24, unt: .1, land: .17, mil: .1, mit: .16, wohl: .04, gew: .07, par: .06, reg: .06 };
// Code | Name | Geburtsjahr | Form | Richtung | nächste Wahl (Monate ab September 1939) | Sprache für Nachfolger
const CHEF = Object.fromEntries(`GER|Adolf Hitler|1889|aut|national||de
GBR|Neville Chamberlain|1869|dem|konservativ|14|en
SOV|Josef Stalin|1878|sow|kommunist||ru
USA|Franklin D. Roosevelt|1882|dem|liberal|14|en
FRA|Édouard Daladier|1884|dem|liberal|9|fr
JPN|Nobuyuki Abe|1875|aut|national||jp
ITA|Benito Mussolini|1883|aut|national||it
CHN|Chiang Kai-shek|1887|aut|national||cn
POL|Ignacy Mościcki|1867|aut|konservativ||pl
ESP|Francisco Franco|1892|aut|national||es
PRT|António de Oliveira Salazar|1889|aut|konservativ||pt
TUR|İsmet İnönü|1884|aut|konservativ||tr
ROU|König Carol II.|1893|mon|konservativ||ro
YUG|Prinz Paul|1893|mon|konservativ||sl
HUN|Miklós Horthy|1868|mon|national||hu
BGR|Zar Boris III.|1894|mon|konservativ||sl
GRC|Ioannis Metaxas|1871|aut|national||gr
SUI|Philipp Etter|1891|dem|konservativ|49|de
SWE|Per Albin Hansson|1885|dem|links|12|no
NOR|Johan Nygaardsvold|1879|dem|links|13|no
DNK|Thorvald Stauning|1873|dem|links|43|no
FIN|Kyösti Kallio|1873|dem|liberal|17|fi
NLD|Dirk Jan de Geer|1870|dem|konservativ|45|nl
BEL|Hubert Pierlot|1883|dem|konservativ|43|fr
IRL|Éamon de Valera|1882|dem|konservativ|45|en
EST|Konstantin Päts|1874|aut|konservativ||ba
LVA|Kārlis Ulmanis|1877|aut|konservativ||ba
LTU|Antanas Smetona|1874|aut|national||ba
SVK|Jozef Tiso|1887|aut|national||sl
CAN|W. L. Mackenzie King|1874|dem|liberal|6|en
AUS|Robert Menzies|1894|dem|konservativ|12|en
NZL|Michael Joseph Savage|1872|dem|links|24|en
ZAF|J. B. M. Hertzog|1866|dem|konservativ|46|en
MNG|Chorloogiin Tschoibalsan|1895|sow|kommunist||mo
TIB|Reting Rinpoche|1912|mon|konservativ||mo
THA|Plaek Phibunsongkhram|1897|aut|national||th
IRN|Reza Schah Pahlavi|1878|mon|national||ar
IRQ|Nuri as-Said|1888|mon|konservativ||ar
SAU|Abd al-Aziz ibn Saud|1875|mon|konservativ||ar
YEM|Imam Yahya|1869|mon|konservativ||ar
AFG|Mohammed Sahir Schah|1914|mon|konservativ||ar
NPL|Juddha Shumsher|1875|mon|konservativ||in
LBR|Edwin Barclay|1882|dem|konservativ|44|en
MEX|Lázaro Cárdenas|1895|dem|links|10|es
CAM|Rat der Präsidenten|1885|aut|konservativ||es
CUB|Federico Laredo Brú|1875|dem|konservativ|10|es
DOM|Gemeinsamer Rat|1885|aut|national||es
COL|Eduardo Santos|1888|dem|liberal|32|es
VEN|Eleazar López Contreras|1883|aut|konservativ||es
ECU|Aurelio Mosquera Narváez|1883|dem|liberal|4|es
PER|Óscar Benavides|1876|aut|konservativ|1|es
BOL|Carlos Quintanilla|1888|aut|konservativ|6|es
CHL|Pedro Aguirre Cerda|1879|dem|links|37|es
ARG|Roberto María Ortiz|1886|dem|liberal|48|es
PRY|José Félix Estigarribia|1888|aut|liberal||es
URY|Alfredo Baldomir|1884|dem|liberal|38|es
BRA|Getúlio Vargas|1882|aut|national||pt
IND||1885|dem|liberal|24|in
IDN||1890|dem|national|24|id
INC||1890|dem|national|24|vn
PHL||1885|dem|liberal|24|es
EGY||1885|mon|liberal||ar
DZA||1890|dem|national|24|ar
MAR||1890|mon|konservativ||ar
KOR||1885|dem|liberal|24|ko
SYR||1888|dem|liberal|24|ar
BUR||1890|dem|links|24|bi
NGA||1890|dem|liberal|24|ng
COD||1890|dem|links|24|co
AUT||1885|dem|konservativ|24|de
TCH||1884|dem|liberal|24|cz
UKR||1888|dem|liberal|24|uk
ALB|König Zogu|1895|mon|konservativ||al
ISL|Hermann Jónasson|1896|dem|liberal|24|is
LBY||1888|mon|konservativ||ar
TUN||1890|dem|liberal|24|ar
ETH|Kaiser Haile Selassie|1892|mon|konservativ||et
SDN||1888|dem|konservativ|24|ar
KEN||1890|dem|links|24|ke
TZA||1890|dem|links|24|ke
GHA||1889|dem|liberal|24|gh
AGO||1890|dem|liberal|24|pt
MOZ||1890|dem|links|24|pt
MDG||1890|dem|liberal|24|mg
CEY||1886|dem|konservativ|24|ce
MAL||1888|mon|konservativ||my
GUY||1890|dem|links|24|en`.split("\n").map(z => { const [c, name, geb, form, r, wahl, sp] = z.split("|"); return [c, { name, geb: +geb, form, r, wahl: wahl ? +wahl : null, sp }]; }));
// Reihenfolge: risiko diplo wirt reform nation auto expan verh Beliebtheit
const WESEN = { GER: [85,35,50,40,95,95,92,25,72], GBR: [30,72,62,40,45,22,20,72,58], SOV: [55,35,52,55,55,97,62,40,52], USA: [48,74,72,72,40,22,20,70,62], FRA: [40,58,52,45,50,32,18,58,46], JPN: [68,36,55,30,88,82,86,35,52], ITA: [74,42,42,35,86,88,72,42,54], CHN: [52,55,40,35,75,80,30,50,46], SWE: [25,72,72,70,30,12,5,75,68], SUI: [15,70,75,35,45,10,3,72,70], TUR: [30,70,52,60,65,70,12,68,60], FIN: [32,64,60,50,60,15,8,62,70] };
const STANDARD = { dem: [38,62,56,52,45,20,12,62,56], mon: [40,52,46,32,62,64,14,52,52], aut: [50,45,48,36,70,80,20,46,54], sow: [48,38,46,55,55,92,30,42,52] };
// Nur beim Verlauf „historisch“: bekannte Wechsel. Monat ab September 1939
const BEKANNT = [[4, "JPN", "Mitsumasa Yonai", 1880], [6, "FRA", "Paul Reynaud", 1878], [7, "NZL", "Peter Fraser", 1884], [8, "GBR", "Winston Churchill", 1874], [10, "JPN", "Fumimaro Konoe", 1891], [15, "FIN", "Risto Ryti", 1889], [25, "JPN", "Hideki Tojo", 1884], [25, "AUS", "John Curtin", 1885], [46, "ITA", "Pietro Badoglio", 1871], [67, "USA", "Harry S. Truman", 1884], [70, "GBR", "Clement Attlee", 1883]];
const NAMENSPOOL = { de: ["Karl,Wilhelm,Otto,Heinrich,Ernst,Friedrich,Walter,Johann", "Brandes,Hollmann,Reuter,Wegner,Lindner,Kastner,Bergfeld,Ahrens"], en: ["Arthur,Henry,James,William,Edward,Thomas,George,Harold", "Whitfield,Barlow,Ashcombe,Mercer,Holloway,Pembrook,Lawton,Radcliffe"], fr: ["Henri,Louis,Marcel,Georges,André,Émile,Lucien,Paul", "Valmont,Beaufort,Lacroix,Marchand,Delorme,Renaudin,Chastel,Morvan"], ru: ["Alexej,Nikolai,Iwan,Pjotr,Sergej,Michail,Grigori,Pawel", "Sorokin,Beljajew,Karpow,Lebedew,Morosow,Winogradow,Gurow,Tarassow"], it: ["Carlo,Giovanni,Pietro,Luigi,Antonio,Umberto,Enrico,Aldo", "Bellini,Ferrante,Salvati,Moretti,Galli,Rinaldi,Conti,Marchetti"], es: ["Manuel,José,Rafael,Alberto,Ramón,Julio,Enrique,Miguel", "Herrera,Salcedo,Montoya,Aguilar,Cordero,Villalba,Rosales,Quiroga"], pt: ["João,Manuel,Artur,Afonso,Eduardo,Henrique,Raul,Duarte", "Almeida,Teixeira,Barreto,Moreira,Queiroz,Sampaio,Azevedo,Figueira"], jp: ["Kenji,Hiroshi,Masao,Takeshi,Ichiro,Shigeru,Saburo,Kazuo", "Morita,Hayashida,Kurosawa,Nishimura,Okabe,Tachibana,Fujimori,Sakai"], cn: ["Wen,Zhiming,Guofeng,Jun,Shaoming,Yicheng,Boqin,Desheng", "Liang,Zhou,Xu,Shen,Guo,Tang,Deng,Fang"], pl: ["Jan,Stanisław,Tadeusz,Kazimierz,Andrzej,Wincenty,Marian,Adam", "Zaleski,Wolski,Kwiatek,Dąbrowa,Malinowski,Borecki,Jasiński,Rudnicki"], sl: ["Milan,Dragan,Stefan,Petar,Ivan,Bogdan,Nikola,Vladimir", "Petrović,Kolar,Marković,Horák,Dimitrow,Novotný,Stojanow,Babić"], hu: ["László,István,Gábor,Ferenc,Sándor,Béla,Lajos,András", "Kovács,Szabó,Bárdos,Halmos,Fekete,Vadász,Barta,Sárosi"], ro: ["Ion,Constantin,Gheorghe,Mihai,Nicolae,Radu,Alexandru,Vasile", "Popa,Dobrescu,Munteanu,Stănescu,Vlădescu,Cristea,Ionașcu,Balan"], gr: ["Georgios,Dimitrios,Nikolaos,Andreas,Panagiotis,Stavros,Christos,Spyros", "Vlachos,Kanellos,Dimas,Economou,Raptis,Zervas,Manos,Lambros"], no: ["Erik,Lars,Nils,Gunnar,Olaf,Henrik,Sven,Anders", "Lindahl,Bergström,Holm,Dahl,Nyberg,Solberg,Kjær,Ekman"], fi: ["Matti,Juho,Eino,Väinö,Toivo,Antti,Urho,Heikki", "Koskinen,Laine,Nieminen,Salonen,Rautio,Hakala,Tuominen,Virta"], nl: ["Pieter,Hendrik,Willem,Cornelis,Johannes,Dirk,Adriaan,Gerrit", "van Dalen,de Wit,Verbeek,Hoekstra,van Rijn,Bosman,Terpstra,Kuiper"], ba: ["Jaan,Jānis,Jonas,August,Andris,Petras,Karl,Vytautas", "Tamm,Kalniņš,Petrauskas,Saar,Ozols,Kazlauskas,Mets,Bērziņš"], mo: ["Bat,Dorj,Tseren,Damba,Ganbold,Sonam,Tenzin,Lobsang", "Erdene,Sukh,Gombo,Dorje,Namgyal,Norbu,Bayar,Tömör"], th: ["Somchai,Prasert,Chai,Niran,Anan,Wichai,Boonmi,Sawat", "Suwan,Rattana,Chaiyo,Prasong,Srisai,Thongdi,Saetang,Bunnag"], cz: ["Karel,Václav,Jaroslav,Josef,František,Antonín,Zdeněk,Miroslav", "Horák,Novotný,Kolář,Marek,Beran,Šimek,Pokorný,Vlček"], uk: ["Mykola,Petro,Oleksij,Andrij,Stepan,Bohdan,Taras,Wolodymyr", "Kowalenko,Bondar,Melnyk,Tkatschuk,Lysenko,Hryzenko,Marchuk,Sawtschenko"], al: ["Agim,Besnik,Ilir,Fatmir,Skender,Petrit,Gjergj,Luan", "Hoti,Leka,Gashi,Dervishi,Kola,Marku,Prifti,Shehu"], is: ["Jón,Ólafur,Einar,Gunnar,Björn,Sigurður,Pétur,Magnús", "Arnarson,Helgason,Einarsson,Bjarnason,Stefánsson,Karlsson,Pálsson,Eiríksson"], et: ["Tesfaye,Bekele,Girma,Abebe,Haile,Tadesse,Mulugeta,Kebede", "Alemu,Desta,Worku,Gebre,Tessema,Wolde,Assefa,Negash"], ke: ["James,Daniel,Joseph,Peter,Juma,Hassan,David,Samuel", "Mwangi,Otieno,Kamau,Wanjala,Mushi,Kimaro,Njoroge,Komba"], gh: ["Kwame,Kofi,Kwabena,Yaw,Kwesi,Joseph,Emmanuel,Samuel", "Mensah,Owusu,Boateng,Asante,Appiah,Agyeman,Osei,Darko"], mg: ["Jean,Paul,Joseph,Albert,Pierre,Henri,Michel,Louis", "Rakoto,Rabe,Randria,Rasoa,Razafy,Ravelo,Andriana,Ramana"], ce: ["Don,James,Edwin,Arthur,Lionel,Nimal,Sunil,Gamini", "Perera,Fernando,de Silva,Jayasuriya,Wijesinghe,Gunaratne,Mendis,Karunaratne"], my: ["Ahmad,Ismail,Yusof,Hussein,Osman,Mahmud,Ibrahim,Zainal", "bin Hamid,bin Omar,bin Salleh,bin Yaakob,bin Daud,bin Kassim,bin Idris,bin Said"], bi: ["U Thein,U Kyaw,U Maung,U Aye,U Tin,U Soe,U Ba,U Myo", "Win,Myint,Hla,Htun,Lwin,Zaw,Naing,Shwe"], ng: ["Joseph,Emmanuel,Samuel,David,Chukwu,Babatunde,Musa,Ibrahim", "Okafor,Adeyemi,Eze,Bello,Nwosu,Ogunleye,Danjuma,Balogun"], co: ["Joseph,Pierre,Patrice,Benedict,Antoine,Jean,Paul,Albert", "Ilunga,Kabasele,Mutombo,Mbuyi,Kalonji,Tshibangu,Lukusa,Ngoy"], ar: ["Ahmad,Hassan,Khalid,Omar,Yusuf,Mahmud,Ibrahim,Salim", "al-Rashid,Mansur,al-Karim,Haddad,Nasser,Farahani,al-Masri,Qadir"], in: ["Rajendra,Arjun,Mohan,Krishna,Dev,Vikram,Harish,Anand", "Sharma,Rao,Banerjee,Mehta,Thapa,Iyer,Joshi,Desai"], id: ["Budi,Hadi,Slamet,Raden,Agus,Joko,Surya,Bambang", "Santoso,Wijaya,Hartono,Pranoto,Siregar,Kusuma,Lubis,Nasution"], vn: ["Van Minh,Duc Anh,Quang Huy,Thanh Son,Huu Loc,Xuan Hoa,Trong Nam,Ba Kien", "Nguyen,Tran,Le,Pham,Vo,Dang,Bui,Do"], ko: ["Jun-ho,Sung-min,Dong-hyun,Tae-young,Ki-young,Sang-woo,Min-soo,Jae-won", "Kim,Park,Choi,Jung,Kang,Yoon,Lim,Han"], af: ["Joseph,Emmanuel,Kwame,Patrice,Samuel,David,Pierre,Benedict", "Okafor,Adeyemi,Mbeki,Ilunga,Kabasele,Eze,Bello,Mutombo"], tr: ["Mehmet,Kemal,Ali,Mustafa,Cemal,Hasan,Refik,Orhan", "Yılmaz,Aydın,Demir,Erkan,Kaya,Tunç,Arslan,Koray"] };
const aus = a => a[Math.floor(Math.random() * a.length)];
const erfundenerName = c => { const p = NAMENSPOOL[CHEF[c]?.sp] || NAMENSPOOL.en, v = aus(p[0].split(",")), n = aus(p[1].split(",")); return ["vn", "ko", "cn", "hu"].includes(CHEF[c]?.sp) && CHEF[c].sp !== "hu" ? `${n} ${v}` : `${v} ${n}`; };
const r1 = x => Math.round(x * 10) / 10;
const alterVon = (S, p) => S.jahr - p.geb;
// Meldung für den Rundenbericht. k ordnet sie einem Abschnitt zu, ab w 2 steht sie auch in der Chronik.
function melde(S, L, t, w = 1, k = "", c = "", i = null) { L.meldungen.push({ t, w, ...(k ? { k } : {}), ...(i != null ? { i } : {}) }); if (w > 1) chronik(S, t, k || "welt", c); }
function chronik(S, t, typ, c = "") { (S.gesch ??= []); if (S.gesch.length && S.gesch[S.gesch.length - 1].t === t) return; S.gesch.push({ m: mon(S), t: t.slice(0, 220), k: typ, ...(c ? { c } : {}) }); if (S.gesch.length > 340) S.gesch.splice(0, S.gesch.length - 340); }

function politikNeu(S, c) {
  const d = CHEF[c], drang = LAND[c].drang, w = WESEN[c] || STANDARD[d.form].map((x, i) => klemm(Math.round(x + (hashZahl(c + i) - .5) * 14 + (i === 6 ? drang * 18 : 0)), 3, 97)), e = {}; Object.keys(EIGENSCHAFT).forEach((k, i) => e[k] = w[i]);
  const g = {}; for (const k of GK) g[k] = Math.round(klemm(w[8] + (hashZahl(c + k) - .5) * 16 + (k === "mil" && e.nation > 65 ? 8 : 0) + (k === "gew" && d.form !== "dem" ? -6 : 0), 20, 90));
  return { name: d.name || erfundenerName(c), geb: d.geb, form: d.form, r: d.r, e, bel: w[8], seit: 0, stab: Math.round(klemm(52 + (LAND[c].moral - 55) * .6 + (d.form === "dem" ? 6 : 0), 25, 88)), zufr: r1(GK.reduce((s, k) => s + g[k] * GEWICHT[k], 0)), g, mehr: d.form === "dem" ? Math.round(51 + hashZahl(c + "mehr") * 12) : null, wahl: d.wahl, streik: 0, protest: 0, lager: LAGER[c] || (d.form === "sow" ? "s" : null) };
}
const politikStart = S => { S.pol = {}; for (const c in LAND) S.pol[c] = politikNeu(S, c); };
const freieWahl = p => p.form === "dem";
const drangVon = (S, c) => S.pol?.[c] ? S.pol[c].e.expan / 30 : LAND[c].drang;

// Wirkung von Entscheidungen auf die Gruppen
const GW = { ruestung: { mil: 2.4, unt: 1, arb: .4, gew: -.8, mit: -.4, land: -.3 }, flotte: { mil: 1.6, unt: .8, reg: .5, land: -.2 }, industrie: { unt: 1.8, arb: 1.4, gew: .6, land: -.3, wohl: .6 }, forschung: { mit: 1, unt: .7, par: .3 }, verteidigung: { mil: 1.2, reg: .7, mit: .3 }, moral: { arb: 1.2, mit: .8, reg: .5, par: .4 }, krieg: { mil: 1.5, gew: -3, arb: -2.5, mit: -2.5, unt: -1.5, land: -1.5, par: -1.5 }, angriff: { mil: .6, arb: -.4, mit: -.4, gew: -.4 }, frieden: { mil: -.8, arb: 3, mit: 3, gew: 2.5, land: 2, unt: 1.5, reg: 1.5 }, handel: { unt: 1.6, land: -.5, wohl: .8, arb: .3 }, embargo: { unt: -1.4, wohl: -.6, par: .3 }, zoll: { land: 1.4, unt: -.8, gew: .5, mit: -.5 }, buendnis: { par: .8, mil: .6, mit: .4 }, rueckgabe: { mil: -2, reg: .4, mit: .5, par: -.4 }, foerderung: { unt: 1, reg: .8, arb: .5 }, austritt: { par: -.6, mil: -.5 }, projekt: { arb: 1, unt: 1.2, reg: 1.1, mit: .3 }, autonomie: { mil: -2.5, wohl: -1.5, unt: -1, gew: .8, reg: 1.5 }, kooperation: { mit: .5, unt: .4 }, nichtangriff: { mit: .6, mil: -.3, arb: .5 }, konferenz: { mit: .8, par: .8 }, sabotage: { mil: .3, mit: -.2 } };
const GP = { sozial: { arb: 1.8, gew: 1.6, mit: .8, wohl: -.6, unt: -.4 }, wirtschaft: { unt: 1.6, arb: .8, reg: .6 }, forschung: { mit: 1.4, unt: .5 }, verteidigung: { mil: 1.6, reg: .3 } };
const GS = { ein: { arb: -.5, mit: -.8, wohl: -.9, gew: -.4 }, gewinn: { unt: -1, wohl: -.6, gew: .4, arb: .15 }, verbrauch: { arb: -.8, land: -.4, gew: -.7, mit: -.5, wohl: -.1 } };
function gruppen(S, c, w, f = 1) { const p = S.pol[c]; if (!p || !w) return; const mild = 1 - p.e.reform / 400; delete p.g.woh; for (const k in w) { const x = w[k] * f; p.g[k] = r1(klemm(p.g[k] + (x < 0 ? x * mild : x), 0, 100)); } }
function gruppenFolge(S, a, f) { gruppen(S, S.ich, a.art === "vorhaben" ? GP[a.bereich] || GP.sozial : a.art === "steuern" ? null : a.art === "reform" ? null : GW[a.art], f); if (a.art === "steuern") gruppen(S, S.ich, GS[a.name] || GS.ein, +a.wert || 0); }

// Warum geht etwas politisch nicht? Leerer Text heißt: es geht.
function politikSperre(S, a) {
  if (a.art === "konferenz") { const q = (S.konf ?? -9) + 6 - mon(S); return q > 0 ? `Internationale Konferenz: Die letzte ist noch keine sechs Monate her, wieder möglich in ${q} ${q === 1 ? "Monat" : "Monaten"}` : ""; }
  const p = S.pol?.[S.ich]; if (!p || !freieWahl(p) || p.mehr >= 50) return "";
  if (a.art === "steuern" && a.wert > 0) return `Das Parlament lehnt höhere Steuern ab, deine Regierung hat nur ${Math.round(p.mehr)} % der Sitze hinter sich`;
  const z = a.art === "krieg" ? a.ziel : a.art === "angriff" ? S.b[a.ziel] : null; if (z && z !== S.ich && !krieg(S, S.ich, z) && !feinde(S, z).some(x => verb(S, x, S.ich))) return `Das Parlament stimmt einem Krieg gegen ${akk(z)} nicht zu, deiner Regierung fehlt die Mehrheit`;
  return "";
}

// --- Regierungswechsel ---
const GRUND = { wahl: "nach verlorener Wahl", ruecktritt: "nach dem Rücktritt", revolution: "nach einer Revolution", putsch: "nach einem Staatsstreich", tod: "nach dem Tod des Vorgängers", krankheit: "wegen schwerer Krankheit des Vorgängers", krise: "wegen der Wirtschaftskrise", machtkampf: "nach einem Machtkampf in der eigenen Führung", vertrauen: "nach verlorener Vertrauensabstimmung" };
function neueRegierung(S, L, c, grund, fest) {
  const p = S.pol[c], alt = p.name, altR = p.r, altF = p.form, ich = c === S.ich; if (!S.n[c].lebt) return;
  if (grund === "putsch") p.form = altF === "aut" && p.g.mil < 30 && Math.random() < .3 ? "dem" : "aut"; if (grund === "revolution") p.form = altF === "dem" ? aus(["aut", "sow"]) : aus(["dem", "dem", "sow", "aut"]);
  const mag = { links: p.g.arb + p.g.gew, liberal: p.g.mit + p.g.unt, konservativ: p.g.land + p.g.wohl, national: p.g.mil + p.g.reg };   // Wer unzufrieden ist, wählt anders
  let r = p.r; if (["wahl", "vertrauen", "krise", "revolution", "putsch"].includes(grund)) { const an = Object.keys(mag).filter(x => x !== altR && !(p.form === "dem" && x === "national" && p.e.nation < 45)); r = an.map(x => ({ x, w: (120 - mag[x]) * (.5 + Math.random()) })).sort((a, b) => b.w - a.w)[0].x; } else if (Math.random() < .3) r = aus(Object.keys(mag));
  if (p.form === "sow") r = "kommunist"; else if (r === "kommunist") r = "links"; if (grund === "putsch" && p.form === "aut") r = Math.random() < .7 ? "national" : "konservativ";
  const basis = STANDARD[p.form], RT = { links: [0,4,-2,20,-12,-4,-6,4], liberal: [0,10,8,10,-12,-10,-8,8], konservativ: [-6,2,4,-12,6,4,0,2], national: [16,-14,-2,-6,20,10,30,-14], kommunist: [4,-6,-4,14,0,6,10,-4] }[r];
  Object.keys(EIGENSCHAFT).forEach((k, i) => p.e[k] = Math.round(klemm(basis[i] + RT[i] + (Math.random() - .5) * 34, 3, 97)));
  const nf = ich && !fest ? nachfolger(S, grund) : null; if (nf && p.form !== "sow" && nf.r !== "kommunist") r = nf.r; if (nf) chronik(S, `${nf.name}, bisher zuständig für ${AMT[nf.amt]}, übernimmt die Regierung.`, "reg", c); p.name = fest?.[0] || nf?.name || erfundenerName(c); p.geb = fest?.[1] || nf?.geb || S.jahr - 42 - Math.floor(Math.random() * 24); p.r = r; p.seit = mon(S); p.bel = Math.round(grund === "putsch" ? 38 + Math.random() * 14 : 52 + Math.random() * 16); p.protest = 0; p.streik = 0;
  p.mehr = p.form === "dem" ? Math.round(49 + Math.random() * 13) : null; p.wahl = p.form === "dem" ? (altF === "dem" && grund !== "wahl" ? p.wahl : mon(S) + 48) : null; if (p.form === "dem" && altF !== "dem") p.wahl = mon(S) + 6;
  p.stab = r1(klemm(p.stab + ({ wahl: 8, ruecktritt: 2, revolution: -8, putsch: -4, tod: -8, krankheit: -3, krise: 4, machtkampf: -6, vertrauen: 3 }[grund] || 0) + (p.stab < 35 ? 12 : 0), 12, 90)); for (const k of GK) p.g[k] = r1(p.g[k] + (52 - p.g[k]) * .35);
  p.lager = p.form === "sow" ? "s" : p.form === "dem" ? "d" : r === "national" ? "a" : p.lager === "s" || p.lager === "d" ? null : p.lager;
  // Alte Spannungen lassen nach, neue Gegensätze entstehen
  for (const o in LAND) if (o !== c && S.n[o].lebt) { if (ich || o === S.ich) { const x = ich ? o : c, n = naehe(S, c, o); if (S.bez[x] < 0) S.bez[x] = r1(S.bez[x] * .7); S.bez[x] = r1(klemm(S.bez[x] + n * .3, -100, 100)); } else { const k = vk(c, o), v = S.vb[k]; if (v < 0) S.vb[k] = Math.round(v * .5); } }
  for (const e of S.ged?.[c] || []) if (e.w < 0) e.w = r1(e.w * .6);
  if (ich) for (const a in S.kab || {}) { S.kab[a].loy = Math.round(klemm(S.kab[a].loy - 8 + (S.kab[a].r === r ? 12 : 0), 5, 100)); }
  const wechsel = altF !== p.form ? ` Aus ${{ dem: "der Demokratie", mon: "der Monarchie", aut: "dem autoritären Staat", sow: "dem Einparteienstaat" }[altF]} wird ${{ dem: "eine Demokratie", mon: "eine Monarchie", aut: "ein autoritärer Staat", sow: "ein kommunistischer Staat" }[p.form]}.` : "", wo = c === "USA" || c === "NLD" ? `In ${dativ(c)}` : `In ${dativ(c).replace(/^dem (Irak|Jemen)/, "dem $1")}`;
  melde(S, L, `${ich ? "Regierungswechsel bei dir" : "Regierungswechsel " + wo[0].toLowerCase() + wo.slice(1)}: ${p.name} löst ${alt} ab, ${GRUND[grund]}. Neue Richtung: ${RICHTUNG[r]}.${wechsel}`, ich ? 3 : MAECHTE.has(c) ? 2 : 1, "reg", c); if (!ich && !MAECHTE.has(c)) chronik(S, `${LAND[c].name}: ${p.name} löst ${alt} ab, ${GRUND[grund]}.`, "reg", c);
  if (!ich && !fest) { for (const x of feinde(S, c)) if (x !== S.ich && p.e.expan < 40 && p.e.verh > 50 && Math.random() < .35) { frieden(S, c, x); vbPlus(S, c, x, 12); melde(S, L, `${gross(LAND[c].nom)} und ${LAND[x].nom} schließen Frieden. Die neue Regierung will den Krieg beenden.`, 2, "dipl", c); } }
  L.regwechsel = (L.regwechsel || []).concat(c);
}
function wahltag(S, L, c) {
  const p = S.pol[c], heim = imKrieg(S, c), ich = c === S.ich; if (heim && !["USA", "CAN", "AUS", "NZL", "SWE", "SUI"].includes(c) && p.wahl < 72 && Math.random() < .8) { p.wahl += 12; melde(S, L, `${LAND[c].name}: Das Parlament verschiebt die Wahl wegen des Krieges um ein Jahr.`, ich ? 2 : 0, "reg", c); return; }
  const stimmen = klemm(p.bel * .5 + p.zufr * .27 + (p.g.par - 50) * .1 + 9.5 - Math.min(5, (mon(S) - p.seit) / 14) + (Math.random() - .5) * 13, 15, 78); p.mehr = r1(klemm(stimmen + 3, 20, 80));
  if (stimmen >= 47 || S.regeln.wechsel === "aus") { p.wahl = mon(S) + 48; if (stimmen < 47) p.mehr = 48; p.bel = r1(klemm(p.bel + 4, 0, 100)); melde(S, L, `Wahl in ${dativ(c)}: ${p.name} bleibt mit ${Math.round(stimmen)} % im Amt.${p.mehr < 50 ? " Die Regierung hat aber keine eigene Mehrheit mehr." : ""}`, ich ? 3 : MAECHTE.has(c) ? 2 : 0, "reg", c); } else neueRegierung(S, L, c, "wahl");
}

// Wohin sich die Zufriedenheit jeder Gruppe bewegt. X nimmt einzelne Lasten weg, damit sich messen lässt, was wie viel ausmacht (zufrGruende)
function gruppenZiel(S, c, X = {}) {
  const n = S.n[c], p = S.pol[c], g = p.g, w = X.w || S.w[c], st = w.steuer, kr = X.frieden ? 0 : imKrieg(S, c), sat = X.satt ? 0 : 1 - S.w[c].deck.nahrung, armee = Math.min(1, n.heer / Math.max(3, LAND[c].heer));
  const basis = 53 + (n.moral - 55) * .28 + (p.bel - 50) * .12 - Math.max(0, w.infl - 4) * .8 - sat * 60 - (kr ? 2 : 0);
  return {
    arb: basis + 4 - Math.max(0, w.alo - 5) * 1.3 - (st.verbrauch - 9) * .5 - (st.ein - 16) * .25, unt: basis + 3 - (st.gewinn - 26) * .4 + (w.wachstum || 0) * 5 - (1 - w.last) * 30 - (p.form === "sow" ? 20 : 0), land: basis + (S.preis.nahrung - 1) * 14 - (st.verbrauch - 9) * .2 + ((w.infra ?? 50) - 50) * .08, mil: basis - 2 + (armee - .7) * 22 + (n.moral - 50) * .15 + (p.e.nation - 50) * .08, mit: basis + 2 - (st.ein - 16) * .5 - Math.max(0, w.infl - 5) * .8, wohl: basis + 5 - (st.ein - 16) * .4 - (st.gewinn - 26) * .3 - (p.form === "sow" ? 25 : 0), gew: basis - Math.max(0, w.alo - 6) * 1.1 - (p.form === "dem" ? 0 : 9) + (p.r === "links" ? 7 : 0) + (w.reform?.arbeit ? 5 : 0), par: basis + (p.form === "dem" ? 3 : -4) + (p.stab - 50) * .15, reg: basis + 1 - (S.unruhe?.[c] || 0) * .2 + ((w.infra ?? 50) - 50) * .1 };
}
// --- Ein Schritt Innenpolitik für alle Länder ---
function innenMonat(S, L, dt) {
  const m = mon(S), hist = S.regeln.verlauf === "historisch", an = S.regeln.wechsel !== "aus", selten = hist ? .12 : S.regeln.verlauf === "offen" ? 1.4 : 1, w_ = p => Math.random() < p * dt * selten;
  if (hist && an) for (const [t, c, name, geb] of BEKANNT) { const k = "chef" + t + c; if (m >= t && !S.ereignis[k]) { S.ereignis[k] = 1; if (m <= t + 1 && c !== S.ich && S.n[c].lebt && !S.n[c].exil) neueRegierung(S, L, c, "ruecktritt", [name, geb]); } }
  for (const c in LAND) {
    const n = S.n[c], w = S.w[c], p = S.pol[c]; if (!n.lebt || !w || !p) continue; const g = p.g, ich = c === S.ich, st = w.steuer, kr = imKrieg(S, c), sat = 1 - w.deck.nahrung;
    const ziel = gruppenZiel(S, c);
    let z = 0; for (const k of GK) { g[k] = r1(klemm(g[k] + (ziel[k] + gesetzDruck(S, c, k) - g[k]) * .09 * dt, 0, 100)); z += g[k] * GEWICHT[k]; } p.zufr = r1(z);
    const innen = ich ? minister(S, "innen") : 1; p.bel = r1(klemm(p.bel + ((z - 50) * .05 + (52 - p.bel) * .035 + (Math.random() - .5) * 1.2) * dt, 2, 98));
    if (p.mehr != null) p.mehr = r1(klemm(p.mehr + ((p.bel - 50) * .04 + (54 - p.mehr) * .06) * dt, 20, 80));
    p.streik = Math.max(0, r1(p.streik - dt)); p.protest = Math.max(0, r1(p.protest - 4 * dt));
    if (g.gew < 43 && p.streik <= 0 && w_((44 - g.gew) * (p.form === "dem" ? .02 : .008))) { p.streik = 1 + Math.floor(Math.random() * 2); const warum = w.alo > 10 ? "der Arbeitslosigkeit" : w.infl > 8 ? "der steigenden Preise" : sat > .03 ? "der knappen Lebensmittel" : st.verbrauch > 15 || st.ein > 28 ? "der hohen Steuern" : "schlechter Löhne"; melde(S, L, `Streik ${ich ? "bei dir" : "in " + dativ(c)} wegen ${warum}. Die Fabriken stehen zum Teil still.`, ich ? 3 : MAECHTE.has(c) ? 1 : 0, "land", c); }
    if (z < 41 && w_((41 - z) * .025)) { p.protest = Math.min(60, p.protest + 14); const k = GK.reduce((a, b) => g[a] < g[b] ? a : b); melde(S, L, `Proteste ${ich ? "bei dir" : "in " + dativ(c)}. Am unzufriedensten: ${GRUPPE[k]}.`, ich ? 3 : MAECHTE.has(c) ? 1 : 0, "land", c); }
    p.stab = r1(klemm(p.stab + ((.45 * z + .25 * p.bel + .3 * (p.mehr ?? 45 + p.e.auto * .15) + 6 - p.protest * .5 - (n.exil ? 20 : 0)) * (.9 + .1 * innen) - p.stab) * .1 * dt, 3, 98));
    const dm = (z - 51) * .012 + (p.stab - 52) * .008 - p.protest * .012; n.moral = klemm(n.moral + dm * (dm > 0 ? kr ? hist ? 0 : .3 : .7 : 1) * dt, 5, 100);
    if (n.exil && !ich) continue;
    if (p.wahl != null && m >= p.wahl && p.form === "dem") { wahltag(S, L, c); continue; }
    if (!an || m - p.seit < 3 && !(p.seit === 0 && m > 0)) continue; const al = alterVon(S, p), kriseW = w.infl > 18 || w.alo > 22 || (S.krise?.[c] || 0) > 0;
    if (w_(.00022 * Math.exp((al - 45) * .082) / (hist ? .5 : 1))) neueRegierung(S, L, c, Math.random() < .6 ? "tod" : "krankheit");
    else if (p.stab < 20 && g.arb < 32 && w_(.07)) neueRegierung(S, L, c, "revolution");
    else if (g.mil < 32 && p.stab < 40 && w_(p.form === "dem" ? .03 : .06)) neueRegierung(S, L, c, "putsch");
    else if (p.form === "dem" && p.mehr < 46 && w_(.06)) neueRegierung(S, L, c, "vertrauen");
    else if (p.form !== "mon" && p.bel < 32 && w_(p.form === "dem" ? .07 : .02)) neueRegierung(S, L, c, "ruecktritt");
    else if (kriseW && p.bel < 48 && w_(.03)) neueRegierung(S, L, c, "krise");
    else if (p.form !== "dem" && w_((p.stab < 50 ? .006 : .0014) + Math.max(0, 42 - g.par) * .0012)) neueRegierung(S, L, c, "machtkampf"); else if (p.form === "dem" && w_(g.par < 40 ? .015 : .0015)) neueRegierung(S, L, c, "machtkampf");
  }
}
const streikFaktor = (S, c) => { const p = S.pol?.[c]; return p ? 1 - (p.streik > 0 ? .09 : 0) - p.protest * .0008 : 1; };

// --- Reformen ---
const REFORM = { landreform: { n: "Landreform", re: /landreform|bodenreform/, g: { land: 9, wohl: -9, arb: 2, par: -1 }, k: .004, t: "Bauern bekommen Land, die Ernten steigen langsam." }, verwaltung: { n: "Verwaltungsreform", re: /verwaltungsreform|buerokratie|korruption/, g: { mit: 3, unt: 4, par: -3 }, k: .003, t: "Steuern kommen zuverlässiger herein." }, arbeit: { n: "Arbeitsrechtsreform", re: /arbeitsrecht|arbeitsreform|tarif/, g: { arb: 8, gew: 9, unt: -6, wohl: -2 }, k: .002, t: "Streiks werden seltener, Betriebe zahlen mehr." }, demokratie: { n: "Demokratische Reform", re: /demokrati|freie wahlen|pressefreiheit|wahlrecht|verfassung/, g: { mit: 7, gew: 6, par: 9, arb: 4, mil: -8 }, k: .001, t: "In sechs Monaten wird frei gewählt." }, zentral: { n: "Zentralisierung der Macht", re: /zentralisier|vollmacht|notstand|ermaechtig/, g: { par: -10, reg: -8, mit: -6, gew: -4, mil: 5 }, k: .001, t: "Entscheidungen fallen schneller, die Parteien verlieren Einfluss." } };
const reformAus = t => Object.keys(REFORM).filter(k => REFORM[k].re.test(platt(t)));
function reformiere(S, L, c, k, f = 1) {
  const R = REFORM[k], p = S.pol[c], w = S.w[c]; if (!R || !p) return ""; w.reform ??= {}; if (k === "demokratie" && p.form === "dem") return "Dein Land wählt schon frei"; if (k === "zentral" && p.e.auto > 92) return "Mehr Macht lässt sich nicht bündeln"; if (w.reform[k] && k !== "demokratie" && k !== "zentral" && mon(S) - w.reform[k] < 24) return `Die ${R.n} wird gerade erst umgesetzt`;
  if (p.form === "dem" && p.mehr + (c === S.ich ? ((S.kab?.innen?.einfl ?? 50) - 50) * .06 : 0) < 50 && k !== "demokratie") return `Das Parlament stoppt die ${R.n}, deiner Regierung fehlt die Mehrheit`;
  w.reform[k] = mon(S) || .5; gruppen(S, c, R.g, .7 + .3 * f); p.stab = r1(klemm(p.stab - 4 + p.e.reform * .05 + (c === S.ich && S.kab?.innen?.zug.includes("reformer") ? 1.5 : 0), 3, 98));
  if (k === "demokratie") { p.form = "dem"; p.mehr = 52; p.wahl = mon(S) + 6; p.e.auto = Math.min(p.e.auto, 38); p.lager = "d"; } if (k === "zentral") { p.e.auto = Math.min(97, p.e.auto + 18); if (p.form === "dem" && p.e.auto > 60) { p.form = "aut"; p.wahl = p.mehr = null; p.lager = null; } }
  return "";
}

// --- Kabinett des Spielers ---
// Empfehlungen: aus der echten Lage, aber gefärbt von Überzeugung und nicht immer richtig
function rat(S) {
  const ich = S.ich, w = S.w[ich], z = kennzahlen(S, ich), h = haushalt(S, ich, 0), p = S.pol[ich], F = feinde(S, ich).filter(x => !S.n[x].exil), knapp = RK.filter(k => w.deck[k] < .97), nb = Object.keys(LAND).filter(c => c !== ich && S.n[c].lebt && !S.n[c].exil && !krieg(S, ich, c) && !verb(S, ich, c)), def = -h.saldo * 12 / z.bip, unz = GK.reduce((a, b) => p.g[a] < p.g[b] ? a : b), o = [];
  const freund = nb.map(c => ({ c, h: handelP(S, c) })).filter(x => !S.handel[x.c] && x.h > .4 && !S.chronik.slice(-6).some(q => q.b?.includes(`Handelsabkommen mit ${dativ(x.c)}`))).sort((a, b) => b.h * macht(S, b.c) - a.h * macht(S, a.c))[0], gefahr = nb.filter(c => S.bez[c] < -5 && km(LAND[c].haupt, LAND[ich].haupt) < 3500).sort((a, b) => S.n[b].heer - S.n[a].heer)[0];
  const sag = (amt, gut, falsch) => { const k = S.kab[amt]; if (!k) { o.push({ amt, leer: 1, t: "Das Amt ist unbesetzt. Seine Aufgaben bleiben liegen." }); return; } const frei = x => { if (!x[1]) return x; if (!ueberfluessig(S, x[1])) { const zu = ratSperre(S, x[1]); return zu ? [zu, ""] : x; } if (kasseEng(S) || projektStau(S) > 1) return ["Was ich raten würde, läuft schon. Warten wir die Wirkung ab.", ""]; const typ = ({ wirtschaft: ["industrie", "bahn", "kraftwerk", "bergwerk", "schiffe"], landwirtschaft: ["land"], innen: ["wohn", "klinik"], forschung: ["uni"], verteidigung: ["festung", "werft"] }[amt] || []).find(t => !bauSperre(S, ich, t)); return typ && !ratSperre(S, `Startet das Projekt: ${bauName(S, ich, typ)}`) ? [`Das Nötigste läuft schon. Als Nächstes sehe ich hier Bedarf: ${bauName(S, ich, typ)}.`, `Startet das Projekt: ${bauName(S, ich, typ)}`] : ["Was ich raten würde, läuft schon. Warten wir die Wirkung ab.", ""]; }, irrt = hashZahl(S.spiel + amt + mon(S) + "irrt") < (100 - k.komp * .8 - k.innov * .2) / 160 + (k.loy < 35 ? .15 : 0) + (k.zug.includes("risiko") ? .08 : 0) - (Object.keys(S.raete).some(x => KATAMT[x] === amt) ? .12 : 0), x = frei(irrt ? falsch : gut); o.push({ amt, t: x[0], b: x[1] || "", sicher: k.komp > 70 ? "sehr sicher" : k.komp > 45 ? "ziemlich sicher" : "unsicher" }); };
  const kf = S.kab.finanz, links = kf?.r === "links";
  const spar = kasseEng(S) && sparTipps(S)[0];
  sag("finanz", spar ? [`Das Defizit liegt bei ${Math.round(defizit(S) * 100)} % der Wirtschaftsleistung und treibt die Preise. Das hier bringt etwa ${fmtGeld(spar.s)} im Monat.`, spar.t] : def > .03 ? [`Das Defizit liegt bei ${Math.round(def * 100)} % der Wirtschaftsleistung. ${links ? "Die Unternehmen können mehr tragen." : "Der Verbrauch kann mehr tragen."}`, links ? "Erhöht die Unternehmenssteuer um 4 Punkte" : "Erhöht die Verbrauchssteuer um 2 Punkte"] : def < -.01 ? ["Wir nehmen mehr ein, als wir brauchen. Weniger Steuern stärken das Wachstum.", links ? "Senkt die Verbrauchssteuer um 2 Punkte" : "Senkt die Unternehmenssteuer um 3 Punkte"] : ["Der Haushalt ist im Gleichgewicht. Ich würde nichts ändern.", ""], def > .03 ? ["Schulden sind im Moment kein Problem. Senken wir ruhig die Steuern.", "Senkt die Einkommensteuer um 3 Punkte"] : ["Mir macht die Lage Sorgen. Wir sollten die Steuern erhöhen.", "Erhöht die Einkommensteuer um 3 Punkte"]);
  sag("wirtschaft", knapp.length ? [`Uns fehlt ${ROH[knapp[0]][0]}. Das bremst die Fabriken.`, "Fördert mehr Rohstoffe"] : (w.infra ?? 50) < 55 ? ["Straßen und Schienen sind der Engpass.", "Startet das Projekt Eisenbahnnetz"] : ["Die Fabriken laufen gut. Mehr davon.", "Startet das Projekt Industriegebiet"], knapp.length ? ["Rohstoffe sind genug da, wir brauchen nur mehr Fabriken.", "Startet das Projekt Industriegebiet"] : ["Wir sollten auf Vorrat fördern.", "Fördert mehr Rohstoffe"]);
  sag("aussen", F.length && F.some(f => friedenP(S, f) > .25) ? [`${gross(LAND[F.sort((a, b) => friedenP(S, b) - friedenP(S, a))[0]].nom)} könnte zu Frieden bereit sein.`, `Bietet ${dativ(F[0])} Frieden an`] : freund ? [`${gross(LAND[freund.c].nom)} ${mz(freund.c) ? "sind" : "ist"} offen für Handel.`, `Schließt ein Handelsabkommen mit ${dativ(freund.c)}`] : ["Wir brauchen Vertrauen in der Welt.", "Beruft eine internationale Konferenz ein"], gefahr ? [`${gross(LAND[gefahr].nom)} wird schon nachgeben, wenn wir Druck machen.`, `Verhängt ein Embargo gegen ${akk(gefahr)}`] : ["Verträge binden uns nur. Warten wir ab.", ""]);
  sag("innen", p.zufr < 48 || p.g[unz] < 40 ? [`Am unzufriedensten ist die Gruppe ${GRUPPE[unz]}.`, { arb: "Startet ein Programm: Förderung guter Arbeit", gew: "Beschließt eine Arbeitsrechtsreform", land: "Startet das Projekt Bewässerung", mit: "Startet ein Programm: Bildungsoffensive", unt: "Senkt die Unternehmenssteuer um 3 Punkte", wohl: "Senkt die Einkommensteuer um 2 Punkte", mil: "Zieht neue Divisionen ein", par: "Beschließt eine Verwaltungsreform", reg: "Startet das Projekt Eisenbahnnetz" }[unz]] : ["Das Land ist ruhig. Eine Rundfunkrede hält die Stimmung.", "Hebt die Moral mit einer Rundfunkrede"], ["Die Leute murren immer. Das vergeht von allein.", ""]);
  const stark = F.sort((a, b) => S.n[b].heer - S.n[a].heer)[0]; sag("verteidigung", stark && S.n[stark].heer > S.n[ich].heer * .8 ? [`${gross(LAND[stark].nom)} ${mz(stark) ? "haben" : "hat"} ein starkes Heer. Erst sichern, dann handeln.`, "Befestigt die Grenzen und schanzt euch ein"] : gefahr && S.n[gefahr].heer > S.n[ich].heer ? [`Mir macht ${LAND[gefahr].nom} Sorgen.`, "Zieht neue Divisionen ein"] : ["Keine akute Gefahr. Das Heer darf nicht zu teuer werden.", ""], ["Wir sind stark genug für jeden Gegner.", stark ? `Greift ${akk(stark)} an` : "Zieht neue Divisionen ein"]);
  const lk = Object.keys(RICHT).sort((a, b) => rueckstand(S, ich, b) - rueckstand(S, ich, a))[0]; sag("forschung", rueckstand(S, ich, lk) > .4 ? [`Bei ${RICHT[lk]} liegen wir weit zurück.`, `Legt den Forschungsschwerpunkt auf ${RICHT[lk]}`] : (w.fb ?? .5) < .8 ? ["Mit mehr Geld kämen wir schneller voran.", "Erhöht das Forschungsbudget"] : ["Wir halten mit der Weltspitze Schritt.", ""], ["Forschung kostet nur. Kürzen wir das Budget.", "Senkt das Forschungsbudget"]);
  const satt = foerderung(S, ich, "nahrung") / bedarf(S, ich, "nahrung"); sag("landwirtschaft", satt < .95 ? [`Die eigene Ernte deckt nur ${Math.round(satt * 100)} % des Bedarfs.`, "Startet das Projekt Bewässerung"] : ["Die Speicher sind voll genug. Wir könnten mehr verkaufen.", freund ? `Schließt ein Handelsabkommen mit ${dativ(freund.c)}` : ""], ["Die Bauern brauchen Schutz vor Einfuhren.", "Erhöht die Zölle auf 25 Prozent"]);
  const alt_ = werke(S, ich).filter(b => b.z < 70).sort((a, b) => a.z - b.z)[0]; sag("infra", alt_ ? [`${alt_.name} ist in schlechtem Zustand.`, `Modernisiert ${alt_.name}`] : w.infra < 65 ? [`Die Infrastruktur steht bei ${Math.round(w.infra)} von 100. Das kostet jeden Betrieb Zeit.`, "Setzt Straßen und Schienen instand"] : ["Die Wege sind in gutem Zustand. Jetzt lohnt sich ein größerer Schritt.", "Startet das Projekt: " + bauName(S, ich, "hafen")], ["Die Straßen halten noch ein paar Jahre.", ""]);
  sag("bildung", mangelVon(S, ich, "aka") > .04 || w.fach < 6 || projektStau(S) > 1 && mangelVon(S, ich, "ing") > .04 ? ["Uns fehlen gut ausgebildete Menschen.", "Startet ein Programm: Bildungsoffensive"] : p.zufr < 58 ? ["Viele Familien haben keinen Arzt in der Nähe.", "Startet ein Programm: Gesundheitswesen"] : ["Familien brauchen Entlastung.", "Startet ein Programm: Kindergärten"], ["Soziales kann warten, bis die Kassen voll sind.", ""]);
  sag("kanzlei", (S.drohung || 0) > 25 ? ["Die Welt misstraut uns. Ein Treffen würde helfen.", "Beruft eine internationale Konferenz ein"] : (S.kmoral ?? 60) < 40 ? ["Im Kabinett ist die Stimmung schlecht. Hör öfter auf deine Räte und besetz freie Ämter.", ""] : ["Die Regierung arbeitet geordnet. Ich sehe keinen dringenden Schritt.", ""], ["Zeigen wir uns auf großer Bühne.", "Beruft eine internationale Konferenz ein"]);
  sag("gesundheit", p.zufr < 60 ? ["Zu viele Menschen haben keinen Arzt in der Nähe.", "Startet ein Programm: Gesundheitswesen"] : ["Ein Impfprogramm und gute Krankenhäuser halten das Volk gesund.", "Startet das Projekt: " + bauName(S, ich, "klinik")], ["Die Krankenhäuser reichen völlig aus.", ""]);
  sag("dienst", abwStufe(S, ich) < 1.5 ? ["Fremde Agenten haben es bei uns zu leicht.", "Baut die Spionageabwehr aus"] : gefahr ? [`Wir wissen zu wenig über ${akk(gefahr)}.`, `Baut ein Agentennetz in ${dativ(gefahr)} auf`] : ["Unsere Quellen melden nichts Auffälliges.", ""], ["Spione gibt es nur im Kino. Das Geld können wir sparen.", ""]);
  sag("general", TK.some(k => modEinh(S, ich, k).length) ? ["Viele Einheiten kämpfen mit altem Gerät, obwohl es besseres gibt.", "Modernisiert alle Einheiten"] : ehVon(S, ich).some(u => u.p < .85) ? ["Einige Verbände sind geschwächt. Wir sollten sie neu ordnen.", "Ordnet die geschwächten Verbände neu"] : ["Die Truppe braucht Übung, bevor es ernst wird.", "Haltet ein großes Manöver ab"], ["Das Heer ist in bester Verfassung.", ""]);
  { const Z = techRat(S)[0]; sag("wissen", !alleZiele(S, ich).length && Z ? ["Wir forschen ohne Ziel. Ein klares Projekt bringt uns weiter.", `Erforscht gezielt ${Z[4]}`] : mangelVon(S, ich, "wis") > .05 ? ["Uns fehlen Forscher. Stipendien würden helfen.", "Startet ein Programm: Forschungsstipendien"] : ["Die Projekte kommen voran.", ""], ["Grundlagenforschung führt zu nichts.", "Senkt das Forschungsbudget"]); }
  return o;
}
