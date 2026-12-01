/**
 * COGNITA Design Studio — Studio Companion Interactions (studio.html)
 * Modules:
 * 1. Configuration constants & 10-project grounded dataset
 * 2. Safe image handling & accessible navbar / mobile drawer
 * 3. Category filter pills & catalog counter
 * 4. Accessible project detail modal (?project=[slug], focus trap, Escape, CTA handoff)
 * 5. Interactive Project Brief form (#discuss) with validation, copy & mailto
 */

/* Single place to update COGNITA's official recipient email before launch */
const COGNITA_CONTACT_EMAIL = '[email-resmi-cognita]';

document.addEventListener('DOMContentLoaded', () => {
  const siteNav = document.getElementById('site-nav');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = mobileDrawer ? Array.from(mobileDrawer.querySelectorAll('a')) : [];
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayoutQuery = window.matchMedia('(max-width: 768px)');

  const PROJECTS = [
    {
      index: '01',
      slug: 'apronesia',
      title: 'Apronesia',
      category: 'Logo & Brand Identity',
      image: 'portofolio/APRONESIA.png',
      alt: 'Logo identitas merek Apronesia',
      width: 907,
      height: 811,
      scope: 'Perancangan primary logomark, eksplorasi proporsi geometris, serta sistem penerapan warna merek.',
      approach: 'Membangun struktur simbol yang solid dan tajam agar mempertahankan daya baca tinggi pada avatar kecil hingga media cetak berformat besar.',
      deliverables: [
        'Primary & Secondary Vector Logo (SVG/AI/EPS)',
        'Color Palette & Typography Pairing',
        'Mini Brand Guidelines & Mockup Aplikasi'
      ]
    },
    {
      index: '02',
      slug: 'codetalk',
      title: 'codetalk.',
      category: 'UI/UX & Interactive Web Design',
      image: 'portofolio/codetalk.png',
      alt: 'Identitas visual platform codetalk.',
      width: 4501,
      height: 4501,
      scope: 'Identitas visual platform digital dan arahan estetika antarmuka bagi ekosistem komunikasi developer.',
      approach: 'Memadukan konstruksi ikonografi teknis berpresisi grid dengan aksen warna kontras agar tampil modern, fungsional, dan selaras dengan kebutuhan antarmuka web.',
      deliverables: [
        'Visual Identity & Icon System',
        'UI Token Color & Typographic Scale',
        'Web Interface Styling Direction'
      ]
    },
    {
      index: '03',
      slug: 'den-jahit',
      title: 'Den Jahit',
      category: 'Logo & Brand Identity',
      image: 'portofolio/DEN%20JAHIT.png',
      alt: 'Logo monogram Den Jahit',
      width: 728,
      height: 558,
      scope: 'Pengembangan monogram merek dan sistem label visual untuk layanan jahit serta garmen terstruktur.',
      approach: 'Mengubah siluet benang, jarum, dan inisial menjadi konstruksi monogram simetris yang mudah dibordir, dicetak pada hang-tag, maupun diterapkan di kanal digital.',
      deliverables: [
        'Monogram Vector Master Files',
        'Label, Stamp & Apparel Usage Setup',
        'Panduan Proporsi & Clear Space'
      ]
    },
    {
      index: '04',
      slug: 'komar-batik',
      title: 'Komar Batik Cirebon',
      category: 'Graphic & Commercial Design',
      image: 'portofolio/KOMAR.png',
      alt: 'Identitas grafis dan motif Komar Batik Cirebon',
      width: 965,
      height: 581,
      scope: 'Pengolahan visual identitas warisan budaya Cirebon dalam kemasan grafis komersial bernuansa kontemporer.',
      approach: 'Menjaga wibawa karakter tradisi melalui garis ornamen terukur, dipadukan tipografi bersih agar relevan dengan ekspektasi pasar ritel modern.',
      deliverables: [
        'Identity Lockup & Motif System',
        'Commercial Packaging & Box Visuals',
        'Promotional Key Visual Assets'
      ]
    },
    {
      index: '05',
      slug: 'lps-coffee',
      title: 'LPS Coffee',
      category: 'Logo & Brand Identity',
      image: 'portofolio/LPS.png',
      alt: 'Monogram dan emblem merek LPS Coffee',
      width: 650,
      height: 429,
      scope: 'Perancangan emblem dan monogram identitas gerai kopi serta kebutuhan aplikasi fisik F&B.',
      approach: 'Mengutamakan kontras bentuk tinggi dan ketebalan stroke adaptif agar tetap jernih pada sablon cup, stempel kemasan, dan signage gerai.',
      deliverables: [
        'Emblem & Monogram Vektor Pack',
        'Cup Sleeve & Packaging Stamp Layouts',
        'Brand Color & Contrast Rules'
      ]
    },
    {
      index: '06',
      slug: 'mahendra-peaks',
      title: 'Mahendra Peaks',
      category: 'Graphic & Commercial Design',
      image: 'portofolio/MAHENDRA.png',
      alt: 'Emblem dan tipografi Mahendra Peaks',
      width: 1416,
      height: 675,
      scope: 'Pembuatan emblem visual dan wordmark berkarakter tegas untuk produk komersial dan apparel.',
      approach: 'Menyusun geometri puncak dan huruf berstruktur kokoh dengan keseimbangan berat garis yang siap diimplementasikan pada sablon maupun media promosi.',
      deliverables: [
        'Emblem & Custom Wordmark Vector',
        'Merchandise & Apparel Print Kit',
        'High-Resolution Commercial Exports'
      ]
    },
    {
      index: '07',
      slug: 'paduka',
      title: 'Paduka',
      category: 'Custom Visual & Motion Assets',
      image: 'portofolio/PADUKA.png',
      alt: 'Ilustrasi maskot kustom roti Paduka',
      width: 2363,
      height: 2363,
      scope: 'Ilustrasi karakter maskot kustom sebagai wajah utama komunikasi pemasaran merek dan kemasan.',
      approach: 'Mengembangkan karakter ramah dengan bentuk ekspresif serta pemisahan layer terorganisir sehingga mudah diadaptasi ke berbagai pose maupun aset animasi ringan.',
      deliverables: [
        'Custom Character Illustration Master',
        'Layered Expression & Packaging Assets',
        'Ready-to-Animate Asset Separation'
      ]
    },
    {
      index: '08',
      slug: 'pusa-studio',
      title: 'Pusa Studio',
      category: 'UI/UX & Interactive Web Design',
      image: 'portofolio/pusa%20studio.png',
      alt: 'Marka geometris dan wordmark Pusa Studio',
      width: 993,
      height: 376,
      scope: 'Konstruksi identitas visual studio dengan perhatian khusus pada keterbacaan wordmark dan penerapan antarmuka web.',
      approach: 'Menggabungkan marka geometris ringkas dengan jarak huruf lebar yang menjaga nuansa editorial kontemporer pada tampilan desktop maupun mobile.',
      deliverables: [
        'Horizontal Lockup & Icon Mark',
        'Digital Header & Web Usage Guide',
        'SVG Production Files'
      ]
    },
    {
      index: '09',
      slug: 'saturasi',
      title: 'Saturasi',
      category: 'Logo & Brand Identity',
      image: 'portofolio/saturasi.png',
      alt: 'Logomark dan wordmark Saturasi',
      width: 4500,
      height: 4500,
      scope: 'Sistem logomark dan wordmark beridentitas modern untuk membangun daya ingat merek secara instan.',
      approach: 'Menyeimbangkan lengkungan dinamis dengan komposisi siluet ikonik yang konsisten di ukuran avatar kecil hingga layar presentasi.',
      deliverables: [
        'Primary Symbol & Wordmark Set',
        'Monochrome & Reversed Variants',
        'Mini Brand Usage Specification'
      ]
    },
    {
      index: '10',
      slug: 'tauco-smakdaku',
      title: 'Tauco Smakdaku',
      category: 'Graphic & Commercial Design',
      image: 'portofolio/SMAKDAKU.png',
      alt: 'Identitas merek dan kemasan Tauco Smakdaku',
      width: 2363,
      height: 2363,
      scope: 'Peremajaan identitas merek dan grafis komersial produk kuliner khas daerah agar siap bersaing di pasar modern.',
      approach: 'Mempertahankan otentisitas nama produk sembari memperjelas hierarki visual label kemasan agar tampil menonjol, bersih, dan terpercaya.',
      deliverables: [
        'Brand Lockup Refresh',
        'Label & Packaging Visual Layout',
        'Print-Ready High-Res Artwork'
      ]
    }
  ];

  const projectsBySlug = new Map(PROJECTS.map((item) => [item.slug, item]));

  /* ------------------------------------------------------------------------
     1. Utility & Navbar Scroll / Drawer Controls
     ------------------------------------------------------------------------ */
  function getNavHeight() {
    if (!siteNav) return 60;
    const h = siteNav.getBoundingClientRect().height;
    return h > 0 ? h : 60;
  }

  function handleBrokenImage(img) {
    const container = img.closest('[data-img-container]');
    if (container) {
      container.classList.add('is-fallback');
    } else {
      img.style.display = 'none';
    }
  }

  document.querySelectorAll('img[data-safe-img]').forEach((img) => {
    img.addEventListener('error', () => handleBrokenImage(img), { once: true });
    if (img.complete && img.naturalWidth === 0) {
      handleBrokenImage(img);
    }
  });

  function updateNavbarScroll() {
    if (!siteNav) return;
    siteNav.classList.toggle('is-scrolled', window.scrollY > 24);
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
      if (returnFocus) navToggle.focus();
    }
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      setDrawerOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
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

  // Active section highlight in top navbar + smooth in-page anchor navigation
  const sectionNavLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-link-cta)'));
  const spySections = sectionNavLinks
    .map((link) => ({ link, el: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.el);

  function updateActiveNavLink() {
    if (spySections.length === 0) return;
    const probeY = getNavHeight() + 90;
    let current = spySections[0];
    spySections.forEach((item) => {
      if (item.el.getBoundingClientRect().top <= probeY) {
        current = item;
      }
    });
    spySections.forEach((item) => {
      item.link.classList.toggle('is-active', item === current);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const selector = anchor.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector(selector);
      if (!target) return;

      event.preventDefault();
      const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
      const top =
        selector === '#top'
          ? 0
          : Math.max(0, target.getBoundingClientRect().top + window.scrollY - getNavHeight());
      window.scrollTo({ top, behavior });

      if (history.replaceState) {
        const nextUrl = new URL(window.location.href);
        nextUrl.hash = selector;
        history.replaceState(null, '', nextUrl.toString());
      }
    });
  });

  window.addEventListener('scroll', () => {
    updateNavbarScroll();
    updateActiveNavLink();
  }, { passive: true });
  updateNavbarScroll();
  updateActiveNavLink();

  /* ------------------------------------------------------------------------
     2. Category Filter Pills (#catalog-filters)
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll('#catalog-filters .filter-pill'));
  const catalogCards = Array.from(document.querySelectorAll('#catalog-grid .catalog-card'));
  const catalogStatus = document.getElementById('catalog-status');

  function applyCategoryFilter(filterValue) {
    let visibleCount = 0;

    catalogCards.forEach((card) => {
      const matches = filterValue === 'all' || card.dataset.category === filterValue;
      card.classList.toggle('is-hidden', !matches);
      if (matches) visibleCount += 1;
    });

    filterButtons.forEach((btn) => {
      const isSelected = btn.dataset.filter === filterValue;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (catalogStatus) {
      catalogStatus.textContent = `Menampilkan ${visibleCount} dari ${catalogCards.length} karya`;
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCategoryFilter(btn.dataset.filter || 'all');
    });
  });

  /* ------------------------------------------------------------------------
     3. Accessible Project Detail Modal (?project=[slug], Focus Trap & Escape)
     ------------------------------------------------------------------------ */
  const modalEl = document.getElementById('project-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalDialog = document.getElementById('modal-dialog');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalIndexEl = document.getElementById('modal-index');
  const modalCatEl = document.getElementById('modal-category');
  const modalArtworkWrap = document.getElementById('modal-artwork-wrap');
  const modalImgEl = document.getElementById('modal-image');
  const modalFallbackEl = document.getElementById('modal-fallback');
  const modalTitleEl = document.getElementById('modal-title');
  const modalScopeEl = document.getElementById('modal-scope');
  const modalApproachEl = document.getElementById('modal-approach');
  const modalDeliverablesEl = document.getElementById('modal-deliverables');
  const modalDiscussBtn = document.getElementById('modal-discuss-btn');
  const modalPrevBtn = document.getElementById('modal-prev-btn');
  const modalNextBtn = document.getElementById('modal-next-btn');

  let activeProjectIndex = 0;
  let lastFocusedTrigger = null;

  function syncProjectQueryParam(slugOrNull) {
    if (!history.replaceState) return;
    const url = new URL(window.location.href);
    if (slugOrNull) {
      url.searchParams.set('project', slugOrNull);
    } else {
      url.searchParams.delete('project');
    }
    history.replaceState(null, '', url.toString());
  }

  function renderModalProject(project) {
    if (!project || !modalEl) return;

    if (modalIndexEl) modalIndexEl.textContent = `${project.index} / ${String(PROJECTS.length).padStart(2, '0')}`;
    if (modalCatEl) modalCatEl.textContent = project.category;
    if (modalTitleEl) modalTitleEl.textContent = project.title;
    if (modalScopeEl) modalScopeEl.textContent = project.scope;
    if (modalApproachEl) modalApproachEl.textContent = project.approach;

    if (modalArtworkWrap && modalImgEl) {
      modalArtworkWrap.classList.remove('is-fallback');
      modalImgEl.width = project.width;
      modalImgEl.height = project.height;
      modalImgEl.alt = project.alt;
      modalImgEl.src = project.image;
      modalImgEl.onerror = () => modalArtworkWrap.classList.add('is-fallback');
    }
    if (modalFallbackEl) {
      modalFallbackEl.textContent = project.title.toUpperCase();
    }

    if (modalDeliverablesEl) {
      modalDeliverablesEl.innerHTML = '';
      project.deliverables.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        modalDeliverablesEl.appendChild(li);
      });
    }
  }

  const projectTriggers = Array.from(document.querySelectorAll('[data-open-project]'));

  function openProjectModal(slug, { updateUrl = true, triggerEl = null } = {}) {
    const project = projectsBySlug.get(slug);
    if (!project || !modalEl) return;

    activeProjectIndex = PROJECTS.findIndex((p) => p.slug === slug);
    const matchingTrigger = projectTriggers.find((btn) => btn.dataset.openProject === slug) || null;
    const activeEl = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    lastFocusedTrigger = triggerEl || activeEl || matchingTrigger;

    renderModalProject(project);
    modalEl.hidden = false;
    document.body.classList.add('modal-open');

    if (updateUrl) {
      syncProjectQueryParam(slug);
    }

    window.requestAnimationFrame(() => {
      if (modalCloseBtn) {
        modalCloseBtn.focus();
      } else if (modalDialog) {
        modalDialog.focus();
      }
    });
  }

  function closeProjectModal({ restoreFocus = true, updateUrl = true } = {}) {
    if (!modalEl || modalEl.hidden) return;

    modalEl.hidden = true;
    document.body.classList.remove('modal-open');

    if (updateUrl) {
      syncProjectQueryParam(null);
    }

    if (restoreFocus && lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
    lastFocusedTrigger = null;
  }

  function stepModalProject(delta) {
    const total = PROJECTS.length;
    activeProjectIndex = (activeProjectIndex + delta + total) % total;
    const nextProject = PROJECTS[activeProjectIndex];
    renderModalProject(nextProject);
    syncProjectQueryParam(nextProject.slug);
  }

  projectTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openProjectModal(trigger.dataset.openProject, { triggerEl: trigger });
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', () => closeProjectModal());
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', () => closeProjectModal());
  }
  if (modalPrevBtn) {
    modalPrevBtn.addEventListener('click', () => stepModalProject(-1));
  }
  if (modalNextBtn) {
    modalNextBtn.addEventListener('click', () => stepModalProject(1));
  }

  // Focus trap, Arrow stepping & Escape handling for drawer and project modal
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (modalEl && !modalEl.hidden) {
        closeProjectModal();
        return;
      }
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false, { returnFocus: true });
        return;
      }
    }

    if (modalEl && !modalEl.hidden) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepModalProject(-1);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepModalProject(1);
        return;
      }

      if (event.key === 'Tab' && modalDialog) {
        const focusable = Array.from(
          modalDialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.hidden && el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Interactive Project Brief Form (#discuss)
     ------------------------------------------------------------------------ */
  const studioEmailDisplayEl = document.getElementById('studio-contact-email');
  if (studioEmailDisplayEl) {
    studioEmailDisplayEl.textContent = COGNITA_CONTACT_EMAIL;
  }

  const briefForm = document.getElementById('brief-form');
  const serviceChips = Array.from(document.querySelectorAll('#brief-service-chips .service-chip'));
  const nameInput = document.getElementById('brief-name');
  const contactInput = document.getElementById('brief-contact');
  const timelineSelect = document.getElementById('brief-timeline');
  const notesTextarea = document.getElementById('brief-notes');

  const errorServices = document.getElementById('error-services');
  const errorName = document.getElementById('error-name');
  const errorContact = document.getElementById('error-contact');
  const errorNotes = document.getElementById('error-notes');

  const confirmationEl = document.getElementById('brief-confirmation');
  const previewEl = document.getElementById('confirmation-preview');
  const copyBtn = document.getElementById('brief-copy-btn');
  const mailtoLink = document.getElementById('brief-mailto-link');
  const editBtn = document.getElementById('brief-edit-btn');
  const copyFeedbackEl = document.getElementById('copy-feedback');

  let lastSummaryText = '';

  function setServiceChipsOnly(targetCategory) {
    serviceChips.forEach((chip) => {
      const isMatch = chip.dataset.service === targetCategory;
      chip.classList.toggle('is-selected', isMatch);
      chip.setAttribute('aria-pressed', String(isMatch));
    });
    if (errorServices) {
      errorServices.hidden = true;
      errorServices.textContent = '';
    }
  }

  function showBriefFormMode() {
    if (briefForm) briefForm.hidden = false;
    if (confirmationEl) confirmationEl.hidden = true;
    if (copyFeedbackEl) {
      copyFeedbackEl.hidden = true;
      copyFeedbackEl.textContent = '';
    }
  }

  serviceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selected = chip.classList.toggle('is-selected');
      chip.setAttribute('aria-pressed', String(selected));
      if (selected && errorServices) {
        errorServices.hidden = true;
        errorServices.textContent = '';
      }
    });
  });

  if (modalDiscussBtn) {
    modalDiscussBtn.addEventListener('click', () => {
      const project = PROJECTS[activeProjectIndex];
      closeProjectModal({ restoreFocus: false, updateUrl: true });
      showBriefFormMode();

      if (project) {
        setServiceChipsOnly(project.category);
        if (notesTextarea) {
          const refText = `Referensi proyek serupa: ${project.title} (${project.category}).\n`;
          if (!notesTextarea.value.trim()) {
            notesTextarea.value = `${refText}Sasaran proyek saya: `;
          } else if (!notesTextarea.value.includes(project.title)) {
            notesTextarea.value = `${refText}${notesTextarea.value}`;
          }
          if (errorNotes) {
            errorNotes.hidden = true;
            errorNotes.textContent = '';
            notesTextarea.classList.remove('is-invalid');
          }
        }
      }

      const discussEl = document.getElementById('discuss');
      if (discussEl) {
        const behavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
        const top = Math.max(0, discussEl.getBoundingClientRect().top + window.scrollY - getNavHeight());
        window.scrollTo({ top, behavior });
      }
      window.setTimeout(() => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, reducedMotionQuery.matches ? 0 : 280);
    });
  }

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = !message;
    }
    if (inputEl) {
      inputEl.classList.toggle('is-invalid', Boolean(message));
    }
  }

  if (nameInput) {
    nameInput.addEventListener('input', () => setFieldError(nameInput, errorName, ''));
  }
  if (contactInput) {
    contactInput.addEventListener('input', () => setFieldError(contactInput, errorContact, ''));
  }
  if (notesTextarea) {
    notesTextarea.addEventListener('input', () => setFieldError(notesTextarea, errorNotes, ''));
  }

  function validateBriefForm() {
    const selectedServices = serviceChips
      .filter((chip) => chip.classList.contains('is-selected'))
      .map((chip) => chip.dataset.service);

    let firstInvalidEl = null;

    if (selectedServices.length === 0) {
      setFieldError(null, errorServices, 'Pilih minimal satu kategori layanan.');
      firstInvalidEl = serviceChips[0] || null;
    } else {
      setFieldError(null, errorServices, '');
    }

    const nameVal = nameInput ? nameInput.value.trim() : '';
    if (nameVal.length < 2) {
      setFieldError(nameInput, errorName, 'Masukkan nama lengkap atau nama merek Anda.');
      if (!firstInvalidEl) firstInvalidEl = nameInput;
    } else {
      setFieldError(nameInput, errorName, '');
    }

    const contactVal = contactInput ? contactInput.value.trim() : '';
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
    const digitsOnly = contactVal.replace(/\D/g, '');
    const looksLikePhone = digitsOnly.length >= 8 && digitsOnly.length <= 16;

    if (!looksLikeEmail && !looksLikePhone) {
      setFieldError(contactInput, errorContact, 'Isi email aktif atau nomor WhatsApp yang valid.');
      if (!firstInvalidEl) firstInvalidEl = contactInput;
    } else {
      setFieldError(contactInput, errorContact, '');
    }

    const notesVal = notesTextarea ? notesTextarea.value.trim() : '';
    if (notesVal.length < 10) {
      setFieldError(notesTextarea, errorNotes, 'Jelaskan ringkas kebutuhan proyek Anda (minimal 10 karakter).');
      if (!firstInvalidEl) firstInvalidEl = notesTextarea;
    } else {
      setFieldError(notesTextarea, errorNotes, '');
    }

    if (firstInvalidEl && typeof firstInvalidEl.focus === 'function') {
      firstInvalidEl.focus();
    }

    return {
      isValid: !firstInvalidEl,
      selectedServices,
      nameVal,
      contactVal,
      timelineVal: timelineSelect ? timelineSelect.value : '',
      notesVal
    };
  }

  if (briefForm) {
    briefForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const result = validateBriefForm();
      if (!result.isValid) return;

      lastSummaryText = [
        'PROJECT BRIEF — COGNITA DESIGN STUDIO',
        '=======================================',
        `Layanan Pilihan : ${result.selectedServices.join(', ')}`,
        `Nama / Brand    : ${result.nameVal}`,
        `Kontak          : ${result.contactVal}`,
        `Estimasi Scope  : ${result.timelineVal}`,
        '',
        'Ringkasan Kebutuhan:',
        result.notesVal,
        '',
        '---',
        `Ditujukan kepada: ${COGNITA_CONTACT_EMAIL}`
      ].join('\n');

      if (previewEl) {
        previewEl.textContent = lastSummaryText;
      }

      if (mailtoLink) {
        const subject = encodeURIComponent(`[Project Brief] ${result.nameVal} — ${result.selectedServices[0]}`);
        const body = encodeURIComponent(lastSummaryText);
        mailtoLink.setAttribute('href', `mailto:${COGNITA_CONTACT_EMAIL}?subject=${subject}&body=${body}`);
      }

      briefForm.hidden = true;
      if (confirmationEl) {
        confirmationEl.hidden = false;
      }
      if (copyBtn) {
        copyBtn.focus();
      }
    });
  }

  async function copySummaryToClipboard(text) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback below
      }
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_err) {
      ok = false;
    }
    document.body.removeChild(temp);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copySummaryToClipboard(lastSummaryText);
      if (copyFeedbackEl) {
        copyFeedbackEl.hidden = false;
        copyFeedbackEl.textContent = ok
          ? 'Ringkasan brief berhasil disalin ke clipboard ✓'
          : 'Salin otomatis tidak diizinkan browser; silakan salin teks dari kotak di atas.';
      }
    });
  }

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      showBriefFormMode();
      if (nameInput) nameInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Deep-Link Handling (?project=[slug] on load & popstate)
     ------------------------------------------------------------------------ */
  function checkInitialProjectParam() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('project');
    if (slug && projectsBySlug.has(slug)) {
      const catalogSection = document.getElementById('catalog');
      if (catalogSection) {
        const y = Math.max(0, catalogSection.getBoundingClientRect().top + window.scrollY - getNavHeight());
        window.scrollTo({ top: y, behavior: 'auto' });
      }
      openProjectModal(slug, { updateUrl: false });
    }
  }

  window.addEventListener('popstate', () => {
    const slug = new URLSearchParams(window.location.search).get('project');
    if (slug && projectsBySlug.has(slug)) {
      openProjectModal(slug, { updateUrl: false });
    } else {
      closeProjectModal({ restoreFocus: false, updateUrl: false });
    }
  });

  checkInitialProjectParam();
});
