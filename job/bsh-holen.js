"use strict";
// Erzeugt von build.py aus src/core.js und src/job.js – nicht von Hand ändern.
/* ================= KERN: Rechnen, Zeit, Daten (ohne Oberfläche) ================= */
const VERSION = "2.3";
const MIN = 60000, HOUR = 3600000;

// ---------- Pegel ----------
// [id, BSH-Schnittstelle, Name, Region, PEGELONLINE-UUID, SKN über PNP (cm), MThw (cm ü. PNP), MTnw (cm ü. PNP)]
// Kennwerte: BSH, Stand 2027 (abgerufen am 01.01.2027). Sie werden bei jedem BSH-Abruf durch die aktuellen Werte ersetzt.
const GAUGE_ROWS = [
  ["101P","borkum_fischerbalje","Borkum, Fischerbalje","Ems","8727ebfd-e2e1-43da-ab3d-fee48cff9acc",322,621,384],
  ["796C","leyhoern_leybucht","Leyhörn, Leybucht","Ems",null,315,640,378],
  ["802P","knock","Knock, Ems","Ems","438b565e-f293-43c8-8771-377e555ed5ec",285,657,348],
  ["507P","emden_grosse_seeschleuse","Emden, Große Seeschleuse","Ems","edfdf747-be92-462f-87ed-53d228a33172",262,652,323],
  ["111P","norderney_riffgat","Norderney, Riffgat","Ostfriesland","c0244c0e-6ae6-40cb-a967-4039b2a0ce7c",316,627,384],
  ["781P","langeoog_hafeneinfahrt","Langeoog, Hafeneinfahrt","Ostfriesland","a0c1dcb6-7812-48e6-8c01-f7edad7a2caf",317,644,379],
  ["782P","bensersiel","Bensersiel","Ostfriesland",null,312,648,371],
  ["779P","spiekeroog","Spiekeroog","Ostfriesland","662c4b5e-0241-456d-ac7d-9f62fd95c0d1",314,654,381],
  ["778P","harlesiel","Harlesiel, Hafen","Ostfriesland",null,299,651,389],
  ["777P","wangerooge_hafen","Wangerooge, Hafen (West)","Ostfriesland","70039212-c8a8-43fc-82a5-150d95831772",297,653,373],
  ["754P","wangerooge_nord","Wangerooge, Langes Riff (Nord)","Ostfriesland","c41d42b1-5b0d-47c9-ba53-d58d3d109b64",296,646,364],
  ["756P","wangerooge_ost","Wangerooge, Ost","Ostfriesland","26656fda-cacf-4e92-9935-3ae6e717fe5b",288,649,356],
  ["761P","schillig","Schillig","Jade","b1cda5a0-115f-4976-a0a6-9d427ff6dceb",266,665,342],
  ["764B","hooksielplate","Hooksielplate","Jade","fac30fe9-a39c-445a-84de-637a199f1dfa",255,668,334],
  ["768P","jade-weser-port","Jade-Weser-Port","Jade","33bdec83-6184-4ca5-a075-f44185aef302",256,674,324],
  ["770P","wilhelmshaven_neuer_vorhafen_seeschleuse","Wilhelmshaven, Neuer Vorhafen","Jade","f77317d9-654f-4f51-925e-004c592049da",238,681,313],
  ["512P","wilhelmshaven_alter_vorhafen","Wilhelmshaven, Alter Vorhafen","Jade","f85bd17b-06c7-49bd-8bfc-ee2bf3ffea99",240,692,314],
  ["734P","alte_weser_leuchtturm","Alte Weser, Leuchtturm","Weser","c6772c3c-a6bb-4728-9250-a408ab3856bd",287,642,360],
  ["737P","dwarsgat","Dwarsgat","Weser","ad3b53f8-8c1b-439f-a0df-9f24827026d5",256,663,330],
  ["103P","bremerhaven_alter_leuchtturm","Bremerhaven, Alter Leuchtturm","Weser","d3f822a0-e201-4a61-8913-589c74818ae0",236,690,314],
  ["677C","scharhoernriff_bake_a","Scharhörnriff, Bake A","Elbmündung","e8daa3e2-77d1-4cfa-9ac9-501e7b2b4b0a",296,654,361],
  ["677P","scharhoern_bake_c","Scharhörn, Bake C","Elbmündung","f0197bcf-6846-4c0a-9659-0c2626a9bcf0",284,655,355],
  ["506P","cuxhaven_steubenhoeft","Cuxhaven, Steubenhöft","Elbmündung","aad49293-242a-43ad-a8b1-e91d7792c4b2",302,658,367],
  ["681P","otterndorf","Otterndorf","Elbmündung","5140295e-b93e-4081-a920-642d89c7ca8b",305,654,377],
  ["504B","brunsbuettel_ost","Brunsbüttel","Elbmündung","d4f5f719-8c52-4f8d-945d-1c31404cc628",310,653,369],
  ["509A","helgoland_binnenhafen","Helgoland, Binnenhafen","Helgoland","c0ec139b-13b4-4f86-bee3-06665ad81a40",320,620,386],
  ["667B","meldorf_sperrwerk_aussenpegel","Meldorf, Sperrwerk","Dithmarschen",null,282,668,346],
  ["505P","buesum_schleuse","Büsum","Dithmarschen","5287a3e1-c540-4ab1-b52e-880d124cbc43",280,664,351],
  ["664P","eider-sperrwerk_aussenpegel","Eider-Sperrwerk, Außenpegel","Dithmarschen","04acd7e5-3cbc-4cdd-b4a9-f452e868f4d6",300,650,352],
  ["645P","suederoogsand","Süderoogsand","Nordfriesland",null,285,638,353],
  ["647A","pellworm_anleger","Pellworm, Anleger","Nordfriesland","2852b9ab-d30e-4d04-ae06-3e946f48a0b1",263,658,338],
  ["642E","pellworm_hoogerfaehre","Pellworm, Hoogerfähre","Nordfriesland",null,288,651,386],
  ["649P","strucklahnungshoern","Strucklahnungshörn, Nordstrand","Nordfriesland",null,260,666,336],
  ["510P","husum_schleuse","Husum","Nordfriesland","e114aeec-c8d9-4d20-8fe1-8822058cb38b",254,674,326],
  ["636F","hooge_anleger","Hooge, Anleger","Nordfriesland",null,289,647,362],
  ["637A","der_strand_hamburger_hallig","Hamburger Hallig","Nordfriesland",null,262,659,325],
  ["631P","wittduen_hafen","Wittdün, Amrum","Nordfriesland","9c4c11f2-0548-4555-beac-ecfd36f9bd74",300,632,369],
  ["622P","amrum_odde","Amrum Odde","Nordfriesland",null,343,601,392],
  ["632P","wyk","Wyk, Föhr","Nordfriesland",null,288,645,358],
  ["638P","schluettsiel","Schlüttsiel","Nordfriesland",null,273,668,352],
  ["635P","dagebuell","Dagebüll","Nordfriesland","6233e901-2600-4b54-ae06-7b987934e99e",273,643,343],
  ["629B","foehrer_ley_nord","Föhrer Ley, Nord","Nordfriesland",null,326,630,389],
  ["628A","osterley","Osterley","Nordfriesland",null,325,633,383],
  ["624P","hoernum_hafen","Hörnum, Sylt","Nordfriesland","733755fd-628f-4130-a694-aaba340531ba",343,608,405],
  ["620P","westerland","Westerland, Sylt","Nordfriesland",null,351,596,415],
  ["618P","munkmarsch","Munkmarsch, Sylt","Nordfriesland",null,356,597,422],
  ["617P","list_hafen","List, Sylt","Nordfriesland","5e92d73f-e4ea-42c1-9f98-91536c17cdff",355,593,416],
];
// Bezugsorte ohne BSH-Höhenvorausberechnung: nur eigene Eingabe, kein Live-Pegel.
// [id, Name, MThw (m ü. SKN), MTnw (m ü. SKN), geschätzt?]
const MANUAL_ROWS = [
  ["m-juist","Juist, Hafen",3.12,0.64,false],
  ["m-baltrum","Baltrum, Westende",3.17,0.71,false],
  ["m-hooksiel","Hooksiel",4.12,0.73,false],
  ["m-minsener","Minsener Oog",3.6,0.6,true],
];
const GAUGES = [];
const GI = {};
for (const r of GAUGE_ROWS) { const g = {id:r[0],api:r[1],name:r[2],region:r[3],uuid:r[4],skn:r[5],mhw:r[6],mnw:r[7]}; GAUGES.push(g); GI[g.id] = g; }
for (const r of MANUAL_ROWS) { const g = {id:r[0],api:null,name:r[1],region:"Nur eigene Eingabe",uuid:null,man:true,mhwS:r[2],mnwS:r[3],est:r[4]}; GAUGES.push(g); GI[g.id] = g; }
const DEFAULT_GAUGE = "764B";

