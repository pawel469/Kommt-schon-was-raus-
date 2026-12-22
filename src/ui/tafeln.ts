// Inhalte der Tafeln als HTML-Text. Reine Anzeige: liest die Welt, ändert nichts. Knöpfe tragen data-a="was:mehr".
import { AUSLAGER, BERUFE, GEB, NAHRUNG, RUBRIKEN, W, WAREN, WARENNAME, WERKZEUGE, WUNDER, def, istSoldat } from '../sim/daten.ts';
import type { Beruf, Rubrik, Typ, Ware } from '../sim/daten.ts';
import { HOEFE, HOFBRETT, RANGNAME, SCHWELLE, ausbauKosten, hofPlatz, wohnteile, wohnwert } from '../sim/viertel.ts';
import { GUT, LEUTE, SCHLECHT, STADTHAEUSER, STUFEN, dorfVon, lagerPlatz } from '../sim/dorf.ts';
import { FUNDE, TREUE, lebende, unterwegsZu } from '../sim/wildnis.ts';
import type { Ort } from '../sim/wildnis.ts';
import type { Gebaeude } from '../sim/typen.ts';
import type { Welt } from '../sim/welt.ts';
import { BAUZEIT } from '../sim/wirtschaft.ts';
import { HALTEN, MEILENSTEINE, ZIELE, fortschritt, malVon, zielVon } from '../sim/ziele.ts';
import type { Teil } from '../sim/ziele.ts';
import { aufgabenStand, kapitelVon } from '../sim/feldzug.ts';
import { stammNr, stammVon } from '../sim/staemme.ts';
import { GELEIT, gesucht, kaufKurs, kuestenStueck, neueFelder, strassenPreis, strassenVerlauf, tausch, verkaufsKurs } from '../sim/handel.ts';
import { ANBAU, gueteName, gueteUm } from '../sim/acker.ts';
import { bild } from './bildchen.ts';

const RUHIG = ['Winterruhe', 'Niemand verwundet', 'Pausiert', 'Kein Werkzeug gebraucht', 'Der Wettergeist ist satt'];
const n0 = (v: number | undefined): number => v ?? 0;
export const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const zeile = (bi: string, t: string, rest: string): string => `<div class="zeile">${bi}<span>${t}</span>${rest}</div>`;

export function kopfWaren(w: Welt, ich: number): string {
  const s = w.zaehleWaren(ich), l = w.zaehleLeute(ich);
  const nahr = NAHRUNG.reduce((a, q) => a + s[W[q]]!, 0), so = n0(l.schwert) + n0(l.bogen) + n0(l.hauptmann);
  const f = (b: string, v: number, t: string, knapp = -1): string => `<span title="${t}" class="${v <= knapp ? 'knapp' : ''}">${bild(b)}${v}</span>`;
  return f('w:brett', s[W.brett]!, 'Bretter', 3) + f('w:stein', s[W.stein]!, 'Steine', 3) + f('w:brot', nahr, 'Nahrung für Bergleute') + f('w:kohle', s[W.kohle]!, 'Kohle')
    + f('w:eisen', s[W.eisen]!, 'Eisen') + f('w:gold', s[W.gold]!, 'Gold') + f('f:traeger', l.frei, 'Freie Träger', 1) + f('f:schwert', so, 'Soldaten');
}

export function bauen(w: Welt, ich: number, rubrik: Rubrik, rat: Typ | ''): string {
  const s = w.zaehleWaren(ich);
  let h = `<div class="reiter">${RUBRIKEN.map((r) => `<button data-a="rubrik:${r.id}" class="${r.id === rubrik ? 'an' : ''}">${r.name}</button>`).join('')}</div><div class="strasse"><button data-a="strasse:0">${bild('w:stein')}Straße bauen</button><button data-a="strasse:1">Straße entfernen</button><button data-a="viertel:0">${bild('g:hausklein')}Wohnviertel malen</button><button data-a="viertel:1">Viertel löschen</button></div><div class="bauten">`;
  for (const t of Object.keys(GEB) as Typ[]) {
    const d = def(t);
    if (d.rubrik !== rubrik || t === 'burg' || (d.art === 'mal' && zielVon(w) !== 'grenzmal') || (d.nur !== undefined && d.nur !== stammNr(w.voelker[ich]!))) continue;
    h += `<button data-a="bau:${t}" class="${t === rat ? 'rat' : ''}" title="${esc(d.text)}">${bild('g:' + t)}<span>${d.name}</span><span class="preis"><b class="${s[W.brett]! < d.brett ? 'fehlt' : ''}">${bild('w:brett')}${d.brett}</b><b class="${s[W.stein]! < d.stein ? 'fehlt' : ''}">${bild('w:stein')}${d.stein}</b></span></button>`;
  }
  return h + '</div>';
}

function kette(d: ReturnType<typeof def>): string {
  const t = (o: Partial<Record<Ware, number>>): string => Object.entries(o).map(([k, m]) => `<span>${m! > 1 ? m + '×' : ''}${bild('w:' + k)}</span>`).join('');
  if (d.art === 'mine') return `<div class="fluss"><span>${bild('w:' + d.liebling)}</span>→ ${t(d.aus!)}</div>`;
  if (!d.aus && !Object.keys(d.ein ?? {}).length) return '';
  return `<div class="fluss">${d.ein ? t(d.ein) + '→' : ''} ${d.aus ? t(d.aus) : ''}</div>`;
}

