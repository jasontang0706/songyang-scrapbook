(async () => {
  // Play once per tab; skip for people who turn motion off.
  if (sessionStorage.getItem('introSeen')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9998;display:grid;place-items:center;' +
    'background:var(--bg-color,#393559);transition:opacity .6s';
  document.body.append(overlay);
  const close = () => {
    sessionStorage.setItem('introSeen', '1');
    overlay.style.opacity = 0;
    overlay.style.pointerEvents = 'none';
    setTimeout(() => overlay.remove(), 600);
  };
  overlay.onclick = close; // click to skip

  try {
    const res = await fetch('assets/signature-intro.svg');
    if (!res.ok) throw new Error(res.status);
    overlay.innerHTML = await res.text();
    const svg = overlay.querySelector('svg');
    svg.style.cssText = 'width:min(70vw,520px);height:auto;overflow:visible';

    const dots = svg.querySelectorAll('circle');
    dots.forEach((dot) => (dot.style.opacity = 0));

    // The file lists the strokes in the order a pen would make them.
    let delay = 100;
    const drawing = [...svg.querySelectorAll('path')].map((path, i, all) => {
      const length = path.getTotalLength();
      // long strokes are quicker per pixel than short, careful ones
      const duration = 9 * Math.pow(length, 0.75);
      delay += Number(path.dataset.pause) * 0.65; // pen lifting
      // eye first, then the beak (the last stroke)
      if (i === all.length - 1) {
        dots.forEach((dot) =>
          dot.animate([{ opacity: 1 }, { opacity: 1 }], {
            duration: 1,
            delay: delay - 150,
            fill: 'forwards',
          })
        );
      }
      path.style.strokeDasharray = `${length} ${length}`;
      path.style.visibility = 'hidden';
      const animation = path.animate(
        [
          { strokeDashoffset: length, visibility: 'visible' },
          { strokeDashoffset: 0, visibility: 'visible' },
        ],
        // speed up into each stroke and slow down at the end
        { duration, delay, fill: 'both', easing: 'cubic-bezier(.45,.1,.4,1)' }
      );
      delay += duration;
      return animation.finished;
    });

    await Promise.all(drawing);
    setTimeout(close, 350);
  } catch {
    close();
  }
})();
