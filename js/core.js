/* Ti propongo una preposizione — lettura dei contenuti e disegno delle pagine */
window.UNITS = []; window.PAGES = [];
function U(m, t) { UNITS.push(Object.assign(m, { src: t.trim() })); }
function P(m, t) { PAGES.push(Object.assign(m, { src: t.trim() })); }
const PARTS = [
  { n: 1, it: 'Le parole piccole', ru: 'Девять простых предлогов', roman: 'I' },
  { n: 2, it: 'Il matrimonio', ru: 'Предлоги с артиклем, время, место', roman: 'II' },
  { n: 3, it: 'Le abitudini del cuore', ru: 'Какие предлоги любят глаголы', roman: 'III' },
  { n: 4, it: 'Di tutto cuore', ru: 'Высший пилотаж и письмо', roman: 'IV' }
];
const Core = (() => {
  const FAM = {
    di: 'di d’ del dello dell’ della dei degli delle', a: 'a ad al allo all’ alla ai agli alle',
    da: 'da d’ora dal dallo dall’ dalla dai dagli dalle', in: 'in nel nello nell’ nella nei negli nelle',
    con: 'con col', su: 'su sul sullo sull’ sulla sui sugli sulle', per: 'per', tra: 'tra fra'
  };
  const MAP = {}; for (const k in FAM) FAM[k].split(' ').forEach(w => MAP[w] = k);
  const fam = w => MAP[w.toLowerCase().split(' ')[0].replace(/^(d’|all’|dell’|dall’|nell’|sull’).+/, '$1')] || 'x';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inl = s => esc(s)
    .replace(/\[([^\]]+)\]/g, (_, w) => `<b class="p p-${fam(w)}">${w}</b>`)
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<i lang="it">$1</i>')
    .replace(/✗/g, '<span class="no">✗</span>');
  const plain = s => s.replace(/[\[\]*~]/g, '');
  const split = (l, sep = ' = ') => { const i = l.indexOf(sep); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + sep.length).trim()]; };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const shuffle = (a, seed) => { a = a.slice(); let h = hash(seed); for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const KIND = { pick: 'Выбор', fill: 'Впиши', table: 'Таблица', fix: 'Исправь', match: 'Пары', order: 'Порядок слов', sort: 'Две группы', tr: 'Перевод', free: 'Письмо' };

  /* ---- blocchi ---- */
  function parse(src) {
    const L = src.split('\n'), out = []; let i = 0;
    const take = () => { const r = []; while (i < L.length && L[i].trim()) r.push(L[i++].trim()); return r; };
    while (i < L.length) {
      const l = L[i].trim();
      if (!l) { i++; continue; }
      if (l.startsWith('@')) {
        const m = l.match(/^@(\w+) ?(.*)$/); i++;
        if (m[1] === 'img' || m[1] === 'lettera' || m[1] === 'letter') out.push({ t: m[1], arg: m[2] });
        else out.push({ t: m[1], arg: m[2], lines: take() });
      } else if (l.startsWith('#')) { const m = l.match(/^(#+) (.*)$/); out.push({ t: 'h', n: m[1].length, s: m[2] }); i++; }
      else if (l.startsWith('|')) out.push({ t: 'table', rows: take().filter(r => !/^\|[-|]+\|$/.test(r)).map(r => r.slice(1, -1).split('|').map(c => c.trim())) });
      else if (l.startsWith('- ')) { const r = []; while (i < L.length && L[i].startsWith('- ')) r.push(L[i++].slice(2)); out.push({ t: 'ul', r }); }
      else if (/^\d+\. /.test(l)) { const r = []; while (i < L.length && /^\d+\. /.test(L[i])) r.push(L[i++].replace(/^\d+\. /, '')); out.push({ t: 'ol', r }); }
      else if (/^>[*!v] /.test(l)) { out.push({ t: 'note', k: l[1], s: l.slice(3) }); i++; }
      else { out.push({ t: 'p', s: l }); i++; }
    }
    return out;
  }
  function exData(b) {
    const [kind, title, instr] = b.arg.split('|');
    return { kind, title: title || '', instr: instr || '', lines: b.lines };
  }
  const say = t => `<button class="say" type="button" data-say="${esc(plain(t).replace(/^[^:]{2,20}: /, ''))}" aria-label="Послушать"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5z"/></svg></button>`;
  const pair = (l, spk) => {
    let [it, ru] = split(l), who = '';
    if (spk) { const m = it.match(/^([^:]{2,22}): (.*)$/); if (m) { who = `<span class="who">${m[1]}</span>`; it = m[2]; } }
    return `<div class="line">${who}<p class="it" lang="it">${inl(it)}${say(it)}</p><p class="ru">${inl(ru)}</p></div>`;
  };

  /* ---- esercizi ---- */
  const GAP = /\{([^}]+)\}/g;
  function exercise(e, key, n, print) {
    let body = '';
    const wrapItems = f => '<ol class="items">' + e.lines.map((l, i) => `<li>${f(l, i)}</li>`).join('') + '</ol>';
    const pickGap = (opts, id) => {
      const ok = opts[0], sh = shuffle(opts, id);
      return print ? `<span class="pr-opts">(${sh.map(esc).join(' / ')})</span>`
        : `<span class="pick" data-id="${id}" data-ok="${esc(ok)}" role="group">${sh.map(o => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</span>`;
    };
    const gaps = (l, i, f) => { let j = 0; const parts = []; let last = 0; l.replace(GAP, (m, g, at) => { parts.push(inl(l.slice(last, at))); parts.push(f(g, `${key}-${i}-${j++}`)); last = at + m.length; }); parts.push(inl(l.slice(last))); return parts.join(''); };
    if (e.kind === 'pick') body = wrapItems((l, i) => gaps(l, i, (g, id) => pickGap(g.split('|'), id)));
    else if (e.kind === 'sort') {
      const g = e.lines.map(l => split(l)), names = g.map(x => x[0]);
      const all = shuffle(g.flatMap(([k, v]) => v.split(';').map(w => [w.trim(), k])), key);
      body = '<ol class="items sort">' + all.map(([w, k], i) => `<li><i lang="it">${w}</i> ${pickGap([k, ...names.filter(x => x !== k)].map(s => s), key + '-' + i)}</li>`).join('') + '</ol>';
    }
    else if (['fill', 'fix', 'table'].includes(e.kind)) {
      body = wrapItems((l, i) => gaps(l, i, (g, id) => {
        const w = Math.max(...g.split('/').map(s => s.length));
        return print ? `<span class="blank" style="width:${Math.max(3.2, w * .8)}em"></span>` : `<input class="gap" data-id="${id}" data-a="${esc(g)}" style="width:${Math.max(3, w + 1.8)}ch" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Пропуск ${i + 1}">`;
      }));
      if (!print) body += '<div class="acts"><button class="btn check" type="button">Проверить</button><button class="link reveal" type="button">Показать ответы</button></div>';
    }
    else if (e.kind === 'match') {
      const ps = e.lines.map(l => split(l)), R = shuffle(ps.map((p, i) => [p[1], i]), key + 'r');
      const lett = 'абвгдежзик';
      body = print ? `<div class="pr-match"><ol>${ps.map(p => `<li>${inl(p[0])}</li>`).join('')}</ol><ul>${R.map((r, i) => `<li>${lett[i]}) ${inl(r[0])}</li>`).join('')}</ul></div>`
        : `<div class="match"><div>${ps.map((p, i) => `<button type="button" data-l="${i}">${inl(p[0])}</button>`).join('')}</div><div>${R.map(r => `<button type="button" data-r="${r[1]}">${inl(r[0])}</button>`).join('')}</div></div>`;
    }
    else if (e.kind === 'order') body = wrapItems((l, i) => {
      const [ru, itAll] = split(l, ' => '), it = itAll.split(' // ')[0], w = it.split(' '); let s = shuffle(w.map((x, k) => [x, k]), key + i + 'o');
      if (s.map(x => x[0]).join(' ') === it) s.reverse();
      return `<p class="ru-q">${inl(ru)}</p>` + (print ? `<p class="pr-words">${s.map(x => esc(x[0])).join(' · ')}</p><span class="rule"></span>`
        : `<div class="order" data-it="${esc(itAll)}"><div class="slot" aria-live="polite"></div><div class="bank">${s.map(x => `<button type="button">${esc(x[0])}</button>`).join('')}</div></div>`);
    });
    else if (e.kind === 'tr') body = wrapItems(l => { const [ru, it] = split(l, ' => '); return `<p class="ru-q">${inl(ru)}</p>` + (print ? '<span class="rule"></span>' : `<input class="long" aria-label="Твой перевод" autocapitalize="off" autocorrect="off" spellcheck="false"><details><summary>Сравнить с ответом</summary><p lang="it" class="model">${inl(it)}</p></details>`); });
    else if (e.kind === 'free') body = print ? '<span class="rule"></span>'.repeat(4) : `<textarea rows="5" data-free="${key}" aria-label="Твой текст" placeholder="Scrivi qui…"></textarea><details><summary>Посмотреть пример</summary><p lang="it" class="model">${inl(e.lines.join(' '))}</p></details>`;
    return `<section class="ex ex-${e.kind}" data-key="${key}" id="ex-${key}"><header><span class="ex-n">${n}</span><div><h3>${inl(e.title)}</h3>${e.instr ? `<p>${inl(e.instr)}</p>` : ''}</div><span class="ex-k">${KIND[e.kind]}</span></header>${body}<p class="res" role="status"></p></section>`;
  }
  function keyOf(e, key) {
    const g = l => [...l.matchAll(GAP)].map(m => m[1]);
    const num = f => e.lines.map((l, i) => `<span><b>${i + 1}.</b> ${f(l)}</span>`).join(' ');
    if (e.kind === 'pick') return num(l => g(l).map(x => esc(x.split('|')[0])).join(', '));
    if (['fill', 'fix', 'table'].includes(e.kind)) return num(l => g(l).map(x => esc(x.replace(/\//g, ' / '))).join(', '));
    if (e.kind === 'order' || e.kind === 'tr') return num(l => inl(split(l, ' => ')[1].replace(' // ', '. / ')) + (e.kind === 'order' ? '.' : ''));
    if (e.kind === 'match') { const R = shuffle(e.lines.map((l, i) => [split(l)[1], i]), key + 'r'); return e.lines.map((l, i) => `<span><b>${i + 1}</b>${'абвгдежзик'[R.findIndex(r => r[1] === i)]}</span>`).join(' '); }
    if (e.kind === 'sort') return e.lines.map(l => { const [a, b] = split(l); return `<span><b>${a}:</b> ${b.replace(/;/g, ',')}</span>`; }).join(' ');
    return '';
  }

  function letterOf(u) { const b = parse(u.src).find(x => x.t === 'lettera'); return b ? split(b.arg) : null; }
  function letterHTML(done, all) {
    const rows = UNITS.map(u => ({ u, l: letterOf(u) })).filter(x => x.l);
    return `<div class="letter"><p class="salut" lang="it">Venezia, a mezzanotte</p>` + rows.map(({ u, l }) => (all || done(u.n))
      ? `<div class="lr"><p lang="it">${inl(l[0])}</p><p class="ru">${inl(l[1])}</p></div>`
      : `<a class="lr lock" href="#/u/${u.n}"><span lang="it">${plain(l[0]).replace(/[^\s,.;:!?…«»]/g, '·')}</span><small>урок ${u.n}</small></a>`).join('') + `<p class="sign" lang="it">Il tuo Roberto</p></div>`;
  }

  function render(o, prefix, opt = {}) {
    let n = 0, html = '';
    for (const b of parse(o.src)) {
      if (b.t === 'h') html += `<h${b.n}>${inl(b.s)}</h${b.n}>`;
      else if (b.t === 'p') html += `<p>${inl(b.s)}</p>`;
      else if (b.t === 'ul' || b.t === 'ol') html += `<${b.t}>${b.r.map(x => `<li>${inl(x)}</li>`).join('')}</${b.t}>`;
      else if (b.t === 'note') html += `<aside class="note n-${{ '*': 'key', '!': 'warn', v: 'ru' }[b.k]}"><b class="nl">${{ '*': 'Главное', '!': 'Осторожно', v: 'Мост к русскому' }[b.k]}</b><p>${inl(b.s)}</p></aside>`;
      else if (b.t === 'table') {
        const h = b.rows[0], hd = h.some(c => c), w = h.length;
        html += `<div class="tw c${w}"><table>${hd ? `<thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.rows.slice(1).map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      else if (b.t === 'img') { const [f, cap, cls] = b.arg.split('|'), [it, ru] = split(cap); html += `<figure class="fig ${cls || ''}"><img src="img/${f}" alt="${esc(plain(it))}" loading="${opt.print ? 'eager' : 'lazy'}"><figcaption><span lang="it">${inl(it)}</span><small>${inl(ru)}</small></figcaption></figure>`; }
      else if (b.t === 'dlg') html += `<section class="dlg"><header><h2 lang="it">${inl(b.arg)}</h2>${opt.print ? '' : '<button class="link tgl" type="button">Скрыть перевод</button>'}</header>${b.lines.map(l => pair(l, 1)).join('')}</section>`;
      else if (b.t === 'read') html += `<section class="dlg read"><header><h2 lang="it">${inl(b.arg)}</h2>${opt.print ? '' : '<button class="link tgl" type="button">Скрыть перевод</button>'}</header>${b.lines.map(l => pair(l)).join('')}</section>`;
      else if (b.t === 'eg') html += `<div class="eg">${b.lines.map(l => pair(l)).join('')}</div>`;
      else if (b.t === 'cast') html += `<div class="cast">${b.lines.map(l => { const [f, nm, it, ru] = l.split('|'); return `<article><img src="img/${f}" alt="${nm}"><div><h3 lang="it">${nm}</h3><p lang="it">${inl(it)}</p><p class="ru">${inl(ru)}</p></div></article>`; }).join('')}</div>`;
      else if (b.t === 'letter') html += letterHTML(null, true);
      else if (b.t === 'lettera') { const [it, ru] = split(b.arg); html += `<section class="riga"><h2 lang="it">La lettera di Roberto</h2><p class="it" lang="it">${inl(it)}</p><p class="ru">${inl(ru)}</p></section>`; }
      else if (b.t === 'ex') { n++; if (n === 1 && !o.final) html += `<h2 class="ex-title"><span lang="it">Esercizi</span></h2>`; html += exercise(exData(b), `${prefix}-${n}`, n, opt.print); }
    }
    return html;
  }
  const exercises = o => parse(o.src).filter(b => b.t === 'ex').map(exData);
  return { render, parse, exercises, keyOf, inl, plain, esc, fam, letterHTML, letterOf, split };
})();