export interface Marktwahl { offen: '' | 'gib' | 'nimm'; gib: number; nimm: number; behalte: number }
const kurs = (p: number, gut: boolean): string => `<b class="${p === 100 ? '' : gut ? 'gutt' : 'warn'}">${p} %</b>`;
function markt(w: Welt, ich: number, h: Marktwahl, g: Gebaeude): string {
  const s = w.zaehleWaren(ich), feld = (art: 'gib' | 'nimm', t: string): string => `<button data-a="hwahl:${art}" class="${h.offen === art ? 'an' : ''}">${h[art] >= 0 ? bild('w:' + WAREN[h[art]]) : ''}<span>${t}<b>${h[art] >= 0 ? WARENNAME[WAREN[h[art]]!] : 'wählen'}</b></span></button>`;
  // Keine Sekunden anzeigen: Jede Änderung baut die Tafel neu auf, und ein Tippen ginge ins Leere
  const t = tausch(h.gib, h.nimm, w, ich), ueblich = tausch(h.gib, h.nimm), q0 = gesucht(w);
  let o = `<div class="zeile gesucht">${bild('w:' + WAREN[q0.ware])}<span><b>Gesucht: ${WARENNAME[WAREN[q0.ware]!]}</b><small>Bringt 30 % mehr, noch ${q0.rest > 600 ? `etwa ${Math.ceil(q0.rest / 600)} Minuten` : 'weniger als eine Minute'}</small></span></div><h3>Tauschauftrag</h3><div class="tausch">${feld('gib', 'Gib ab')}${feld('nimm', 'Hol dafür')}</div>`;
  if (h.offen) {
    const art = h.offen;
    o += `<div class="netz waehl">${WAREN.map((q, i) => { const r = art === 'nimm' && h.gib >= 0 ? tausch(h.gib, i, w, ich) : null; return art === 'nimm' && h.gib >= 0 && !r ? '' : `<button data-a="hware:${i}" class="${h[art] === i ? 'an' : ''}">${bild('w:' + q)}<b>${r ? `${r.gib}→${r.nimm}` : s[i]}</b>${WARENNAME[q]}</button>`; }).join('')}</div><p class="leise">${art === 'gib' ? 'Die Zahl zeigt deinen Vorrat. Wer oft dasselbe verkauft, bekommt weniger dafür.' : h.gib >= 0 ? 'Die Zahlen zeigen: so viele gibst du, so viele bekommst du.' : 'Die Zahl zeigt deinen Vorrat.'}</p>`;
  } else if (ueblich) {
    const vk = verkaufsKurs(w, ich, h.gib), kk = kaufKurs(w, ich, h.nimm);
    o += (t ? `<p>Jede Reise: ${t.gib}× ${WARENNAME[WAREN[h.gib]!]} gegen ${t.nimm}× ${WARENNAME[WAREN[h.nimm]!]}</p>` : '<p class="warn">Der Preis ist gerade zu schlecht. Der Händler wartet, bis er sich erholt.</p>')
      + `<p class="leise">Preis: ${WARENNAME[WAREN[h.gib]!]} ${kurs(vk, vk > 100)}, ${WARENNAME[WAREN[h.nimm]!]} ${kurs(kk, false)}. Nach jeder Reise wird es schlechter, mit der Zeit wieder besser.</p>` + zeile(bild('w:' + WAREN[h.gib]), 'Mindestens behalten', `<em>${h.behalte}</em><button data-a="hbehalte:-5" aria-label="weniger">−</button><button data-a="hbehalte:5" aria-label="mehr">+</button>`) + zeile(bild('f:schwert'), 'Geleitschutz', `<em>${g.geleit ?? 0}</em><button data-a="geleit:${g.id}:-1" aria-label="weniger" ${g.geleit ? '' : 'disabled'}>−</button><button data-a="geleit:${g.id}:1" aria-label="mehr" ${(g.geleit ?? 0) >= GELEIT ? 'disabled' : ''}>+</button>`)
      + '<div class="knoepfe"><button data-a="haus">Handel beenden</button></div>';
  }
  if (!h.offen) {
    const ziel = kuestenStueck(w, g), l = ziel < 0 ? null : strassenVerlauf(w, ich, w.i(g.tx, g.ty), ziel, false), neu = l ? neueFelder(w, l).length : 0;
    if (neu) o += `<div class="knoepfe"><button data-a="kueste:${g.id}">${bild('w:stein')}Straße zur Küste (${strassenPreis(neu)} Steine)</button></div>`;
  }
  const n = w.voelker[ich]!.gehandelt ?? 0;
  return o + `<p class="leise">${n ? `Dein Volk hat ${n} Handelsreise${n === 1 ? '' : 'n'} hinter sich. ` : ''}Je näher an der Küste und je besser die Straße, desto schneller ist der Händler zurück. Ohne Geleitschutz rauben feindliche Soldaten ihn aus.</p>`;
}

