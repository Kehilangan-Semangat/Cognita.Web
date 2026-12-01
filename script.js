/**
 * COGNITA Design Studio — Silky-Smooth 60fps Constellation Orbit & L-to-R Showcase
 * Modules:
 * 1. Safe image validation & fallback
 * 2. Brief Vortex Splash Screen (sessionStorage guard + reduced-motion skip)
 * 3. Cached navbar height, smooth anchors & accessible mobile drawer
 * 4. Collision-free constellation orbit (dt <= 0.05s, damped velocity) -> easeInOutCubic L-to-R carousel
 */

document.addEventListener('DOMContentLoaded', () => {
  const siteNav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = mobileDrawer ? Array.from(mobileDrawer.querySelectorAll('a')) : [];
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayoutQuery = window.matchMedia('(max-width: 768px)');

  /* ------------------------------------------------------------------------
     1. Safe Image Validation & Fallback
     ------------------------------------------------------------------------ */
  const safeImages = document.querySelectorAll('img[data-safe-img]');

  function handleBrokenImage(img) {
    const container = img.closest('[data-img-container]');
    if (img.dataset.hideOnError === 'true' && container) {
      container.style.display = 'none';
      return;
    }
    if (container) {
      container.classList.add('is-fallback');
    } else {
      img.style.display = 'none';
    }
  }

  safeImages.forEach((img) => {
    img.addEventListener('error', () => handleBrokenImage(img), { once: true });

    if (img.complete && img.naturalWidth === 0) {
      handleBrokenImage(img);
    }
  });

  /* ------------------------------------------------------------------------
     2. Brief Vortex Splash Screen (Once Per Browser Session)
     ------------------------------------------------------------------------ */
  const splashEl = document.getElementById('vortex-splash');
  const SPLASH_KEY = 'cognita_splash_seen';

  function finishSplashImmediately() {
    if (!splashEl) return;
    splashEl.classList.add('is-done');
    splashEl.hidden = true;
  }

  if (splashEl) {
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SPLASH_KEY) === '1';
    } catch (_err) {
      alreadySeen = false;
    }

    if (
      alreadySeen ||
      reducedMotionQuery.matches ||
      document.documentElement.classList.contains('splash-skip')
    ) {
      finishSplashImmediately();
    } else {
      try {
        sessionStorage.setItem(SPLASH_KEY, '1');
      } catch (_err) {
        // Ignore storage restrictions
      }

      window.setTimeout(() => {
        splashEl.classList.add('is-leaving');

        const cleanupSplash = () => {
          splashEl.classList.add('is-done');
          splashEl.hidden = true;
        };

        splashEl.addEventListener('transitionend', cleanupSplash, { once: true });
        window.setTimeout(cleanupSplash, 450);
      }, 860);
    }
  }

  /* ------------------------------------------------------------------------
     3. Navbar Scroll State & Accessible Mobile Drawer
     ------------------------------------------------------------------------ */
  let navIsScrolled = null;

  function updateNavbarScroll() {
    if (!siteNav) return;
    const scrolled = window.scrollY > 24;
    if (scrolled !== navIsScrolled) {
      navIsScrolled = scrolled;
      siteNav.classList.toggle('is-scrolled', scrolled);
    }
  }

  function setDrawerOpen(open, { returnFocus = false } = {}) {
    if (!navToggle || !mobileDrawer) return;

    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));

    if (open) {
      mobileDrawer.removeAttribute('inert');
    } else {
      mobileDrawer.setAttribute('inert', '');
      if (returnFocus) {
        navToggle.focus();
      }
    }
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isCurrentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isCurrentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false, { returnFocus: true });
      }
    });

    document.addEventListener('click', (event) => {
      if (!mobileDrawer.classList.contains('is-open')) return;
      if (!mobileDrawer.contains(event.target) && !navToggle.contains(event.target)) {
        setDrawerOpen(false);
      }
    });

    mobileLayoutQuery.addEventListener('change', (event) => {
      if (!event.matches && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Collision-Free Constellation Orbit -> Damped Morph -> L-to-R Carousel
     ------------------------------------------------------------------------ */
  const runwayEl = document.getElementById('work');
  const stageEl = document.getElementById('showcase-stage');
  const guidesEl = runwayEl ? runwayEl.querySelector('.orbit-guides') : null;
  const vortexEl = document.getElementById('orbit-vortex-ambient');
  const heroCenterEl = document.getElementById('hero-center');
  const cardsLayerEl = document.getElementById('orbit-cards-layer');
  const orbitCards = cardsLayerEl ? Array.from(cardsLayerEl.querySelectorAll('.orbit-card')) : [];

  const MORPH_END = 0.16;          // Phase B morph spans 0 -> 0.16; Phase C carousel spans 0.16 -> 1.0
  const IDLE_ANGULAR_SPEED = 0.11; // Single shared angular velocity (rad/s, ~57s calm revolution)
  const SUPERELLIPSE_EXP = 3.5;    // Smooth squircle perimeter prevents diagonal Hero overlaps & snaps
  const BOB_AMPLITUDE = 6;         // Subtle +/-6px independent vertical sine bob
  const SPEED_DAMP_RATE = 9;       // Frame-rate-independent velocity damping constant (1/s)

  // Well-spaced deterministic angular slots + varied radii & scale (0.82-1.02)
  const CONSTELLATION_NODES = [
    { deg: 4,   rxF: 0.98, ryF: 0.93, scaleM: 0.98, op: 0.94, bobRate: 0.85, phase: 0.2 },
    { deg: 40,  rxF: 0.93, ryF: 0.97, scaleM: 0.84, op: 0.78, bobRate: 1.10, phase: 1.4 },
    { deg: 76,  rxF: 0.97, ryF: 0.95, scaleM: 0.92, op: 0.88, bobRate: 0.95, phase: 2.7 },
    { deg: 111, rxF: 0.92, ryF: 0.99, scaleM: 0.82, op: 0.74, bobRate: 1.07, phase: 3.9 },
    { deg: 148, rxF: 0.99, ryF: 0.94, scaleM: 1.02, op: 0.96, bobRate: 0.88, phase: 5.0 },
    { deg: 184, rxF: 0.95, ryF: 0.92, scaleM: 0.87, op: 0.82, bobRate: 1.15, phase: 0.9 },
    { deg: 220, rxF: 0.99, ryF: 0.97, scaleM: 0.96, op: 0.91, bobRate: 0.91, phase: 2.2 },
    { deg: 256, rxF: 0.92, ryF: 0.95, scaleM: 0.82, op: 0.72, bobRate: 1.04, phase: 3.6 },
    { deg: 292, rxF: 0.98, ryF: 1.00, scaleM: 1.00, op: 0.94, bobRate: 0.84, phase: 4.8 },
    { deg: 328, rxF: 0.93, ryF: 0.92, scaleM: 0.89, op: 0.79, bobRate: 1.12, phase: 5.9 }
  ];

  const deckHudEl = document.getElementById('deck-hud');
  const deckCountEl = document.getElementById('deck-count');
  const deckTitleEl = document.getElementById('deck-title');
  const deckCatEl = document.getElementById('deck-category');
  const deckProgressEl = document.getElementById('deck-progress-fill');
  const deckPrevBtn = document.getElementById('deck-prev');
  const deckNextBtn = document.getElementById('deck-next');

  let orbitAngle = 0;
  let bobTime = 0;
  let speedFactor = 1;
  const ORBIT_IDLE_CUTOFF = 0.025;
  const SHOWCASE_META_REVEAL_AT = 0.04;

  let isHoverPaused = false;
  let lastTimestamp = null;
  let rafId = null;
  let metaRevealRafId = null;
  let currentProgress = 0;
  let currentActiveIdx = 0;
  let lastEnvProgress = -1;
  let lastHudKey = '';
  let isIdleCardMode = cardsLayerEl ? cardsLayerEl.classList.contains('is-orbit-idle') : true;
  let isMetaVisible = cardsLayerEl ? cardsLayerEl.classList.contains('is-meta-visible') : false;

  // Cached layout metrics updated strictly on init, load, resize, and breakpoint/font readiness
  let metrics = {
    navH: 60,
    stageW: 1440,
    stageH: 840,
    runwayDocTop: 60,
    runwayBottom: 4740,
    scrollable: 3840,
    cardW: 336,
    cardH: 274,
    idleCardH: 206,
    carouselCardH: 274,
    centerOriginX: 552,
    centerOriginY: 283,
    idleCenterOriginY: 317,
    carouselCenterOriginY: 283,
    maxHalfX: 582,
    maxHalfY: 287,
    orbitBaseScale: 0.49,
    slotSpacing: 435
  };

  // Cached per-card DOM handles and dirty-state tracking to eliminate per-frame DOM queries/writes
  const cardStates = orbitCards.map((card) => ({
    card,
    detailLink: card.querySelector('.orbit-card-detail'),
    opacity: '',
    pointerEvents: '',
    zIndex: '',
    active: false,
    tabIndex: 0
  }));

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    const c = clamp(t, 0, 1);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  }

  function formatCounter(index, total) {
    return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  }

  function computeOrbitPose(idx, angle, timeSec) {
    const node = CONSTELLATION_NODES[idx % CONSTELLATION_NODES.length];
    const scale = metrics.orbitBaseScale * node.scaleM;
    const theta = (node.deg * Math.PI) / 180 + angle;

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const sq = Math.pow(
      Math.pow(Math.abs(cosT), SUPERELLIPSE_EXP) + Math.pow(Math.abs(sinT), SUPERELLIPSE_EXP),
      -1 / SUPERELLIPSE_EXP
    );

    const bobY = Math.sin(timeSec * node.bobRate + node.phase) * BOB_AMPLITUDE;
    const x = metrics.maxHalfX * node.rxF * cosT * sq;
    const y = metrics.maxHalfY * node.ryF * sinT * sq + bobY;
    const zIndex = Math.round(9 + node.scaleM * 6);

    return { x, y, scale, opacity: node.op, zIndex };
  }

  // Preserved last orbital poses for each card so morph always starts from exact last (x, y)
  let lastOrbitPoses = orbitCards.map((_, idx) => computeOrbitPose(idx, 0, 0));

  function updateOrbitPoseCache() {
    for (let i = 0; i < orbitCards.length; i++) {
      lastOrbitPoses[i] = computeOrbitPose(i, orbitAngle, bobTime);
    }
  }

  function measureMetrics() {
    if (!stageEl || orbitCards.length === 0) return;

    const navRectH = siteNav ? siteNav.getBoundingClientRect().height : 60;
    const navH = navRectH > 0 ? navRectH : 60;
    const stageW = stageEl.clientWidth || window.innerWidth;
    const stageH = stageEl.clientHeight || Math.max(580, window.innerHeight - navH);

    const runwayDocTop = runwayEl ? runwayEl.getBoundingClientRect().top + window.scrollY : navH;
    const runwayHeight = runwayEl ? runwayEl.offsetHeight : Math.max(3200, stageH * 5.2);
    const runwayBottom = runwayDocTop + runwayHeight;
    const scrollable = Math.max(1, runwayHeight - stageH);

    const sample = orbitCards[0];
    let cardW = 336;
    let carouselCardH = 274;
    let idleCardH = 206;

    // Pre-measure both uncollapsed carousel height and compact idle height outside the rAF loop
    if (cardsLayerEl) {
      const prevIdle = cardsLayerEl.classList.contains('is-orbit-idle');
      const prevMeta = cardsLayerEl.classList.contains('is-meta-visible');

      cardsLayerEl.classList.remove('is-orbit-idle', 'is-meta-visible');
      cardW = sample.offsetWidth || 336;
      carouselCardH = sample.offsetHeight || 274;

      cardsLayerEl.classList.add('is-orbit-idle');
      idleCardH = sample.offsetHeight || carouselCardH;

      cardsLayerEl.classList.toggle('is-orbit-idle', prevIdle);
      cardsLayerEl.classList.toggle('is-meta-visible', prevMeta);
    } else {
      cardW = sample.offsetWidth || 336;
      carouselCardH = sample.offsetHeight || 274;
      idleCardH = carouselCardH;
    }

    const centerOriginX = (stageW - cardW) * 0.5;
    const carouselCenterOriginY = (stageH - carouselCardH) * 0.5;
    const idleCenterOriginY = (stageH - idleCardH) * 0.5;

    const orbitBaseScale = clamp(Math.min(stageW / 2940, stageH / 1690), 0.36, 0.50);
    const maxVisualW = cardW * (orbitBaseScale * 1.02);
    const maxVisualH = idleCardH * (orbitBaseScale * 1.02);

    const maxHalfX = Math.max(220, stageW * 0.475 - maxVisualW * 0.5 - 10);
    const maxHalfY = Math.max(160, stageH * 0.445 - maxVisualH * 0.5 - 12);
    const slotSpacing = Math.max(cardW * 1.18, Math.min(stageW * 0.35, 435));

    metrics = {
      navH,
      stageW,
      stageH,
      runwayDocTop,
      runwayBottom,
      scrollable,
      cardW,
      cardH: carouselCardH,
      idleCardH,
      carouselCardH,
      centerOriginX,
      centerOriginY: carouselCenterOriginY,
      idleCenterOriginY,
      carouselCenterOriginY,
      maxHalfX,
      maxHalfY,
      orbitBaseScale,
      slotSpacing
    };

    lastEnvProgress = -1;
    lastHudKey = '';
    updateOrbitPoseCache();
  }

  function computeScrollProgress() {
    if (!runwayEl || !stageEl) return 0;
    const scrolled = window.scrollY - (metrics.runwayDocTop - metrics.navH);
    return clamp(scrolled / metrics.scrollable, 0, 1);
  }

  function computeCarouselPose(idx, activeFloat) {
    const delta = idx - activeFloat;
    const dist = Math.abs(delta);

    const x = delta * metrics.slotSpacing;
    const y = Math.min(84, delta * delta * 24);
    const scale = Math.max(0.70, 1 - dist * 0.16);

    let opacity = 0;
    if (dist <= 1) {
      opacity = lerp(1, 0.56, dist);
    } else if (dist <= 2.6) {
      opacity = lerp(0.56, 0, (dist - 1) / 1.6);
    }

    const zIndex = dist > 2.6 ? 1 : Math.round(30 - dist * 6);
    return { x, y, scale, opacity, zIndex };
  }

  function updateDeckHud(activeIndex, p, isCarouselMode) {
    currentActiveIdx = activeIndex;
    const card = orbitCards[activeIndex];
    if (!card) return;

    const fill = isCarouselMode ? clamp((p - MORPH_END) / (1 - MORPH_END), 0, 1) : 0;
    const hudKey = `${activeIndex}|${isCarouselMode}|${fill.toFixed(4)}|${p <= 0.002}`;
    if (hudKey === lastHudKey) return;
    lastHudKey = hudKey;

    if (deckHudEl) {
      deckHudEl.classList.toggle('is-deck-mode', isCarouselMode);
    }
    if (deckCountEl) {
      deckCountEl.textContent = formatCounter(activeIndex, orbitCards.length);
    }
    if (deckTitleEl) {
      deckTitleEl.textContent = card.dataset.title || '';
    }
    if (deckCatEl) {
      deckCatEl.textContent = card.dataset.category || '';
    }
    if (deckProgressEl) {
      deckProgressEl.style.transform = `scaleX(${fill.toFixed(4)})`;
    }
    if (deckPrevBtn) {
      deckPrevBtn.disabled = !isCarouselMode && p <= 0.002;
    }
    if (deckNextBtn) {
      deckNextBtn.disabled = isCarouselMode && activeIndex >= orbitCards.length - 1;
    }
  }

  function cancelPendingMetaReveal() {
    if (metaRevealRafId !== null) {
      window.cancelAnimationFrame(metaRevealRafId);
      metaRevealRafId = null;
    }
  }

  function syncCardChromeVisibility(p) {
    if (!cardsLayerEl) return;

    const nextIdleMode = p < ORBIT_IDLE_CUTOFF;
    const nextMetaVisible = p >= SHOWCASE_META_REVEAL_AT;
    const wasIdleBefore = isIdleCardMode;

    if (nextIdleMode !== isIdleCardMode) {
      isIdleCardMode = nextIdleMode;
      cardsLayerEl.classList.toggle('is-orbit-idle', nextIdleMode);
    }

    if (!nextMetaVisible) {
      cancelPendingMetaReveal();
      if (isMetaVisible) {
        isMetaVisible = false;
        cardsLayerEl.classList.remove('is-meta-visible');
      }
      return;
    }

    if (isMetaVisible) return;

    // Defer reveal by 1 frame when jumping straight out of idle collapse so CSS transitions opacity 0 -> 1 cleanly
    if (wasIdleBefore) {
      if (metaRevealRafId === null) {
        metaRevealRafId = window.requestAnimationFrame(() => {
          metaRevealRafId = null;
          if (!cardsLayerEl || isIdleCardMode || mobileLayoutQuery.matches || reducedMotionQuery.matches) return;
          isMetaVisible = true;
          cardsLayerEl.classList.add('is-meta-visible');
        });
      }
    } else {
      isMetaVisible = true;
      cardsLayerEl.classList.add('is-meta-visible');
    }
  }

  function renderChoreography(p) {
    if (orbitCards.length === 0) return;

    const maxIdx = orbitCards.length - 1;
    const morphT = easeInOutCubic(p / MORPH_END);
    const carouselProgress = clamp((p - MORPH_END) / (1 - MORPH_END), 0, 1);
    const activeFloat = carouselProgress * maxIdx;
    const activeIndex = Math.round(activeFloat);
    const isCarouselMode = p >= MORPH_END - 0.02;

    syncCardChromeVisibility(p);

    const originX = metrics.centerOriginX;
    const originY = isIdleCardMode ? metrics.idleCenterOriginY : metrics.carouselCenterOriginY;

    // Update Hero, guide rings & ambient vortex only when scroll progress shifts
    if (p !== lastEnvProgress) {
      lastEnvProgress = p;
      const heroFade = 1 - easeInOutCubic(p / 0.12);

      if (heroCenterEl) {
        heroCenterEl.style.transform = `translate3d(0, ${(-38 * (1 - heroFade)).toFixed(2)}px, 0) scale(${(0.95 + 0.05 * heroFade).toFixed(4)})`;
        heroCenterEl.style.opacity = heroFade.toFixed(3);
        heroCenterEl.style.pointerEvents = heroFade > 0.25 ? 'auto' : 'none';
      }

      if (guidesEl) {
        guidesEl.style.opacity = (0.24 + 0.76 * heroFade).toFixed(3);
      }

      if (vortexEl) {
        vortexEl.style.transform = `translate(-50%, -50%) rotate(${(p * 140).toFixed(2)}deg)`;
      }
    }

    for (let idx = 0; idx < cardStates.length; idx++) {
      const state = cardStates[idx];
      const card = state.card;
      let pose;

      if (p <= 0.002) {
        pose = lastOrbitPoses[idx];
      } else if (p < MORPH_END) {
        const orbitPose = lastOrbitPoses[idx];
        const slotPose = computeCarouselPose(idx, 0);
        pose = {
          x: lerp(orbitPose.x, slotPose.x, morphT),
          y: lerp(orbitPose.y, slotPose.y, morphT),
          scale: lerp(orbitPose.scale, slotPose.scale, morphT),
          opacity: lerp(orbitPose.opacity, slotPose.opacity, morphT),
          zIndex: morphT < 0.5 ? orbitPose.zIndex : slotPose.zIndex
        };
      } else {
        pose = computeCarouselPose(idx, activeFloat);
      }

      const isActiveCard = isCarouselMode && idx === activeIndex;
      if (state.active !== isActiveCard) {
        state.active = isActiveCard;
        card.classList.toggle('is-deck-active', isActiveCard);
      }

      const nextTab = isActiveCard ? 0 : -1;
      if (state.detailLink && state.tabIndex !== nextTab) {
        state.tabIndex = nextTab;
        state.detailLink.tabIndex = nextTab;
      }

      const nextOp = pose.opacity <= 0.02 ? '0' : pose.opacity.toFixed(3);
      const nextPe = pose.opacity <= 0.02 ? 'none' : 'auto';
      const nextZ = pose.opacity <= 0.02 ? '1' : String(pose.zIndex);

      if (state.opacity !== nextOp) {
        state.opacity = nextOp;
        card.style.opacity = nextOp;
      }
      if (state.pointerEvents !== nextPe) {
        state.pointerEvents = nextPe;
        card.style.pointerEvents = nextPe;
      }
      if (state.zIndex !== nextZ) {
        state.zIndex = nextZ;
        card.style.zIndex = nextZ;
      }

      const tx = originX + pose.x;
      const ty = originY + pose.y;
      card.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${pose.scale.toFixed(4)})`;
    }

    updateDeckHud(isCarouselMode ? activeIndex : 0, p, isCarouselMode);
  }

  function clearInlineShowcaseStyles() {
    cancelPendingMetaReveal();
    if (cardsLayerEl) {
      cardsLayerEl.classList.remove('is-orbit-idle', 'is-meta-visible');
    }
    isIdleCardMode = false;
    isMetaVisible = false;

    if (heroCenterEl) {
      heroCenterEl.style.transform = '';
      heroCenterEl.style.opacity = '';
      heroCenterEl.style.pointerEvents = '';
    }
    if (guidesEl) {
      guidesEl.style.opacity = '';
    }
    if (vortexEl) {
      vortexEl.style.transform = '';
    }
    cardStates.forEach((state) => {
      state.card.style.transform = '';
      state.card.style.opacity = '';
      state.card.style.zIndex = '';
      state.card.style.pointerEvents = '';
      state.card.classList.remove('is-deck-active');
      state.opacity = '';
      state.pointerEvents = '';
      state.zIndex = '';
      state.active = false;
      if (state.detailLink) {
        state.detailLink.tabIndex = 0;
        state.tabIndex = 0;
      }
    });
    lastEnvProgress = -1;
    lastHudKey = '';
  }

  function syncMobileSnapDeck() {
    if (!cardsLayerEl || orbitCards.length === 0) return;
    const layerRect = cardsLayerEl.getBoundingClientRect();
    const center = layerRect.left + layerRect.width / 2;

    let closestIdx = 0;
    let closestDist = Infinity;
    orbitCards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const dist = Math.abs(rect.left + rect.width / 2 - center);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    currentActiveIdx = closestIdx;
    const activeCard = orbitCards[closestIdx];
    cardStates.forEach((state, idx) => {
      const match = idx === closestIdx;
      state.active = match;
      state.card.classList.toggle('is-deck-active', match);
    });

    if (deckCountEl) deckCountEl.textContent = formatCounter(closestIdx, orbitCards.length);
    if (deckTitleEl) deckTitleEl.textContent = activeCard.dataset.title || '';
    if (deckCatEl) deckCatEl.textContent = activeCard.dataset.category || '';
    if (deckProgressEl) {
      deckProgressEl.style.transform = `scaleX(${((closestIdx + 1) / orbitCards.length).toFixed(4)})`;
    }
    if (deckPrevBtn) deckPrevBtn.disabled = closestIdx === 0;
    if (deckNextBtn) deckNextBtn.disabled = closestIdx === orbitCards.length - 1;
  }

  function tickChoreography(timestamp) {
    rafId = null;
    updateNavbarScroll();

    if (mobileLayoutQuery.matches || reducedMotionQuery.matches) {
      clearInlineShowcaseStyles();
      if (mobileLayoutQuery.matches) {
        syncMobileSnapDeck();
      }
      return;
    }

    currentProgress = computeScrollProgress();
    const isIdleZone = currentProgress <= 0.002;
    const targetSpeed = isIdleZone && !isHoverPaused && !document.hidden ? 1 : 0;

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    // Smoothly damp velocity toward targetSpeed (0 on hover or scroll start, 1 at scrollY = 0)
    const dampAlpha = dt > 0 ? 1 - Math.exp(-SPEED_DAMP_RATE * dt) : 0;
    speedFactor += (targetSpeed - speedFactor) * dampAlpha;

    if (targetSpeed === 0 && speedFactor < 0.001) {
      speedFactor = 0;
    } else if (targetSpeed === 1 && speedFactor > 0.999) {
      speedFactor = 1;
    }

    if (speedFactor > 0 && dt > 0) {
      orbitAngle += IDLE_ANGULAR_SPEED * speedFactor * dt;
      bobTime += speedFactor * dt;
      updateOrbitPoseCache();
    }

    renderChoreography(isIdleZone ? 0 : currentProgress);

    const shouldKeepRunning = !document.hidden && (targetSpeed > 0 || speedFactor > 0);
    if (shouldKeepRunning) {
      rafId = window.requestAnimationFrame(tickChoreography);
    } else {
      lastTimestamp = null;
    }
  }

  function scheduleTick() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(tickChoreography);
  }

  function scrollToDeckIndex(targetIndex) {
    if (orbitCards.length === 0) return;
    const clamped = clamp(targetIndex, 0, orbitCards.length - 1);
    const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';

    if (reducedMotionQuery.matches && !mobileLayoutQuery.matches) {
      orbitCards[clamped].scrollIntoView({ behavior: 'auto', block: 'nearest' });
      orbitCards[clamped].focus();
      return;
    }

    if (mobileLayoutQuery.matches && cardsLayerEl) {
      const card = orbitCards[clamped];
      const left = card.offsetLeft - (cardsLayerEl.clientWidth - card.clientWidth) / 2;
      cardsLayerEl.scrollTo({ left: Math.max(0, left), behavior });
      return;
    }

    if (!runwayEl || !stageEl) return;
    const maxIdx = Math.max(1, orbitCards.length - 1);
    const pTarget = MORPH_END + (1 - MORPH_END) * (clamped / maxIdx);
    const targetY = Math.max(0, metrics.runwayDocTop - metrics.navH + pTarget * metrics.scrollable);

    window.scrollTo({ top: targetY, behavior });
  }

  function scrollToOrbitHome() {
    const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  }

  // Navigation & CTA anchors using cached navbar height
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const selector = anchor.getAttribute('href');
      if (!selector || selector === '#') return;

      if (anchor.id === 'hero-cta-work') {
        event.preventDefault();
        if (mobileLayoutQuery.matches && cardsLayerEl) {
          const top = Math.max(0, cardsLayerEl.getBoundingClientRect().top + window.scrollY - metrics.navH - 12);
          window.scrollTo({ top, behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
        } else {
          scrollToDeckIndex(0);
        }
        return;
      }

      const targetEl = document.querySelector(selector);
      if (!targetEl) return;

      event.preventDefault();
      const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
      const targetTop =
        selector === '#top' || selector === '#work'
          ? 0
          : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - metrics.navH);

      window.scrollTo({ top: targetTop, behavior });

      if (history.replaceState) {
        history.replaceState(null, '', selector);
      }
    });
  });

  if (deckPrevBtn) {
    deckPrevBtn.addEventListener('click', () => {
      if (mobileLayoutQuery.matches || reducedMotionQuery.matches) {
        scrollToDeckIndex(currentActiveIdx - 1);
        return;
      }
      if (currentProgress >= MORPH_END - 0.02 && currentActiveIdx === 0) {
        scrollToOrbitHome();
      } else {
        scrollToDeckIndex(currentActiveIdx - 1);
      }
    });
  }

  if (deckNextBtn) {
    deckNextBtn.addEventListener('click', () => {
      if (!mobileLayoutQuery.matches && !reducedMotionQuery.matches && currentProgress < MORPH_END - 0.02) {
        scrollToDeckIndex(0);
      } else {
        scrollToDeckIndex(currentActiveIdx + 1);
      }
    });
  }

  orbitCards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      isHoverPaused = true;
      scheduleTick();
    });
    card.addEventListener('mouseleave', () => {
      isHoverPaused = false;
      scheduleTick();
    });
    card.addEventListener('focus', () => {
      isHoverPaused = true;
      scheduleTick();
    });
    card.addEventListener('blur', () => {
      isHoverPaused = false;
      scheduleTick();
    });

    card.addEventListener('click', (event) => {
      if (event.target.closest('.orbit-card-detail')) return;
      if (mobileLayoutQuery.matches || reducedMotionQuery.matches) return;

      if (currentProgress < MORPH_END - 0.02 || idx !== currentActiveIdx) {
        scrollToDeckIndex(idx);
      }
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIdx = clamp(idx + 1, 0, orbitCards.length - 1);
        scrollToDeckIndex(nextIdx);
        orbitCards[nextIdx].focus({ preventScroll: true });
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIdx = clamp(idx - 1, 0, orbitCards.length - 1);
        scrollToDeckIndex(prevIdx);
        orbitCards[prevIdx].focus({ preventScroll: true });
      } else if (event.key === 'Enter') {
        if (card.classList.contains('is-deck-active') || mobileLayoutQuery.matches || reducedMotionQuery.matches) {
          const detailLink = cardStates[idx] ? cardStates[idx].detailLink : null;
          if (detailLink) detailLink.click();
        } else {
          event.preventDefault();
          scrollToDeckIndex(idx);
        }
      }
    });
  });

  // Global Left/Right arrow navigation while runway is in view (uses cached runway bounds)
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    if (document.activeElement && document.activeElement.closest('.orbit-card')) return;
    if (!runwayEl) return;

    const runwayTop = metrics.runwayDocTop - window.scrollY;
    const runwayBottom = metrics.runwayBottom - window.scrollY;
    if (runwayBottom <= metrics.navH || runwayTop >= window.innerHeight) return;

    event.preventDefault();
    if (event.key === 'ArrowRight') {
      if (!mobileLayoutQuery.matches && !reducedMotionQuery.matches && currentProgress < MORPH_END - 0.02) {
        scrollToDeckIndex(0);
      } else {
        scrollToDeckIndex(currentActiveIdx + 1);
      }
    } else if (currentProgress >= MORPH_END - 0.02 && currentActiveIdx === 0 && !mobileLayoutQuery.matches) {
      scrollToOrbitHome();
    } else {
      scrollToDeckIndex(currentActiveIdx - 1);
    }
  });

  if (cardsLayerEl) {
    cardsLayerEl.addEventListener('scroll', () => {
      if (mobileLayoutQuery.matches) {
        scheduleTick();
      }
    }, { passive: true });
  }

  function handleResizeOrModeChange() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
    measureMetrics();
    scheduleTick();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTimestamp = null;
    } else if (!document.hidden) {
      lastTimestamp = null;
      scheduleTick();
    }
  });

  window.addEventListener('scroll', scheduleTick, { passive: true });
  window.addEventListener('resize', handleResizeOrModeChange, { passive: true });
  window.addEventListener('load', handleResizeOrModeChange, { once: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(handleResizeOrModeChange);
  }
  mobileLayoutQuery.addEventListener('change', handleResizeOrModeChange);
  reducedMotionQuery.addEventListener('change', handleResizeOrModeChange);

  // Initial synchronous layout & paint to prevent frame-0 card flicker
  measureMetrics();
  updateNavbarScroll();
  if (!mobileLayoutQuery.matches && !reducedMotionQuery.matches) {
    currentProgress = computeScrollProgress();
    renderChoreography(currentProgress <= 0.002 ? 0 : currentProgress);
  } else {
    clearInlineShowcaseStyles();
  }
  scheduleTick();
});
