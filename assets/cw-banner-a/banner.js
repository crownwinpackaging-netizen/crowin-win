/* Crown Win · Homepage A
 * Each row sets start time in seconds, label, title, emphasis, description and chapter name.
 * Keep the first row in sync with the static fallback in the homepage markup.
 */
(() => {
  'use strict';
  const chapters = [
    [
      0,
      "Dongguan, China",
      "Custom boxes.",
      "Factory direct.",
      "We design, prototype and manufacture packaging for beauty and skincare brands.",
      "Factory"
    ],
    [
      5,
      "Custom inserts",
      "A place for",
      "every piece.",
      "One fitted tray holds three bottles and a product card, each in its own slot.",
      "Inserts"
    ],
    [
      15,
      "Box construction",
      "Double doors.",
      "Hidden drawer.",
      "Two doors open to reveal fitted compartments and a pull-out drawer.",
      "Structure"
    ],
    [
      20,
      "Finishing touches",
      "Gold foil.",
      "Matching bags.",
      "Choose the paper, colour and finish for a coordinated set of boxes and bags.",
      "Finishes"
    ],
    [
      25,
      "Flexible production",
      "From samples",
      "to full runs.",
      "We combine hand assembly and automation to suit your order size.",
      "Production"
    ],
    [
      32.5,
      "Quality control",
      "Final checks.",
      "Fast dispatch.",
      "Send us your product dimensions, quantity and deadline for a factory quote.",
      "Dispatch"
    ]
  ];
  const root = document.getElementById('cwpa-banner');
  if (!root || root.dataset.mounted) return;
  root.dataset.mounted = 'true';
  const base = new URL('.', document.currentScript.src);
  const el = key => root.querySelector('#cwpa-' + key);
  const video = el('film');
  video.defaultPlaybackRate = 1.5;
  const sound = el('sound');
  const toggle = el('play');
  const copy = root.querySelector('.cwpa-copy');
  const portrait = matchMedia('(max-width:960px) and (orientation:portrait)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const pad = n => String(n).padStart(2, '0');
  let active = -1;
  let frame = 0;
  let revision = 0;
  let pending = null;
  let autoResume = false;
  let visible = true;
  const markers = chapters.map(([at, , , , , name]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = name;
    button.setAttribute('aria-label', 'View ' + name);
    button.addEventListener('click', () => {
      if (pending) {
        pending.at = at + 0.04;
        pending.run = true;
      } else {
        video.currentTime = at + 0.04;
      }
      play();
    });
    el('steps').append(button);
    return button;
  });
  el('all').textContent = pad(markers.length);
  function paint() {
    const t = video.currentTime;
    let index = 0;
    for (let i=1; i<chapters.length && t>=chapters[i][0]; ++i) index = i;
    if (active !== index) {
      ['eyebrow','one','two','sub'].forEach((id,i) => {
        el(id).textContent = chapters[index][i+1];
      });
      if (active !== -1) {
        copy.classList.remove('cwpa-enter');
        void copy.offsetHeight;
        copy.classList.add('cwpa-enter');
      }
      active = index;
      el('now').textContent = pad(index + 1);
      markers.forEach((b, i) => {
        b.setAttribute('aria-current', String(i===index));
        b.style.setProperty('--x', i<index ? '1' : '0');
      });
    }
    const from = chapters[index][0];
    const to = index+1<chapters.length ? chapters[index+1][0] : 39.53;
    markers[index].style.setProperty('--x', String(Math.max(0, Math.min(1,(t-from)/(to-from)))));
  }
  function draw() {
    paint();
    frame = video.paused ? 0 : requestAnimationFrame(draw);
  }
  function reflect() {
    toggle.classList.toggle('cwpa-stopped', video.paused);
    toggle.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
    sound.classList.toggle('cwpa-off', video.muted);
    sound.setAttribute('aria-pressed', String(!video.muted));
    sound.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Mute');
    sound.querySelector('span').textContent = video.muted ? 'Sound off' : 'Sound on';
  }
  function play() {
    if (document.hidden || !visible) { autoResume = true; return; }
    autoResume = false;
    video.play().catch(reflect);
  }
  function load(initial) {
    const state = pending || {at:initial ? 0 : video.currentTime,
      run:initial ? !reduced.matches : !video.paused};
    const token = ++revision;
    const variant = portrait.matches ? 'phone' : 'desktop';
    pending = state;
    video.pause();
    video.poster = new URL(variant+'.jpg',base).href;
    video.onloadedmetadata = () => {
      if (token !== revision) return;
      if (state.at > 0) video.currentTime = Math.min(state.at, video.duration-.02);
      pending = null;
      root.classList.add('cwpa-ready');
      paint();
      if (state.run) play();
      reflect();
    };
    video.onerror = () => {
      if (token !== revision) return;
      pending = null;
      root.classList.remove('cwpa-ready');
      video.pause();
      video.style.visibility = 'hidden';
    };
    video.style.removeProperty('visibility');
    video.src = new URL(variant+'.mp4',base).href;
    video.load();
    video.playbackRate = video.defaultPlaybackRate;
  }
  toggle.addEventListener('click', () => {
    if (pending) pending.run = video.paused;
    if (video.paused) play();
    else { autoResume = false; video.pause(); }
  });
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      if (pending) pending.run = true;
      play();
    }
    reflect();
  });
  video.addEventListener('play', () => {
    cancelAnimationFrame(frame);
    draw();
    reflect();
  });
  video.addEventListener('pause', () => {
    cancelAnimationFrame(frame);
    reflect();
  });
  video.addEventListener('seeked', paint);
  video.addEventListener('volumechange', reflect);
  const paris = document.getElementById('home-banner-paris');
  let timer;
  function returnToFilm() {
    paris.hidden = true;
    root.inert = false;
    root.style.visibility = '';
    if (pending) { pending.at = 0; pending.run = !reduced.matches; }
    else {
      video.currentTime = 0;
      paint();
      if (!reduced.matches) play();
    }
  }
  function scheduleReturn() {
    clearTimeout(timer);
    if (!paris.hidden && visible && !document.hidden && !paris.matches(':focus-within') && !reduced.matches)
      timer = setTimeout(returnToFilm, 6000);
  }
  video.addEventListener('ended', () => {
    autoResume = false;
    if (!paris.querySelector('img').naturalWidth) { returnToFilm(); return; }
    root.inert = true;
    root.style.visibility = 'hidden';
    paris.hidden = false;
    scheduleReturn();
  });
  paris.addEventListener('focusin', scheduleReturn);
  paris.addEventListener('focusout', () => setTimeout(scheduleReturn, 0));
  function checkVisibility() {
    if (!paris.hidden) { scheduleReturn(); return; }
    if (document.hidden || !visible) {
      if (!video.paused) { autoResume = true; video.pause(); }
    } else if (autoResume && !pending) play();
  }
  document.addEventListener('visibilitychange', checkVisibility);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      checkVisibility();
    });
    observer.observe(root.closest('.cw-stage'));
  }
  document.addEventListener('play', event => {
    if (event.target !== video && event.target instanceof HTMLMediaElement && !event.target.muted) {
      autoResume = false;
      if (pending) pending.run = false;
      video.pause();
    }
  }, true);
  function watch(mq, fn) {
    if (mq.addEventListener) mq.addEventListener('change',fn);
    else mq.addListener(fn);
  }
  watch(portrait, () => load(false));
  watch(reduced, () => {
    if (!paris.hidden) { clearTimeout(timer); returnToFilm(); }
    if (reduced.matches) {
      if (pending) pending.run = false;
      autoResume = false;
      video.pause();
    }
  });
  video.muted = true;
  paint();
  reflect();
  load(true);
})();
