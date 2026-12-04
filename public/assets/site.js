document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const status = button.closest('.install-block').querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = 'Install command copied.';
      button.textContent = 'Copied';
    } catch {
      status.textContent = 'Select the command above and copy it to your terminal.';
    }
  });
});

const search = document.querySelector('#product-search');
const platform = document.querySelector('#platform-filter');
if (search && platform) {
  const cards = [...document.querySelectorAll('.product-card')];
  const status = document.querySelector('.search-status');
  const empty = document.querySelector('.empty-results');
  function filter() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    cards.forEach(card => {
      card.hidden = !card.dataset.search.includes(query) || !card.dataset.platform.includes(platform.value);
      if (!card.hidden) count++;
    });
    status.textContent = `${count} ${count === 1 ? 'app' : 'apps'}`;
    empty.hidden = count > 0;
  }
  search.addEventListener('input', filter);
  platform.addEventListener('change', filter);
  // Restore browser-retained inputs after back navigation as well.
  window.addEventListener('pageshow', filter);
  filter();
}

const preview = document.querySelector('.image-preview');
if (preview && typeof preview.showModal === 'function') {
  let previousFocus;
  const close = () => preview.close();
  document.querySelectorAll('[data-preview]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      previousFocus = link;
      const source = link.querySelector('img');
      preview.querySelector('img').src = link.href;
      preview.querySelector('img').alt = source.alt;
      preview.querySelector('p').textContent = link.closest('figure').querySelector('figcaption').textContent;
      preview.showModal();
    });
  });
  preview.querySelector('.preview-close').addEventListener('click', close);
  preview.addEventListener('click', event => {
    const rect = preview.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  preview.addEventListener('close', () => previousFocus?.focus());
}

// Product tour videos autoplay muted, honor reduced motion, and can always be paused.
document.querySelectorAll('[data-tour]').forEach(video => {
  const toggle = video.parentElement.querySelector('[data-tour-toggle]');
  const sync = () => {
    if (!toggle) return;
    toggle.textContent = video.paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-pressed', String(video.paused));
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  toggle?.addEventListener('click', () => (video.paused ? video.play() : video.pause()));
  sync();
});