// Pegelnamen der Versionen 1.x -> neue Kennung
const OLD_GAUGE = {
  "Emden, Neue Seeschleuse":"507P","Borkum, Fischerbalje":"101P","Juist":"m-juist","Norderney, Riffgat":"111P",
  "Baltrum":"m-baltrum","Langeoog":"781P","Spiekeroog":"779P","Wangerooge, West":"777P","Wangerooge, Ost":"756P",
  "Wangerooge, Langes Riff":"754P","Wangerooge, Langes Riff (Nord)":"754P","Minsener Oog":"m-minsener","Schillig":"761P",
  "Hooksielplate":"764B","Hooksiel, Außenhafen":"m-hooksiel","Wilhelmshaven, Alter Vorhafen":"512P",
  "Bremerhaven, Alter Leuchtturm":"103P","Helgoland, Binnenhafen":"509A","Cuxhaven, Steubenhöft":"506P","Büsum":"505P",
  "Husum":"510P","Wittdün, Amrum":"631P","Dagebüll":"635P","List auf Sylt":"617P",
};

// Kennwerte eines Pegels: aktuelle BSH-Werte, sonst die hinterlegten
function gConsts(gid, api) {
  const g = GI[gid];
  if (!g) return {skn:null, mhwP:null, mnwP:null, mhwS:NaN, mnwS:NaN};
  if (g.man) return {skn:null, mhwP:null, mnwP:null, mhwS:g.mhwS, mnwS:g.mnwS, est:!!g.est};
  const a = api && api[gid];
  const skn = a && a.skn != null ? a.skn : g.skn;
  const mhw = a && a.mhw != null ? a.mhw : g.mhw;
  const mnw = a && a.mnw != null ? a.mnw : g.mnw;
  return {skn, mhwP:mhw, mnwP:mnw, mhwS:(mhw - skn) / 100, mnwS:(mnw - skn) / 100};
}

// ---------- Zahlen ----------
const pad = n => String(n).padStart(2, "0");
function num(s) {
  if (typeof s === "number") return s;
  if (s == null) return NaN;
  const t = String(s).trim().replace(/\s*m$/i, "").replace(",", ".").replace(/^\+/, "");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
  return parseFloat(t);
}
function numOrNull(x) {
  if (typeof x === "number") return isFinite(x) ? x : null;
  if (typeof x === "string" && x.trim() !== "") { const v = parseFloat(x.replace(",", ".")); return isFinite(v) ? v : null; }
  return null;
}
const f2 = v => (Math.round(v * 100) / 100).toFixed(2).replace("-0.00", "0.00").replace(".", ",");
const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace("-0.0", "0.0").replace(".", ",");
const sg2 = v => (Math.round(v * 100) === 0 ? "±" : v > 0 ? "+" : "−") + f2(Math.abs(v));