export function wildnis(w: Welt, ich: number, o: Ort, gewaehlt: number): string {
  if (o.art === 'fund') return `<p>${FUNDE[o.fund]!.text}</p><p>Wer hinkommt, darf es behalten. Schicke den Kundschafter oder Soldaten.</p><div class="knoepfe"><button data-a="hin:${o.id}">Kundschafter schicken</button></div>`;
  if (o.art === 'dorf') {
    let h = '<p>Hier leben Leute, die zu keinem Volk gehören.</p>';
    if (o.freund === ich) return h + `<p class="gutt">Verbündet mit dir. Alle drei Minuten schickt das Dorf ${WARENNAME[WAREN[o.kann]!]}, und das Land ringsum gehört dir.</p>`;
    if (o.freund >= 0) return h + `<p class="warn">Hält zu ${w.voelker[o.freund]!.name}.</p>`;
    const q = o.wunsch!, da = o.da[ich]!, los = unterwegsZu(w, ich, o), name = WAREN[q.w]!, vorrat = w.zaehleWaren(ich)[q.w]!;
    h += `<h3>Freundschaft ${o.treue[ich]} von ${TREUE}</h3><div class="balken"><i style="width:${Math.round(((o.treue[ich]! + da / q.n) / TREUE) * 100)}%"></i></div>`;
    h += zeile(bild('w:' + name), `Wunsch: ${q.n} ${WARENNAME[name]}`, `<em>${da} da${los ? `, ${los} unterwegs` : ''}</em>`);
    return h + `<div class="knoepfe"><button data-a="schenken:${o.id}"${vorrat ? '' : ' disabled'}>Waren schicken (du hast ${vorrat})</button></div><p class="leise">Für jeden erfüllten Wunsch gibt es Kohle und Eisen zurück. Nach drei Wünschen wird das Dorf dein Verbündeter: Acht Siedler ziehen zu dir, das Land ringsum wird deins, und du bekommst regelmäßig Waren.</p>`;
  }
  const b = o.bande!, n = lebende(o);
  let h = `<p>${o.art === 'wolf' ? `Ein Rudel mit ${n} Wölfen. Im Winter kommen sie und holen Fleisch, Schweine und Fisch.` : `${n} Räuber. Sie plündern Betriebe und Lager, die kein besetzter Turm schützt.`}</p><div class="balken"><i style="width:${Math.round((b.lp / b.max) * 100)}%"></i></div>`;
  h += `<h3>Beute im Lager</h3><div class="netz">${b.beute.filter((q) => q[1] > 0).map(([m, k]) => `<div>${bild('w:' + WAREN[m]!)}<b>${k}</b>${WARENNAME[WAREN[m]!]}</div>`).join('')}</div>`;
  return h + `<div class="knoepfe"><button data-a="jagen:${o.id}">${gewaehlt ? `Auswahl angreifen lassen (${gewaehlt})` : 'Freie Soldaten schicken'}</button></div><p class="leise">Nimm am besten ${o.art === 'wolf' ? 'fünf' : 'acht'} oder mehr Soldaten. Wer gewinnt, bekommt die ganze Beute.</p>`;
}

function ort(w: Welt, g: Gebaeude): string {
  const d = g.dorf!, n = d.stufe + 1;
  let h = `<h3>${d.name}</h3><p>${STUFEN[d.stufe]} mit ${d.leute} Einwohnern</p>`;
  if (n < 3) h += `<div class="balken"><i style="width:${Math.min(100, Math.round((d.leute / LEUTE[n]!) * 100))}%"></i></div><p class="leise">Ab ${LEUTE[n]} Einwohnern${n === 2 ? ` und ${STADTHAEUSER} stattlichen Häusern (jetzt ${d.stattlich})` : ''} wird daraus ${n === 1 ? 'ein Dorf' : 'eine Stadt'}: größerer Umkreis, mehr Lager, stärkerer Vogt${n === 2 ? ' ohne Schwäche' : ''}.</p>`;
  if (d.vogt) return h + `<h3>Vogt: ${d.vogt.name}</h3><div class="wohnen"><span class="gutt">+ ${GUT[d.vogt.gut]}</span>${d.stufe < 2 ? `<span class="warn">− ${SCHLECHT[d.vogt.schlecht]}</span>` : ''}</div><div class="knoepfe"><button data-a="vogt:${g.id}:-1">Vogt entlassen</button></div><p class="leise">Danach dauert es drei Minuten, bis sich neue Leute melden.</p>`;
  if (!d.wahl.length) return h + '<p class="leise">Das Amt ist frei. Bald melden sich neue Leute.</p>';
  return h + `<h3>Wer soll Vogt werden?</h3><div class="liste">${d.wahl.map((v, i) => `<button class="vogt" data-a="vogt:${g.id}:${i}"><span><b>${v.name}</b><small class="gutt">+ ${GUT[v.gut]}</small><small class="warn">− ${SCHLECHT[v.schlecht]}</small></span></button>`).join('')}</div>`;
}

