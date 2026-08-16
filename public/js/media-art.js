/* ==========================================================================
   AAREM — Media Art System
   Every .media-frame without a real <img>/<video> gets a procedurally
   composed Kerala-motif illustration (backwater ripples, coconut palms,
   houseboats, brass lamps, banana leaf, temple umbrella) so the site never
   ships with a blank box. Swap in real photography by adding an <img> or
   <video> as the FIRST child of the .media-frame — the art is skipped
   automatically when real media is present.
   ========================================================================== */

(function () {
  const TONES = [
    ['#2D462B', '#1F321F'],
    ['#3A5638', '#2D462B'],
    ['#1F321F', '#15241a'],
    ['#4a6247', '#2D462B'],
  ];

  function tone(seed) {
    return TONES[seed % TONES.length];
  }

  function palmMotif(id, c1, c2) {
    return `
    <defs>
      <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g${id})"/>
    <g opacity="0.14" stroke="#F7F3E8" stroke-width="2" fill="none">
      <path d="M120 620 C 110 500, 140 420, 100 300"/>
      <path d="M100 300 C 60 280, 20 260, -10 230"/>
      <path d="M100 300 C 40 300, 0 320, -30 360"/>
      <path d="M100 300 C 130 260, 170 240, 210 220"/>
      <path d="M100 300 C 150 300, 190 330, 220 370"/>
      <path d="M100 300 C 90 250, 100 210, 130 170"/>
    </g>
    <g opacity="0.1" stroke="#B79A5A" stroke-width="2" fill="none">
      <path d="M480 700 C 470 560, 500 470, 460 330"/>
      <path d="M460 330 C 410 310, 370 300, 330 280"/>
      <path d="M460 330 C 500 300, 540 290, 590 290"/>
      <path d="M460 330 C 490 280, 520 260, 560 230"/>
    </g>
    <g opacity="0.08">
      <ellipse cx="300" cy="720" rx="420" ry="60" fill="#F7F3E8"/>
    </g>`;
  }

  function backwaterMotif(id, c1, c2) {
    let waves = '';
    for (let i = 0; i < 7; i++) {
      const y = 90 + i * 90;
      waves += `<path d="M-20 ${y} Q 150 ${y - 26} 300 ${y} T 620 ${y}" stroke="#F7F3E8" stroke-width="1.4" fill="none" opacity="${0.08 + i * 0.01}"/>`;
    }
    return `
    <defs>
      <linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g${id})"/>
    ${waves}
    <g opacity="0.16" fill="#B79A5A">
      <path d="M180 430 q60 -18 220 0 l-14 24 q-96 -14 -192 0 z"/>
      <rect x="260" y="392" width="4" height="40" />
    </g>`;
  }

  function lampMotif(id, c1, c2) {
    return `
    <defs>
      <radialGradient id="g${id}" cx="50%" cy="35%" r="75%">
        <stop offset="0%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c1}"/>
      </radialGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g${id})"/>
    <g stroke="#B79A5A" stroke-width="2" fill="none" opacity="0.5">
      <path d="M300 260 q26 30 0 60 q-26 -30 0 -60z"/>
      <line x1="300" y1="320" x2="300" y2="440"/>
      <path d="M255 440 q45 26 90 0"/>
      <path d="M240 460 q60 30 120 0"/>
      <path d="M230 470 h140"/>
      <line x1="270" y1="470" x2="270" y2="520"/>
      <line x1="330" y1="470" x2="330" y2="520"/>
      <path d="M255 520 h90"/>
    </g>
    <g opacity="0.12" fill="#F7F3E8"><ellipse cx="300" cy="240" rx="16" ry="22"/></g>`;
  }

  function leafMotif(id, c1, c2) {
    return `
    <defs>
      <linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g${id})"/>
    <g opacity="0.14" stroke="#F7F3E8" stroke-width="1.6" fill="none">
      <path d="M60 80 C 260 40, 520 160, 560 420 C 520 520, 260 560, 60 500 C 140 380, 140 200, 60 80 Z"/>
      <path d="M60 290 C 220 290, 420 300, 560 420"/>
    </g>`;
  }

  const MOTIFS = { palm: palmMotif, backwater: backwaterMotif, lamp: lampMotif, leaf: leafMotif };

  function build(frame, index) {
    const type = frame.getAttribute('data-art') || 'backwater';
    const [c1, c2] = tone(index);
    const fn = MOTIFS[type] || backwaterMotif;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 600 750');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.classList.add('art-fallback');
    svg.innerHTML = fn('art' + index, c1, c2);
    frame.prepend(svg);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const frames = document.querySelectorAll('.media-frame');
    frames.forEach((frame, i) => {
      const hasRealMedia = frame.querySelector('img, video');
      if (!hasRealMedia) build(frame, i);
    });
  });
})();