// ---------- Zeit: alles in gesetzlicher deutscher Zeit, unabhängig von der Geräteeinstellung ----------
const TZ = "Europe/Berlin";
const _fmtB = new Intl.DateTimeFormat("en-GB", {timeZone:TZ, hourCycle:"h23", year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit"});
function bParts(ms) {
  const o = {};
  for (const p of _fmtB.formatToParts(new Date(ms))) o[p.type] = p.value;
  return {y:+o.year, mo:+o.month, d:+o.day, h:+o.hour % 24, mi:+o.minute};
}
function bToMs(y, mo, d, h, mi) {
  const want = Date.UTC(y, mo - 1, d, h, mi);
  let g = want;
  for (let i = 0; i < 3; i++) {
    const p = bParts(g);
    const diff = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - want;
    if (diff === 0) break;
    g -= diff;
  }
  return g;
}
const dStr = (y, mo, d) => y + "-" + pad(mo) + "-" + pad(d);
function validDate(s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.UTC(+s.slice(0,4), +s.slice(5,7) - 1, +s.slice(8,10))); }
function addDays(ds, n) { const u = new Date(Date.UTC(+ds.slice(0,4), +ds.slice(5,7) - 1, +ds.slice(8,10) + n)); return dStr(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()); }
function dayStart(ds) { return bToMs(+ds.slice(0,4), +ds.slice(5,7), +ds.slice(8,10), 0, 0); }
function dateOf(ms) { const p = bParts(ms); return dStr(p.y, p.mo, p.d); }
function hhmm(ms) { const p = bParts(ms); return pad(p.h) + ":" + pad(p.mi); }
const WD = ["So","Mo","Di","Mi","Do","Fr","Sa"];
function fmtDate(ds) { const wd = WD[new Date(Date.UTC(+ds.slice(0,4), +ds.slice(5,7) - 1, +ds.slice(8,10))).getUTCDay()]; return wd + " " + ds.slice(8,10) + "." + ds.slice(5,7) + "." + ds.slice(0,4); }
const fmtDM = ds => ds.slice(8,10) + "." + ds.slice(5,7) + ".";
// Uhrzeit, mit Datum in Klammern, wenn sie nicht auf den Bezugstag fällt
function fmtT(ms, refDate) { const d = dateOf(ms); return hhmm(ms) + (refDate && d !== refDate ? " (" + fmtDM(d) + ")" : ""); }
function fmtDur(ms) { const m = Math.round(ms / MIN), h = Math.floor(m / 60); return h > 0 ? h + " h " + pad(m % 60) + " min" : m + " min"; }
// Zeitstempel wie "2026-11-11 07:14:00+01:00" oder "2026-11-11T11:57:00+01:00"
function parseTs(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?(?:\.\d+)?\s*(Z|[+-]\d\d:?\d\d)?$/.exec(String(s || "").trim());
  if (!m) return NaN;
  const utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  if (!m[7]) return bToMs(+m[1], +m[2], +m[3], +m[4], +m[5]);
  if (m[7] === "Z") return utc;
  const sign = m[7][0] === "-" ? -1 : 1, hh = +m[7].slice(1,3), mm = +m[7].slice(-2);
  return utc - sign * (hh * 60 + mm) * MIN;
}
const isoUtc = ms => new Date(ms).toISOString().slice(0, 19) + "+00:00";

// ---------- Tidekurve ----------
// Zwischen zwei Scheiteln wird mit der Kurvenform des Pegels gerechnet (ev.sh), ersatzweise mit einer Kosinuskurve.
// Die Kurvenform ist der Anteil des Tidenstiegs bzw. -falls an 21 Stützstellen zwischen den Scheiteln.
const MAX_GAP = 9 * HOUR; // liegen zwei Scheitel weiter auseinander, fehlt einer: dazwischen wird nicht gerechnet
const SHN = 20;
const cosFrac = x => (1 - Math.cos(Math.PI * x)) / 2;
function shapeFrac(tab, x) { const p = x * SHN, i = Math.min(SHN - 1, Math.max(0, Math.floor(p))); return tab[i] + (tab[i + 1] - tab[i]) * (p - i); }
function levelAt(ev, t) {
  const n = ev.length;
  if (n < 2 || t < ev[0].t || t > ev[n - 1].t) return NaN;
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ev[mid].t <= t) lo = mid; else hi = mid; }
  const a = ev[lo], b = ev[hi];
  if (b.t - a.t > MAX_GAP) return NaN;
  const x = (t - a.t) / (b.t - a.t), tab = ev.sh ? (a.k === "N" ? ev.sh.R : ev.sh.F) : null;
  return a.h + (b.h - a.h) * (tab ? shapeFrac(tab, x) : cosFrac(x));
}
// Wert einer Messkurve zur Zeit t; keine Angabe außerhalb und in Lücken über 30 Minuten
function curveAt(c, t) {
  const n = c.length;
  if (!n || t < c[0].t || t > c[n - 1].t) return NaN;
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid].t <= t) lo = mid; else hi = mid; }
  const a = c[lo], b = c[hi];
  if (b.t - a.t > 30 * MIN) return NaN;
  return b.t === a.t ? a.v : a.v + (b.v - a.v) * (t - a.t) / (b.t - a.t);
}
// Kurvenform aus einer Kurve (cm) und ihren Scheiteln: Median über alle vollständigen Tiden
function deriveShape(curve, ex) {
  const col = {R:[], F:[]};
  for (let i = 0; i < ex.length - 1; i++) {
    const a = ex[i], b = ex[i + 1], dur = b.t - a.t, rng = b.h - a.h;
    if (a.k === b.k || dur < 4 * HOUR || dur > 8.5 * HOUR || Math.abs(rng) < 100) continue;
    const fr = [];
    for (let j = 0; j <= SHN; j++) { const f = (curveAt(curve, a.t + dur * j / SHN) - a.h) / rng; if (!isFinite(f) || f < -0.15 || f > 1.15) break; fr.push(f); }
    if (fr.length === SHN + 1) col[a.k === "N" ? "R" : "F"].push(fr);
  }
  if (col.R.length < 4 || col.F.length < 4) return null;
  const med = list => {
    const out = [];
    for (let j = 0; j <= SHN; j++) { const v = list.map(f => f[j]).sort((x, y) => x - y), m = v.length >> 1; out.push(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2); }
    out[0] = 0; out[SHN] = 1;
    for (let j = 1; j < SHN; j++) out[j] = Math.min(1, Math.max(out[j - 1], out[j]));
    return out.map(x => Math.round(x * 1000) / 1000);
  };
  return {R:med(col.R), F:med(col.F), n:[col.R.length, col.F.length]};
}
// Zeiträume mit Wasserstand >= req zwischen from und to (Minutenraster)
function findWindows(ev, req, from, to) {
  const res = [];
  if (ev.length < 2) return res;
  let open = null, cutA = false, prevValid = isFinite(levelAt(ev, from - MIN));
  for (let t = from; t <= to; t += MIN) {
    const l = levelAt(ev, t), valid = isFinite(l), ok = valid && l >= req;
    if (ok && open === null) { open = t; cutA = !prevValid; }
    if (!ok && open !== null) { res.push({a:open, b:t - MIN, cutA, cutB:!valid}); open = null; }
    prevValid = valid;
  }
  if (open !== null) res.push({a:open, b:to, cutA, cutB:false, beyond:true});
  return res;
}

