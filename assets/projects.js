// Projects page scroll effects. Shared behaviour is in site.js.
(() => {
  const { motion, clamp, onScroll } = window.Terraly;
  if (!motion) return;

  const banner = document.querySelector('[data-banner]');
  const cases = [...document.querySelectorAll('[data-case]')].map((el) => ({
    body: el.querySelector('.case__body'),
    line: el.querySelector('.case__line'),
  }));

  onScroll((vh) => {
    // 0 when the photo's top enters the screen, 1 when its bottom leaves.
    const b = banner.getBoundingClientRect();
    banner.style.setProperty('--y', clamp((vh - b.top) / (vh + b.height)).toFixed(4));

    // Each project's line fills as its text passes the middle of the screen.
    cases.forEach(({ body, line }) => {
      const r = body.getBoundingClientRect();
      const p = clamp((vh * 0.6 - r.top) / Math.max(1, r.height));
      line.style.setProperty('--cp', p.toFixed(4));
    });
  });
})();
