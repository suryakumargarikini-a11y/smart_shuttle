const sceneImage = new URL('./hero-scene.webp', import.meta.url).href;

export function initHero(root) {
  if (!root || root.dataset.illustrated) return;
  root.dataset.illustrated = 'true';
  root.classList.add('shuttle-hero-scene');
  const poster = root.querySelector('.hero-scene-poster') || document.createElement('img');
  poster.className = 'hero-scene-poster';
  poster.src = sceneImage;
  poster.width = 1260;
  poster.height = 840;
  poster.alt = 'A letterpress-style illustration of students waiting beside a burnt-orange and cream campus bus, with a clock tower and trees behind them.';
  if (!poster.isConnected) root.append(poster);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.createElement('canvas');
  overlay.className = 'field-guide-flight';
  overlay.setAttribute('aria-hidden', 'true');
  const ink = overlay.getContext('2d');
  if (!ink) return;
  root.append(overlay);

  let visible = false;
  let frame = 0;
  let lastPaint = 0;
  let previousTime = 0;
  let flightTime = 0;
  function paint(now) {
    frame = 0;
    if (!visible || document.hidden || reducedMotion.matches) {
      previousTime = 0;
      ink.clearRect(0, 0, overlay.width, overlay.height);
      return;
    }
    if (previousTime) flightTime += Math.min(now - previousTime, 80);
    previousTime = now;
    if (now - lastPaint > 65) {
      lastPaint = now;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.round(root.clientWidth * ratio);
      const height = Math.round(root.clientHeight * ratio);
      if (overlay.width !== width || overlay.height !== height) {
        overlay.width = width;
        overlay.height = height;
      }
      ink.clearRect(0, 0, width, height);
      const t = (flightTime % 19500) / 19500;
      // A single swallow passes through the wedge of sky above the clock tower.
      const scale = Math.max(width / 1260, height / 840);
      const x = (width - 1260 * scale) * .52 + (910 + t * 250) * scale;
      const y = (height - 840 * scale) * .52 + (104 - Math.sin(t * Math.PI) * 32 - t * 15) * scale;
      const wing = 2 + Math.sin(flightTime / 205) * 2.1;
      ink.save();
      ink.translate(x, y);
      ink.scale(scale, scale);
      ink.globalAlpha = Math.min(1, t * 14, (1 - t) * 14) * .82;
      ink.fillStyle = '#23442a';
      ink.beginPath();
      ink.moveTo(-7, -wing);
      ink.quadraticCurveTo(-3, -wing + .9, 0, 1.3);
      ink.quadraticCurveTo(3, -wing - 1.9, 7, -wing - 2);
      ink.quadraticCurveTo(3, -wing + 1, .5, 3.4);
      ink.quadraticCurveTo(-3, .6, -7, -wing);
      ink.fill();
      ink.restore();
    }
    frame = requestAnimationFrame(paint);
  }
  function resume() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  });
  observer.observe(root);
  reducedMotion.addEventListener('change', resume);
  document.addEventListener('visibilitychange', resume);
  root.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const box = root.getBoundingClientRect();
    root.style.setProperty('--print-x', ((event.clientX - box.left) / box.width - .5) * .9 + '%');
    root.style.setProperty('--print-y', ((event.clientY - box.top) / box.height - .5) * .65 + '%');
  });
  root.addEventListener('pointerleave', () => {
    root.style.removeProperty('--print-x');
    root.style.removeProperty('--print-y');
  });
}
