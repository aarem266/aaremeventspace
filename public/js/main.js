/* AAREM — shared site behaviour */
(function () {
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero, .page-hero');
  const heroMedia = hero?.querySelector('.hero-media');
  const sections = Array.from(document.querySelectorAll('body > section, body > .backwater-divider, body > .site-footer'));
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeSection;
  let lastHeroShift;

  // Match the navigation to the content beneath it.
  function updateHeader(heroRect) {
    if (!header) return;
    const solid = window.scrollY > 60 || header.dataset.style === 'always-solid';
    const headerRect = header.getBoundingClientRect();
    const sectionPosition = header.classList.contains('interior-header')
      ? headerRect.bottom + 1
      : headerRect.height / 2;
    const coversHeader = (element) => {
      const rect = element.getBoundingClientRect();
      return rect.top <= sectionPosition && rect.bottom > sectionPosition;
    };
    if (!activeSection || !coversHeader(activeSection)) {
      activeSection = sections.find(coversHeader);
    }
    let theme = 'light';
    if (activeSection?.matches('.hero, .page-hero, .section-forest, .cta-band, .site-footer')) {
      theme = 'dark';
    } else if (activeSection?.classList.contains('section-beige')) {
      theme = 'beige';
    }
    if (hero?.classList.contains('hero')) {
      header.classList.toggle('hide-brand', heroRect.bottom > 0);
    }
    if (header.dataset.theme !== theme) header.dataset.theme = theme;
    if (header.classList.contains('is-solid') !== solid) {
      header.classList.toggle('is-solid', solid);
      header.classList.toggle('is-transparent', !solid);
    }
  }

  // The opening media moves more slowly than the text as the page scrolls.
  function updateView() {
    const rect = hero?.getBoundingClientRect();
    updateHeader(rect);
    if (heroMedia && !reducedMotion.matches) {
      const travelled = Math.max(0, Math.min(-rect.top, rect.height));
      const shift = Math.round(travelled) * 0.1;
      if (shift !== lastHeroShift) {
        heroMedia.style.setProperty('--hero-shift', `${shift}px`);
        lastHeroShift = shift;
      }
    }
  }

  let framePending = false;
  function scheduleViewUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(() => {
      framePending = false;
      updateView();
    });
  }
  updateView();
  window.addEventListener('scroll', scheduleViewUpdate, { passive: true });
  window.addEventListener('resize', scheduleViewUpdate);
  window.addEventListener('pageshow', scheduleViewUpdate);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', scheduleViewUpdate);
  else reducedMotion.addListener(scheduleViewUpdate);

  // Keep a poster visible until the decorative video has started playing.
  const heroVideo = heroMedia?.querySelector('video');
  const videoSources = heroVideo ? Array.from(heroVideo.querySelectorAll('source')).map((source) => ({
    url: source.src,
    media: source.media ? window.matchMedia(source.media) : null,
  })) : [];
  const portraitLayout = heroVideo && window.matchMedia('(max-width: 767px) and (orientation: portrait)');
  function updateHeroSource() {
    heroVideo.poster = portraitLayout.matches
      ? 'assets/optimized/hero-portrait-poster.webp'
      : 'assets/optimized/hero-poster.webp';
    const source = videoSources.find(({ media }) => !media || media.matches);
    // Assign the selected URL directly for mobile browsers that ignore media on video sources.
    if (source && heroVideo.src !== source.url) {
      heroMedia.classList.remove('is-playing');
      heroVideo.src = source.url;
    }
  }
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.autoplay = !reducedMotion.matches;
    updateHeroSource();
    heroVideo.addEventListener('timeupdate', () => {
      if (!heroVideo.paused && heroVideo.currentTime > 0) heroMedia.classList.add('is-playing');
    });
    function showPoster() { heroMedia.classList.remove('is-playing'); }
    heroVideo.addEventListener('pause', showPoster);
    heroVideo.addEventListener('error', showPoster);
  }

  // Stop background motion and video decoding when the media leaves the screen.
  if ('IntersectionObserver' in window) {
    let heroInView = false;
    function syncVideo() {
      if (!heroVideo) return;
      if (heroInView && !document.hidden && !reducedMotion.matches) {
        if (heroVideo.paused) heroVideo.play().catch(() => {});
      } else if (!heroVideo.paused) {
        heroVideo.pause();
      }
    }
    const mediaObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        if (entry.target === heroMedia) {
          heroInView = entry.isIntersecting;
          syncVideo();
        }
      });
    });
    document.querySelectorAll('.hero-media').forEach((media) => mediaObserver.observe(media));
    if (heroVideo) {
      document.addEventListener('visibilitychange', syncVideo);
      hero.addEventListener('touchend', syncVideo, { passive: true });
      heroVideo.addEventListener('playing', syncVideo);
      function switchOrientation() {
        updateHeroSource();
        syncVideo();
      }
      videoSources.forEach(({ media }) => {
        if (!media) return;
        if (media.addEventListener) media.addEventListener('change', switchOrientation);
        else media.addListener(switchOrientation);
      });
      function updateMotionPreference() {
        heroVideo.autoplay = !reducedMotion.matches;
        syncVideo();
      }
      if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', updateMotionPreference);
      else reducedMotion.addListener(updateMotionPreference);
    }
  }

  // Gentle perspective tilt for featured cards and editorial images.
  document.querySelectorAll('.event-card, .split-media').forEach((card) => {
    let frame = null;
    let pointerX;
    let pointerY;
    card.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        const rect = card.getBoundingClientRect();
        const x = Math.max(-0.5, Math.min(0.5, (pointerX - rect.left) / rect.width - 0.5));
        const y = Math.max(-0.5, Math.min(0.5, (pointerY - rect.top) / rect.height - 0.5));
        card.style.setProperty('--tilt-x', `${-y * 12}deg`);
        card.style.setProperty('--tilt-y', `${x * 12}deg`);
        card.classList.add('is-tilting');
      });
    });
    function resetTilt() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      card.classList.remove('is-tilting');
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    }
    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
  });

  // Mobile nav
  if (navToggle && mobileNav) {
    const mobileLayout = window.matchMedia('(max-width: 1040px)');
    mobileNav.id = 'mobile-menu';
    navToggle.setAttribute('aria-controls', mobileNav.id);
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    mobileNav.setAttribute('aria-hidden', 'true');

    function setMenuOpen(open) {
      mobileNav.classList.toggle('is-open', open);
      body.classList.toggle('nav-open', open);
      document.documentElement.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileNav.setAttribute('aria-hidden', String(!open));
    }
    navToggle.addEventListener('click', () => setMenuOpen(!mobileNav.classList.contains('is-open')));
    mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
    function closeOnDesktop() {
      if (!mobileLayout.matches && mobileNav.classList.contains('is-open')) setMenuOpen(false);
    }
    if (mobileLayout.addEventListener) mobileLayout.addEventListener('change', closeOnDesktop);
    else mobileLayout.addListener(closeOnDesktop);
  }

  // Reveal only offscreen content; paint already-visible content immediately.
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length && !reducedMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    const offscreen = Array.from(revealEls).filter((el) => el.getBoundingClientRect().top >= window.innerHeight);
    offscreen.forEach((el) => {
      el.classList.add('is-pending');
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Mark active nav link
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-desktop a, .mobile-nav a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();
