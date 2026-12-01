(() => {
  const modal = document.getElementById('schoolPageModal');
  const frame = document.getElementById('schoolPageModalFrame');
  const title = document.getElementById('schoolPageModalTitle');
  if (!modal || !frame || !title) return;

  const routes = {
    '#education': { url: 'teachers.html', title: 'معلمان و کادر آموزشی' },
    '#students': { url: 'directory.html?type=students', title: 'دانش‌آموزان برتر' },
    '#achievements': { url: 'directory.html?type=honors', title: 'رتبه‌های برتر کنکور' }
  };
  let lastFocus = null;

  function routeFor(anchor) {
    const href = anchor.getAttribute('href') || '';
    if (routes[href]) return routes[href];
    if (/^(\.\/)?sample-questions\.html(?:[?#].*)?$/i.test(href))
      return { url: href, title: 'نمونه‌سؤال‌ها' };
    if (/^(\.\/)?teachers\.html(?:[?#].*)?$/i.test(href))
      return { url: href, title: 'معلمان و کادر آموزشی' };
    if (/^(\.\/)?directory\.html(?:[?#].*)?$/i.test(href)) {
      const isHonors = /type=honors/.test(href);
      return { url: href, title: isHonors ? 'رتبه‌های برتر کنکور' : 'دانش‌آموزان برتر' };
    }
    return null;
  }

  function openModal(route, trigger) {
    lastFocus = trigger || document.activeElement;
    title.textContent = route.title;
    frame.src = route.url;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('school-modal-open');
    modal.querySelector('.school-page-modal__close')?.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('school-modal-open');
    frame.src = 'about:blank';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.addEventListener('click', event => {
    const closeButton = event.target.closest('[data-modal-close]');
    if (closeButton) { closeModal(); return; }
    const anchor = event.target.closest('a[href]');
    if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const route = routeFor(anchor);
    if (!route) return;
    event.preventDefault();
    openModal(route, anchor);
  });

  // the framed page asks us to close (back link / Escape pressed inside the iframe)
  window.addEventListener('message', event => {
    if (event.source === frame.contentWindow && event.data && event.data.type === 'dekhoda-close-modal') closeModal();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });
})();
