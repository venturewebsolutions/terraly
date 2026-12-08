(() => {
  const root = document.documentElement;
  const body = document.body;
  const motion = root.classList.contains('motion');
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  const nav = document.querySelector('[data-nav]');
  const hero = document.querySelector('[data-hero]');
  const venn = document.querySelector('[data-venn]');
  const cards = [...document.querySelectorAll('[data-stack] > li')];
  const closing = document.querySelector('[data-closing]');
  const themed = [...document.querySelectorAll('[data-theme]')];

  // Reveal-on-scroll and the stats count-up run once per element.
  const onceObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      if (entry.target.matches('[data-stats]')) countUp(entry.target);
      onceObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });

  if (motion) {
    document.querySelectorAll('[data-reveal], [data-stats]').forEach((el) => onceObserver.observe(el));
  }

  function countUp(el) {
    el.querySelectorAll('[data-count]').forEach((node) => {
      const target = Number(node.dataset.count);
      const start = performance.now();
      const duration = 1400;
      const tick = (now) => {
        const t = clamp((now - start) / duration);
        node.textContent = Math.round(ease(t) * target);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // The section crossing the middle of the screen sets the page colours.
  function currentTheme(vh) {
    const mid = vh / 2;
    for (const section of themed) {
      const r = section.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) return section.dataset.theme;
    }
    return 'chalk';
  }

  const darkThemes = new Set(['moss', 'brown']);

  function update() {
    const vh = window.innerHeight;
    let navDark = false;

    if (motion) {
      const theme = currentTheme(vh);
      if (body.dataset.theme !== theme) body.dataset.theme = theme;
      navDark = darkThemes.has(theme);

      if (hero) {
        const r = hero.getBoundingClientRect();
        const travel = Math.max(1, hero.offsetHeight - vh);
        const s = clamp(-r.top / travel);
        const p = ease(clamp(s / 0.62));
        const t = clamp(s / 0.28);
        hero.style.setProperty('--p', p.toFixed(4));
        hero.style.setProperty('--t', t.toFixed(4));
        hero.toggleAttribute('data-shrunk', t >= 1);
        if (r.bottom > 0 && p < 0.35) navDark = true;
      }

      if (venn) {
        const r = venn.getBoundingClientRect();
        const v = ease(clamp((vh - r.top) / (vh * 0.75)));
        const shift = 75 * v;
        venn.querySelectorAll('[data-c="a"]').forEach((c) => c.setAttribute('cx', 150 + shift));
        venn.querySelectorAll('[data-c="b"]').forEach((c) => c.setAttribute('cx', 450 - shift));
        venn.querySelector('[data-t="a"]').setAttribute('x', 80 + shift);
        venn.querySelector('[data-t="b"]').setAttribute('x', 520 - shift);
        const mid = venn.querySelector('[data-t="mid"]');
        mid.style.opacity = clamp((v - 0.7) / 0.3).toFixed(3);
        venn.querySelectorAll('[data-t="a"], [data-t="b"]').forEach((l) => { l.style.opacity = (1 - clamp((v - 0.75) / 0.25) * 0.15).toFixed(3); });
      }

      // Each card shrinks and dims a little as the next one slides over it.
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
        const gap = next.getBoundingClientRect().top - (stickyTop + 20);
        const k = clamp(1 - gap / (vh * 0.6));
        card.style.setProperty('--k', k.toFixed(4));
      });

      if (closing) {
        const r = closing.getBoundingClientRect();
        const travel = Math.max(1, closing.offsetHeight - vh);
        const g = ease(clamp((-r.top + vh * 0.25) / (travel * 0.75)));
        closing.style.setProperty('--g', g.toFixed(4));
        closing.style.setProperty('--c', clamp((g - 0.45) / 0.4).toFixed(4));
      }
    } else if (hero) {
      navDark = hero.getBoundingClientRect().bottom > 80;
    }

    body.dataset.nav = navDark ? 'dark' : 'light';
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
