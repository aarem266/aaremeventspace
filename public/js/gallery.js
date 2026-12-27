/* AAREM — Gallery filtering + lightbox */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.masonry .media-frame');
  const lightbox = document.querySelector('.lightbox');
  if (!items.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      items.forEach((item) => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.display = match ? '' : 'none';
      });
    });
  });

  if (!lightbox) return;
  const lbFrame = lightbox.querySelector('.lightbox-media');
  const lbCaption = lightbox.querySelector('.lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  let visibleItems = [];
  let currentIndex = 0;

  function openAt(item) {
    visibleItems = Array.from(items).filter((i) => i.style.display !== 'none');
    currentIndex = visibleItems.indexOf(item);
    if (currentIndex < 0) return;
    render();
    lightbox.classList.add('is-open');
    document.body.classList.add('nav-open');
    document.documentElement.classList.add('nav-open');
  }

  function render() {
    const item = visibleItems[currentIndex];
    if (!item) return;
    const artType = item.dataset.art || 'backwater';
    lbFrame.innerHTML = '';
    lbFrame.setAttribute('data-art', artType);
    // Re-run the same art builder used for the thumbnails by cloning markup
    const clone = item.cloneNode(true);
    clone.querySelectorAll('.frame-tag').forEach((t) => t.remove());
    lbFrame.appendChild(clone.querySelector('svg') ? clone.querySelector('svg') : document.createTextNode(''));
    if (!lbFrame.querySelector('svg')) {
      // fallback: rebuild via media-art if available
      lbFrame.dispatchEvent(new Event('needs-art'));
    }
    lbCaption.textContent = item.dataset.caption || '';
  }

  items.forEach((item) => {
    item.addEventListener('click', () => openAt(item));
  });

  closeBtn && closeBtn.addEventListener('click', () => {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    document.documentElement.classList.remove('nav-open');
  });
  prevBtn && prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    render();
  });
  nextBtn && nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % visibleItems.length;
    render();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeBtn.click();
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
  });
})();