// ---------- Scheitel zusammenstellen ----------
// db = { man:{pegel:{datum:[{type,time,height}]}}, ovr:{pegel:{datum:true}}, api:{pegel:{skn,mhw,mnw,e:[[min,'H'|'N',tp,fc,unc]]}} }
function manEvents(db, gid, date) {
  const rows = db.man && db.man[gid] && db.man[gid][date];
  if (!Array.isArray(rows)) return [];
  const src = db.ovr && db.ovr[gid] && db.ovr[gid][date] ? "ovr" : "man";
  const out = [];
  for (const r of rows) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(r.time || "").trim());
    if (!m) continue;
    out.push({t:bToMs(+date.slice(0,4), +date.slice(5,7), +date.slice(8,10), +m[1], +m[2]), h:num(r.height), k:r.type === "HW" ? "H" : "N", src, fc:null, unc:null});
  }
  return out;
}
function apiEvents(db, gid) {
  const a = db.api && db.api[gid];
  if (!a || !Array.isArray(a.e) || a.skn == null) return [];
  const out = [];
  for (const e of a.e) {
    if (e[2] == null) continue;
    out.push({t:e[0] * MIN, h:(e[2] - a.skn) / 100, k:e[1], src:"bsh", fc:e[3] == null ? null : (e[3] - a.skn) / 100, unc:e[4] == null ? null : e[4] / 100});
  }
  return out;
}
// Scheitel rund um einen Tag. Rangfolge: am Tag geänderte Scheitel > BSH-Schnittstelle > eingefügte Tafel
function buildEvents(db, gid, date) {
  const ds = dayStart(date), from = ds - 36 * HOUR, to = ds + 60 * HOUR;
  const A0 = apiEvents(db, gid).filter(e => e.t >= from && e.t <= to);
  let M = [];
  for (const d of [addDays(date, -1), date, addDays(date, 1)]) M = M.concat(manEvents(db, gid, d));
  const ovrDays = {};
  for (const e of M) if (e.src === "ovr") ovrDays[dateOf(e.t)] = true;
  const A = A0.filter(e => !ovrDays[dateOf(e.t)]);
  if (A0.length) {
    const lo = A0[0].t - 200 * MIN, hi = A0[A0.length - 1].t + 200 * MIN;
    M = M.filter(e => e.src === "ovr" || e.t < lo || e.t > hi);
  }
  const all = A.concat(M).sort((x, y) => x.t - y.t);
  // Nahtstellen: gleichartige Nachbarn aus verschiedenen Quellen -> den nachrangigen Eintrag verwerfen
  const rank = {ovr:3, bsh:2, man:1};
  for (let i = 0; i < all.length - 1; ) {
    const a = all[i], b = all[i + 1];
    if (a.k === b.k && a.src !== b.src) { all.splice(rank[a.src] < rank[b.src] ? i : i + 1, 1); if (i > 0) i--; }
    else i++;
  }
  return all;
}
function checkEvents(ev, date) {
  if (ev.length < 2) return "nodata";
  for (const e of ev) if (!isFinite(e.h)) return "Beim Scheitel am " + fmtDM(dateOf(e.t)) + " um " + hhmm(e.t) + " fehlt die Höhe.";
  for (let i = 1; i < ev.length; i++) {
    if (ev[i].k === ev[i - 1].k && ev[i].t - ev[i - 1].t <= MAX_GAP)
      return "Zwei " + (ev[i].k === "H" ? "Hochwasser" : "Niedrigwasser") + " folgen direkt aufeinander (" + fmtT(ev[i - 1].t, date) + " und " + fmtT(ev[i].t, date) + "). Hoch- und Niedrigwasser müssen sich abwechseln.";
    if (ev[i].t === ev[i - 1].t) return "Zwei Scheitel haben dieselbe Uhrzeit (" + fmtT(ev[i].t, date) + ").";
  }
  return null;
}

// ---------- Abweichung durch Wind ----------
// cfg.m: "off" | "bsh" (BSH-Vorhersage je Scheitel) | "zus" (Zuschlag auf die Vorausberechnung) | "mit" (Abweichung vom mittleren HW/NW)
function applySurge(ev, cfg, c) {
  const m = cfg && cfg.m || "off";
  let hw = num(cfg && cfg.hw), nw = num(cfg && cfg.nw);
  if (!isFinite(hw)) hw = 0;
  if (!isFinite(nw)) nw = 0;
  const last = {H:null, N:null};
  let used = 0, carried = 0;
  const out = ev.map(e => {
    const o = Object.assign({}, e, {tp:e.h, how:""});
    if (m === "zus") { o.h = e.h + (e.k === "H" ? hw : nw); o.how = "zus"; }
    else if (m === "mit") { o.h = (e.k === "H" ? c.mhwS + hw : c.mnwS + nw); o.how = "mit"; }
    else if (m === "bsh") {
      if (e.fc != null) { o.h = e.fc; o.how = "fc"; last[e.k] = e.fc - e.h; used++; }
      else if (last[e.k] != null && last[e.k] < 0) { o.h = e.h + last[e.k]; o.how = "carry"; carried++; } // niedrigeren Stand vorsichtshalber fortschreiben
    }
    return o;
  });
  return {ev:out, used, carried};
}

// ---------- Stelle ----------
// Höhe des Grundes über SKN (negativ = unter SKN)
function sillOf(spot, c) {
  const v = num(spot.val);
  if (!isFinite(v)) return NaN;
  if (spot.mode === "skn") return -Math.abs(v);
  if (spot.mode === "mhw") return c.mhwS - Math.abs(v);
  return Math.abs(v);
}