function wohnen(w: Welt, g: Gebaeude): string {
  const r = g.rang ?? 0, teile = wohnteile(w, g), wert = wohnwert(w, g), ziel = SCHWELLE[Math.min(1, r)]!;
  let h = g.rest > 0 ? `<p>Noch ${g.rest} Siedler ziehen ein.</p>` : '';
  h += `<h3>${RANGNAME[r]} · Wohnwert ${wert} von ${ziel}</h3><div class="balken"><i style="width:${Math.min(100, Math.round((wert / ziel) * 100))}%;background:${wert >= ziel ? '#6f9a3c' : '#d9903a'}"></i></div>`;
  h += teile.length ? `<div class="wohnen">${teile.map((t) => `<span class="${t.wert > 0 ? 'gutt' : 'warn'}">${t.wert > 0 ? '+' : '−'}${Math.abs(t.wert)} ${t.name}</span>`).join('')}</div>` : '';
  const k = ausbauKosten(g);
  if (r === 2) h += `<p class="${wert >= ziel ? 'gutt' : 'warn'}">${wert >= ziel ? 'Zahlt alle drei Minuten ein Gold Steuern.' : 'Zahlt keine Steuern, bis es hier wieder schöner ist.'}</p>`;
  else if (k) h += `<p>Will schöner wohnen und wartet auf:</p><div class="fluss"><span>${bild('w:brot')}${Math.min(k.nahrung, NAHRUNG.reduce((s, n) => s + g.ein[W[n]]!, 0))}/${k.nahrung} Nahrung</span>${Object.entries(k.waren).map(([n, m]) => `<span>${bild('w:' + n)}${Math.min(m!, g.ein[W[n as Ware]]!)}/${m}</span>`).join('')}</div>`;
  else if (g.rest === 0) h += `<p class="leise">Ab Wohnwert ${ziel} bauen die Leute selbst aus: ${r ? 'dann zahlen sie Steuern' : 'dann ziehen mehr Siedler ein'}. Linde, Blumengarten, Dorfplatz, Bäume, Straße, Markt und Schrein helfen. Qualm und Gestank schaden.</p>`;
  const grund = g.hof ? '' : hofPlatz(w, g);
  h += '<h3>Hof am Haus</h3>';
  if (grund) return h + `<p class="leise">${grund}.</p>`;
  h += `<div class="reiter">${HOEFE.map((o, i) => `<button data-a="hof:${g.id}:${i}" class="${g.hof?.art === i ? 'an' : ''}">${bild('w:' + o.ware)}${o.name}</button>`).join('')}</div>`;
  return h + `<p class="leise">${g.hof ? (g.hof.fertig ? HOEFE[g.hof.art]!.text : `Wartet auf ${HOFBRETT} Bretter.`) : `Kostet ${HOFBRETT} Bretter und liefert nebenbei Fleisch, Korn oder Most.`}</p>${g.hof ? `<div class="knoepfe"><button data-a="hof:${g.id}:-1">Hof räumen</button></div>` : ''}`;
}

