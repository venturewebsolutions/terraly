// Home page scroll effects. Shared behaviour is in site.js.
(() => {
  const { motion, clamp, ease, onScroll } = window.Terraly;

  const hero = document.querySelector('[data-hero]');
  const venn = document.querySelector('[data-venn]');
  const statement = document.querySelector('.intro__statement');
  const lead = document.querySelector('.intro__lead');
  const pin = document.querySelector('.intro__pin');
  const services = document.querySelector('[data-services]');
  const servicesTrack = services.querySelector('[data-services-track]');
  const wide = window.matchMedia('(min-width: 900px)');

  // Split the statement into letters (inside unbreakable words) so they can change colour one by one.
  // The heading keeps its full text as its accessible name, and the letter spans are hidden from screen readers.
  const letters = [];
  if (motion) {
    statement.setAttribute('aria-label', statement.textContent.trim());
    const walker = document.createTreeWalker(statement, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.data.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const word = document.createElement('span');
        word.className = 'word';
        word.setAttribute('aria-hidden', 'true');
        for (const c of part) {
          const ch = document.createElement('span');
          ch.className = 'ch';
          ch.textContent = c;
          word.append(ch);
          letters.push(ch);
        }
        frag.append(word);
      });
      node.replaceWith(frag);
    });
  }

  // The hero heading's last word changes every few seconds (motion only; otherwise it stays on "Save").
  const words = [...document.querySelectorAll('[data-words] em')];
  if (motion && words.length > 1) {
    let current = 0;
    setInterval(() => {
      if (document.hidden) return;
      const next = (current + 1) % words.length;
      words.forEach((w) => w.classList.remove('is-off'));
      words[current].classList.replace('is-on', 'is-off');
      words[next].classList.add('is-on');
      current = next;
    }, 2500);
  }

  // Opportunity breakdown: the arrows, or dragging the figures sideways, move between them.
  // A copy of the last figure sits before the first and a copy of the first after the last, so moving on
  // from either end slides onwards to the copy, then jumps unseen to the real figure it copies.
  const opps = document.querySelector('[data-opps]');
  if (opps) {
    const viewport = opps.querySelector('.opps__viewport');
    const track = opps.querySelector('.opps__track');
    const slides = [...track.children];
    const count = slides.length;
    const hideCopy = (el) => { el.setAttribute('aria-hidden', 'true'); el.inert = true; el.removeAttribute('aria-label'); return el; };
    track.prepend(hideCopy(slides[count - 1].cloneNode(true)));
    track.append(hideCopy(slides[0].cloneNode(true)));
    let pos = 1;

    const place = (animate, dx = 0) => {
      track.style.transition = animate && motion ? '' : 'none';
      track.style.transform = `translateX(calc(${pos * -100}% + ${dx}px))`;
    };
    // The bar of the figure coming in starts growing as soon as it sets off (go). When the slider jumps from
    // a copy to the real figure, the real bar picks up the copy's growth where it had got to, so nothing jumps.
    const bar = (n) => track.children[n].querySelector('.opps__bar');
    const settle = () => {
      let growth = null;
      if (pos === 0 || pos === count + 1) {
        const [running] = bar(pos).getAnimations();
        growth = running ? running.currentTime : 'done';
        pos = pos === 0 ? count : 1;
        place(false);
        if (growth === 'done') track.classList.add('is-jumping');
      }
      [...track.children].forEach((slide, n) => slide.classList.toggle('is-current', n === pos));
      slides.forEach((slide, n) => {
        slide.inert = n !== pos - 1;
        slide.setAttribute('aria-hidden', String(n !== pos - 1));
      });
      if (growth === 'done') { track.getBoundingClientRect(); track.classList.remove('is-jumping'); }
      else if (growth !== null) { const [restart] = bar(pos).getAnimations(); if (restart) restart.currentTime = growth; }
    };
    const go = (step) => {
      if (pos === 0 || pos === count + 1) { settle(); track.getBoundingClientRect(); }
      pos += step;
      track.children[pos].classList.add('is-current');
      place(true);
      if (!motion) settle();
    };
    track.addEventListener('transitionend', (e) => { if (e.target === track) settle(); });
    opps.querySelector('[data-opps-prev]').addEventListener('click', () => go(-1));
    opps.querySelector('[data-opps-next]').addEventListener('click', () => go(1));

    // The figures follow the pointer while dragging. On release they move on if dragged far enough
    // (a fifth of the card) or flicked, otherwise they slide back.
    let drag = null;
    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (pos === 0 || pos === count + 1) settle();
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, active: false };
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!drag) return;
      drag.dx = e.clientX - drag.x;
      if (!drag.active && Math.abs(drag.dx) > 4) { drag.active = true; viewport.classList.add('is-dragging'); }
      if (drag.active) place(false, drag.dx);
    });
    const release = () => {
      if (!drag) return;
      const { dx, t, active } = drag;
      drag = null;
      viewport.classList.remove('is-dragging');
      if (!active) return;
      const flick = Math.abs(dx) / (performance.now() - t) > 0.5;
      if (Math.abs(dx) > viewport.offsetWidth / 5 || flick) go(dx < 0 ? 1 : -1);
      else place(true);
    };
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);

    place(false);
    settle();
  }

  // When a card's button gets keyboard focus while the section is pinned, scroll the page to where that card is in view,
  // rather than letting the browser shift the clipped row sideways on its own.
  services.addEventListener('focusin', (e) => {
    if (!motion || !wide.matches) return;
    const card = e.target.closest('.service');
    if (!card) return;
    card.parentElement.parentElement.scrollLeft = 0;
    const top = services.getBoundingClientRect().top + window.scrollY;
    if (window.Terraly.lenis) window.Terraly.lenis.scrollTo(top + card.offsetLeft, { immediate: true });
    else window.scrollTo({ top: top + card.offsetLeft, behavior: 'instant' });
  });

  onScroll((vh) => {
    if (!motion) return hero.getBoundingClientRect().bottom > 80;

    let navDark = false;
    const r = hero.getBoundingClientRect();
    // The pinned stretch at the end of the hero (--pin in home.css) is left out, so the card finishes shrinking at the same point as before.
    const pinned = Math.max(0, lead.offsetHeight - pin.offsetHeight);
    const travel = Math.max(1, hero.offsetHeight - vh - pinned);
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
    // The letters turn moss one by one, starting a fifth of a screen's scroll before the card and statement pin.
    // The last one turns a fifth of a screen's scroll before they unpin, so the finished statement holds for a moment.
    const early = vh * 0.2;
    const hold = vh * 0.2;
    const lit = Math.round(clamp((early - lead.getBoundingClientRect().top) / Math.max(1, pinned + early - hold)) * letters.length);
    letters.forEach((ch, i) => ch.classList.toggle('is-on', i < lit));

    const swap = clamp((cardTop - st.bottom) / 80);
    hero.style.setProperty('--dim', (clamp((cardBottom - st.top) / 80) * (1 - swap)).toFixed(3));
    hero.style.setProperty('--swap', swap.toFixed(3));

    const vr = venn.getBoundingClientRect();
    const v = ease(clamp((vh * 1.1 - (vr.top + vr.height / 2)) / (vh * 0.8)));
    const shift = 75 * v;
    venn.querySelectorAll('[data-c="a"]').forEach((c) => c.setAttribute('cx', 150 + shift));
    venn.querySelectorAll('[data-c="b"]').forEach((c) => c.setAttribute('cx', 450 - shift));
    venn.querySelector('[data-t="a"]').setAttribute('x', 80 + shift);
    venn.querySelector('[data-t="b"]').setAttribute('x', 520 - shift);
    const mid = venn.querySelector('[data-t="mid"]');
    mid.style.opacity = clamp((v - 0.7) / 0.3).toFixed(3);
    venn.querySelectorAll('[data-t="a"], [data-t="b"]').forEach((l) => { l.style.opacity = (1 - clamp((v - 0.75) / 0.25) * 0.15).toFixed(3); });

    // What we do (wide screens, see home.css): the cards move left by as much as the page has scrolled into the
    // pinned section, until the last card sits where the first one started.
    if (wide.matches) {
      const first = servicesTrack.firstElementChild;
      const travel = Math.max(0, servicesTrack.scrollWidth - first.offsetWidth);
      services.style.setProperty('--travel', `${travel}px`);
      const x = Math.min(travel, Math.max(0, -services.getBoundingClientRect().top));
      servicesTrack.style.transform = `translateX(${-x}px)`;
    } else {
      services.style.removeProperty('--travel');
      servicesTrack.style.transform = '';
    }

    return navDark;
  });
})();