// ---------- Tagesrechnung ----------
function calcDay(db, spot, boat, date, surge, shape) {
  const g = GI[spot.gauge];
  if (!g) return {err:"Für diese Stelle ist kein Pegel gewählt."};
  const c = gConsts(spot.gauge, db.api);
  const draft = num(boat.draft), margin = num(boat.margin);
  if (!isFinite(draft) || draft <= 0) return {err:"Bitte den Tiefgang eintragen (unter „Mehr“)."};
  if (!isFinite(margin) || margin < 0) return {err:"Bitte die Sicherheitsmarge eintragen."};
  const sill = sillOf(spot, c);
  if (!isFinite(sill)) return {err:spot.mode === "mhw" && isFinite(num(spot.val)) ? "Für diesen Pegel ist kein mittleres Hochwasser bekannt." : "Bitte die Höhe oder Tiefe der Stelle eintragen."};
  let lag = num(spot.lag);
  if (!isFinite(lag)) lag = 0;
  const req = sill + draft + margin;
  const base = buildEvents(db, spot.gauge, date);
  const problem = checkEvents(base, date);
  const ds = dayStart(date), de = dayStart(addDays(date, 1));
  if (problem) return {err:problem === "nodata" ? "" : problem, nodata:problem === "nodata", c, sill, req, draft, margin, ds, de, date, gauge:g};
  const s = applySurge(base, surge, c);
  if (s.ev.some(e => !isFinite(e.h))) return {err:"Für diesen Pegel ist kein mittleres Hoch-/Niedrigwasser bekannt – bitte die Abweichung als Zuschlag eingeben.", c, sill, req, draft, margin, ds, de, date, gauge:g};
  const ev = s.ev.map(e => Object.assign(e, {t:e.t + lag * MIN}));
  ev.sh = shape && shape.R && shape.F ? shape : null;
  const t0 = ev[0].t, t1 = ev[ev.length - 1].t;
  const wins = findWindows(ev, req, ds - 12 * HOUR, de + 12 * HOUR).filter(w => w.b >= ds && w.a < de);
  const rows = [];
  for (let t = ds; t < de; t += 30 * MIN) {
    const lvl = levelAt(ev, t);
    if (!isFinite(lvl)) rows.push({t, nd:true});
    else rows.push({t, lvl, depth:lvl - sill, clr:lvl - sill - draft, ok:lvl >= req});
  }
  const evDay = ev.filter(e => e.t >= ds && e.t < de);
  const hws = evDay.filter(e => e.k === "H");
  const top = hws.length ? hws.reduce((a, b) => (b.h > a.h ? b : a)) : null;
  const near = ev.filter(e => e.t >= ds - 6 * HOUR && e.t < de + 6 * HOUR);
  const srcs = {};
  for (const e of near) srcs[e.src] = true;
  return {date, gauge:g, c, sill, req, draft, margin, lag, ev, evDay, sh:ev.sh, t0, t1, ds, de, wins, rows, top, srcs, covered:t0 <= ds && t1 >= de,
    surgeMode:surge && surge.m || "off", fcUsed:evDay.filter(e => e.how === "fc").length, carried:evDay.filter(e => e.how === "carry").length};
}
// Lage zu einem Zeitpunkt; off = Korrektur aus dem Live-Pegel (m)
function nowInfo(res, now, off) {
  off = off || 0;
  const raw = levelAt(res.ev, now);
  if (!isFinite(raw)) return null;
  const lvl = raw + off;
  const ev2 = off ? res.ev.map(e => Object.assign({}, e, {h:e.h + off})) : res.ev;
  ev2.sh = res.ev.sh;
  const wins = findWindows(ev2, res.req, now, now + 30 * HOUR);
  const o = {lvl, depth:lvl - res.sill, clr:lvl - res.sill - res.draft, ok:lvl >= res.req, until:null, next:null, cut:false};
  if (o.ok && wins.length && wins[0].a <= now + MIN) { o.until = wins[0].b; o.cut = !!(wins[0].cutB || wins[0].beyond); }
  else { const w = wins.find(x => x.a > now); if (w) { o.next = w.a; o.nextEnd = w.b; } }
  return o;
}

// Lage an der Stelle für die Instrumentenansicht. st = Messwert (liveState) oder null; gemessen wird nur mit frischem, plausiblem Wert.
// Ergebnis: src "live" | "calc" | null, state "frei" | "knapp" (schwimmt, aber unter der Marge) | "flach" | "trocken"
function instState(res, st, now) {
  const o = {src:null, state:null, lvl:NaN, depth:NaN, clr:NaN, miss:NaN, trend:null, diff:null, until:null, cut:false, next:null, ext:null};
  if (!res || !isFinite(res.sill) || !isFinite(res.req)) return o;
  const live = !!(st && !st.bad && st.fresh);
  let n = null;
  if (live) {
    o.src = "live"; o.lvl = st.lvl; o.trend = st.trend;
    if (res.ev) {
      const pr = levelAt(res.ev, st.t + (res.lag || 0) * MIN);
      if (isFinite(pr)) { o.diff = st.lvl - pr; n = nowInfo(res, now, o.diff); }
    }
  } else if (res.ev) {
    n = nowInfo(res, now, 0);
    if (n) {
      o.src = "calc"; o.lvl = n.lvl;
      const b = levelAt(res.ev, now - 30 * MIN);
      if (isFinite(b)) o.trend = (n.lvl - b) * 200;
    }
  }
  if (!o.src) return o;
  o.depth = o.lvl - res.sill; o.clr = o.depth - res.draft; o.miss = res.req - o.lvl;
  o.state = o.depth <= 0 ? "trocken" : o.clr <= 0 ? "flach" : o.lvl < res.req ? "knapp" : "frei";
  if (n) {
    if (o.state === "frei" && n.until != null) { o.until = n.until; o.cut = n.cut; }
    else if (o.state !== "frei") { if (n.next != null) o.next = n.next; else if (n.ok && n.until != null) { /* Rundung an der Grenze */ } }
  }
  if (res.ev) { const e = res.ev.find(x => x.t > now); if (e) o.ext = {t:e.t, h:e.h, k:e.k}; }
  return o;
}

// ---------- Eigene Peilungen ----------
function echoAdd(boat) { const e = num(boat.echo); return isFinite(e) ? e : num(boat.draft); }
function peilSill(p) { const l = num(p.level), d = num(p.depth); return isFinite(l) && isFinite(d) ? l - d : NaN; }
function peilStats(list) {
  const hs = (list || []).map(peilSill).filter(isFinite);
  if (!hs.length) return null;
  const mean = hs.reduce((a, b) => a + b, 0) / hs.length;
  return {n:hs.length, mean, min:Math.min.apply(null, hs), max:Math.max.apply(null, hs), spread:Math.max.apply(null, hs) - Math.min.apply(null, hs)};
}

