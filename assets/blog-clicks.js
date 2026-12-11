(() => {
  const grid = document.querySelector('#blog-guides, #case-studies');
  if (!grid) return;

  const endpoint = '/api/blog-clicks';
  const formatter = new Intl.NumberFormat('en');
  const labels = new Map();

  async function showClicks() {
    try {
      const response = await fetch(endpoint, { signal: AbortSignal.timeout(6000) });
      if (!response.ok) return;
      const { clicks } = await response.json();

      for (const card of grid.querySelectorAll('a.cw-guide')) {
        const path = new URL(card.href).pathname;
        const count = Object.hasOwn(clicks, path) ? clicks[path] : 0;
        const date = card.querySelector('.cw-guide-date');
        if (!date || !Number.isSafeInteger(count) || count < 0) continue;

        let label = labels.get(card);
        if (!label) {
          const meta = document.createElement('div');
          meta.className = 'blog-card-meta';
          label = document.createElement('span');
          label.className = 'blog-click-count';
          label.setAttribute('role', 'img');
          date.replaceWith(meta);
          meta.append(date, label);
          labels.set(card, label);
        }
        const number = formatter.format(count);
        label.textContent = number;
        label.setAttribute('aria-label', number + (count === 1 ? ' recorded visit' : ' recorded visits'));
      }
    } catch {
      // Leave the listing usable if the counter cannot be loaded.
    }
  }

  function recordClick(event) {
    if (!event.isTrusted || event.defaultPrevented) return;
    if (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0) return;
    const card = event.target.closest('a.cw-guide');
    if (!card || card.parentElement !== grid || card.origin !== location.origin) return;

    const url = endpoint + '?article=' + encodeURIComponent(new URL(card.href).pathname);
    if (!navigator.sendBeacon(url)) {
      fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
    }
  }

  grid.addEventListener('click', recordClick);
  grid.addEventListener('auxclick', recordClick);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) showClicks();
  });
  showClicks();
})();