export function gebaeude(w: Welt, ich: number, g: Gebaeude, anz: number, wahl: Marktwahl): string {
  const d = def(g.typ), mein = g.v === ich;
  let h = `<div class="zeile" style="align-items:flex-start">${bild('g:' + g.typ, 'bild')}<span class="leise">${d.text}</span></div>`;
  if (!mein) {
    h += `<p><span class="punkt" style="background:${w.voelker[g.v]!.farbe}"></span>Gehört den ${esc(w.voelker[g.v]!.name)}</p>`;
    if (w.istWehr(g) && g.fertig) h += `<p class="leise">Schicke Soldaten hinein, um Turm und Land zu erobern. Stehen Bogenschützen im Turm, schießen sie von oben auf dich herab.</p><div class="knoepfe"><button class="haupt" data-a="angriff:${g.id}">${anz ? `Mit ${anz} Ausgewählten angreifen` : 'Mit allen Soldaten angreifen'}</button></div>`;
    return h;
  }
  if (!g.fertig) {
    const p = g.eben < 1 ? g.eben * 0.15 : 0.15 + 0.85 * (g.fort / ((d.brett + d.stein) * BAUZEIT));
    const fb = d.brett - g.verbautB - g.ein[W.brett]!, fs = d.stein - g.verbautS - g.ein[W.stein]!;
    h += `<div class="balken"><i style="width:${Math.round(p * 100)}%"></i></div><p>${g.eben < 1 ? 'Der Boden wird geebnet' : 'Im Bau'}${fb + fs > 0 ? ` – es fehlen noch ${[fb > 0 ? fb + ' Bretter' : '', fs > 0 ? fs + ' Steine' : ''].filter(Boolean).join(' und ')}` : ''}</p>
    <div class="knoepfe"><button data-a="vorrang:${g.id}" class="${g.vorrang ? 'an' : ''}">Zuerst bauen</button><button data-a="abriss:${g.id}" class="rot">Abbrechen</button></div>`;
    return h;
  }
  h += kette(d);
  if (g.meldung) h += `<p class="warn">${esc(g.meldung)}${g.meldung === 'Wartet auf Arbeiter' && d.beruf ? ` – ${BERUFE[d.beruf].name}${BERUFE[d.beruf].werkzeug ? ` braucht: ${WARENNAME[BERUFE[d.beruf].werkzeug!]}` : ''}` : ''}</p>`;
  if (d.ziel === 'feld') {
    const q = gueteUm(w, g.ax, g.ay);
    h += `<h3>Boden: ${gueteName(q)}</h3><div class="balken"><i style="width:${q}%;background:#6f9a3c"></i></div><div class="reiter">${ANBAU.map((t, i) => `<button data-a="anbau:${g.id}:${i}" class="${(g.anbau ?? 0) === i ? 'an' : ''}">${t}</button>`).join('')}</div><p class="leise">${['Der Bauer sät Klee, sobald ein Feld ausgelaugt ist. Klee macht es wieder fruchtbar.', 'Erst etwas mehr Korn, aber der Boden wird jedes Jahr schlechter.', 'Keine Ernte, dafür erholt sich der Boden schnell.'][g.anbau ?? 0]}</p>`;
  }
  if (g.dorf) h += ort(w, g);
  else if (g.bezirk) { const o = dorfVon(w, g); if (o) h += `<p class="leise">Gehört zu ${o.name}${o.vogt ? `, Vogt: ${o.vogt.name}` : ''}.</p>`; }
  if (d.art === 'haus') h += wohnen(w, g);
  if (d.beruf && d.art !== 'kaserne' && d.art !== 'markt') h += `<div><p class="leise">Auslastung ${Math.round(g.auslastung * 100)} %</p><div class="balken"><i style="width:${Math.round(g.auslastung * 100)}%"></i></div></div>`;
  if (d.art !== 'burg' && d.art !== 'lager') {
    const da = (l: number[], max: number): string => l.map((m, i) => (m ? `<span>${bild('w:' + WAREN[i])}${m}${max ? '/' + max : ''}</span>` : '')).join('');
    const ei = da(g.ein, 0), au = da(g.aus, AUSLAGER);
    if (ei) h += `<div class="fluss"><em class="leise">Vorrat</em>${ei}</div>`;
    if (au) h += `<div class="fluss"><em class="leise">Fertig</em>${au}</div>`;
  } else {
    const ges = g.aus.reduce((a, q) => a + q, 0);
    if (d.art === 'lager') h += `<p class="leise">${ges} von ${lagerPlatz(g)} Plätzen belegt</p>`;
    h += `<div class="netz">${WAREN.map((q, i) => (g.aus[i] ? `<div>${bild('w:' + q)}<b>${g.aus[i]}</b>${WARENNAME[q]}</div>` : '')).join('')}</div>`;
  }
  if (w.istWehr(g)) {
    let s = 0, b = 0;
    for (const id of g.besatzung) { const u = w.einheiten.get(id); if (u?.beruf === 'bogen') b++; else if (u) s++; }
    const kn = (ds: number, db: number, t: string): string => `<button data-a="besatzung:${g.id}:${g.sollS + ds}:${g.sollB + db}" aria-label="${t}">${ds + db > 0 ? '+' : '−'}</button>`;
    h += `<h3>Besatzung (höchstens ${d.besatzung})</h3>` + zeile(bild('f:schwert'), 'Schwertkämpfer', `<em>${s} / ${g.sollS}</em>${kn(-1, 0, 'weniger')}${kn(1, 0, 'mehr')}`) + zeile(bild('f:bogen'), 'Bogenschützen', `<em>${b} / ${g.sollB}</em>${kn(0, -1, 'weniger')}${kn(0, 1, 'mehr')}`);
    if (!g.besatzung.length && g.typ !== 'burg') h += '<p class="warn">Noch unbesetzt: Erst mit einem Soldaten bringt der Turm Land.</p>';
  }
  if (g.typ === 'grenzmal' && w.voelker[g.v]!.haelt) h += `<p class="gutt">Sieg in ${uhr(HALTEN.grenzmal - (w.takt - w.voelker[g.v]!.haelt!))}</p><p class="leise">Halte die Türme ringsum. Geht das Land verloren, fällt auch das Grenzmal.</p>`;
  if (d.art === 'markt') h += markt(w, ich, wahl, g);
  if (g.typ === 'kaserne') h += ausbildung(w, ich);
  if (g.typ === 'waffenschmiede') h += waffen(w, ich);
  if (g.typ === 'werkzeugschmiede') h += werkzeug(w, ich);
  const k: string[] = [];
  if (d.art === 'sammeln') k.push(`<button data-a="ort:${g.id}">Arbeitsgebiet verlegen</button>`);
  if (d.beruf) k.push(`<button data-a="pause:${g.id}" class="${g.pause ? 'an' : ''}">${g.pause ? 'Weiterarbeiten' : 'Anhalten'}</button>`);
  if (g.typ !== 'burg') k.push(`<button data-a="abriss:${g.id}" class="rot">Abreißen</button>`);
  return h + `<div class="knoepfe">${k.join('')}</div>`;
}