// ---------- Eingefügte BSH-Tafel lesen ----------
function assignTypes(arr) {
  const h = i => (i >= 0 && i < arr.length && arr[i].height !== "") ? parseFloat(arr[i].height) : NaN;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].type) continue;
    const hi = h(i), hp = h(i - 1), hn = h(i + 1);
    if (!isNaN(hi) && (!isNaN(hp) || !isNaN(hn))) { const ref = !isNaN(hp) ? hp : hn; if (hi !== ref) { arr[i].type = hi > ref ? "HW" : "NW"; continue; } }
    if (i > 0 && arr[i - 1].type) arr[i].type = arr[i - 1].type === "HW" ? "NW" : "HW";
    else if (i < arr.length - 1 && arr[i + 1].type) arr[i].type = arr[i + 1].type === "HW" ? "NW" : "HW";
    else arr[i].type = "HW";
  }
}
function parseMonth(txt, defaultYear) {
  const store = {};
  let curKey = null;
  for (const line of String(txt || "").split(/[\n\r]+/)) {
    if (!line.trim()) continue;
    const dm = line.match(/(?:^|[^\d.,])(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?(?!\d)/);
    if (dm) {
      const d = +dm[1], mo = +dm[2], yr = dm[3] ? (dm[3].length === 2 ? 2000 + +dm[3] : +dm[3]) : defaultYear;
      if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) { curKey = dStr(yr, mo, d); if (!store[curKey]) store[curKey] = []; }
    }
    if (!curKey) continue;
    let cur = null, pending = null;
    for (const tk of line.split(/[\s;|]+/).filter(Boolean)) {
      const tm = tk.match(/^(\d{1,2}):(\d{2})$/);
      if (tm) {
        if (+tm[1] > 23 || +tm[2] > 59) continue;
        if (cur) store[curKey].push(cur);
        cur = {type:pending, time:pad(+tm[1]) + ":" + tm[2], height:""};
        pending = null;
        continue;
      }
      if (/^(hw|hochwasser)$/i.test(tk)) { if (cur && !cur.type) cur.type = "HW"; else pending = "HW"; continue; }
      if (/^(nw|niedrigwasser)$/i.test(tk)) { if (cur && !cur.type) cur.type = "NW"; else pending = "NW"; continue; }
      if (!cur) continue;
      const hm = tk.match(/^([+-]?\d+[.,]\d+)$/);
      if (hm && cur.height === "") cur.height = hm[1].replace(",", ".").replace(/^\+/, "");
    }
    if (cur) store[curKey].push(cur);
  }
  for (const k of Object.keys(store)) {
    const seen = {};
    const arr = store[k].filter(o => (seen[o.time] ? false : (seen[o.time] = true)));
    arr.sort((a, b) => a.time < b.time ? -1 : 1);
    assignTypes(arr);
    if (arr.length) store[k] = arr; else delete store[k];
  }
  return store;
}
// Höhen sehen nach Pegelnull statt Seekartennull aus?
function looksLikePnp(store, c) {
  const hw = [];
  for (const k of Object.keys(store)) for (const r of store[k]) if (r.type === "HW" && r.height !== "") hw.push(parseFloat(r.height));
  if (hw.length < 2 || !isFinite(c.mhwS)) return false;
  hw.sort((a, b) => a - b);
  return hw[hw.length >> 1] > c.mhwS + 1.5;
}

// ---------- BSH-Schnittstelle (Water Level Forecast API, CC BY 4.0) ----------
const bshUrl = api => "https://gdi.bsh.de/ldproxy/rest/services/WaterLevelForecast/collections/waterlevelforecastdata/items/" + encodeURIComponent(api) + "?f=json";
const stripTags = s => String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
function parseBsh(json) {
  const p = json && (json.properties || json);
  if (!p || !Array.isArray(p.high_water_low_water)) return null;
  const e = [];
  for (const x of p.high_water_low_water) {
    if (!x || typeof x !== "object") continue;
    const t = parseTs(x.event_timestamp);
    const k = x.event === "HW" ? "H" : x.event === "NW" ? "N" : null;
    if (isNaN(t) || !k) continue;
    const tp = numOrNull(x.tidal_prediction_value != null ? x.tidal_prediction_value : x.tidal_prediction && x.tidal_prediction.value);
    const fc = numOrNull(x.forecast_value != null ? x.forecast_value : x.forecast && x.forecast.value);
    const unc = numOrNull(x.forecast_uncertainty != null ? x.forecast_uncertainty : x.forecast && x.forecast.uncertainty);
    e.push([Math.round(t / MIN), k, tp, fc, unc]);
  }
  e.sort((a, b) => a[0] - b[0]);
  const skn = numOrNull(p.chartdatum_relative_to_gaugezero);
  if (skn == null || !e.length) return null;
  const txt = p.forecast_text && (p.forecast_text.de || p.forecast_text);
  const ft = parseTs(p.forecast_timestamp);
  let sh = null;
  if (Array.isArray(p.curve) && p.curve.length > 100) {
    // Die Kurvenform ist Beiwerk: scheitert sie an einer lückenhaften Kurve, bleiben die Scheitel trotzdem nutzbar
    try {
      const curve = [];
      for (const c of p.curve) { if (!c) continue; const t = parseTs(c.timestamp), v = numOrNull(c.tidal_prediction); if (!isNaN(t) && v != null) curve.push({t, v}); }
      curve.sort((a, b) => a.t - b.t);
      sh = deriveShape(curve, e.filter(x => x[2] != null).map(x => ({t:x[0] * MIN, h:x[2], k:x[1]})));
    } catch (err) { sh = null; }
  }
  return {skn, mhw:numOrNull(p.mean_high_water), mnw:numOrNull(p.mean_low_water), ft:isNaN(ft) ? null : ft, text:typeof txt === "string" ? stripTags(txt) : "", e, sh};
}
// Ersatzweg: Lässt der BSH-Server den Abruf aus dem Browser nicht zu, liest die App die Datei, die ein Job im
// GitHub-Repository der App regelmäßig aus der BSH-Schnittstelle füllt (gleiche Felder wie parseBsh, je Pegel mit Abrufzeit at).
const MIRROR_URL = "https://raw.githubusercontent.com/c8p6dsc7vt-web/Tidenfenster/daten/bsh.json";
function mirrorPick(json, gid) {
  const x = json && json.v === 1 && json.g && typeof json.g === "object" ? json.g[gid] : null;
  if (!x || typeof x !== "object" || !Array.isArray(x.e) || !(x.at > 0)) return null;
  const e = x.e.filter(r => Array.isArray(r) && typeof r[0] === "number" && isFinite(r[0]) && (r[1] === "H" || r[1] === "N")).map(r => [r[0], r[1], numOrNull(r[2]), numOrNull(r[3]), numOrNull(r[4])]);
  const skn = numOrNull(x.skn);
  if (e.length < 2 || skn == null) return null;
  const okTab = t => Array.isArray(t) && t.length === SHN + 1 && t.every(v => typeof v === "number" && isFinite(v));
  return {skn, mhw:numOrNull(x.mhw), mnw:numOrNull(x.mnw), ft:x.ft > 0 ? x.ft : null, text:typeof x.text === "string" ? x.text : "", e, sh:x.sh && okTab(x.sh.R) && okTab(x.sh.F) ? x.sh : null, at:x.at};
}
// Neue Antwort mit dem Zwischenspeicher verbinden: ältere Scheitel bleiben einige Tage erhalten
function mergeApi(old, neu, now) {
  const first = neu.e[0][0], keepFrom = now / MIN - 4 * 1440;
  const prev = old && Array.isArray(old.e) ? old.e.filter(x => x[0] < first - 120 && x[0] >= keepFrom) : [];
  return Object.assign({}, neu, {e:prev.concat(neu.e), at:now, sh:neu.sh || (old && old.sh) || null});
}

