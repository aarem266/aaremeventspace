/* AAREM — spatial gallery, filtering and image viewer. */
(function () {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const wall = document.querySelector('.gallery-wall');
  const items = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.querySelector('.lightbox');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!items.length || !lightbox) return;

  const lbFrame = lightbox.querySelector('.lightbox-media');
  const lbCaption = lightbox.querySelector('.lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');
  const nativeDialog = typeof lightbox.showModal === 'function';
  let visibleItems = items;
  let currentIndex = 0;
  let opener;

  // Shift the photograph planes at different speeds while the quote stays centered.
  let sceneFrame = null;
  let scenePointerX;
  let scenePointerY;
  wall.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    scenePointerX = event.clientX;
    scenePointerY = event.clientY;
    if (sceneFrame !== null) return;
    sceneFrame = requestAnimationFrame(() => {
      sceneFrame = null;
      const rect = wall.getBoundingClientRect();
      const x = (scenePointerX - rect.left) / rect.width - 0.5;
      const y = (scenePointerY - rect.top) / rect.height - 0.5;
      wall.style.setProperty('--scene-x', `${x * 52}px`);
      wall.style.setProperty('--scene-y', `${y * 38}px`);
    });
  });
  function resetScene() {
    if (sceneFrame !== null) cancelAnimationFrame(sceneFrame);
    sceneFrame = null;
    wall.style.removeProperty('--scene-x');
    wall.style.removeProperty('--scene-y');
  }
  wall.addEventListener('pointerleave', resetScene);
  wall.addEventListener('pointercancel', resetScene);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((other) => {
        other.classList.toggle('active', other === btn);
        other.setAttribute('aria-pressed', String(other === btn));
      });
      const filter = btn.dataset.filter;
      items.forEach((item) => {
        item.hidden = filter !== 'all' && !item.dataset.category.split(' ').includes(filter);
      });
      visibleItems = items.filter((item) => !item.hidden);
    });
  });

  function render() {
    const item = visibleItems[currentIndex];
    const thumbnail = item.querySelector('img');
    const preview = new Image();
    preview.alt = thumbnail.alt;
    preview.decoding = 'async';
    preview.src = thumbnail.currentSrc || thumbnail.src;
    lbFrame.replaceChildren(preview);

    // Show the cached preview first, then replace it with the uncropped photograph.
    const fullImage = new Image();
    fullImage.alt = thumbnail.alt;
    fullImage.decoding = 'async';
    fullImage.onload = () => {
      if (lbFrame.firstElementChild === preview) lbFrame.replaceChildren(fullImage);
    };
    fullImage.src = thumbnail.dataset.fullSrc || thumbnail.src;
    lbCaption.textContent = `${item.dataset.caption} · ${currentIndex + 1} / ${visibleItems.length}`;
    prevBtn.hidden = nextBtn.hidden = visibleItems.length < 2;
  }

  function openAt(item) {
    currentIndex = visibleItems.indexOf(item);
    if (currentIndex < 0) return;
    opener = item;
    resetScene();
    render();
    if (nativeDialog) lightbox.showModal();
    else lightbox.setAttribute('open', '');
    document.documentElement.classList.add('gallery-lightbox-open');
    closeBtn.focus();
  }

  function moveBy(offset) {
    currentIndex = (currentIndex + offset + visibleItems.length) % visibleItems.length;
    render();
  }

  items.forEach((item) => {
    let frame = null;
    let pointerX;
    let pointerY;
    item.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      item.classList.add('is-lit');
      if (reducedMotion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        // Read the stationary button rather than its tilted inner face.
        const rect = item.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (pointerX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (pointerY - rect.top) / rect.height));
        item.style.setProperty('--tilt-x', `${(0.5 - y) * 15}deg`);
        item.style.setProperty('--tilt-y', `${(x - 0.5) * 15}deg`);
        item.style.setProperty('--light-x', `${x * 100}%`);
        item.style.setProperty('--light-y', `${y * 100}%`);
      });
    });
    function resetTilt() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      item.classList.remove('is-lit');
      ['--tilt-x', '--tilt-y', '--light-x', '--light-y'].forEach((property) => item.style.removeProperty(property));
    }
    item.addEventListener('pointerleave', resetTilt);
    item.addEventListener('pointercancel', resetTilt);
    item.addEventListener('click', () => {
      resetTilt();
      openAt(item);
    });
  });

  function finishClose() {
    document.documentElement.classList.remove('gallery-lightbox-open');
    opener?.focus({ preventScroll: true });
  }
  function closeViewer() {
    if (nativeDialog) lightbox.close();
    else {
      lightbox.removeAttribute('open');
      finishClose();
    }
  }

  // Allow horizontal swipes between photos while preserving vertical scrolling and zooming.
  let swipeStart;
  let swiped = false;
  lightbox.addEventListener('pointerdown', (event) => {
    swiped = false;
    swipeStart = event.pointerType === 'touch' && event.isPrimary && lbFrame.contains(event.target)
      ? { x: event.clientX, y: event.clientY }
      : null;
  });
  lightbox.addEventListener('pointerup', (event) => {
    if (swipeStart && visibleItems.length > 1) {
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped = true;
        moveBy(dx < 0 ? 1 : -1);
      }
    }
    swipeStart = null;
  });
  lightbox.addEventListener('pointercancel', () => { swipeStart = null; });

  closeBtn.addEventListener('click', closeViewer);
  prevBtn.addEventListener('click', () => moveBy(-1));
  nextBtn.addEventListener('click', () => moveBy(1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox && !swiped) closeViewer();
  });
  lightbox.addEventListener('close', finishClose);
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveBy(event.key === 'ArrowLeft' ? -1 : 1);
    }
    if (!nativeDialog && event.key === 'Escape') closeViewer();
  });
})();
