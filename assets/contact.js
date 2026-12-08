// Contact page: animates the FAQ answers opening and closing. Shared behaviour is in site.js.
// Without motion the <details> elements open and close instantly, as the browser does by default.
(() => {
  const { motion } = window.Terraly;
  if (!motion) return;

  document.querySelectorAll('details.qa').forEach((details) => {
    const summary = details.querySelector('summary');
    const answer = details.querySelector('.qa__a');
    let animation = null;

    summary.addEventListener('click', (event) => {
      event.preventDefault();
      if (animation) animation.cancel();

      const opening = !details.open;
      if (opening) details.open = true;
      const full = `${answer.scrollHeight}px`;

      animation = answer.animate(
        { height: opening ? ['0px', full] : [full, '0px'], opacity: opening ? [0, 1] : [1, 0] },
        { duration: 420, easing: 'cubic-bezier(.2, .7, .2, 1)' },
      );
      animation.onfinish = () => {
        animation = null;
        if (!opening) details.open = false;
      };
    });
  });
})();