// ---------- PEGELONLINE (WSV), Rohdaten ----------
const poUrl = (uuid, q) => "https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/" + uuid + "/W/measurements.json?" + q;
function parsePo(arr) {
  const out = [];
  if (!Array.isArray(arr)) return out;
  for (const x of arr) { const t = parseTs(x && x.timestamp), v = numOrNull(x && x.value); if (!isNaN(t) && v != null) out.push({t, v}); }
  out.sort((a, b) => a.t - b.t);
  return out;
}
function nearest(series, t, tol) {
  let best = null, bd = Infinity;
  for (const p of series) { const d = Math.abs(p.t - t); if (d < bd) { bd = d; best = p; } }
  return best && bd <= tol ? best : null;
}
const poPlausible = (v, c) => c.mhwP == null || (v > c.mnwP - 300 && v < c.mhwP + 450);
// Auswertung einer Messreihe (cm über Pegelnull)
function liveState(series, c, now) {
  if (!series || !series.length || c.skn == null) return null;
  const good = series.filter(p => poPlausible(p.v, c));
  const last = series[series.length - 1];
  if (!poPlausible(last.v, c)) return {bad:true, t:last.t, v:last.v, age:now - last.t};
  const o = {t:last.t, v:last.v, lvl:(last.v - c.skn) / 100, age:now - last.t, bad:false, trend:null};
  const before = nearest(good, last.t - 30 * MIN, 4 * MIN);
  if (before) o.trend = (last.v - before.v) * 2; // cm je Stunde
  o.fresh = o.age <= 20 * MIN && o.age > -5 * MIN;
  return o;
}

// Messreihe glätten (5-Minuten-Raster) und ihre Hoch- und Niedrigwasser finden
function extremesOf(series, c) {
  const raw = series.filter(p => poPlausible(p.v, c)), sm = [];
  for (let i = 0; i < raw.length; i += 5) {
    let sum = 0, n = 0;
    for (let j = Math.max(0, i - 7); j <= Math.min(raw.length - 1, i + 7); j++) if (Math.abs(raw[j].t - raw[i].t) <= 8 * MIN) { sum += raw[j].v; n++; }
    sm.push({t:raw[i].t, v:sum / n});
  }
  const ex = [], W = 36;
  for (let i = W; i < sm.length - W; i++) {
    if (sm[i + W].t - sm[i - W].t > 7 * HOUR) continue;
    let mx = true, mn = true;
    for (let j = i - W; j <= i + W && (mx || mn); j++) { if (sm[j].v > sm[i].v) mx = false; if (sm[j].v < sm[i].v) mn = false; }
    if (mx && (!ex.length || ex[ex.length - 1].k !== "H")) ex.push({t:sm[i].t, h:sm[i].v, k:"H"});
    else if (mn && (!ex.length || ex[ex.length - 1].k !== "N")) ex.push({t:sm[i].t, h:sm[i].v, k:"N"});
  }
  return {curve:sm, ex};
}
function shapeFromSeries(series, c) { const x = extremesOf(series, c); return deriveShape(x.curve, x.ex); }

