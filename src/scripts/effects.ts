// Site-wide motion: 3D scroll reveals and pointer tilt.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

// Reveal elements as they scroll into view.
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const el = e.target as HTMLElement;
        el.classList.add('in');
        io.unobserve(el);
        // Drop the stagger delay once revealed so hover tilt responds instantly.
        el.addEventListener('transitionend', () => el.style.setProperty('--d', '0ms'), { once: true });
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
);
document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
  if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${(i % 4) * 80}ms`);
  io.observe(el);
});

// Fit a line of display type ([data-fit]) to the full width of its box.
// The CSS gives a close size first, so the page reads the same with script off.
const fitAll = () =>
  document.querySelectorAll<HTMLElement>('[data-fit]').forEach((f) => {
    const box = f.parentElement!;
    const cs = getComputedStyle(box);
    const w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    f.style.display = 'inline-block';
    f.style.fontSize = '100px';
    const tw = f.getBoundingClientRect().width;
    f.style.display = '';
    if (tw) f.style.fontSize = `${Math.floor((100 * w * 100) / tw) / 100}px`;
  });
fitAll();
document.fonts?.ready.then(fitAll);
addEventListener('resize', fitAll);

// 3D tilt toward the pointer (mouse/pen only).
if (!reduceMotion) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 8;
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(px - 0.5) * max * 2}deg`);
      el.style.setProperty('--rx', `${(0.5 - py) * max * 2}deg`);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
      el.classList.add('tilting');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('tilting');
    });
  });
}
