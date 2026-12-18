const seenKey = 'nijtec-christmas-2026';
const snowKey = 'nijtec-snow-off-2026';

function stored(key) {
  try { return sessionStorage.getItem(key) === '1'; }
  catch { return false; }
}

function remember(key, value) {
  try { sessionStorage.setItem(key, value ? '1' : '0'); }
  catch { /* The controls still work when storage is disabled. */ }
}

export function start(end) {
  if (Date.now() >= end) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/winter/december.css?v=2';
  css.onload = () => showWinter(end, css);
  document.head.append(css);
}

function showWinter(end, css) {
  const season = new AbortController();
  const { signal } = season;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const snow = document.createElement('div');
  snow.className = 'winter-snow';
  snow.setAttribute('aria-hidden', 'true');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'winter-toggle';
  let disabled = stored(snowKey);
  let timer;

  function updateSnow() {
    toggle.hidden = motion.matches;
    toggle.textContent = disabled ? 'Sneeuw aanzetten' : 'Sneeuw uitzetten';
    snow.hidden = disabled || motion.matches;
    if (snow.hidden || snow.childElementCount) return;
    for (let i = 0; i < 72; i++) {
      const flake = document.createElement('i');
      const depth = Math.random();
      const duration = 21 - depth * 10;
      flake.style.left = ((i * 17 % 72) + .5) / 72 * 100 + '%';
      flake.style.width = (i % 7 === 0 ? 11 + depth * 6 : 3 + depth * 4) + 'px';
      flake.style.opacity = .58 + depth * .34;
      flake.style.animationDuration = duration + 's';
      flake.style.animationDelay = -Math.random() * duration + 's';
      snow.append(flake);
    }
  }

  function checkTime() {
    clearTimeout(timer);
    const remaining = end - Date.now();
    if (remaining > 0) {
      // Recheck the clock periodically and after restoring a sleeping tab.
      timer = setTimeout(checkTime, Math.min(remaining, 3600000));
      return true;
    }
    season.abort();
    snow.remove();
    toggle.remove();
    css.remove();
    return false;
  }

  if (!checkTime()) return;
  window.addEventListener('pageshow', checkTime, { signal });
  document.addEventListener('visibilitychange', checkTime, { signal });
  motion.addEventListener('change', updateSnow, { signal });
  toggle.addEventListener('click', () => {
    disabled = !disabled;
    remember(snowKey, disabled);
    updateSnow();
  });
  updateSnow();
  document.body.append(snow);
  document.querySelector('.footer-info').append(toggle);

  // Leave direct section links and visitors already interacting with the page alone.
  if (stored(seenKey) || location.hash || window.scrollY > 64 ||
      document.activeElement !== document.body) return;
  const card = document.createElement('dialog');
  if (!card.showModal) return;
  card.className = 'winter-card';
  card.setAttribute('aria-label', 'Kerstgroet van Nijtec');
  card.setAttribute('data-nosnippet', '');
  card.innerHTML = `
    <button type="button" aria-label="Kerstgroet sluiten" autofocus>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 4L16 16M4 16L16 4" stroke="currentColor" stroke-width="1.7"/>
      </svg>
    </button>
    <p><span>Nijtec wenst u</span> fijne kerstdagen<br> en een succesvol <strong>2027.</strong></p>
    <div aria-hidden="true"></div>`;
  document.body.append(card);
  card.showModal();
  remember(seenKey, true);

  const greeting = new AbortController();
  const options = { signal: greeting.signal };
  function close() {
    greeting.abort();
    card.close();
    card.remove();
  }
  signal.addEventListener('abort', close, { once: true });
  window.addEventListener('pagehide', close, options);
  card.querySelector('button').addEventListener('click', close, options);
  card.addEventListener('cancel', close, options);
  card.addEventListener('click', e => {
    if (e.target !== card) return;
    const r = card.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  }, options);
  window.addEventListener('scroll', () => {
    if (window.scrollY > 64) close();
  }, { ...options, passive: true });
}