// ---------- Übernahme aus Version 1.x ----------
function migrateV1(old, oldTides, oldRaw, oldCalib, today) {
  const notes = [];
  const gid = OLD_GAUGE[old && old.pegel] || DEFAULT_GAUGE;
  const mode = old && old.mode ? old.mode : old && old.dry === false ? "skn" : "dry";
  const name = (old && old.spotName || "Wattenhoch").trim() || "Wattenhoch";
  const conv = list => (list || []).map(o => ({ts:null, level:String(o.pegel), depth:String(o.depth), disp:"", src:"man", note:o.note || ""})).filter(p => isFinite(peilSill(p)));
  const spots = [{id:"s1", name, gauge:gid, mode, val:String(old && old.spotVal != null ? old.spotVal : "0.8"), lag:"0", note:"", peil:[]}];
  const calib = oldCalib && typeof oldCalib === "object" ? oldCalib : {};
  let n = 1;
  for (const key of Object.keys(calib)) {
    const list = conv(calib[key]);
    if (!list.length) continue;
    if (key === name.toLowerCase()) spots[0].peil = list;
    else { const st = peilStats(list); spots.push({id:"s" + (++n), name:key.charAt(0).toUpperCase() + key.slice(1), gauge:gid, mode:"dry", val:st.mean.toFixed(2), lag:"0", note:"", peil:list}); }
  }
  const S = {v:2, boat:{draft:String(old && old.draft || "1.25"), margin:String(old && old.margin || "0.5"), echo:""}, spots, cur:"s1", date:today, theme:"auto", tab:"fenster", liveGauge:null, edit:null};
  const T = {man:{}, raw:{}, ovr:{}};
  const tides = oldTides && typeof oldTides === "object" ? oldTides : {};
  for (const pn of Object.keys(tides)) {
    const id = OLD_GAUGE[pn];
    if (!id || !tides[pn] || typeof tides[pn] !== "object") continue;
    T.man[id] = Object.assign(T.man[id] || {}, tides[pn]);
    if (oldRaw && typeof oldRaw[pn] === "string") T.raw[id] = oldRaw[pn];
  }
  // zuletzt bearbeitete Scheitel sichern (nicht die Beispielwerte der alten Version)
  const rows = old && Array.isArray(old.rows) ? old.rows.filter(r => r && /^\d{1,2}:\d{2}$/.test(r.time || "")) : [];
  const demo = rows.length === 3 && rows.map(r => r.time + r.height).join("|") === "04:300.6|10:454.3|17:000.6";
  if (rows.length >= 2 && !demo && validDate(old.date) && !(T.man[gid] && T.man[gid][old.date])) {
    T.man[gid] = T.man[gid] || {};
    T.man[gid][old.date] = rows.map(r => ({type:r.type === "HW" ? "HW" : "NW", time:pad(+r.time.split(":")[0]) + ":" + r.time.split(":")[1], height:String(r.height == null ? "" : r.height)}));
    T.ovr[gid] = T.ovr[gid] || {};
    T.ovr[gid][old.date] = true;
  }
  if (old && old.pegel && GI[gid] && GI[gid].name !== old.pegel) notes.push("Der Pegel „" + old.pegel + "“ heißt jetzt „" + GI[gid].name + "“" + (GI[gid].man ? " und hat beim BSH keine Höhenvorausberechnung – dafür gibt es keine automatischen Daten." : "."));
  if (old && (num(old.surgeHW) || num(old.surgeNW))) notes.push("Der bisher eingetragene Windstau wurde nicht übernommen. Er gilt jetzt je Tag und wird bei BSH-Vorhersage automatisch gesetzt.");
  if (mode === "mhw") notes.push("Die Stelle rechnet mit „Tiefe bei MThw“. Das mittlere Hochwasser stammt jetzt vom BSH (bisher Schätzwerte) – bitte das Ergebnis prüfen.");
  return {S, T, notes};
}
/* ================= ENDE KERN ================= */


// ===== Datenabruf für den Ersatzweg – läuft als Job bei GitHub, nicht in der App =====
// Aufruf: node job/bsh-holen.js <Zieldatei> [bisherige Datei]
const fs = require("fs"), path = require("path");
const UA = "Tidenfenster-Datenabruf (+https://github.com/" + (process.env.GITHUB_REPOSITORY || "c8p6dsc7vt-web/Tidenfenster") + ")";
const BASE = process.env.BSH_BASE || "";   // nur für Prüfläufe gegen einen nachgestellten Server
const urlOf = api => BASE ? bshUrl(api).replace("https://gdi.bsh.de", BASE) : bshUrl(api);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function holen(url, ms) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, {signal:ctl.signal, headers:{"accept":"application/geo+json, application/json", "user-agent":UA}});
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } finally { clearTimeout(to); }
}
async function einPegel(g) {
  let last;
  for (let i = 0; i < 3; i++) {
    try { const p = parseBsh(await holen(urlOf(g.api), 25000)); if (!p) throw new Error("Antwort ohne Gezeiten"); return p; }
    catch (e) { last = e; if (i < 2) await sleep(BASE ? 50 : 1500 * (i + 1)); }
  }
  throw last;
}
const rund = t => t.map(v => Math.round(v * 10000) / 10000);
async function main() {
  const out = process.argv[2], altPath = process.argv[3];
  if (!out) { console.error("Zieldatei fehlt"); process.exit(2); }
  let alt = null;
  try { if (altPath) alt = JSON.parse(fs.readFileSync(altPath, "utf8")); } catch (e) { alt = null; }
  const start = Date.now(), g = {}, err = {}, list = GAUGES.filter(x => x.api);
  let i = 0, ok = 0, kept = 0;
  await Promise.all(Array.from({length:4}, async () => {
    while (i < list.length) {
      const x = list[i++];
      try {
        const p = await einPegel(x);
        if (p.sh) p.sh = {R:rund(p.sh.R), F:rund(p.sh.F), n:p.sh.n};
        g[x.id] = Object.assign(p, {at:Date.now()}); ok++;
      } catch (e) {
        err[x.id] = String(e && e.name === "AbortError" ? "Zeitüberschreitung" : (e && e.message) || e).slice(0, 80);
        const old = mirrorPick(alt, x.id);
        if (old && start - old.at < 3 * 24 * HOUR) { g[x.id] = old; kept++; }
      }
    }
  }));
  console.log(ok + " von " + list.length + " Pegeln geholt" + (kept ? ", " + kept + " aus dem bisherigen Stand übernommen" : "") + ".");
  for (const k of Object.keys(err)) console.log("  " + k + " " + GI[k].name + ": " + err[k]);
  if (!ok) { console.error("Kein Pegel abrufbar – der bisherige Stand bleibt stehen."); process.exit(1); }
  const data = {v:1, at:start, quelle:"Bundesamt für Seeschifffahrt und Hydrographie (BSH), Water Level Forecast API, CC BY 4.0 – verdichtet auf Scheitel (Minuten seit 1970, Höhen in cm über Pegelnull) und Kurvenform", g, err};
  fs.mkdirSync(path.dirname(path.resolve(out)), {recursive:true});
  fs.writeFileSync(out, JSON.stringify(data));
  fs.writeFileSync(path.join(path.dirname(path.resolve(out)), "LIESMICH.txt"), "Gezeitenvorausberechnungen und Wasserstandsvorhersagen für die App Tidenfenster.\n\nQuelle: Bundesamt für Seeschifffahrt und Hydrographie (BSH), Water Level Forecast API\nhttps://gdi.bsh.de/ldproxy/rest/services/WaterLevelForecast\nLizenz: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/legalcode.de\n\nDie Daten sind verdichtet: je Pegel die Hoch- und Niedrigwasser mit vorausberechneter und vorhergesagter Höhe sowie die daraus abgeleitete Kurvenform. Diese Datei und bsh.json werden von einem Job automatisch überschrieben. Keine Gewähr.\n");
}
main().catch(e => { console.error(e); process.exit(1); });
