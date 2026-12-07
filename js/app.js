(function () {
  const { matin, soir, masbaha } = window.ADKAR;
  const SETS = {
    matin: { items: matin, title: 'أذكار الصباح' },
    soir: { items: soir, title: 'أذكار المساء' }
  };
  const app = document.getElementById('app');
  const KEY = 'adkari.v1';
  const SCALES = [0.85, 1, 1.15, 1.32];

  const ar = n => String(n); // chiffres usuels au Maroc
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const icon = path => `<svg viewBox="0 0 24 24">${path}</svg>`;
  const I = {
    home: icon('<path d="M4 11l8-7 8 7M6 10v10h12V10"/>'),
    list: icon('<path d="M9 7h11M9 12h11M9 17h11M4 7h.01M4 12h.01M4 17h.01"/>'),
    reset: icon('<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5"/>'),
    next: icon('<path d="M15 5l-7 7 7 7"/>'),
    prev: icon('<path d="M9 5l7 7-7 7"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>')
  };

  /* ───── Stockage ───── */
  let store;
  function load() {
    try { store = JSON.parse(localStorage.getItem(KEY)); } catch (e) { store = null; }
    store = Object.assign({ date: '', progress: {}, history: {}, tasbih: {}, tasbihSel: 0, scale: 1 }, store);
    rollover();
  }
  function rollover() { // les compteurs repartent à zéro chaque jour
    if (store.date !== dayKey()) {
      store.date = dayKey();
      store.progress = {};
      store.tasbih = {};
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* navigation privée */ }
  }
  function counts(name) {
    const len = SETS[name].items.length;
    if (!Array.isArray(store.progress[name]) || store.progress[name].length !== len) {
      store.progress[name] = new Array(len).fill(0);
    }
    return store.progress[name];
  }
  const doneCount = name => counts(name).filter((c, i) => c >= SETS[name].items[i].n).length;
  const firstTodo = name => counts(name).findIndex((c, i) => c < SETS[name].items[i].n);

  /* ───── Navigation ───── */
  let current = null;   // séance ouverte : { name, index }
  let timer = null;
  let onKey = null;

  function route() {
    clearTimeout(timer);
    rollover();
    document.querySelector('.sheet')?.remove();
    current = null;
    onKey = null;
    const name = location.hash.replace('#/', '');
    document.body.dataset.theme = SETS[name] || name === 'masbaha' ? name : suggested();
    if (SETS[name]) openReader(name);
    else if (name === 'masbaha') openMasbaha();
    else openHome();
  }
  function suggested() {
    const h = new Date().getHours();
    return h >= 3 && h < 14 ? 'matin' : 'soir';
  }
  function render(html, cls) {
    app.innerHTML = `<section class="view ${cls}">${html}</section>`;
    return app.firstElementChild;
  }

  /* ───── Accueil ───── */
  function openHome() {
    const now = suggested();
    const arch = (name, extra) => {
      const total = SETS[name].items.length, done = doneCount(name);
      return `<a class="arch ${name}" href="#/${name}">
        <div class="orb"></div>
        ${done === total ? '<span class="badge">✓ تمّت</span>' : name === now ? '<span class="badge">الآن</span>' : ''}
        <h2>${SETS[name].title}</h2>
        <div class="meta">${extra}</div>
        <div class="meta">${ar(done)} من ${ar(total)}</div>
        <div class="bar"><span style="width:${done / total * 100}%"></span></div>
      </a>`;
    };
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const h = store.history[dayKey(d)] || {};
      days.push(`<div class="day ${i === 0 ? 'today' : ''}">
        <div class="dot"><i class="${h.matin ? 'on' : ''}"></i><i class="${h.soir ? 'on' : ''}"></i></div>
        ${d.toLocaleDateString('ar-MA', { weekday: 'short' })}
      </div>`);
    }
    const total = Object.values(store.tasbih).reduce((a, b) => a + b, 0);
    const date = new Date();
    let hijri = '';
    try { hijri = date.toLocaleDateString('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · '; } catch (e) { /* calendrier indisponible */ }

    render(`
      <header class="hero">
        <h1>أذكاري</h1>
        <p class="verse">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</p>
        <p class="date">${hijri}${date.toLocaleDateString('ar-MA', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </header>
      <div class="arches">${arch('matin', 'مع إشراقة اليوم')}${arch('soir', 'بعد العصر وعند الغروب')}</div>
      <a class="panel tile" href="#/masbaha">
        <svg class="beads" viewBox="0 0 48 48" fill="currentColor">
          ${Array.from({ length: 11 }, (_, i) => {
            const a = i / 11 * Math.PI * 2;
            return `<circle cx="${(24 + Math.cos(a) * 17).toFixed(1)}" cy="${(24 + Math.sin(a) * 17).toFixed(1)}" r="4.2"/>`;
          }).join('')}
        </svg>
        <div><h3>المسبحة</h3><p>للذكر خلال اليوم</p></div>
        <span class="num">${ar(total)}</span>
      </a>
      <div class="panel week">
        <h4>الأيام السبعة الأخيرة</h4>
        <div class="days">${days.join('')}</div>
      </div>`, 'home');
  }

  /* ───── Lecteur ───── */
  const counterHTML = `
    <button class="counter" aria-label="عدّ">
      <svg class="ring" viewBox="0 0 120 120">
        <circle class="track" cx="60" cy="60" r="54"/>
        <circle class="fill" cx="60" cy="60" r="54" pathLength="100"/>
      </svg>
      <span class="val"></span><span class="of"></span>
    </button>`;

  function openReader(name) {
    if (firstTodo(name) === -1) return showFinish(name);
    current = { name, index: firstTodo(name) };
    const view = render(`
      <header class="top">
        <a class="icon" href="#/" aria-label="الرئيسية">${I.home}</a>
        <h2>${SETS[name].title}</h2>
        <button class="icon text" data-act="size" aria-label="حجم الخط">أ±</button>
        <button class="icon" data-act="list" aria-label="القائمة">${I.list}</button>
      </header>
      <div class="progress"><div class="segments">${SETS[name].items.map(() => '<i></i>').join('')}</div><span class="pos"></span></div>
      <div class="stage" aria-live="polite"></div>
      <footer class="dock">
        <div class="side"><button class="icon" data-act="prev" aria-label="السابق">${I.prev}</button>السابق</div>
        ${counterHTML}
        <div class="side"><button class="icon" data-act="next" aria-label="التالي">${I.next}</button>التالي</div>
      </footer>`, 'reader');

    view.querySelector('.counter').addEventListener('click', count);
    view.querySelector('[data-act=prev]').addEventListener('click', () => go(current.index - 1));
    view.querySelector('[data-act=next]').addEventListener('click', () => go(current.index + 1));
    view.querySelector('[data-act=list]').addEventListener('click', openList);
    view.querySelector('[data-act=size]').addEventListener('click', () => {
      store.scale = SCALES[(SCALES.indexOf(store.scale) + 1) % SCALES.length];
      save();
      applyScale();
      markScroll(app.querySelector('.stage .slide:last-child'));
    });

    // Glisser (sens de lecture arabe : vers la droite = suivant) ou toucher le texte pour compter
    const stage = view.querySelector('.stage');
    let start = null, swiped = false;
    stage.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; swiped = false; });
    stage.addEventListener('pointerup', e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1];
      start = null;
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) swiped = true;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) go(current.index + (dx > 0 ? 1 : -1));
    });
    stage.addEventListener('click', () => { if (!swiped) count(); });

    onKey = e => {
      if (document.querySelector('.sheet')) { if (e.key === 'Escape') document.querySelector('.sheet').remove(); return; }
      if (e.key === 'ArrowLeft') go(current.index + 1);
      else if (e.key === 'ArrowRight') go(current.index - 1);
      else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, a')) { e.preventDefault(); if (!e.repeat) count(); }
    };

    applyScale();
    showSlide(0);
  }

  const applyScale = () => document.documentElement.style.setProperty('--scale', store.scale);

  function showSlide(dir) {
    const item = SETS[current.name].items[current.index];
    const stage = app.querySelector('.stage');
    stage.querySelectorAll('.slide').forEach((old, i, all) => {
      if (i < all.length - 1) return old.remove();
      old.className = `panel slide ${dir > 0 ? 'out-next' : 'out-prev'}`;
      setTimeout(() => old.remove(), 450);
    });
    const slide = document.createElement('article');
    slide.className = `panel slide ${dir > 0 ? 'from-next' : dir < 0 ? 'from-prev' : ''}`;
    slide.innerHTML = `<div>
      ${item.title ? `<p class="kicker">${item.title}</p>` : ''}
      ${item.p ? `<p class="preamble">${item.p}</p>` : ''}
      <p class="dhikr ${item.q ? 'quran' : ''} ${item.t.length > 260 ? 'long' : ''}">${item.t}</p>
      ${item.v ? `<p class="virtue">${item.v}</p>` : ''}
    </div>`;
    stage.appendChild(slide);
    markScroll(slide);
    update();
  }

  // fondu en bas de carte tant qu'il reste du texte à lire
  function markScroll(slide) {
    const mark = () => slide.classList.toggle('more', slide.scrollHeight - slide.clientHeight - slide.scrollTop > 8);
    slide.addEventListener('scroll', mark, { passive: true });
    document.fonts.ready.then(mark);
    mark();
  }

  function update() {
    const { name, index } = current;
    const items = SETS[name].items, c = counts(name), item = items[index];
    paintCounter(app.querySelector('.counter'), c[index], item.n);
    app.querySelector('.pos').textContent = `${ar(index + 1)} / ${ar(items.length)}`;
    app.querySelectorAll('.segments i').forEach((seg, i) => {
      seg.className = i === index ? 'here' : c[i] >= items[i].n ? 'done' : '';
    });
    app.querySelector('[data-act=prev]').disabled = index === 0;
    app.querySelector('[data-act=next]').disabled = index === items.length - 1;
  }

  function paintCounter(el, value, target) {
    const done = target > 0 && value >= target;
    el.classList.toggle('done', done);
    el.querySelector('.val').textContent = done ? '✓' : ar(value);
    el.querySelector('.of').textContent = target === 1 ? 'مرة واحدة' : `من ${ar(target)}`;
    el.querySelector('.fill').style.strokeDashoffset = 100 - Math.min(value / target, 1) * 100;
    el.querySelector('.fill').style.opacity = value ? 1 : 0;
  }

  function feedback(el, strong) {
    el.classList.remove('pop');
    void el.offsetWidth; // relance l'animation
    el.classList.add('pop');
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
    navigator.vibrate?.(strong ? [30, 60, 30] : 12);
  }

  function count() {
    if (!current) return;
    const { name, index } = current;
    const c = counts(name), n = SETS[name].items[index].n;
    if (c[index] >= n) return;
    c[index]++;
    const complete = c[index] >= n;
    const allDone = firstTodo(name) === -1;
    if (allDone) (store.history[store.date] ||= {})[name] = true;
    save();
    update();
    feedback(app.querySelector('.counter'), complete);
    if (!complete) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (allDone) return showFinish(name);
      const after = c.findIndex((v, i) => i > index && v < SETS[name].items[i].n);
      go(after !== -1 ? after : firstTodo(name));
    }, 750);
  }

  function go(i) {
    if (!current || i < 0 || i >= SETS[current.name].items.length || i === current.index) return;
    clearTimeout(timer);
    const dir = i > current.index ? 1 : -1;
    current.index = i;
    showSlide(dir);
  }

  function openList() {
    clearTimeout(timer);
    const { name } = current;
    const c = counts(name);
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = `<div class="sheet-box" role="dialog" aria-modal="true">
      <div class="sheet-head">
        <button class="icon" data-act="reset" aria-label="إعادة من البداية">${I.reset}</button>
        <h3>الفهرس</h3>
        <button class="icon" data-act="close" aria-label="إغلاق">${I.close}</button>
      </div>
      <ul class="list">${SETS[name].items.map((it, i) => `
        <li><button data-i="${i}" class="${c[i] >= it.n ? 'done' : ''}">
          <b>${c[i] >= it.n ? '✓' : ar(i + 1)}</b>
          <span>${it.title || it.t}</span>
          <small>${ar(Math.min(c[i], it.n))}/${ar(it.n)}</small>
        </button></li>`).join('')}
      </ul></div>`;
    sheet.addEventListener('click', e => {
      const row = e.target.closest('[data-i]');
      if (row) { sheet.remove(); go(+row.dataset.i); }
      else if (e.target === sheet || e.target.closest('[data-act=close]')) sheet.remove();
      else if (e.target.closest('[data-act=reset]') && confirm('إعادة هذه الأذكار من البداية؟')) {
        delete store.progress[name];
        save();
        route();
      }
    });
    document.body.appendChild(sheet);
  }

  function showFinish(name) {
    current = null;
    onKey = null;
    const sparks = Array.from({ length: 22 }, (_, i) =>
      `<i class="spark" style="--a:${i * 360 / 22}deg; --d:${100 + (i % 3) * 32}px"></i>`).join('');
    const other = name === 'matin' ? 'soir' : 'matin';
    const view = render(`
      <div class="seal">${sparks}<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h2>لقد أتممت قراءة ${SETS[name].title}</h2>
      <p>تقبّل الله منك</p>
      <div class="actions">
        <a class="btn" href="#/">الرئيسية</a>
        <a class="btn ghost" href="#/${other}">${SETS[other].title}</a>
        <button class="btn ghost" data-act="again">إعادة القراءة</button>
      </div>`, 'finish');
    view.querySelector('[data-act=again]').addEventListener('click', () => {
      delete store.progress[name];
      save();
      route();
    });
  }

  /* ───── Masbaha ───── */
  function openMasbaha() {
    const view = render(`
      <header class="top">
        <a class="icon" href="#/" aria-label="الرئيسية">${I.home}</a>
        <h2>المسبحة</h2>
        <button class="icon" data-act="reset" aria-label="تصفير">${I.reset}</button>
      </header>
      <div class="chips">${masbaha.map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div>
      <div class="tap"><p class="dhikr"></p>${counterHTML}</div>
      <div class="tap-foot"><span class="rounds"></span><span class="total"></span></div>`, 'masbaha');

    const counter = view.querySelector('.counter');
    const paint = () => {
      const i = store.tasbihSel, v = store.tasbih[i] || 0;
      const inRound = v && v % 33 === 0 ? 33 : v % 33;
      view.querySelector('.dhikr').textContent = masbaha[i];
      view.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
      counter.querySelector('.val').textContent = ar(v);
      counter.querySelector('.of').textContent = `${ar(inRound)} / ${ar(33)}`;
      counter.querySelector('.fill').style.strokeDashoffset = 100 - inRound / 33 * 100;
      counter.querySelector('.fill').style.opacity = v ? 1 : 0;
      view.querySelector('.rounds').textContent = `الدورات: ${ar(Math.floor(v / 33))}`;
      view.querySelector('.total').textContent = `مجموع اليوم: ${ar(Object.values(store.tasbih).reduce((a, b) => a + b, 0))}`;
    };
    const add = () => {
      rollover();
      const v = (store.tasbih[store.tasbihSel] || 0) + 1;
      store.tasbih[store.tasbihSel] = v;
      save();
      paint();
      feedback(counter, v % 33 === 0);
    };

    view.querySelector('.tap').addEventListener('click', add);
    view.querySelector('.chips').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      store.tasbihSel = +b.dataset.i;
      save();
      paint();
    });
    view.querySelector('[data-act=reset]').addEventListener('click', () => {
      if (!confirm('تصفير عداد هذا الذكر؟')) return;
      delete store.tasbih[store.tasbihSel];
      save();
      paint();
    });
    onKey = e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, a')) { e.preventDefault(); if (!e.repeat) add(); }
    };
    applyScale();
    paint();
  }

  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', e => onKey?.(e));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && store.date !== dayKey()) route();
  });
  load();
  route();
})();