const ausbildung = (w: Welt, ich: number): string => {
  const v = w.voelker[ich]!;
  return `<h3>Ausbildung</h3><div class="reiter">${['Rekrut', 'Geübt', 'Veteran'].map((t, i) => `<button data-a="ausbildung:${i}" class="${v.ausbildung === i ? 'an' : ''}">${t}</button>`).join('')}</div><p class="leise">Geübte kosten 1 Gold, Veteranen 2. Fehlt Gold, wird einfacher ausgebildet.</p><div class="zeile truppe">${bild('f:truppe' + stammNr(v))}<span><b>${stammVon(v).truppe.name}</b><small>So heißen deine Veteranen mit ${stammVon(v).truppe.beruf === 'bogen' ? 'Bogen' : 'Schwert'}. Sie ${stammVon(v).truppe.text}.</small></span></div>`;
};
const waffen = (w: Welt, ich: number): string => {
  const a = Math.round(w.voelker[ich]!.anteilSchwert * 100);
  return `<h3>Waffen</h3><div class="zeile">${bild('w:schwert')}<span><input type="range" min="0" max="100" step="10" value="${100 - a}" data-r="waffen" aria-label="Anteil Bögen"></span>${bild('w:bogen')}</div><p class="leise">${a} % Schwerter, ${100 - a} % Bögen</p>`;
};
const werkzeug = (w: Welt, ich: number): string => {
  const v = w.voelker[ich]!, s = w.zaehleWaren(ich);
  return `<h3>Werkzeug</h3><button data-a="auto" class="${v.auto ? 'an' : ''}">Nach Bedarf schmieden: ${v.auto ? 'an' : 'aus'}</button>` + WERKZEUGE.map((q) => zeile(bild('w:' + q), `${WARENNAME[q]} <em>${s[W[q]]}</em>`, `<em>${v.auftrag[W[q]] ? 'Auftrag ' + v.auftrag[W[q]] : ''}</em><button data-a="werkzeug:${W[q]}:-1" aria-label="weniger">−</button><button data-a="werkzeug:${W[q]}:1" aria-label="mehr">+</button>`)).join('');
};

export function leute(w: Welt, ich: number): string {
  const l = w.zaehleLeute(ich), s = w.zaehleWaren(ich);
  let h = `<p>${l.gesamt} Siedler, davon ${l.frei} freie Träger.</p>${l.frei < 2 ? '<p class="warn">Fast alle haben zu tun. Baue Häuser für mehr Siedler.</p>' : ''}<h3>Fachleute</h3>`;
  const f = (b: Beruf, knopf: string): string => zeile(bild('f:' + b), `${BERUFE[b].name} <em>${n0(l[b])}</em>`, `${knopf}<button data-a="spez:${b}:-1" aria-label="weniger">−</button><button data-a="spez:${b}:1" aria-label="mehr">+</button>`);
  h += f('bauarbeiter', '') + f('geologe', '<button data-a="sende:geologe">Schicken</button>') + f('pionier', '<button data-a="sende:pionier">Schicken</button>') + f('kundschafter', '<button data-a="sende:kundschafter">Schicken</button>');
  h += `<p class="leise">Jeder neue Bauarbeiter und Geologe braucht einen Hammer (${s[W.hammer]}), jeder Grenzgänger eine Schaufel (${s[W.schaufel]}). Geologen suchen im Gebirge Kohle, Eisen, Gold und Granit. Grenzgänger versetzen deine Grenzsteine in freies Land. Kundschafter brauchen kein Werkzeug und decken die Karte auf.</p>`;
  const rest = (Object.keys(BERUFE) as Beruf[]).filter((b) => !istSoldat(b) && !['traeger', 'bauarbeiter', 'geologe', 'pionier', 'kundschafter'].includes(b) && l[b]);
  if (rest.length) h += `<h3>Handwerker</h3><div class="netz">${rest.map((b) => `<div>${bild('f:' + b)}<b>${l[b]}</b>${BERUFE[b].name}</div>`).join('')}</div>`;
  return h;
}

export function betriebe(w: Welt, ich: number): string {
  const s = w.zaehleWaren(ich), v = w.voelker[ich]!;
  const stockt = [...w.gebaeude.values()].filter((g) => g.v === ich && g.fertig && g.meldung && !RUHIG.includes(g.meldung));
  const nach = new Map<string, Gebaeude[]>();
  for (const g of stockt) { const k = g.typ + g.meldung; const q = nach.get(k); if (q) q.push(g); else nach.set(k, [g]); }
  let h = '';
  if (nach.size) h += `<h3>Hier stockt es</h3><div class="liste">${[...nach.values()].slice(0, 7).map((l) => `<button data-a="zeig:${l[0]!.id}">${bild('g:' + l[0]!.typ)}<span>${def(l[0]!.typ).name}${l.length > 1 ? ` (${l.length})` : ''}<small>${esc(l[0]!.meldung)}</small></span></button>`).join('')}</div>`;
  h += `<h3>Alle Waren</h3><div class="netz">${WAREN.map((q, i) => `<div class="${s[i] || v.erzeugt[i] ? '' : 'leise0'}" title="bisher erzeugt: ${v.erzeugt[i]}">${bild('w:' + q)}<b>${s[i]}</b>${WARENNAME[q]}</div>`).join('')}</div>`;
  return h + werkzeug(w, ich);
}

