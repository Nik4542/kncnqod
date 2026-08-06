(() => {
  const items = [...document.querySelectorAll('[data-gallery-item]')];
  const dialog = document.querySelector('[data-lightbox]');
  const stage = document.querySelector('[data-lightbox-stage]');
  const image = document.querySelector('[data-lightbox-image]');
  const counter = document.querySelector('[data-lightbox-counter]');
  const closeButton = document.querySelector('[data-lightbox-close]');
  const previousButton = document.querySelector('[data-lightbox-previous]');
  const nextButton = document.querySelector('[data-lightbox-next]');

  if (!items.length || !dialog || !stage || !image || !counter || !closeButton || !previousButton || !nextButton) return;

  let activeIndex = 0;
  let opener = null;

  const render = () => {
    const item = items[activeIndex];
    image.src = item.dataset.src;
    image.alt = item.dataset.alt || '';
    counter.textContent = `${activeIndex + 1} / ${items.length}`;
  };

  const open = (index, source) => {
    activeIndex = index;
    opener = source;
    render();
    document.body.classList.add('lightbox-is-open');
    dialog.showModal();
    closeButton.focus();
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  const step = (direction) => {
    activeIndex = (activeIndex + direction + items.length) % items.length;
    render();
  };

  items.forEach((item, index) => {
    item.addEventListener('click', () => open(index, item));
  });

  closeButton.addEventListener('click', close);
  previousButton.addEventListener('click', () => step(-1));
  nextButton.addEventListener('click', () => step(1));

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target === stage) close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('lightbox-is-open');
    image.removeAttribute('src');
    opener?.focus();
  });
})();
