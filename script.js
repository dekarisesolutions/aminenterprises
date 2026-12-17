/**
 * Amin Enterprises — Lohardaga
 * Interactive Storefront & Enquiry Script (Vanilla JavaScript)
 *
 * Features:
 *  - Sticky header elevation & active section navigation highlighting
 *  - Responsive mobile navigation drawer with keyboard & outside-click support
 *  - Smooth scrolling for anchor links
 *  - Product category filtering
 *  - Direct category enquiry handoff (scrolls & pre-selects form category)
 *  - Accessible Gallery Lightbox with keyboard & arrow navigation
 *  - Accessible FAQ Accordion
 *  - Contact Enquiry Form validation & WhatsApp prefilled message integration
 *  - Scroll-to-top button
 *  - Scroll reveal animations (IntersectionObserver)
 *  - Dynamic copyright year
 */

(function () {
  'use strict';

  const WHATSAPP_NUMBER = '917903553815';
  const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

  /* ========================================================================
     1. Dynamic Copyright Year
     ======================================================================== */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     2. Sticky Header & Scroll-to-Top Button
     ======================================================================== */
  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', scrollY > 420);
    }

    // Highlight active section link in desktop nav
    let activeId = 'home';
    const offset = (header ? header.offsetHeight : 80) + 60;

    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (scrollY >= top && scrollY < bottom) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const matches = href === `#${activeId}`;
      link.classList.toggle('is-active', matches);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========================================================================
     3. Mobile Navigation Toggle
     ======================================================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const menuIcon = menuToggle ? menuToggle.querySelector('i') : null;

  function setMobileMenuState(isOpen) {
    if (!menuToggle || !mobileNav) return;
    mobileNav.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');

    if (menuIcon) {
      menuIcon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = mobileNav.classList.contains('is-open');
      setMobileMenuState(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        setMobileMenuState(false);
        menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     4. Smooth Scrolling with Sticky Header Offset
     ======================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({
        top: Math.max(0, targetPosition),
        behavior: 'smooth',
      });
    });
  });

  /* ========================================================================
     5. Product Category Filtering & Pre-Filled Enquiry Handoff
     ======================================================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  const categorySelect = document.getElementById('product-category');
  const nameInput = document.getElementById('customer-name');

  function applyProductFilter(filterValue) {
    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === filterValue;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    productCards.forEach((card) => {
      const cardGroup = card.dataset.group || '';
      const shouldShow = filterValue === 'all' || cardGroup === filterValue;
      card.classList.toggle('is-hidden', !shouldShow);
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      applyProductFilter(button.dataset.filter || 'all');
    });
  });

  // Hero preview tiles & footer product links reset filter and pre-select enquiry category
  document.querySelectorAll('[data-select-category]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const categoryName = trigger.dataset.selectCategory;
      if (trigger.getAttribute('href') === '#products') {
        applyProductFilter('all');
      }
      if (categorySelect && categoryName) {
        categorySelect.value = categoryName;
      }
      if (trigger.dataset.scrollFocus === 'true' && nameInput) {
        setTimeout(() => nameInput.focus(), 550);
      }
    });
  });

  /* ========================================================================
     6. Gallery Lightbox Modal
     ======================================================================== */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCategory = document.getElementById('lightbox-category');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentGalleryIndex = 0;
  let lastFocusedGalleryTrigger = null;

  function renderLightboxItem(index) {
    if (!galleryItems.length || !lightboxImg) return;
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentGalleryIndex];

    const imgSrc = item.dataset.src || '';
    const imgAlt = item.dataset.alt || 'Amin Enterprises gallery image';
    const title = item.dataset.title || '';
    const tag = item.dataset.category || '';

    lightboxImg.src = imgSrc;
    lightboxImg.alt = imgAlt;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCategory) lightboxCategory.textContent = `${tag} • Sample Demo Visual`;
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedGalleryTrigger = triggerEl || null;
    renderLightboxItem(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedGalleryTrigger) {
      lastFocusedGalleryTrigger.focus();
    }
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index, item));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightboxItem(currentGalleryIndex - 1));
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightboxItem(currentGalleryIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderLightboxItem(currentGalleryIndex - 1);
    if (event.key === 'ArrowRight') renderLightboxItem(currentGalleryIndex + 1);
  });

  /* ========================================================================
     7. FAQ Accordion
     ======================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close other open items for clean single-open behavior
      faqItems.forEach((other) => {
        if (other !== item && other.classList.contains('is-open')) {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.faq-trigger');
          const otherPanel = other.querySelector('.faq-panel');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.style.maxHeight = null;
        }
      });

      item.classList.toggle('is-open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = !isOpen ? `${panel.scrollHeight}px` : null;
    });
  });

  /* ========================================================================
     8. Enquiry Form Validation & WhatsApp Integration
     ======================================================================== */
  const enquiryForm = document.getElementById('enquiry-form');
  const phoneInput = document.getElementById('customer-phone');
  const messageInput = document.getElementById('customer-message');
  const formStatus = document.getElementById('form-status');

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.classList.toggle('is-invalid', Boolean(message));
      inputEl.setAttribute('aria-invalid', String(Boolean(message)));
    }
    if (errorEl) {
      errorEl.textContent = message || '';
    }
  }

  function sanitizeIndianPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    // Strip leading 91 or 0 if user typed country/trunk prefix
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  }

  function validateEnquiryForm() {
    let isValid = true;

    const nameVal = (nameInput ? nameInput.value : '').trim();
    if (nameVal.length < 2) {
      setFieldError(nameInput, 'error-name', 'Please enter your full name (at least 2 characters).');
      isValid = false;
    } else {
      setFieldError(nameInput, 'error-name', '');
    }

    const rawPhone = (phoneInput ? phoneInput.value : '').trim();
    const cleanedPhone = sanitizeIndianPhone(rawPhone);
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setFieldError(
        phoneInput,
        'error-phone',
        'Please enter a valid 10-digit Indian mobile number.'
      );
      isValid = false;
    } else {
      setFieldError(phoneInput, 'error-phone', '');
    }

    const categoryVal = categorySelect ? categorySelect.value.trim() : '';
    if (!categoryVal) {
      setFieldError(categorySelect, 'error-category', 'Please select a product category.');
      isValid = false;
    } else {
      setFieldError(categorySelect, 'error-category', '');
    }

    const messageVal = (messageInput ? messageInput.value : '').trim();
    if (messageVal.length < 8) {
      setFieldError(
        messageInput,
        'error-message',
        'Please enter a brief enquiry message (at least 8 characters).'
      );
      isValid = false;
    } else {
      setFieldError(messageInput, 'error-message', '');
    }

    return {
      isValid,
      values: {
        name: nameVal,
        phone: cleanedPhone,
        category: categoryVal,
        message: messageVal,
      },
    };
  }

  if (enquiryForm) {
    // Clear individual field errors as user edits
    [
      [nameInput, 'error-name'],
      [phoneInput, 'error-phone'],
      [categorySelect, 'error-category'],
      [messageInput, 'error-message'],
    ].forEach(([el, errId]) => {
      if (!el) return;
      el.addEventListener('input', () => setFieldError(el, errId, ''));
      el.addEventListener('change', () => setFieldError(el, errId, ''));
    });

    enquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (formStatus) {
        formStatus.classList.remove('is-visible', 'form-status--success');
        formStatus.innerHTML = '';
      }

      const result = validateEnquiryForm();
      if (!result.isValid) {
        const firstInvalid = enquiryForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const { name, phone, category, message } = result.values;
      const formattedMessage = [
        'Hello Amin Enterprises,',
        `Name: ${name}`,
        `Mobile: +91 ${phone}`,
        `Product Category: ${category}`,
        `Enquiry: ${message}`,
      ].join('\n');

      const whatsappUrl = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(formattedMessage)}`;

      if (formStatus) {
        formStatus.classList.add('is-visible', 'form-status--success');
        formStatus.innerHTML = `
          <strong>Enquiry ready for WhatsApp!</strong> We have prepared your message for Amin Enterprises.
          If WhatsApp did not open automatically, click below:
          <br>
          <a class="form-status__link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">
            Open WhatsApp Enquiry <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          </a>
        `;
      }

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ========================================================================
     9. Scroll Reveal Animations
     ======================================================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }
})();
