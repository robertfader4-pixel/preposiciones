/* Navigazione, esercizi e progressi */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  UNITS.sort((a, b) => a.n - b.n);
  const main = $('#main'), KEY = 'tpp:v1';
  let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  S.ex = S.ex || {}; S.free = S.free || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const graded = u => Core.exercises(u).map((e, i) => [e, `u${u.n}-${i + 1}`]).filter(([e]) => !['tr', 'free'].includes(e.kind)).map(x => x[1]);
  const prog = u => { const g = graded(u); return { d: g.filter(k => S.ex[k]).length, t: g.length }; };
  const done = n => { const p = prog(UNITS.find(u => u.n === n)); return p.d === p.t; };

  /* ---- pagine ---- */
  function home() {
    const tot = UNITS.filter(u => done(u.n)).length, next = UNITS.find(u => !done(u.n)) || UNITS[0];
    main.className = 'home';
    main.innerHTML = `
    <section class="hero"><div class="hero-in">
      <div class="hero-t"><p class="by">Roberto Fader</p>
        <h1 lang="it">Ti propongo una <span>preposizione</span></h1>
        <p class="sub" lang="it">Di tutto cuore, da «di» a «fra»</p>
        <p class="lead">Итальянские предлоги для тех, кто думает по-русски. От <i lang="it">«sono a Roma»</i> до <i lang="it">«la donna di cui parlo»</i>, вместе с Роберто, который ищет верные слова для одного важного письма.</p>
        <div class="cta"><a class="btn gold" href="#/${tot || prog(next).d ? 'u/' + next.n : 'p/intro'}">${tot || prog(next).d ? 'Продолжить: урок ' + next.n : 'Начать'}</a><a class="btn ghost" href="Ti-propongo-una-preposizione.pdf">Скачать книгу в PDF</a></div></div>
      <img src="img/per-te.webp" alt="Roberto regala dei fiori a Natalia: «Questo è per te.»" width="668" height="800"></div>
      <p class="nine" aria-hidden="true">${['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra'].map(w => `<b class="p-${Core.fam(w)}">${w}</b>`).join('')}</p>
    </section>
    <div class="wrap">
      <nav class="start" aria-label="Перед началом">${PAGES.filter(p => p.where === 'start').map(card).join('')}</nav>
      ${PARTS.map(p => `<section class="part"><header><span class="rom">${p.roman}</span><div><h2 lang="it">${p.it}</h2><p>${p.ru}</p></div></header><ol class="toc">${UNITS.filter(u => u.part === p.n).map(u => { const g = prog(u); return `<li class="${done(u.n) ? 'ok' : ''}"><a href="#/u/${u.n}"><img src="img/${u.img}" alt="" loading="lazy"><span class="num">${u.n}</span><span class="tx"><strong lang="it">${u.title}</strong><span>${u.ru}</span><small>${u.level}${g.d ? ` · упражнения ${g.d} из ${g.t}` : ''}</small></span></a></li>`; }).join('')}</ol></section>`).join('')}
      <section class="part lettera-home"><header><div><h2 lang="it">La lettera</h2><p>Каждый пройденный урок открывает новую строчку. Пройдено уроков: ${tot} из ${UNITS.length}.</p></div></header>${Core.letterHTML(done)}</section>
      <section class="part"><header><div><h2 lang="it">Da tenere vicino</h2><p>Справочник, к которому хочется возвращаться</p></div></header><nav class="start">${PAGES.filter(p => p.where === 'end').map(card).join('')}</nav></section>
    </div>`;
  }
  const card = p => `<a class="pcard" href="#/p/${p.id}"><img src="img/${p.img}" alt="" loading="lazy"><span><strong lang="it">${p.title}</strong><small>${p.ru}</small></span></a>`;

  function page(o, unit) {
    main.className = 'page';
    const i = unit ? UNITS.indexOf(o) : -1, prev = unit ? UNITS[i - 1] : null, next = unit ? UNITS[i + 1] : (o.id === 'intro' ? PAGES.find(p => p.id === 'personaggi') : o.id === 'personaggi' ? UNITS[0] : null);
    const href = x => x.n ? `#/u/${x.n}` : `#/p/${x.id}`;
    main.innerHTML = `<article class="${o.final ? 'finale' : ''}"><header class="uh"><div><p class="crumb"><a href="#/">Содержание</a>${unit ? ` <span>${PARTS[o.part - 1].roman}. ${PARTS[o.part - 1].it}</span>` : ''}</p>
      <h1 lang="it">${unit ? `<span class="un">${o.n}</span>` : ''}${o.title}</h1><p class="uru">${o.ru}</p></div><img src="img/${o.img}" alt=""></header>
      <div class="body">${Core.render(o, unit ? 'u' + o.n : o.id)}</div>
      <nav class="pn">${prev ? `<a href="${href(prev)}"><small>Назад</small><span lang="it">${prev.title}</span></a>` : '<a href="#/"><small>Назад</small><span>Содержание</span></a>'}${next ? `<a class="nx" href="${href(next)}"><small>Дальше</small><span lang="it">${next.title}</span></a>` : '<a class="nx" href="#/"><small>Дальше</small><span>К содержанию</span></a>'}</nav></article>`;
    $$('.ex', main).forEach(x => { const s = S.ex[x.dataset.key]; if (s) $('.res', x).textContent = `Последний результат: ${s[0]} из ${s[1]}`; });
    $$('[data-free]', main).forEach(t => t.value = S.free[t.dataset.free] || '');
  }
  function route() {
    const m = location.hash.match(/^#\/([up])\/(\w+)/);
    const o = m && (m[1] === 'u' ? UNITS.find(u => u.n === +m[2]) : PAGES.find(p => p.id === m[2]));
    window.speechSynthesis && speechSynthesis.cancel();
    o ? page(o, m[1] === 'u') : home();
    document.title = (o ? o.title + ' · ' : '') + 'Ti propongo una preposizione';
    window.scrollTo(0, 0); voice();
  }

  /* ---- voce italiana del dispositivo ---- */
  let V = null;
  const voice = () => { if (!window.speechSynthesis) return; V = speechSynthesis.getVoices().find(v => /^it/i.test(v.lang)) || V; document.body.classList.toggle('has-voice', !!V); };
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = voice;

  /* ---- correzione ---- */
  const norm = s => s.toLowerCase().replace(/['`´‘]/g, '’').replace(/\s+/g, ' ').trim();
  function result(ex, ok, tot) {
    S.ex[ex.dataset.key] = [ok, tot]; save();
    const r = ok / tot; $('.res', ex).textContent = `${r === 1 ? 'Perfetto!' : r >= .8 ? 'Molto bene!' : r >= .5 ? 'Bene, но повтори правило.' : 'Coraggio! Вернись к правилу и попробуй ещё раз.'} ${ok} из ${tot}`;
    const m = ex.dataset.key.match(/^u(\d+)-/);
    if (m && done(+m[1])) { const l = $('.riga'); if (l) l.classList.add('open'); }
  }
  main.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const ex = b.closest('.ex');
    if (b.classList.contains('say')) { if (V) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(b.dataset.say); u.voice = V; u.lang = V.lang; u.rate = .9; speechSynthesis.speak(u); } return; }
    if (b.classList.contains('tgl')) { const h = b.closest('.dlg').classList.toggle('hide'); b.textContent = h ? 'Показать перевод' : 'Скрыть перевод'; return; }
    if (b.dataset.o !== undefined) {
      const p = b.parentNode; if (p.dataset.done) return;
      const ok = b.dataset.o === p.dataset.ok;
      b.classList.add(ok ? 'yes' : 'nope');
      if (!ok) { p.dataset.miss = 1; return; }
      p.dataset.done = 1;
      const all = $$('.pick', ex); if (all.every(x => x.dataset.done)) result(ex, all.filter(x => !x.dataset.miss).length, all.length);
      return;
    }
    if (b.classList.contains('check') || b.classList.contains('reveal')) {
      const show = b.classList.contains('reveal'), g = $$('.gap', ex); let ok = 0;
      if (!show && g.every(i => !i.value.trim())) { $('.res', ex).textContent = 'Сначала впиши хотя бы один ответ.'; g[0].focus(); return; }
      g.forEach(i => { const a = i.dataset.a.split('/'); if (show) { if (!a.some(x => norm(x) === norm(i.value))) { i.value = a[0]; i.classList.add('shown'); } i.classList.remove('nope'); i.classList.add('yes'); return; }
        const y = a.some(x => norm(x) === norm(i.value)); i.classList.remove('shown'); i.classList.toggle('yes', y); i.classList.toggle('nope', !y); i.setAttribute('aria-invalid', !y); if (y) ok++; });
      if (show) $('.res', ex).textContent = 'Ответы показаны. Прочитай каждую фразу вслух.'; else result(ex, ok, g.length);
      return;
    }
    if (b.dataset.l !== undefined || b.dataset.r !== undefined) {
      if (b.classList.contains('yes')) return;
      const m = b.closest('.match'), side = b.dataset.l !== undefined ? 'l' : 'r', cur = $(`button.sel[data-${side === 'l' ? 'r' : 'l'}]`, m);
      $$(`button.sel[data-${side}]`, m).forEach(x => x.classList.remove('sel'));
      if (!cur) { b.classList.add('sel'); return; }
      const L = side === 'l' ? b : cur, R = side === 'l' ? cur : b; cur.classList.remove('sel');
      const txt = x => x.textContent, right = L.dataset.l === R.dataset.r;
      if (right) { L.classList.add('yes'); R.classList.add('yes'); } else { m.dataset.miss = +(m.dataset.miss || 0) + 1; [L, R].forEach(x => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 600); }); }
      const n = $$('[data-l]', m).length; if ($$('[data-l].yes', m).length === n) result(ex, Math.max(0, n - (+m.dataset.miss || 0)), n);
      return;
    }
    const o = b.closest('.order');
    if (o && !o.dataset.done) {
      const slot = $('.slot', o), bank = $('.bank', o);
      (b.parentNode === bank ? slot : bank).append(b); o.classList.remove('bad');
      if (!bank.children.length) {
        const s = [...slot.children].map(x => x.textContent).join(' ');
        if (o.dataset.it.split(' // ').includes(s)) { o.dataset.done = 1; o.classList.add('good'); const all = $$('.order', ex); if (all.every(x => x.dataset.done)) result(ex, all.filter(x => !x.dataset.miss).length, all.length); }
        else { o.classList.add('bad'); o.dataset.miss = 1; $('.res', ex).textContent = 'Порядок пока другой. Нажми на слово, чтобы вернуть его.'; }
      }
    }
  });
  main.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('gap')) { const g = $$('.gap', e.target.closest('.ex')), n = g[g.indexOf(e.target) + 1]; n ? n.focus() : $('.check', e.target.closest('.ex')).click(); } });
  main.addEventListener('input', e => { const t = e.target; if (t.classList.contains('gap')) t.classList.remove('yes', 'nope', 'shown'); if (t.dataset.free) { S.free[t.dataset.free] = t.value; save(); } });
  addEventListener('hashchange', route); route();
})();
