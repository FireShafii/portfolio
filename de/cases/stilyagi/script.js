// Stilyagi — website script
(function () {
  'use strict';

  // Current year in the footer
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ===== Header: background on scroll =====
  var header = document.getElementById('header');
  var onScroll = function () {
    if (window.scrollY > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ===== Burger menu =====
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  var closeMenu = function () {
    burger.classList.remove('is-open');
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };

  burger.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      document.body.classList.add('nav-open');
    } else {
      document.body.classList.remove('nav-open');
    }
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('.nav__link')) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });

  // ===== Certificate value switcher =====
  var certValue = document.getElementById('certValue');
  var certBtns = document.querySelectorAll('.cert__btn');
  var certCta = document.getElementById('certCta');
  var certMessage = 'Hallo! Ich würde gerne einen Geschenkgutschein über %s € reservieren.';

  function updateCertificateCta(value) {
    if (!certCta) return;
    certCta.href = 'https://wa.me/493089416205?text=' + encodeURIComponent(certMessage.replace('%s', value));
  }

  certBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      certBtns.forEach(function (b) {
        b.classList.remove('is-active');
      });
      btn.classList.add('is-active');
      var label = btn.getAttribute('data-label');
      certValue.textContent = label + ' €';
      updateCertificateCta(label);
      certValue.classList.remove('is-bump');
      void certValue.offsetWidth;
      certValue.classList.add('is-bump');
    });
  });

  var activeCert = document.querySelector('.cert__btn.is-active');
  if (activeCert) updateCertificateCta(activeCert.getAttribute('data-label') || '50');

  // ===== Reveal blocks on scroll =====
  var revealEls = document.querySelectorAll(
    '.catalog-card, .reason, .contact, .delivery__panel, .cert__card, .cert__switch, .cert__terms, .cert__cta, .contacts__map'
  );
  revealEls.forEach(function (el) {
    el.classList.add('reveal');
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }
})();
