/* Gamer Help — page interactions.
   No dependencies. All state changes keep the estimate, request text and UI in sync. */
(function () {
  'use strict';

  const Calc = window.GamerHelpCalc;
  if (!Calc) {
    return;
  }

  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  const $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };
  const reduceMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let prefersReducedMotion = Boolean(reduceMotionQuery && reduceMotionQuery.matches);

  if (reduceMotionQuery) {
    if (typeof reduceMotionQuery.addEventListener === 'function') {
      reduceMotionQuery.addEventListener('change', function (event) {
        prefersReducedMotion = event.matches;
      });
    } else if (typeof reduceMotionQuery.addListener === 'function') {
      reduceMotionQuery.addListener(function (event) {
        prefersReducedMotion = event.matches;
      });
    }
  }

  const state = Calc.normalizeState(Calc.DEFAULT_STATE);
  const ui = {};
  let displayedPrice = Calc.getEstimate(state).price;
  let priceFrame = 0;
  let announceTimer = 0;
  let toastTimer = 0;
  let railFrame = 0;

  function pluralServices(count) {
    return count === 1 ? 'Dienst' : 'Dienste';
  }

  function syncInputs() {
    if (!ui.calc) {
      return;
    }

    const available = Calc.getAvailableServices(state.device).map(function (service) {
      return service.id;
    });

    ui.deviceInputs.forEach(function (input) {
      input.checked = input.value === state.device;
    });

    ui.faultLabels.forEach(function (label) {
      const input = $('input[type="radio"]', label);
      const isAvailable = available.indexOf(label.dataset.service) !== -1;
      label.hidden = !isAvailable;
      input.disabled = !isAvailable;
      input.checked = isAvailable && input.value === state.service;
    });

    ui.deliveryInputs.forEach(function (input) {
      input.checked = input.value === state.delivery;
    });
  }

  function resetVkHint() {
    if (!ui.vkHint || !ui.vkHintText) {
      return;
    }
    ui.vkHint.classList.remove('is-success');
    ui.vkHintText.textContent = ui.vkHintBase;
  }

  function markVkCopied(inCalculator) {
    if (inCalculator && ui.vkHint && ui.vkHintText) {
      ui.vkHint.classList.add('is-success');
      ui.vkHintText.textContent = 'Öffnen Sie WhatsApp mit Ihrer bereits ausgefüllten Anfrage.';
      if (ui.calcStatus) {
        ui.calcStatus.textContent = 'Öffnen Sie WhatsApp mit Ihrer bereits ausgefüllten Anfrage.';
      }
      return;
    }
    showToast('Öffnen Sie WhatsApp mit Ihrer bereits ausgefüllten Anfrage.');
  }

  function announceEstimate(estimate) {
    if (!ui.calcStatus) {
      return;
    }
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(function () {
      ui.calcStatus.textContent =
        'Geschätzte Kosten: ' +
        estimate.priceLabel +
        '. Bearbeitungszeit: ' +
        estimate.term +
        (estimate.isDelivery ? '. Ich sende das Gerät per Versand.' : '.');
    }, prefersReducedMotion ? 0 : 320);
  }

  function animatePrice(nextPrice, animate) {
    if (!ui.priceValue) {
      return;
    }

    window.cancelAnimationFrame(priceFrame);
    priceFrame = 0;

    if (!animate || prefersReducedMotion || displayedPrice === nextPrice) {
      displayedPrice = nextPrice;
      ui.priceValue.textContent = Calc.formatNumber(nextPrice);
      return;
    }

    const from = displayedPrice;
    const startedAt = performance.now();
    const duration = 320;
    displayedPrice = nextPrice;

    function tick(now) {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (nextPrice - from) * eased);
      ui.priceValue.textContent = Calc.formatNumber(current);
      if (progress < 1) {
        priceFrame = window.requestAnimationFrame(tick);
      } else {
        ui.priceValue.textContent = Calc.formatNumber(nextPrice);
        priceFrame = 0;
      }
    }

    priceFrame = window.requestAnimationFrame(tick);
  }

  function render(options) {
    if (!ui.calc) {
      return;
    }

    const settings = options || {};
    const estimate = Calc.getEstimate(state);

    if (ui.pricePrefix) {
      ui.pricePrefix.textContent = estimate.pricePrefix;
      ui.pricePrefix.hidden = !estimate.pricePrefix;
    }
    if (ui.priceSr) {
      ui.priceSr.textContent =
        'Geschätzte Kosten: ' +
        estimate.priceLabel +
        (estimate.isFree ? ', die Diagnose ist kostenlos.' : '.');
    }
    animatePrice(estimate.price, settings.animate !== false);

    if (ui.priceNote) {
      ui.priceNote.textContent = estimate.isFree
        ? 'Die Diagnose ist kostenlos: Wenn keine Reparatur erforderlich ist, fallen keine Kosten an.'
        : 'Den genauen Preis bestätigt Ihnen der Techniker nach einer kostenlosen Diagnose.';
    }
    if (ui.termValue) {
      ui.termValue.textContent = estimate.term;
    }
    if (ui.termNote) {
      ui.termNote.textContent = estimate.termNote;
    }
    if (ui.calcPlaceText) {
      ui.calcPlaceText.textContent = estimate.isDelivery
        ? Calc.DELIVERY_CARRIERS + '. Der Versand wird separat berechnet.'
        : Calc.ADDRESS;
    }
    if (ui.calcPlaceUse) {
      ui.calcPlaceUse.setAttribute('href', estimate.isDelivery ? '#i-box' : '#i-pin');
    }
    if (ui.servicesHint) {
      ui.servicesHint.textContent =
        estimate.device.label +
        ': ' +
        estimate.availableCount +
        ' ' +
        pluralServices(estimate.availableCount) +
        ' verfügbar.';
    }

    resetVkHint();

    if (settings.announce !== false) {
      announceEstimate(estimate);
    }
  }

  function setState(patch) {
    const next = Calc.normalizeState(Object.assign({}, state, patch));
    const changed =
      next.device !== state.device ||
      next.service !== state.service ||
      next.delivery !== state.delivery;

    state.device = next.device;
    state.service = next.service;
    state.delivery = next.delivery;

    if (!changed) {
      return;
    }

    syncInputs();
    render({ animate: true });
  }

  function initCalculator() {
    const root = document.getElementById('calc');
    if (!root) {
      return;
    }

    ui.calc = root;
    ui.deviceInputs = $$('input[name="device"]', root);
    ui.faultInputs = $$('input[name="fault"]', root);
    ui.faultLabels = $$('.fault-option', root);
    ui.deliveryInputs = $$('input[name="delivery"]', root);
    ui.pricePrefix = $('#pricePrefix', root);
    ui.priceValue = $('#priceValue', root);
    ui.priceSr = $('#priceSr', root);
    ui.priceNote = $('#priceNote', root);
    ui.termValue = $('#termValue', root);
    ui.termNote = $('#termNote', root);
    ui.calcPlaceText = $('#calcPlaceText', root);
    ui.calcPlaceUse = $('.calc-place use', root);
    ui.servicesHint = $('#servicesHint', root);
    ui.calcStatus = $('#calcStatus', root);
    ui.vkHint = $('#vkHint', root);
    ui.vkHintText = $('#vkHintText', root);
    ui.vkHintBase = ui.vkHintText ? ui.vkHintText.textContent : '';
    ui.vkRequest = $('#vkRequest', root);

    const checkedDevice = $('input[name="device"]:checked', root);
    const checkedFault = $('input[name="fault"]:checked', root);
    const checkedDelivery = $('input[name="delivery"]:checked', root);

    const initial = Calc.normalizeState({
      device: checkedDevice ? checkedDevice.value : Calc.DEFAULT_STATE.device,
      service: checkedFault ? checkedFault.value : Calc.DEFAULT_STATE.service,
      delivery: checkedDelivery ? checkedDelivery.value : Calc.DEFAULT_STATE.delivery
    });
    state.device = initial.device;
    state.service = initial.service;
    state.delivery = initial.delivery;

    displayedPrice = Calc.getEstimate(state).price;
    syncInputs();
    render({ animate: false, announce: false });

    ui.deviceInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        if (input.checked) {
          setState({ device: input.value });
        }
      });
    });

    ui.faultInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        if (input.checked) {
          setState({ service: input.value });
        }
      });
    });

    ui.deliveryInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        if (input.checked) {
          setState({ delivery: input.value });
        }
      });
    });
  }

  function openCalculatorSection() {
    const root = document.getElementById('calc');
    if (!root) {
      return;
    }
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', '#calc');
    }
    root.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    const title = document.getElementById('calc-title');
    if (title) {
      title.focus({ preventScroll: true });
    }
  }

  function initPresets() {
    document.addEventListener('click', function (event) {
      const trigger = event.target.closest
        ? event.target.closest('[data-preset-device][data-preset-service]')
        : null;
      if (!trigger || !ui.calc) {
        return;
      }

      const deviceId = trigger.getAttribute('data-preset-device');
      const serviceId = trigger.getAttribute('data-preset-service');
      if (!Calc.isServiceAvailable(deviceId, serviceId)) {
        return;
      }

      event.preventDefault();
      setState({
        device: deviceId,
        service: serviceId,
        delivery: state.delivery
      });
      openCalculatorSection();
    });
  }

  function initRail() {
    const rail = document.getElementById('deviceRail');
    const previous = document.getElementById('railPrev');
    const next = document.getElementById('railNext');
    if (!rail || !previous || !next) {
      return;
    }

    function updateButtons() {
      railFrame = 0;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      previous.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= maxScroll - 2 || maxScroll <= 2;
    }

    function scheduleButtonUpdate() {
      if (railFrame) {
        return;
      }
      railFrame = window.requestAnimationFrame(updateButtons);
    }

    function step(direction) {
      const card = rail.querySelector('.device-card');
      const styles = window.getComputedStyle(rail);
      const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
      const amount = card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
      rail.scrollBy({
        left: amount * direction,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }

    previous.addEventListener('click', function () {
      step(-1);
    });
    next.addEventListener('click', function () {
      step(1);
    });
    rail.addEventListener('scroll', scheduleButtonUpdate, { passive: true });
    window.addEventListener('resize', scheduleButtonUpdate);
    window.setTimeout(updateButtons, 80);
    updateButtons();
  }

  function initSchedule() {
    const status = document.getElementById('openStatus');
    if (status) {
      const updateStatus = function () {
        const info = Calc.getOpenState();
        status.hidden = false;
        status.textContent = info.text;
        status.classList.toggle('is-open', info.isOpen);
        status.classList.toggle('is-closed', !info.isOpen);
      };
      updateStatus();
      window.setInterval(updateStatus, 60000);
    }

    const today = Calc.getTodayDayIndex();
    $$('.schedule__row').forEach(function (row) {
      const days = (row.dataset.days || '').split(',').map(function (value) {
        return Number(value);
      });
      const isToday = days.indexOf(today) !== -1;
      row.classList.toggle('is-today', isToday);
      if (isToday) {
        row.setAttribute('aria-current', 'date');
      } else {
        row.removeAttribute('aria-current');
      }
      const tag = $('.schedule__today', row);
      if (tag) {
        tag.hidden = !isToday;
      }
    });
  }

  function initYear() {
    const year = document.getElementById('year');
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toastText');
    if (!toast || !toastText) {
      return;
    }

    window.clearTimeout(toastTimer);
    toastText.textContent = message;
    toast.hidden = false;
    window.requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
      toastTimer = window.setTimeout(function () {
        toast.hidden = true;
      }, prefersReducedMotion ? 0 : 220);
    }, 5000);
  }

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let success = false;
    try {
      success = document.execCommand('copy');
    } catch (error) {
      success = false;
    }

    textarea.remove();
    return success;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the selection based copy below.
      }
    }
    return legacyCopy(text);
  }

  function openCopyDialog(text, url) {
    const dialog = document.getElementById('copyDialog');
    const field = document.getElementById('copyDialogText');
    const status = document.getElementById('copyDialogStatus');
    const vkLink = document.getElementById('copyDialogVk');

    if (!dialog || !field || !status) {
      showToast('Wir konnten den Text nicht kopieren. Rufen Sie uns an: ' + Calc.PHONE);
      return;
    }

    field.value = text;
    status.textContent = '';
    if (vkLink && url) {
      vkLink.href = url;
    }

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      dialog.setAttribute('open', '');
    }

    document.body.classList.add('is-dialog-open');
    field.focus();
    field.select();
  }

  function openVkTab(url) {
    let opened = null;
    try {
      opened = window.open(url, '_blank');
      if (opened) {
        try {
          opened.opener = null;
        } catch (error) {
          // Cross-origin window; the rel/target relationship is already isolated.
        }
      }
    } catch (error) {
      opened = null;
    }
    if (!opened) {
      window.location.href = url;
    }
  }

  function handleVkClick(event) {
    const link = event.currentTarget;
    const inCalculator = Boolean(link.closest('#calc'));
    const text = inCalculator ? Calc.buildRequestText(state) : Calc.GENERIC_VK_TEXT;
    event.preventDefault();
    openVkTab(Calc.VK_URL + '?text=' + encodeURIComponent(text));
  }

  function handleMailClick(event) {
    const link = event.currentTarget;
    const inCalculator = Boolean(link.closest('#calc'));
    const text = inCalculator ? Calc.buildRequestText(state) : Calc.GENERIC_VK_TEXT;
    const subject = inCalculator ? 'Reparaturanfrage Gamer Help' : 'Anfrage an Gamer Help';
    link.href = 'mailto:' + Calc.EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(text);
  }

  function initMailButtons() {
    $$('.js-mail-cta').forEach(function (link) {
      link.addEventListener('click', handleMailClick);
    });
  }

  function initVkButtons() {
    $$('.js-vk-cta').forEach(function (link) {
      link.addEventListener('click', handleVkClick);
    });

    const dialog = document.getElementById('copyDialog');
    if (!dialog) {
      return;
    }

    const closeButton = document.getElementById('copyDialogClose');
    const copyButton = document.getElementById('copyDialogCopy');
    const field = document.getElementById('copyDialogText');
    const status = document.getElementById('copyDialogStatus');

    if (closeButton) {
      closeButton.addEventListener('click', function () {
        dialog.close();
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('is-dialog-open');
    });

    if (copyButton && field && status) {
      copyButton.addEventListener('click', function () {
        copyText(field.value).then(function (success) {
          if (success) {
            status.textContent = 'Kopiert. Fügen Sie es in den WhatsApp-Chat ein.';
          } else {
            field.focus();
            field.select();
            status.textContent = 'Konnte nicht automatisch kopiert werden – wählen Sie den Text aus und kopieren Sie ihn manuell.';
          }
        }).catch(function () {
          field.focus();
          field.select();
          status.textContent = 'Konnte nicht automatisch kopiert werden – wählen Sie den Text aus und kopieren Sie ihn manuell.';
        });
      });
    }
  }

  function initScrollspy() {
    const links = $$('.nav a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) {
      return;
    }

    const targets = links
      .map(function (link) {
        return document.querySelector(link.getAttribute('href'));
      })
      .filter(Boolean);

    if (!targets.length) {
      return;
    }

    const setActive = function (id) {
      links.forEach(function (link) {
        const active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    targets.forEach(function (target) {
      observer.observe(target);
    });
  }

  initCalculator();
  initPresets();
  initRail();
  initSchedule();
  initYear();
  initVkButtons();
  initMailButtons();
  initScrollspy();
})();
