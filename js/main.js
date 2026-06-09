/* ============================================================
   Novella's Creator — лендинг · interactions
   ============================================================ */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ───────── КАСТОМНЫЙ КУРСОР (уголёк) ───────── */
  if (fine && !reduced) {
    const dot = $('#cur-dot'), ring = $('#cur-ring'), glow = $('#cur-glow');
    const label = document.createElement('span');
    label.className = 'cursor__label';
    ring.appendChild(label);
    document.body.classList.add('has-cursor');

    let mx = innerWidth / 2, my = innerHeight / 2;          // мышь
    let rx = mx, ry = my, gx = mx, gy = my;                  // ring / glow (с лагом)
    let shown = false;

    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform  = `translate(${mx}px, ${my}px)`;
      if (!shown) { shown = true; document.querySelector('.cursor').style.opacity = 1; }
    }, { passive: true });

    const lerp = (a, b, n) => a + (b - a) * n;
    (function loop() {
      rx = lerp(rx, mx, 0.20); ry = lerp(ry, my, 0.20);
      gx = lerp(gx, mx, 0.10); gy = lerp(gy, my, 0.10);
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      requestAnimationFrame(loop);
    })();

    const hov = 'a, button, [data-cursor]';
    addEventListener('mouseover', (e) => {
      const t = e.target.closest(hov);
      document.body.classList.toggle('cur-hover', !!t);
      const lbl = t && t.getAttribute('data-cursor-label');
      document.body.classList.toggle('cur-label', !!lbl);
      if (lbl) label.textContent = lbl;
    });
    addEventListener('mouseout', (e) => {
      if (!e.relatedTarget || !e.relatedTarget.closest(hov)) {
        document.body.classList.remove('cur-hover', 'cur-label');
      }
    });
    addEventListener('mousedown', () => document.body.classList.add('cur-down'));
    addEventListener('mouseup',   () => document.body.classList.remove('cur-down'));
    addEventListener('mouseleave', () => document.querySelector('.cursor').style.opacity = 0);
    addEventListener('mouseenter', () => document.querySelector('.cursor').style.opacity = 1);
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

  /* ───────── АВТО-ПОДХВАТ АРТОВ ─────────
     Положи файл с именем из data-art-file (напр. img/art/hero.webp) —
     он сам подставится фоном и заглушка скроется. Код менять не нужно. */
  $$('.art-slot[data-art-file]').forEach(slot => {
    const src = slot.getAttribute('data-art-file');
    const probe = new Image();
    probe.onload = () => {
      slot.style.backgroundImage = `url("${src}")`;
      slot.classList.add('has-art');
    };
    probe.src = src;
  });
})();
