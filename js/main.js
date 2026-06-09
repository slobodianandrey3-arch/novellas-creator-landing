/* ============================================================
   Novella's Creator — лендинг · interactions
   ============================================================ */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────── VN-ВХОД (Рина встречает) ───────── */
  const intro = $('#intro');
  const hasHash = location.hash && location.hash.length > 1;   // зашли на якорь → не блокируем VN-входом
  if (intro && !hasHash) {
    const vn      = $('#vn');
    const textEl  = $('#vn-text');
    const textP   = textEl.parentElement;          // .vn__text
    const nextBtn = $('#vn-next');
    const skipBtn = $('#vn-skip');
    const hint    = $('#vn-hint');

    const beats = [
      'Привет. Я Рина — проведу тебя туда, где истории слушаются тебя.',
      'Кинематографичные новеллы с ветвлением сюжета. Собирай коллекционные карточки персонажей, открывай достижения — и решай, куда повернёт история.',
      'Идём — твоя история уже ждёт.'
    ];
    let bi = 0, typing = false, timer = null;

    const setNextLabel = () => { nextBtn.textContent = (bi >= beats.length - 1) ? 'Войти ›' : 'Продолжить ›'; };
    const finishLine = () => { typing = false; textP.classList.add('done'); setNextLabel(); };

    function typeBeat(i) {
      const txt = beats[i];
      textP.classList.remove('done');
      clearInterval(timer);
      if (reduced) { textEl.textContent = txt; finishLine(); return; }
      typing = true; let n = 0; textEl.textContent = '';
      timer = setInterval(() => {
        textEl.textContent = txt.slice(0, ++n);
        if (n >= txt.length) { clearInterval(timer); finishLine(); }
      }, 22);
    }

    function advance() {
      hint && hint.classList.add('gone');
      if (typing) { clearInterval(timer); textEl.textContent = beats[bi]; finishLine(); return; }
      if (bi < beats.length - 1) { bi++; typeBeat(bi); }
      else enterSite();
    }

    let closed = false;
    function enterSite() {
      if (closed) return; closed = true;
      clearInterval(timer);
      intro.classList.add('hide');
      document.body.classList.remove('intro-lock');
      window.scrollTo(0, 0);
      setTimeout(() => intro.remove(), 750);
      removeEventListener('keydown', onKey);
    }

    nextBtn.addEventListener('click', advance);
    skipBtn.addEventListener('click', enterSite);
    vn.addEventListener('click', (e) => { if (!e.target.closest('button') && typing) advance(); });
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
      else if (e.key === 'Escape') enterSite();
    };
    addEventListener('keydown', onKey);

    typeBeat(0);
  } else {
    if (intro) intro.remove();
    document.body.classList.remove('intro-lock');
  }

  /* ───────── НАВИГАЦИЯ ───────── */
  const nav = $('#nav'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 24);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  burger.addEventListener('click', () => nav.classList.toggle('open'));
  $$('.nav__links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  /* ───────── REVEAL НА СКРОЛЛЕ ───────── */
  const items = $$('[data-reveal]');
  items.forEach(el => { const d = el.getAttribute('data-reveal-d'); if (d) el.style.setProperty('--d', d + 'ms'); });
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    items.forEach(el => io.observe(el));
  }

  /* ───────── АККОРДЕОН FAQ ───────── */
  $$('.acc__q').forEach(q => q.addEventListener('click', () => {
    const item = q.parentElement, open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', open);
  }));

  /* ───────── МОДАЛКА ОПЛАТЫ (заглушка) ───────── */
  const modal = $('#pay-modal'), planLabel = $('#pay-plan');
  let lastTrigger = null;
  const openModal = (plan, trigger) => {
    planLabel.textContent = plan || '';
    lastTrigger = trigger || null;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => modal.querySelector('.modal__ok').focus());
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };
  $$('[data-pay]').forEach(b => b.addEventListener('click', () => openModal(b.getAttribute('data-pay'), b)));
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
})();
