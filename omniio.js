(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], dlg = $('#dlg'), body = $('#dlg .body');
  /* enlarged images and the copy button */
  $('#dlg .x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('click', async e => {
    const z = e.target.closest('.zoom');
    if (z) { const i = z.querySelector('img').cloneNode(); i.loading = 'eager'; $('#dlg .t').textContent = i.alt; body.replaceChildren(i); dlg.showModal(); }
    else if (e.target.id === 'copy') { await navigator.clipboard.writeText($('#bib').textContent); e.target.textContent = 'Copied'; setTimeout(() => { e.target.textContent = 'Copy'; }, 1600); }
  });
  /* one sound at a time */
  const media = $$('video,audio'), stop = m => media.forEach(x => { if (x !== m) x.pause(); });
  media.forEach(m => m.addEventListener('play', () => stop(m)));
  /* the film shows its title page with one play button; the browser's controls appear once it plays */
  { const box = $('.film'), v = $('video', box), b = document.createElement('button'); b.type = 'button'; b.className = 'start'; b.setAttribute('aria-label', 'Play the introduction video'); v.controls = false; box.append(b);
    const go = () => { if (!b.isConnected) return; b.remove(); v.controls = true; v.play(); v.focus(); }; b.addEventListener('click', go); v.addEventListener('click', go); }
  /* examples */
  const tabs = $$('[role=tab]'), show = t => { stop(null); tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(t)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus(); }); });
  /* sound players */
  $$('.aud').forEach(el => {
    const a = $('audio', el), b = $('.play', el), w = $('.wave', el), now = $('.now', el), paint = () => { now.style.left = (a.duration ? a.currentTime / a.duration * 100 : 0) + '%'; };
    const tick = () => { paint(); if (!a.paused) requestAnimationFrame(tick); };
    b.addEventListener('click', () => a.paused ? a.play() : a.pause());
    a.addEventListener('play', () => { el.classList.add('on'); b.textContent = 'Pause'; tick(); });
    a.addEventListener('pause', () => { el.classList.remove('on'); b.textContent = 'Play'; paint(); });
    w.addEventListener('click', e => { const r = w.getBoundingClientRect(), f = (e.clientX - r.left) / r.width, go = () => { a.currentTime = f * a.duration; a.play(); }; if (a.duration) go(); else { a.addEventListener('loadedmetadata', go, { once: true }); a.load(); } });
  });
  /* Skill hierarchy */
  const map = $('#skillmap'), picks = $$('.pick', map);
  picks.forEach(p => p.addEventListener('click', () => {
    const on = p.getAttribute('aria-pressed') !== 'true', use = on ? p.dataset.uses.split(' ') : [];
    picks.forEach(x => x.setAttribute('aria-pressed', on && x === p)); map.classList.toggle('lit', on); $$('[data-id]', map).forEach(x => x.classList.toggle('on', use.includes(x.dataset.id)));
  }));
})();
