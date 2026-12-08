// Home page scroll effects. Shared behaviour is in site.js.
(() => {
  const { motion, clamp, ease, onScroll } = window.Terraly;

  const hero = document.querySelector('[data-hero]');
  const venn = document.querySelector('[data-venn]');
  const statement = document.querySelector('.intro__statement');
  const cards = [...document.querySelectorAll('[data-stack] > li')];

  onScroll((vh) => {
    if (!motion) return hero.getBoundingClientRect().bottom > 80;

    let navDark = false;
    const r = hero.getBoundingClientRect();
    const travel = Math.max(1, hero.offsetHeight - vh);
    const s = clamp(-r.top / travel);
    const p = ease(clamp(s / 0.62));
    const t = clamp(s / 0.28);
    hero.style.setProperty('--p', p.toFixed(4));
    hero.style.setProperty('--t', t.toFixed(4));
    hero.toggleAttribute('data-shrunk', t >= 1);
    if (r.bottom > 0 && p < 0.35) navDark = true;

    // Small screens only (see home.css): how far the intro statement overlaps the card, and whether it has passed it.
    const st = statement.getBoundingClientRect();
    const cardTop = p * vh * 0.5;
    const cardBottom = vh - p * vh * 0.06;
    const swap = clamp((cardTop - st.bottom) / 80);
    hero.style.setProperty('--dim', (clamp((cardBottom - st.top) / 80) * (1 - swap)).toFixed(3));
    hero.style.setProperty('--swap', swap.toFixed(3));

    const vr = venn.getBoundingClientRect();
    const v = ease(clamp((vh - vr.top) / (vh * 0.75)));
    const shift = 75 * v;
    venn.querySelectorAll('[data-c="a"]').forEach((c) => c.setAttribute('cx', 150 + shift));
    venn.querySelectorAll('[data-c="b"]').forEach((c) => c.setAttribute('cx', 450 - shift));
    venn.querySelector('[data-t="a"]').setAttribute('x', 80 + shift);
    venn.querySelector('[data-t="b"]').setAttribute('x', 520 - shift);
    const mid = venn.querySelector('[data-t="mid"]');
    mid.style.opacity = clamp((v - 0.7) / 0.3).toFixed(3);
    venn.querySelectorAll('[data-t="a"], [data-t="b"]').forEach((l) => { l.style.opacity = (1 - clamp((v - 0.75) / 0.25) * 0.15).toFixed(3); });

    // Each card shrinks and dims a little as the next one slides over it.
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
      const gap = next.getBoundingClientRect().top - (stickyTop + 20);
      const k = clamp(1 - gap / (vh * 0.6));
      card.style.setProperty('--k', k.toFixed(4));
    });

    return navDark;
  });
})();
