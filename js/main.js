// Aura Main Application Interactions
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCountdown();
  initNewsletter();
  initFooter();
});

function initNavigation() {
  const header = document.getElementById('main-header');
  const hamburger = document.getElementById('hamburger-menu');
  const navMenu = document.getElementById('nav-menu');
  const navSearch = document.getElementById('nav-search');
  const searchInput = navSearch ? navSearch.querySelector('.search-field') : null;
  const mobileSearchTrigger = document.querySelector('.mobile-search-trigger');
  
  // Create backdrop if it doesn't exist
  let backdrop = document.querySelector('.nav-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);
  }

  // --- Scroll Effect ---
  const handleScroll = () => {
    if (window.scrollY > 20) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Check initial state

  // --- Drawer Closes Helper ---
  const closeDrawer = () => {
    hamburger?.classList.remove('active');
    navMenu?.classList.remove('active');
    backdrop?.classList.remove('active');
    hamburger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  // --- Drawer Open Helper ---
  const openDrawer = () => {
    hamburger?.classList.add('active');
    navMenu?.classList.add('active');
    backdrop?.classList.add('active');
    hamburger?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    
    // Focus first link in drawer for accessibility
    const firstLink = navMenu?.querySelector('.nav-link');
    if (firstLink) {
      setTimeout(() => firstLink.focus(), 100);
    }
  };

  // --- Hamburger Toggle ---
  hamburger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = hamburger.classList.contains('active');
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  // --- Mobile Search Toggle ---
  mobileSearchTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isSearchOpen = navSearch?.classList.contains('active');
    if (isSearchOpen) {
      navSearch?.classList.remove('active');
      mobileSearchTrigger.setAttribute('aria-expanded', 'false');
    } else {
      navSearch?.classList.add('active');
      mobileSearchTrigger.setAttribute('aria-expanded', 'true');
      if (searchInput) {
        setTimeout(() => searchInput.focus(), 100);
      }
    }
  });

  // --- Backdrop Click Close ---
  backdrop?.addEventListener('click', () => {
    closeDrawer();
    navSearch?.classList.remove('active');
    mobileSearchTrigger?.setAttribute('aria-expanded', 'false');
  });

  // Close menus on resize if viewport expands to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 992) {
      closeDrawer();
      navSearch?.classList.remove('active');
      mobileSearchTrigger?.setAttribute('aria-expanded', 'false');
    }
  });

  // --- Keyboard Shortcuts & Focus Management ---
  document.addEventListener('keydown', (e) => {
    // 1. Focus search field on '/' or '⌘K' / 'Ctrl+K'
    const isInputElement = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (!isInputElement) {
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
        e.preventDefault();
        searchInput?.focus();
      }
    }

    // 2. Escape key handling
    if (e.key === 'Escape') {
      // Close search if focused
      if (document.activeElement === searchInput) {
        searchInput.blur();
        navSearch?.classList.remove('active');
        mobileSearchTrigger?.setAttribute('aria-expanded', 'false');
      }
      // Close mobile drawer
      if (hamburger?.classList.contains('active')) {
        closeDrawer();
        hamburger.focus();
      }
    }
  });
}

function initCountdown() {
  // Target date: Persist target timestamp in localStorage so it doesn't reset on every refresh
  let targetTime = localStorage.getItem('aura_promo_target');
  
  if (!targetTime) {
    // Set target to 4 days, 12 hours from now
    const duration = (4 * 24 * 60 * 60 * 1000) + (12 * 60 * 60 * 1000);
    targetTime = Date.now() + duration;
    localStorage.setItem('aura_promo_target', targetTime);
  } else {
    targetTime = parseInt(targetTime, 10);
  }

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function updateTimer() {
    const now = Date.now();
    const distance = targetTime - now;

    if (distance < 0) {
      // Offer expired - display zeros
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      clearInterval(timerInterval);
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateTimer(); // Initial call
  const timerInterval = setInterval(updateTimer, 1000);
}

function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('newsletter-email');
  const inputWrapper = emailInput ? emailInput.parentElement : null;
  const messageEl = document.getElementById('newsletter-message');

  if (!form || !emailInput || !messageEl) return;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const emailValue = emailInput.value.trim();

    // Reset styles
    inputWrapper?.classList.remove('error', 'success');
    messageEl.textContent = '';
    messageEl.className = 'form-message';

    if (emailValue === '') {
      inputWrapper?.classList.add('error');
      messageEl.textContent = 'Please enter an email address.';
      messageEl.classList.add('error');
    } else if (!emailRegex.test(emailValue)) {
      inputWrapper?.classList.add('error');
      messageEl.textContent = 'Please enter a valid email address.';
      messageEl.classList.add('error');
    } else {
      // Success
      inputWrapper?.classList.add('success');
      messageEl.textContent = 'Thank you! You have successfully subscribed.';
      messageEl.classList.add('success');
      form.reset();

      // Clear success style after 5 seconds
      setTimeout(() => {
        inputWrapper?.classList.remove('success');
        messageEl.textContent = '';
        messageEl.className = 'form-message';
      }, 5000);
    }
  });

  // Clear feedback indicators on typing
  emailInput.addEventListener('input', () => {
    inputWrapper?.classList.remove('error', 'success');
    messageEl.textContent = '';
    messageEl.className = 'form-message';
  });
}

function initFooter() {
  const backToTopBtn = document.getElementById('btn-back-to-top');

  if (!backToTopBtn) return;

  // Show/Hide back-to-top button depending on scroll position
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('active');
    } else {
      backToTopBtn.classList.remove('active');
    }
  }, { passive: true });

  // Click smooth-scroll up
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}