export function heer(w: Welt, ich: number, aus: Set<number>, rahmen: boolean, touch: boolean): string {
  const l = w.zaehleLeute(ich);
  let frei = 0, sel = { schwert: 0, bogen: 0, hauptmann: 0 } as Record<string, number>, turm = 0;
  for (const u of w.einheiten.values()) if (u.v === ich && istSoldat(u.beruf)) { if (u.innen) turm++; else frei++; if (aus.has(u.id)) sel[u.beruf]!++; }
  const n = aus.size;
  let h = `<p>${frei} Soldaten im Feld, ${turm} in Türmen.</p><div class="knoepfe"><button data-a="waehle:alle">Alle</button><button data-a="waehle:schwert">${bild('f:schwert')}</button><button data-a="waehle:bogen">${bild('f:bogen')}</button><button data-a="waehle:sicht">Im Bild</button></div>`;
  if (touch) h += `<button data-a="rahmen" class="${rahmen ? 'an' : ''}">Mit dem Finger einrahmen</button>`;
  if (n) h += `<h3>Ausgewählt: ${n}</h3><div class="fluss">${Object.entries(sel).map(([k, m]) => (m ? `<span>${bild('f:' + k)}${m}</span>` : '')).join('')}</div><p class="leise">${touch ? 'Tippe' : 'Klicke mit rechts'} auf den Boden zum Marschieren oder auf einen feindlichen Turm zum Erobern.</p><div class="knoepfe"><button data-a="halt">Halt</button><button data-a="waehle:keine">Auswahl aufheben</button></div>`;
  if (!l.hauptmann) h += `<h3>Hauptmann</h3><p class="leise">Dein Hauptmann ist gefallen. Er stärkt alle Soldaten in seiner Nähe um ein Fünftel.</p><button data-a="hauptmann">Neuen Hauptmann rufen (4 Gold)</button>`;
  h += waffen(w, ich) + ausbildung(w, ich);
  return h;
}

