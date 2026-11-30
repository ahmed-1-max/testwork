/**
 * ============================================================================
 * NovaPulse Studio - Interactive Application Script
 * 100% Vanilla JavaScript (ES6+) - Zero External Dependencies
 * ============================================================================
 * Features:
 *  1. Theme Management (Dark / Light Mode Toggle + LocalStorage Persistence)
 *  2. Mobile Navigation Menu & Accessibility (Hamburger Toggle, Escape Key)
 *  3. Header Scroll Behavior & Active Link Highlighting
 *  4. Smooth Scrolling Navigation
 *  5. Toast Notification System (Success, Error, Info alerts with auto-dismiss)
 *  6. Comprehensive Form Validation & Feedback (Real-time & On-submit)
 *  7. Interactive Hero Sandbox & Animated Stat Counters
 *  8. Feature Category Filter Tabs
 *  9. Accessible Interactive Modal Dialog
 * 10. Back to Top Floating Action Button
 * 11. Top Announcement Bar Dismissal
 * ============================================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* --------------------------------------------------------------------------
     1. Theme Switcher (Dark / Light Mode)
     -------------------------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;
  const STORAGE_KEY_THEME = 'novapulse_theme_preference';

  /**
   * Determine the initial theme:
   * 1. Check user choice stored in localStorage
   * 2. Fall back to OS prefers-color-scheme
   */
  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  /**
   * Apply theme and persist preference
   * @param {string} theme - 'dark' or 'light'
   * @param {boolean} notify - whether to show toast alert
   */
  const setTheme = (theme, notify = false) => {
    htmlRoot.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);

    if (themeToggleBtn) {
      const isDark = theme === 'dark';
      themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggleBtn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    if (notify) {
      showToast(
        'Theme Changed',
        `Switched to ${theme === 'dark' ? 'Dark' : 'Light'} theme mode.`,
        'info'
      );
    }
  };

  // Initialize theme
  setTheme(getPreferredTheme(), false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlRoot.getAttribute('data-theme') || 'light';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme, true);
    });
  }

  // Listen for system OS theme changes if user hasn't explicitly set a preference
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY_THEME)) {
      setTheme(e.matches ? 'dark' : 'light', false);
    }
  });


  /* --------------------------------------------------------------------------
     2. Mobile Navigation Menu
     -------------------------------------------------------------------------- */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMobileMenu = (forceState) => {
    if (!hamburgerBtn || !navMenu) return;
    const isCurrentlyOpen = navMenu.classList.contains('is-open');
    const shouldOpen = forceState !== undefined ? forceState : !isCurrentlyOpen;

    if (shouldOpen) {
      navMenu.classList.add('is-open');
      hamburgerBtn.classList.add('is-active');
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    } else {
      navMenu.classList.remove('is-open');
      hamburgerBtn.classList.remove('is-active');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  };

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });
  }

  // Close mobile navigation when a nav link is clicked
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        toggleMobileMenu(false);
      }
    });
  });

  // Close when clicking outside of the open mobile menu
  document.addEventListener('click', (e) => {
    if (navMenu && navMenu.classList.contains('is-open')) {
      if (!navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
        toggleMobileMenu(false);
      }
    }
  });

  // Close on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('is-open')) {
      toggleMobileMenu(false);
      hamburgerBtn.focus();
    }
  });

  // Reset menu if viewport is resized beyond mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu && navMenu.classList.contains('is-open')) {
      toggleMobileMenu(false);
    }
  });


  /* --------------------------------------------------------------------------
     3. Smooth Scrolling & Active Nav Highlighting
     -------------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const sections = document.querySelectorAll('main section[id]');

  const updateActiveNavLink = () => {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const headerHeight = header ? header.offsetHeight : 74;

    sections.forEach((section) => {
      const sectionHeight = section.offsetHeight;
      const sectionTop = section.offsetTop - headerHeight - 80;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', updateActiveNavLink, { passive: true });


  /* --------------------------------------------------------------------------
     4. Back-to-Top Floating Button
     -------------------------------------------------------------------------- */
  const backToTopBtn = document.getElementById('back-to-top');

  const handleBackToTopVisibility = () => {
    if (!backToTopBtn) return;
    const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
    if (scrollPosition > 350) {
      backToTopBtn.classList.add('is-visible');
    } else {
      backToTopBtn.classList.remove('is-visible');
    }
  };

  window.addEventListener('scroll', handleBackToTopVisibility, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  /* --------------------------------------------------------------------------
     5. Toast Notification System
     -------------------------------------------------------------------------- */
  const toastContainer = document.getElementById('toast-container');

  /**
   * Display an interactive toast alert message
   * @param {string} title - Header text of the toast
   * @param {string} message - Descriptive text
   * @param {'success'|'error'|'info'} type - Type of notification
   * @param {number} duration - Milliseconds before auto-dismiss
   */
  const showToast = (title, message, type = 'info', duration = 4000) => {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');

    // SVG icon selection based on type
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `
        <svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
      `;
    } else if (type === 'error') {
      iconSvg = `
        <svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
        </svg>
      `;
    } else {
      iconSvg = `
        <svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
        </svg>
      `;
    }

    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close-btn" aria-label="Close notification">&times;</button>
      <div class="toast-progress" style="animation-duration: ${duration}ms;"></div>
    `;

    toastContainer.appendChild(toast);

    // Trigger enter animation
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    const removeToast = () => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.remove();
        }
      }, 250);
    };

    // Close button click
    const closeBtn = toast.querySelector('.toast-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', removeToast);
    }

    // Auto dismiss timer
    const timer = setTimeout(removeToast, duration);

    // Pause timer on hover
    toast.addEventListener('mouseenter', () => {
      clearTimeout(timer);
      const progress = toast.querySelector('.toast-progress');
      if (progress) progress.style.animationPlayState = 'paused';
    });

    toast.addEventListener('mouseleave', () => {
      setTimeout(removeToast, 1200);
    });
  };

  // Expose toast helper globally if needed
  window.novapulseToast = showToast;


  /* --------------------------------------------------------------------------
     6. FAQ Accordion Component
     -------------------------------------------------------------------------- */
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach((headerBtn) => {
    headerBtn.addEventListener('click', () => {
      const item = headerBtn.parentElement;
      const content = item.querySelector('.accordion-content');
      const isExpanded = headerBtn.getAttribute('aria-expanded') === 'true';

      // Close all other items for a clean single-open accordion feel
      accordionHeaders.forEach((otherHeader) => {
        const otherItem = otherHeader.parentElement;
        const otherContent = otherItem.querySelector('.accordion-content');
        if (otherItem !== item) {
          otherItem.classList.remove('is-open');
          otherHeader.setAttribute('aria-expanded', 'false');
          if (otherContent) otherContent.hidden = true;
        }
      });

      // Toggle current item
      if (isExpanded) {
        item.classList.remove('is-open');
        headerBtn.setAttribute('aria-expanded', 'false');
        if (content) content.hidden = true;
      } else {
        item.classList.add('is-open');
        headerBtn.setAttribute('aria-expanded', 'true');
        if (content) content.hidden = false;
      }
    });
  });


  /* --------------------------------------------------------------------------
     7. Feature Category Filter
     -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const featureCards = document.querySelectorAll('.feature-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;

      // Update button states
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Filter cards
      featureCards.forEach((card) => {
        const cardCategory = card.dataset.category;
        if (category === 'all' || cardCategory === category) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });


  /* --------------------------------------------------------------------------
     8. Hero Interactive Sandbox & Animated Stats
     -------------------------------------------------------------------------- */
  const previewCanvas = document.getElementById('preview-canvas');
  const canvasText = document.getElementById('canvas-text');
  const chipButtons = document.querySelectorAll('.chip-btn');
  const pulseCircle = previewCanvas ? previewCanvas.querySelector('.pulse-circle') : null;

  const sandboxThemes = {
    all: {
      text: 'Modern theme active: dynamic Indigo & Cyan accents.',
      bg: 'var(--color-bg-surface)',
      circle: 'var(--color-primary)'
    },
    minimal: {
      text: 'Minimal theme active: sleek slate & high contrast.',
      bg: 'var(--color-bg-muted)',
      circle: 'var(--color-secondary)'
    },
    vibrant: {
      text: 'Vibrant theme active: energetic gradient energy.',
      bg: 'var(--color-primary-light)',
      circle: 'var(--color-accent)'
    }
  };

  chipButtons.forEach((chip) => {
    chip.addEventListener('click', () => {
      chipButtons.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      const filterType = chip.dataset.filter || 'all';
      const config = sandboxThemes[filterType] || sandboxThemes.all;

      if (previewCanvas && canvasText && pulseCircle) {
        previewCanvas.style.backgroundColor = config.bg;
        canvasText.textContent = config.text;
        pulseCircle.style.backgroundColor = config.circle;
      }
    });
  });

  // Animated number counters for Hero stats
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  const animateStats = () => {
    if (statsAnimated) return;
    statsAnimated = true;

    statNumbers.forEach((stat) => {
      const targetStr = stat.getAttribute('data-target');
      if (!targetStr) return;

      const isFloat = targetStr.includes('.');
      const target = parseFloat(targetStr);
      const duration = 1200;
      const startTime = performance.now();

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing out cubic
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = target * easeOut;

        if (isFloat) {
          stat.textContent = currentVal.toFixed(1) + (targetStr === '99.9' ? '%' : '/5');
        } else {
          stat.textContent = Math.round(currentVal) + '+';
        }

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          stat.textContent = isFloat ? targetStr + (targetStr === '99.9' ? '%' : '/5') : targetStr + '+';
        }
      };

      requestAnimationFrame(updateCounter);
    });
  };

  // Trigger stat counter shortly after page load
  setTimeout(animateStats, 300);


  /* --------------------------------------------------------------------------
     9. Interactive Modal Dialog
     -------------------------------------------------------------------------- */
  const modalBackdrop = document.getElementById('project-modal');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalActionBtn = document.getElementById('modal-action-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalTag = document.getElementById('modal-tag');

  const featureModalData = {
    'modal-design': {
      tag: 'UI/UX Design',
      title: 'Human-Centered Design Architecture',
      desc: 'Our design system relies on consistent spacing tokens, optical alignment, and accessible color contrasts that meet or exceed WCAG 2.1 AA benchmarks.'
    },
    'modal-responsive': {
      tag: 'Development',
      title: 'Adaptive Multi-Device Engineering',
      desc: 'Tested across 320px mobile viewports up to 4K ultra-wide monitors. CSS Grid and fluid clamp() functions provide natural scaling without layout thrashing.'
    },
    'modal-speed': {
      tag: 'Performance',
      title: 'Sub-Second Loading & 60 FPS Fidelity',
      desc: 'By avoiding multi-megabyte JavaScript libraries, the initial paint is instant. All CSS animations utilize transform and opacity for hardware-accelerated rendering.'
    },
    'modal-theme': {
      tag: 'Design System',
      title: 'Dynamic CSS Custom Properties',
      desc: 'Every color variable is isolated in CSS root selectors. Swapping from dark to light mode requires zero page reload and preserves state across sessions.'
    },
    'modal-code': {
      tag: 'Standards',
      title: 'Clean Semantic HTML5 Foundation',
      desc: 'Using standard landmarks (header, nav, main, section, footer) ensures flawless screen reader navigation and clean document structure.'
    },
    'modal-validation': {
      tag: 'Interactive Forms',
      title: 'Proactive Client-Side Verification',
      desc: 'Immediate feedback prevents frustrating submission errors. Validation algorithms test RFC 5322 compliance, character counts, and required selections in real time.'
    }
  };

  const openModal = (tagText, titleText, bodyText) => {
    if (!modalBackdrop) return;
    if (modalTag) modalTag.textContent = tagText;
    if (modalTitle) modalTitle.textContent = titleText;
    if (modalBody) modalBody.innerHTML = `<p>${bodyText}</p>`;

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus close button for accessibility
    if (modalCloseBtn) modalCloseBtn.focus();
  };

  const closeModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  // Feature cards "Explore details" click triggers
  document.querySelectorAll('.feature-link-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modalKey = btn.dataset.modal;
      const data = featureModalData[modalKey] || {
        tag: 'Feature',
        title: 'Feature Details',
        desc: 'Explore more information about our architectural capabilities and services.'
      };
      openModal(data.tag, data.title, data.desc);
    });
  });

  // Showcase project preview triggers
  document.querySelectorAll('.showcase-preview-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const projectName = btn.dataset.project || 'Showcase Project';
      openModal(
        'Portfolio Spotlight',
        projectName,
        `Deep dive preview into <strong>${projectName}</strong>. Engineered with responsive CSS grid modules, micro-interactions, and high performance data delivery.`
      );
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalActionBtn) modalActionBtn.addEventListener('click', closeModal);

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeModal();
      }
    });
  }

  // Close modal on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('is-open')) {
      closeModal();
    }
  });


  /* --------------------------------------------------------------------------
     10. Contact Form Validation & Submission
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const messageInput = document.getElementById('contact-message');
  const termsCheckbox = document.getElementById('contact-terms');
  const charCount = document.getElementById('message-char-count');
  const submitBtn = document.getElementById('submit-btn');

  // Real-time character counter for textarea
  if (messageInput && charCount) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCount.textContent = `${len} / 500`;
      if (len > 450) {
        charCount.style.color = 'var(--color-error)';
      } else {
        charCount.style.color = 'var(--color-text-muted)';
      }
    });
  }

  // Field validation helpers
  const setFieldError = (groupId, errorId, message) => {
    const group = document.getElementById(groupId);
    const errorSpan = document.getElementById(errorId);
    if (group) {
      group.classList.remove('is-valid');
      group.classList.add('has-error');
    }
    if (errorSpan) {
      errorSpan.textContent = message;
    }
  };

  const clearFieldError = (groupId, errorId) => {
    const group = document.getElementById(groupId);
    const errorSpan = document.getElementById(errorId);
    if (group) {
      group.classList.remove('has-error');
      group.classList.add('is-valid');
    }
    if (errorSpan) {
      errorSpan.textContent = '';
    }
  };

  const validateName = () => {
    if (!nameInput) return false;
    const value = nameInput.value.trim();
    if (!value) {
      setFieldError('group-name', 'error-name', 'Please enter your full name.');
      return false;
    }
    if (value.length < 2) {
      setFieldError('group-name', 'error-name', 'Name must be at least 2 characters.');
      return false;
    }
    clearFieldError('group-name', 'error-name');
    return true;
  };

  const validateEmail = () => {
    if (!emailInput) return false;
    const value = emailInput.value.trim();
    // Standard RFC-compliant email pattern
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value) {
      setFieldError('group-email', 'error-email', 'Email address is required.');
      return false;
    }
    if (!emailRegex.test(value)) {
      setFieldError('group-email', 'error-email', 'Please enter a valid email address (e.g. name@domain.com).');
      return false;
    }
    clearFieldError('group-email', 'error-email');
    return true;
  };

  const validateMessage = () => {
    if (!messageInput) return false;
    const value = messageInput.value.trim();
    if (!value) {
      setFieldError('group-message', 'error-message', 'Please provide a project description.');
      return false;
    }
    if (value.length < 10) {
      setFieldError('group-message', 'error-message', 'Message must be at least 10 characters.');
      return false;
    }
    clearFieldError('group-message', 'error-message');
    return true;
  };

  const validateTerms = () => {
    if (!termsCheckbox) return false;
    if (!termsCheckbox.checked) {
      setFieldError('group-terms', 'error-terms', 'You must agree to the terms to proceed.');
      return false;
    }
    clearFieldError('group-terms', 'error-terms');
    return true;
  };

  // Attach live input & blur validation events
  if (nameInput) {
    nameInput.addEventListener('blur', validateName);
    nameInput.addEventListener('input', () => {
      if (document.getElementById('group-name').classList.contains('has-error')) {
        validateName();
      }
    });
  }

  if (emailInput) {
    emailInput.addEventListener('blur', validateEmail);
    emailInput.addEventListener('input', () => {
      if (document.getElementById('group-email').classList.contains('has-error')) {
        validateEmail();
      }
    });
  }

  if (messageInput) {
    messageInput.addEventListener('blur', validateMessage);
    messageInput.addEventListener('input', () => {
      if (document.getElementById('group-message').classList.contains('has-error')) {
        validateMessage();
      }
    });
  }

  if (termsCheckbox) {
    termsCheckbox.addEventListener('change', validateTerms);
  }

  // Handle Form Submission
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isMessageValid = validateMessage();
      const isTermsValid = validateTerms();

      const isFormValid = isNameValid && isEmailValid && isMessageValid && isTermsValid;

      if (!isFormValid) {
        showToast('Validation Error', 'Please correct the highlighted fields before submitting.', 'error');
        // Focus first field with error
        const firstErrorInput = contactForm.querySelector('.has-error input, .has-error textarea');
        if (firstErrorInput) firstErrorInput.focus();
        return;
      }

      // Enter loading state
      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        submitBtn.setAttribute('disabled', 'true');
      }

      // Simulate async network request
      setTimeout(() => {
        if (submitBtn) {
          submitBtn.classList.remove('is-loading');
          submitBtn.removeAttribute('disabled');
        }

        // Show success alert
        showToast(
          'Message Delivered!',
          `Thank you, ${nameInput.value.trim()}! We received your inquiry and will respond within 24 hours.`,
          'success',
          5000
        );

        // Reset form and UI states
        contactForm.reset();
        document.querySelectorAll('.form-group').forEach((group) => {
          group.classList.remove('is-valid', 'has-error');
        });
        if (charCount) charCount.textContent = '0 / 500';

      }, 1200);
    });
  }


  /* --------------------------------------------------------------------------
     11. Quick Test Actions & Newsletter Form
     -------------------------------------------------------------------------- */
  // Sample Toast Alert button
  const sampleToastBtn = document.getElementById('trigger-sample-toast');
  if (sampleToastBtn) {
    sampleToastBtn.addEventListener('click', () => {
      showToast(
        'Interactive Alert',
        'Notification toast system initialized and working smoothly.',
        'info',
        3500
      );
    });
  }

  // Auto-fill Demo Data button
  const fillDemoDataBtn = document.getElementById('fill-demo-data');
  if (fillDemoDataBtn) {
    fillDemoDataBtn.addEventListener('click', () => {
      if (nameInput) nameInput.value = 'Jordan Lee';
      if (emailInput) emailInput.value = 'jordan.lee@example.com';
      if (messageInput) {
        messageInput.value = 'Hi NovaPulse team! We are redesigning our SaaS web platform and would love to collaborate on modern responsive interface engineering.';
        if (charCount) charCount.textContent = `${messageInput.value.length} / 500`;
      }
      if (termsCheckbox) termsCheckbox.checked = true;

      // Validate all
      validateName();
      validateEmail();
      validateMessage();
      validateTerms();

      showToast(
        'Demo Data Loaded',
        'Sample project details filled. Click "Send Message" to test the submission flow!',
        'success',
        3000
      );
    });
  }

  // Footer Newsletter Form
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');

  if (newsletterForm && newsletterEmail) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!email || !emailRegex.test(email)) {
        showToast('Invalid Email', 'Please enter a valid email address to subscribe.', 'error');
        newsletterEmail.focus();
        return;
      }

      showToast('Subscribed!', 'You have successfully subscribed to our design newsletter.', 'success');
      newsletterForm.reset();
    });
  }


  /* --------------------------------------------------------------------------
     12. Announcement Bar Dismissal
     -------------------------------------------------------------------------- */
  const announcementBar = document.getElementById('announcement-bar');
  const announcementClose = document.getElementById('announcement-close');

  if (announcementClose && announcementBar) {
    announcementClose.addEventListener('click', () => {
      announcementBar.classList.add('is-dismissed');
    });
  }

});

