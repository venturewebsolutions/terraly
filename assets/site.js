// Shared behaviour for every page: nav state, section colours, reveals, stat
// count-ups and the closing photo. Page scripts add their own scroll effects
// with Terraly.onScroll(fn); a function that returns true makes the nav light-on-dark.
(() => {
  const root = document.documentElement;
  const body = document.body;
  const motion = root.classList.contains('motion');
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  const nav = document.querySelector('[data-nav]');
  const closing = document.querySelector('[data-closing]');
  const themed = [...document.querySelectorAll('[data-theme]')];
  const handlers = [];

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

  // The themed element crossing the middle of the screen sets the page colours.
  // Nested elements come after their parent in document order, so taking the
  // last match lets a themed block inside a section override the section.
  function currentTheme(vh) {
    const mid = vh / 2;
    let theme = 'chalk';
    for (const el of themed) {
      const r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) theme = el.dataset.theme;
    }
    return theme;
  }

  const darkThemes = new Set(['moss', 'brown']);

  function update() {
    const vh = window.innerHeight;
    let navDark = false;

    if (motion) {
      const theme = currentTheme(vh);
      if (body.dataset.theme !== theme) body.dataset.theme = theme;
      navDark = darkThemes.has(theme);

      if (closing) {
        const r = closing.getBoundingClientRect();
        const travel = Math.max(1, closing.offsetHeight - vh);
        const g = ease(clamp((-r.top + vh * 0.25) / (travel * 0.75)));
        closing.style.setProperty('--g', g.toFixed(4));
        closing.style.setProperty('--c', clamp((g - 0.45) / 0.4).toFixed(4));
      }
    }

    handlers.forEach((fn) => { if (fn(vh) === true) navDark = true; });

    body.dataset.nav = navDark ? 'dark' : 'light';
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };

  // Smooth scrolling (motion only). A high lerp, the share of the remaining distance covered each frame, keeps the
  // trailing short so scrolling doesn't feel floaty. Touch scrolling stays native. Lenis moves the real page scroll,
  // so the scroll listener below and the sticky sections work as they do without it.
  const lenis = motion && window.Lenis ? new window.Lenis({ lerp: 0.16, autoRaf: true }) : null;

  window.Terraly = {
    motion, clamp, ease, lenis,
    onScroll(fn) { handlers.push(fn); },
  };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  // Page scripts are deferred too, so wait until they have registered their handlers.
  document.addEventListener('DOMContentLoaded', update);
})();