export const uhr = (takte: number): string => { const s = Math.max(0, Math.ceil(takte / 10)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const teil = (t: Teil): string => `<div class="marke"><div class="zeile">${bild(t.bild)}<span>${t.name}</span><em>${Math.min(t.ist, 999)} / ${t.soll}</em></div><div class="balken"><i style="width:${Math.min(100, Math.round(t.ist / t.soll * 100))}%"></i></div></div>`;
export function ziel(w: Welt, ich: number): string {
  const z = zielVon(w), q = ZIELE.find((k) => k.id === z), v0 = w.voelker[ich]!, kap = kapitelVon(w);
  let h = kap ? `<p><b>${kap.titel}.</b> ${kap.auftrag}</p>${kap.frist && w.sieger < 0 ? `<p class="warn">Noch ${uhr(kap.frist.takt - w.takt)}</p>` : ''}${aufgabenStand(w).map(teil).join('')}` : `<p><b>${q!.name}.</b> ${q!.text}</p>`;
  if (z === 'endlos') {
    const da = v0.marken ?? [];
    h += `<h3>Meilensteine: ${da.length} von ${MEILENSTEINE.length}</h3>` + MEILENSTEINE.map((m) => {
      const ok = da.includes(m.id), ist = Math.min(m.soll, m.ist(w, ich));
      return `<div class="marke${ok ? ' gutt' : ''}"><div class="zeile"><span>${m.name}</span><em>${ok ? 'geschafft' : `${ist} / ${m.soll}`}</em></div>${ok ? '' : `<div class="balken"><i style="width:${Math.round(ist / m.soll * 100)}%"></i></div>`}</div>`;
    }).join('');
  }
  if (z === 'grenzmal' && !malVon(w, ich)) h += '<div class="knoepfe"><button class="haupt" data-a="bau:grenzmal">Grenzmal setzen</button></div>';
  const land = w.voelker.map(() => 0); for (let k = 0; k < w.n; k++) if (w.land[k]! >= 0) land[w.land[k]!]!++;
  for (const v of w.voelker) {
    h += `<h3><span class="punkt" style="background:${v.farbe}"></span>${esc(v.name)}${v.id === ich ? ' (du)' : ''}</h3>`;
    if (v.besiegt) { h += '<p class="leise">besiegt</p>'; continue; }
    const st = stammVon(v); h += `<p class="leise"><span class="gutt">+</span> ${st.gut} ${def(st.bau).name}. ${st.truppe.name} ${st.truppe.text}.<br><span class="warn">−</span> ${st.schlecht}</p>`;
    for (const t of fortschritt(w, v.id)) h += teil(t);
    if (v.haelt) h += `<p class="${v.id === ich ? 'gutt' : 'warn'}">Sieg in ${uhr(HALTEN[z] - (w.takt - v.haelt))}</p>`;
    h += `<p class="leise">${land[v.id]} Felder Land, ${v.gebaut} Gebäude errichtet, ${v.gefallen} Gefallene</p>`;
  }
  return h;
}

export function wetter(w: Welt, ich: number, bisWinter: string): string {
  const v = w.voelker[ich]!, schrein = [...w.gebaeude.values()].some((g) => g.v === ich && def(g.typ).art === 'schrein' && g.fertig);
  return `<p>${bisWinter}</p><p class="leise">Im Winter trägt das Eis auf Flüssen und flachen Seen. Beim Tauwetter bricht es: Wer dann draufsteht, wird schwer verletzt.</p>
  <h3>Gunst: ${Math.floor(v.gunst)} von 150</h3><div class="balken"><i style="width:${v.gunst / 1.5}%;background:var(--blau)"></i></div>${schrein ? '' : `<p class="warn">Baue einen ${stammNr(v) === 3 ? 'Steinkreis oder Wetterschrein' : 'Wetterschrein und opfere Bier'}, um Gunst zu sammeln.</p>`}
  <div class="liste">${WUNDER.map((q) => `<button data-a="wunder:${q.id}" ${v.gunst < q.gunst ? 'disabled' : ''}><span><b>${q.name}</b><br><em class="leise" style="font-style:normal">${q.text}</em></span><b>${q.gunst}</b></button>`).join('')}</div>`;
}

export function hilfe(touch: boolean): string {
  return `<div class="anl">
  <p><b>Volk.</b> Jedes der vier Völker hat Stärken, eine Schwäche und ein eigenes Gebäude. Unter „Ziel“ stehen sie zum Nachlesen.</p><p><b>Ziel.</b> Du wählst es vor der Partie: erobern, ein Grenzmal bauen, Wohlstand halten oder endlos bauen. Unter „Ziel“ siehst du, wie weit alle sind. Wer keine Festung mehr hat, ist immer besiegt.</p>
  <p><b>Feldzug.</b> Fünf Kapitel mit eigener Geschichte. Der Auftrag steht links im Bild und unter „Ziel“.</p>
  <p><b>Aufbau.</b> Du setzt Gebäude, den Rest machen deine Siedler: planieren, Bretter und Steine tragen, bauen, einziehen. Jede Ware liegt sichtbar herum und wird getragen. Sind keine Träger frei, bleibt alles liegen.</p>
  <p><b>Land.</b> Wachtürme verschieben deine Grenzsteine, sobald ein Soldat einzieht. Grenzgänger stecken kleine Stücke zusätzlich ab.</p>
  <p><b>Straßen und Handel.</b> Unter „Bauen“ legst du Straßen: Anfang zeigen, Ende zeigen. Drei Felder kosten einen Stein, Bauarbeiter pflastern sie. Auf Pflaster läuft jeder doppelt so schnell, auch der Feind. Am Marktplatz tauschst du, was du übrig hast. Gesuchte Ware bringt mehr, immer dieselbe bringt weniger. Soldaten als Geleitschutz halten Räuber fern. Ein Händler bringt es mit dem Esel zum Handelsboot an der Küste.</p>
  <p><b>Ackerbau.</b> Beim Setzen eines Kornhofs siehst du den Boden: grün ist fett, ocker ist karg. Korn laugt ihn aus. Klee und der Mist vom Schweinehof machen ihn wieder gut.</p>
  <p><b>Wohnen.</b> Mit „Wohnviertel malen“ zeigst du, wo gewohnt wird. Dort bauen die Siedler selbst, sobald Bretter und Steine übrig sind und Leute fehlen. Ist die Gegend schön, bauen sie ihr Haus aus: Dann ziehen mehr Siedler ein, und stattliche Häuser zahlen Gold. Rechts neben einem Haus ist Platz für Hühner, Beete oder Obst.</p>
  <p><b>Dörfer.</b> Eine Vogtei weit weg von der Burg gründet einen eigenen Ort mit Lager. Du wählst einen Vogt: Jeder kann etwas besonders gut und etwas schlecht. Mit genug Einwohnern wird aus dem Weiler ein Dorf und dann eine Stadt.</p>
  <p><b>Wildnis.</b> Schicke deinen Kundschafter los, er sucht nach der Ankunft selbst weiter. Draußen liegen Funde, freie Dörfer, Räuberlager und Wolfsbauten. Klicke sie an, um zu sehen, was du tun kannst. Besetzte Türme schützen deine Betriebe vor Räubern und Wölfen.</p>
  <p><b>Bergbau.</b> Schicke einen Geologen ins Gebirge. Seine Schilder zeigen Kohle (schwarz), Eisen (rot), Gold (gelb) und Granit (weiß). Bergleute wollen essen.</p>
  <p><b>Heer.</b> Eisen und Kohle werden zu Waffen, die Kaserne macht daraus Soldaten. Mit Gold werden sie besser.</p>
  <p><b>Winter.</b> Nach gut sieben Minuten friert flaches Wasser zu: neue Wege für dich und für deine Feinde. Kornfelder ruhen so lange.</p>
  <p><b>Steuerung.</b> ${touch ? 'Ein Finger schiebt die Karte, zwei Finger zoomen und drehen. Tippen wählt Gebäude und Soldaten aus. Mit ausgewählten Soldaten tippst du auf das Ziel.' : 'Karte schieben: rechte Maustaste ziehen, WASD oder Pfeiltasten. Zoomen: Mausrad. Drehen: Q und E. Linksklick wählt aus, Ziehen rahmt Soldaten ein, Rechtsklick schickt sie los. Leertaste: Pause. B: Bauen. R: Straße. V: Wohnviertel. Esc: abbrechen.'}</p></div>`;
}
