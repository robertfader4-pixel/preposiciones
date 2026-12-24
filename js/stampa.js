/* Il libro intero, pronto per la stampa: tutte le unità, l'appendice e le soluzioni */
(() => {
  UNITS.sort((a, b) => a.n - b.n);
  const st = PAGES.filter(p => p.where === 'start'), en = PAGES.filter(p => p.where === 'end');
  const sec = (o, u) => `<article class="sec" id="${u ? 'u' + o.n : o.id}"><header class="uh"><div><p class="crumb">${u ? `Урок ${o.n} · ${o.level}` : 'Ti propongo una preposizione'}</p><h1 lang="it">${o.title}</h1><p class="uru">${o.ru}</p></div><img src="img/${o.img}" alt=""></header><div class="body">${Core.render(o, u ? 'u' + o.n : o.id, { print: 1 })}</div></article>`;
  const li = (o, u) => `<li><a href="#${u ? 'u' + o.n : o.id}"><span class="tn">${u ? o.n : ''}</span><span><b lang="it">${o.title}</b><small>${o.ru}</small></span></a></li>`;
  const keys = UNITS.map(u => { const e = Core.exercises(u); return `<section><h3>${u.n}. <i lang="it">${u.title}</i></h3>${e.map((x, i) => { const k = Core.keyOf(x, `u${u.n}-${i + 1}`); return k ? `<p><b class="kn">${i + 1}</b> ${k}</p>` : ''; }).join('')}</section>`; }).join('');
  document.getElementById('libro').innerHTML = `
  <section class="cover"><img src="img/bacio-luna.webp" alt=""><div><p class="by">Roberto Fader</p><h1 lang="it">Ti propongo una <span>preposizione</span></h1><p class="sub" lang="it">Di tutto cuore, da «di» a «fra»</p><p class="cv">Итальянские предлоги для русскоязычных<br>от A1 до B1</p></div></section>
  <section class="ptoc"><h1>Содержание</h1><ul>${st.map(p => li(p)).join('')}</ul>${PARTS.map(p => `<h2>${p.roman}. <i lang="it">${p.it}</i></h2><ul>${UNITS.filter(u => u.part === p.n).map(u => li(u, 1)).join('')}</ul>`).join('')}<h2>Справочник</h2><ul>${en.map(p => li(p)).join('')}<li><a href="#soluzioni"><span class="tn"></span><span><b lang="it">Soluzioni</b><small>Ответы ко всем упражнениям</small></span></a></li></ul></section>
  ${st.map(p => sec(p)).join('')}
  ${PARTS.map(p => `<section class="pt"><p>${p.roman}</p><h1 lang="it">${p.it}</h1><p class="s">${p.ru}</p></section>` + UNITS.filter(u => u.part === p.n).map(u => sec(u, 1)).join('')).join('')}
  ${en.map(p => sec(p)).join('')}
  <article class="sec keys" id="soluzioni"><h1 lang="it">Soluzioni</h1><p class="uru">Ответы ко всем упражнениям</p>${keys}</article>`;
})();
