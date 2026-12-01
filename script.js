/**
 * COGNITA Design Studio — script.js
 * Modules:
 * 1. Safe image validation & fallback for logo/portfolio assets
 * 2. Minimalist navbar scroll state, anchor jumps & active section sync
 * 3. Accessible mobile navigation drawer
 * 4. Interactive Orbital / Radial Scroll Showcase (#work)
 */

document.addEventListener('DOMContentLoaded', () => {
  const siteNav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = mobileDrawer ? Array.from(mobileDrawer.querySelectorAll('a')) : [];
  const desktopNavLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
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
     2. Navbar Scroll State, Anchor Jumps & Active Section Indicator
     ------------------------------------------------------------------------ */
  const navHeight = siteNav ? siteNav.offsetHeight : 60;
  const trackedSections = ['work', 'studio', 'discuss']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateActiveNavLink() {
    const probeY = window.scrollY + navHeight + window.innerHeight * 0.35;
    let activeId = '';

    trackedSections.forEach((section) => {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (probeY >= top && probeY < bottom) {
        activeId = `#${section.id}`;
      }
    });

    desktopNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === activeId);
    });
  }

  function updateNavbarScroll() {
    if (siteNav) {
      siteNav.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    updateActiveNavLink();
  }

  // Smooth anchor jumps aligned cleanly to navbar height (avoids pinned gaps)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetSelector = anchor.getAttribute('href');
      if (!targetSelector || targetSelector === '#') return;

      const targetEl = document.querySelector(targetSelector);
      if (!targetEl) return;

      event.preventDefault();
      const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
      const targetTop = targetSelector === '#top'
        ? 0
        : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - navHeight);

      window.scrollTo({ top: targetTop, behavior });

      if (history.replaceState) {
        history.replaceState(null, '', targetSelector);
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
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
     4. Interactive Orbital / Radial Scroll Showcase (#work)
     ------------------------------------------------------------------------ */
  const runway = document.getElementById('orbital-runway');
  const sticky = runway ? runway.querySelector('.orbital-sticky') : null;
  const stage = document.getElementById('orbital-stage');
  const track = document.getElementById('orbital-track');
  const vortex = document.getElementById('orbital-vortex');
  const countEl = document.getElementById('orbital-count');
  const activeTitleEl = document.getElementById('orbital-active-title');
  const progressFill = document.getElementById('orbital-progress-fill');
  const prevBtn = document.getElementById('orbital-prev');
  const nextBtn = document.getElementById('orbital-next');
  const cards = track ? Array.from(track.querySelectorAll('.orbital-card')) : [];

  let currentIndex = 0;
  let rafId = null;

  function formatCount(index, total) {
    const cur = String(index + 1).padStart(2, '0');
    const max = String(total).padStart(2, '0');
    return `${cur} / ${max}`;
  }

  function updateHud(index, continuousProgress) {
    if (index < 0 || index >= cards.length) return;
    currentIndex = index;

    if (countEl) {
      countEl.textContent = formatCount(index, cards.length);
    }
    if (activeTitleEl) {
      activeTitleEl.textContent = cards[index].dataset.title || '';
    }
    if (progressFill) {
      const fillRatio = Math.max(1 / cards.length, continuousProgress);
      progressFill.style.transform = `scaleX(${fillRatio.toFixed(4)})`;
    }
    if (prevBtn) {
      prevBtn.disabled = index === 0;
    }
    if (nextBtn) {
      nextBtn.disabled = index === cards.length - 1;
    }

    cards.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === index);
    });
  }

  function clearOrbitalInlineStyles() {
    cards.forEach((card) => {
      card.style.transform = '';
      card.style.opacity = '';
      card.style.zIndex = '';
      card.style.pointerEvents = '';
    });
    if (vortex) {
      vortex.style.transform = '';
    }
  }

  function renderDesktopOrbit() {
    if (!runway || !sticky || !stage || cards.length === 0) return;

    const runwayRect = runway.getBoundingClientRect();
    const scrollable = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
    // Sticky starts locking when runway top reaches navHeight
    const scrolledPastStart = navHeight - runwayRect.top;
    const progress = Math.min(1, Math.max(0, scrolledPastStart / scrollable));

    const maxIdx = cards.length - 1;
    const activeFloat = progress * maxIdx;
    const activeIndex = Math.round(activeFloat);

    const stageWidth = stage.clientWidth || window.innerWidth;
    const radius = Math.max(760, stageWidth * 0.72);
    const angleStepDeg = stageWidth < 1120 ? 25 : 22;
    const angleStepRad = (angleStepDeg * Math.PI) / 180;

    cards.forEach((card, idx) => {
      const delta = idx - activeFloat;
      const dist = Math.abs(delta);

      if (dist > 2.65) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        card.style.zIndex = '1';
        return;
      }

      const theta = delta * angleStepRad;
      const x = radius * Math.sin(theta);
      const y = radius * (1 - Math.cos(theta));

      // Gentle radial tilt kept upright and legible
      const rawTilt = delta * angleStepDeg * 0.44;
      const tiltDeg = Math.max(-22, Math.min(22, rawTilt));

      const scale = Math.max(0.72, 1 - dist * 0.13);
      const opacity = Math.max(0, Math.min(1, 1 - dist * 0.36));

      card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${tiltDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(Math.round(30 - dist * 6));
      card.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
    });

    if (vortex) {
      const rotation = (progress * 150).toFixed(2);
      vortex.style.transform = `translate3d(-50%, -50%, 0) rotate(${rotation}deg)`;
    }

    const hudProgress = (1 + activeFloat) / cards.length;
    updateHud(activeIndex, hudProgress);
  }

  function syncMobileTrackActive() {
    if (!track || cards.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const dist = Math.abs(cardCenter - trackCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    const progress = (closestIdx + 1) / cards.length;
    updateHud(closestIdx, progress);
  }

  function updateShowcase() {
    rafId = null;
    updateNavbarScroll();

    if (cards.length === 0) return;

    if (mobileLayoutQuery.matches || reducedMotionQuery.matches) {
      clearOrbitalInlineStyles();
      if (mobileLayoutQuery.matches) {
        syncMobileTrackActive();
      } else {
        updateHud(currentIndex, (currentIndex + 1) / cards.length);
      }
      return;
    }

    renderDesktopOrbit();
  }

  function scheduleShowcaseUpdate() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(updateShowcase);
  }

  function scrollToCard(targetIndex) {
    if (cards.length === 0) return;
    const clamped = Math.max(0, Math.min(cards.length - 1, targetIndex));
    const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';

    if (reducedMotionQuery.matches && !mobileLayoutQuery.matches) {
      updateHud(clamped, (clamped + 1) / cards.length);
      cards[clamped].scrollIntoView({ behavior: 'auto', block: 'nearest' });
      return;
    }

    if (mobileLayoutQuery.matches && track) {
      const targetCard = cards[clamped];
      const targetLeft = targetCard.offsetLeft - (track.clientWidth - targetCard.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior });
      updateHud(clamped, (clamped + 1) / cards.length);
      return;
    }

    if (!runway || !sticky) return;
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, runway.offsetHeight - sticky.offsetHeight);
    const targetProgress = cards.length > 1 ? clamped / (cards.length - 1) : 0;
    const targetY = Math.max(0, runwayTop - navHeight + targetProgress * scrollable);

    window.scrollTo({ top: targetY, behavior });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => scrollToCard(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => scrollToCard(currentIndex + 1));
  }

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (idx !== currentIndex) {
        scrollToCard(idx);
      }
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        scrollToCard(idx);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIdx = Math.min(cards.length - 1, idx + 1);
        scrollToCard(nextIdx);
        cards[nextIdx].focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIdx = Math.max(0, idx - 1);
        scrollToCard(prevIdx);
        cards[prevIdx].focus();
      }
    });
  });

  if (track) {
    track.addEventListener('scroll', () => {
      if (mobileLayoutQuery.matches) {
        scheduleShowcaseUpdate();
      }
    }, { passive: true });
  }

  window.addEventListener('scroll', scheduleShowcaseUpdate, { passive: true });
  window.addEventListener('resize', scheduleShowcaseUpdate, { passive: true });
  window.addEventListener('load', scheduleShowcaseUpdate, { once: true });
  mobileLayoutQuery.addEventListener('change', scheduleShowcaseUpdate);
  reducedMotionQuery.addEventListener('change', scheduleShowcaseUpdate);

  if ('ResizeObserver' in window && runway) {
    const runwayObserver = new ResizeObserver(scheduleShowcaseUpdate);
    runwayObserver.observe(runway);
  }

  // Initial render
  updateShowcase();

  /* ------------------------------------------------------------------------
     5. Interactive Project Brief Form (#discuss)
     ------------------------------------------------------------------------ */
  const briefForm = document.getElementById('brief-form');
  const serviceChips = Array.from(document.querySelectorAll('.service-chip'));
  const nameInput = document.getElementById('brief-name');
  const contactInput = document.getElementById('brief-contact');
  const timelineSelect = document.getElementById('brief-timeline');
  const summaryInput = document.getElementById('brief-summary');
  const statusBanner = document.getElementById('brief-status-banner');
  const submitBtn = document.getElementById('brief-submit');
  const confirmationEl = document.getElementById('brief-confirmation');

  const errorServices = document.getElementById('error-services');
  const errorName = document.getElementById('error-name');
  const errorContact = document.getElementById('error-contact');
  const errorTimeline = document.getElementById('error-timeline');
  const errorSummary = document.getElementById('error-summary');

  const confirmRef = document.getElementById('confirm-ref');
  const confirmClientHeading = document.getElementById('confirm-client-heading');
  const confirmServices = document.getElementById('confirm-services');
  const confirmName = document.getElementById('confirm-name');
  const confirmContact = document.getElementById('confirm-contact');
  const confirmTimeline = document.getElementById('confirm-timeline');
  const confirmBrief = document.getElementById('confirm-brief');
  const confirmMailto = document.getElementById('confirm-mailto');
  const confirmCopyBtn = document.getElementById('confirm-copy');
  const confirmEditBtn = document.getElementById('confirm-edit');
  const copyFeedback = document.getElementById('copy-feedback');

  let lastFormattedBrief = '';

  function getSelectedServices() {
    return serviceChips
      .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
      .map((chip) => chip.dataset.service || chip.textContent.trim());
  }

  function isValidContact(value) {
    const trimmed = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (emailPattern.test(trimmed)) return true;

    if (!/^[+\d\s()-]{8,22}$/.test(trimmed)) return false;
    const digitsOnly = trimmed.replace(/\D/g, '');
    return digitsOnly.length >= 8 && digitsOnly.length <= 15;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (inputEl) {
      if (message) {
        inputEl.setAttribute('aria-invalid', 'true');
      } else {
        inputEl.removeAttribute('aria-invalid');
      }
    }
  }

  function setBanner(type, message) {
    if (!statusBanner) return;
    if (!message) {
      statusBanner.hidden = true;
      statusBanner.textContent = '';
      statusBanner.classList.remove('is-error', 'is-submitting');
      return;
    }
    statusBanner.hidden = false;
    statusBanner.textContent = message;
    statusBanner.classList.remove('is-error', 'is-submitting');
    statusBanner.classList.add(type === 'error' ? 'is-error' : 'is-submitting');
  }

  function validateBriefFields() {
    const selected = getSelectedServices();
    const nameVal = nameInput ? nameInput.value.trim() : '';
    const contactVal = contactInput ? contactInput.value.trim() : '';
    const timelineVal = timelineSelect ? timelineSelect.value.trim() : '';
    const summaryVal = summaryInput ? summaryInput.value.trim() : '';

    let firstInvalidTarget = null;
    let errorCount = 0;

    if (selected.length === 0) {
      setFieldError(null, errorServices, 'Pilih minimal satu kategori layanan.');
      firstInvalidTarget = firstInvalidTarget || serviceChips[0];
      errorCount += 1;
    } else {
      setFieldError(null, errorServices, '');
    }

    if (nameVal.length < 2) {
      setFieldError(nameInput, errorName, 'Masukkan nama lengkap atau nama brand (min. 2 karakter).');
      firstInvalidTarget = firstInvalidTarget || nameInput;
      errorCount += 1;
    } else {
      setFieldError(nameInput, errorName, '');
    }

    if (!isValidContact(contactVal)) {
      setFieldError(contactInput, errorContact, 'Masukkan alamat email atau nomor WhatsApp yang valid.');
      firstInvalidTarget = firstInvalidTarget || contactInput;
      errorCount += 1;
    } else {
      setFieldError(contactInput, errorContact, '');
    }

    if (!timelineVal) {
      setFieldError(timelineSelect, errorTimeline, 'Pilih estimasi waktu atau lingkup proyek.');
      firstInvalidTarget = firstInvalidTarget || timelineSelect;
      errorCount += 1;
    } else {
      setFieldError(timelineSelect, errorTimeline, '');
    }

    if (summaryVal.length < 10) {
      setFieldError(summaryInput, errorSummary, 'Tuliskan ringkasan kebutuhan proyek (min. 10 karakter).');
      firstInvalidTarget = firstInvalidTarget || summaryInput;
      errorCount += 1;
    } else {
      setFieldError(summaryInput, errorSummary, '');
    }

    return {
      valid: errorCount === 0,
      errorCount,
      firstInvalidTarget,
      data: {
        services: selected,
        name: nameVal,
        contact: contactVal,
        timeline: timelineVal,
        summary: summaryVal
      }
    };
  }

  function showBriefConfirmation(data) {
    const refId = `CGN-${Math.floor(1000 + Math.random() * 9000)}`;
    const servicesJoined = data.services.join(', ');

    lastFormattedBrief = [
      `COGNITA DESIGN STUDIO — PROJECT BRIEF [${refId}]`,
      `Layanan: ${servicesJoined}`,
      `Klien: ${data.name}`,
      `Kontak: ${data.contact}`,
      `Estimasi & Lingkup: ${data.timeline}`,
      '',
      'Ringkasan Kebutuhan:',
      data.summary
    ].join('\n');

    if (confirmRef) confirmRef.textContent = `REF // ${refId}`;
    if (confirmClientHeading) confirmClientHeading.textContent = data.name;
    if (confirmServices) confirmServices.textContent = servicesJoined;
    if (confirmName) confirmName.textContent = data.name;
    if (confirmContact) confirmContact.textContent = data.contact;
    if (confirmTimeline) confirmTimeline.textContent = data.timeline;
    if (confirmBrief) confirmBrief.textContent = data.summary;

    if (confirmMailto) {
      const subject = encodeURIComponent(`Brief Proyek [${refId}] — ${data.name}`);
      const body = encodeURIComponent(lastFormattedBrief);
      confirmMailto.setAttribute('href', `mailto:hello@cognitastudio.com?subject=${subject}&body=${body}`);
    }

    if (copyFeedback) copyFeedback.textContent = '';
    if (briefForm) briefForm.hidden = true;
    if (confirmationEl) {
      confirmationEl.hidden = false;
      confirmationEl.setAttribute('tabindex', '-1');
      confirmationEl.focus({ preventScroll: true });
    }
  }

  if (briefForm) {
    serviceChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const isPressed = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', String(!isPressed));
        if (getSelectedServices().length > 0) {
          setFieldError(null, errorServices, '');
          if (statusBanner && statusBanner.classList.contains('is-error')) {
            const check = validateBriefFields();
            if (check.valid) setBanner('', '');
          }
        }
      });
    });

    const liveFields = [
      { el: nameInput, err: errorName, valid: (v) => v.trim().length >= 2 },
      { el: contactInput, err: errorContact, valid: (v) => isValidContact(v) },
      { el: timelineSelect, err: errorTimeline, valid: (v) => v.trim().length > 0 },
      { el: summaryInput, err: errorSummary, valid: (v) => v.trim().length >= 10 }
    ];

    liveFields.forEach(({ el, err, valid }) => {
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        if (el.getAttribute('aria-invalid') === 'true' && valid(el.value)) {
          setFieldError(el, err, '');
          if (statusBanner && statusBanner.classList.contains('is-error')) {
            const check = validateBriefFields();
            if (check.valid) setBanner('', '');
          }
        }
      });
    });

    briefForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const result = validateBriefFields();

      if (!result.valid) {
        setBanner('error', `${result.errorCount} bagian perlu dilengkapi sebelum menyusun brief proyek.`);
        if (result.firstInvalidTarget) {
          result.firstInvalidTarget.focus();
        }
        return;
      }

      setBanner('submitting', 'Menyusun ringkasan brief proyek...');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
      }

      const delay = reducedMotionQuery.matches ? 0 : 280;
      window.setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
        }
        setBanner('', '');
        showBriefConfirmation(result.data);
      }, delay);
    });
  }

  if (confirmCopyBtn) {
    confirmCopyBtn.addEventListener('click', async () => {
      if (!lastFormattedBrief) return;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(lastFormattedBrief);
        } else {
          const tempArea = document.createElement('textarea');
          tempArea.value = lastFormattedBrief;
          tempArea.setAttribute('readonly', '');
          tempArea.style.position = 'fixed';
          tempArea.style.opacity = '0';
          document.body.appendChild(tempArea);
          tempArea.select();
          document.execCommand('copy');
          document.body.removeChild(tempArea);
        }
        if (copyFeedback) {
          copyFeedback.textContent = 'Ringkasan brief berhasil disalin — siap ditempel ke WhatsApp atau Email.';
        }
      } catch (_err) {
        if (copyFeedback) {
          copyFeedback.textContent = 'Tidak dapat mengakses clipboard otomatis; silakan gunakan tombol Kirim via Aplikasi Email.';
        }
      }
    });
  }

  if (confirmEditBtn) {
    confirmEditBtn.addEventListener('click', () => {
      if (confirmationEl) confirmationEl.hidden = true;
      if (briefForm) briefForm.hidden = false;
      if (nameInput) nameInput.focus();
    });
  }
});
