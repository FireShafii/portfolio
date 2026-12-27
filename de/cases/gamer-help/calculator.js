/* Gamer Help calculator domain logic.
   Shared by the browser and Node tests (UMD-style, no build step). */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.GamerHelpCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PHONE = '+49 341 12345678';
  const PHONE_HREF = 'tel:+4934112345678';
  const VK_URL = 'https://wa.me/4934112345678';
  const ADDRESS = 'Leipzig, Musterstraße 57, Eingang 4';
  const TIME_ZONE = 'Europe/Leipzig';

  const DEVICES = [
    { id: 'ps5', label: 'PlayStation 5 / PS4', short: 'PS5 / PS4' },
    { id: 'xbox', label: 'Xbox-Serie / One', short: 'Xbox' },
    { id: 'switch', label: 'Nintendo-Switch', short: 'Switch' },
    { id: 'steamdeck', label: 'Steam-Deck', short: 'Steam-Deck' },
    { id: 'gamepad', label: 'Controller', short: 'Controller' }
  ];

  const SERVICES = [
    {
      id: 'drift',
      label: 'Stick-Drift-Fix-/Hall-Effekt-Sensoren',
      price: 20,
      defaultDevice: 'gamepad',
      terms: {
        gamepad: 'ab 40 Min',
        switch: 'ab 1 Stunde',
        steamdeck: 'ab 1 Stunde'
      }
    },
    {
      id: 'cleaning',
      label: 'Vollständige Reinigung + Wärmeleitpaste / Flüssigmetall',
      price: 25,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'am selben Tag',
        xbox: 'am selben Tag',
        switch: 'am selben Tag',
        steamdeck: 'am selben Tag'
      }
    },
    {
      id: 'port',
      label: 'Reparatur des HDMI-/Typ-C-Ladeanschlusses',
      price: 35,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'am selben Tag',
        xbox: 'am selben Tag',
        switch: 'am selben Tag',
        steamdeck: 'am selben Tag',
        gamepad: 'am selben Tag'
      }
    },
    {
      id: 'screen',
      label: 'Bildschirm-/Tasten-/Batteriereparatur',
      price: 30,
      defaultDevice: 'switch',
      terms: {
        switch: 'am selben Tag',
        steamdeck: 'am selben Tag',
        gamepad: 'am selben Tag'
      }
    },
    {
      id: 'firmware',
      label: 'Firmware-/Chip-Installation',
      price: 35,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'am selben Tag',
        xbox: 'am selben Tag',
        switch: 'am selben Tag',
        steamdeck: 'am selben Tag'
      }
    },
    {
      id: 'diagnostics',
      label: 'Lässt sich nicht einschalten / kostenlose Diagnose',
      price: 0,
      defaultDevice: 'ps5',
      terms: {
        ps5: '15–30 Min',
        xbox: '15–30 Min',
        switch: '15–30 Min',
        steamdeck: '15–30 Min',
        gamepad: '15–30 Min'
      }
    }
  ];

  const DELIVERY = [
    { id: 'local', label: 'Ich bringe es zum Servicecenter in Leipzig' },
    { id: 'delivery', label: 'Ich versende es aus einer anderen Stadt' }
  ];

  const DELIVERY_CARRIERS = 'DHL Packstation · DPD · Hermes';

  const DEFAULT_STATE = Object.freeze({
    device: 'ps5',
    service: 'cleaning',
    delivery: 'local'
  });

  // 0 = Sunday, 1 = Monday, ... 6 = Saturday.
  const SCHEDULE = [
    {
      id: 'weekdays',
      label: 'Mon–Fri',
      days: [1, 2, 3, 4, 5],
      open: '10:00',
      close: '20:00',
      openMin: 600,
      closeMin: 1200
    },
    {
      id: 'weekend',
      label: 'Sat–Sun',
      days: [6, 0],
      open: '10:00',
      close: '18:00',
      openMin: 600,
      closeMin: 1080
    }
  ];

  const DAY_NAMES = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];

  const GENERIC_VK_TEXT =
    'Hallo! Ich würde gerne wissen, wie viel es kostet, eine Spielekonsole oder einen Controller bei Gamer Help zu reparieren. ' +
    'Könnten Sie mir bitte sagen, was benötigt wird?';

  function getDevice(deviceId) {
    return DEVICES.find(function (device) {
      return device.id === deviceId;
    }) || null;
  }

  function getService(serviceId) {
    return SERVICES.find(function (service) {
      return service.id === serviceId;
    }) || null;
  }

  function getAvailableServices(deviceId) {
    return SERVICES.filter(function (service) {
      return Object.prototype.hasOwnProperty.call(service.terms, deviceId);
    });
  }

  function isServiceAvailable(deviceId, serviceId) {
    const service = getService(serviceId);
    return Boolean(service && getDevice(deviceId) && service.terms[deviceId]);
  }

  function getDefaultService(deviceId) {
    const preferred = getService(DEFAULT_STATE.service);
    if (preferred && preferred.terms[deviceId]) {
      return preferred;
    }
    return getAvailableServices(deviceId)[0] || null;
  }

  function normalizeState(state) {
    const source = state || {};
    const requestedDevice = getDevice(source.device);
    const device = requestedDevice || getDevice(DEFAULT_STATE.device) || DEVICES[0];

    let service = getService(source.service);
    if (!service || !service.terms[device.id]) {
      service = getDefaultService(device.id) || SERVICES[0];
    }

    const delivery = DELIVERY.some(function (item) {
      return item.id === source.delivery;
    })
      ? source.delivery
      : DEFAULT_STATE.delivery;

    return {
      device: device.id,
      service: service.id,
      delivery: delivery
    };
  }

  function formatNumber(value) {
    const number = Math.max(0, Math.round(Number(value) || 0));
    return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function getEstimate(state) {
    const normalized = normalizeState(state);
    const device = getDevice(normalized.device);
    const service = getService(normalized.service);
    const term = service.terms[device.id];
    const isFree = service.price === 0;
    const isDelivery = normalized.delivery === 'delivery';

    return {
      device: device,
      service: service,
      delivery: normalized.delivery,
      isDelivery: isDelivery,
      isFree: isFree,
      price: service.price,
      priceValue: formatNumber(service.price),
      pricePrefix: isFree ? '' : 'from',
      priceLabel: isFree ? '0 €' : 'ab ' + formatNumber(service.price) + ' €',
      term: term,
      termNote: isDelivery
        ? 'Die Lieferzeit ist nicht inbegriffen – die Reparatur beginnt, sobald das Gerät eintrifft.'
        : 'Wir bestätigen den Turnaround nach der Diagnose.',
      deliveryNote: isDelivery
        ? DELIVERY_CARRIERS + '. Die Lieferung wird separat berechnet.'
        : ADDRESS,
      availableCount: getAvailableServices(device.id).length
    };
  }

  function buildRequestText(state) {
    const estimate = getEstimate(state);
    const lines = [
      'Hallo! Ich möchte eine Reparatur bei Gamer Help buchen.',
      'Device: ' + estimate.device.label,
      'Issue: ' + estimate.service.label,
      'Geschätzte Kosten: ' + estimate.priceLabel,
      'Reparaturzeit: ' + estimate.term
    ];

    if (estimate.isDelivery) {
      lines.push('Übergabe: Versand aus einer anderen Stadt (' + DELIVERY_CARRIERS + ')');
      lines.push('Könnten Sie uns bitte die Bedingungen und die Versandadresse mitteilen?');
    } else {
      lines.push('Übergabe: Ich bringe es zum Servicecenter — ' + ADDRESS);
      lines.push('Könnten Sie mir bitte sagen, wann ich reinkommen kann?');
    }

    return lines.join('\n');
  }

  function getEkaterinburgParts(now) {
    const date = now instanceof Date ? now : new Date(now || Date.now());
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIME_ZONE,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    });
    const parts = {};
    formatter.formatToParts(date).forEach(function (part) {
      parts[part.type] = part.value;
    });
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = dayMap[parts.weekday];
    const hours = Number(parts.hour) % 24;
    const minutes = Number(parts.minute);

    return {
      day: day,
      minutes: hours * 60 + minutes
    };
  }

  function getTodayDayIndex(now) {
    return getEkaterinburgParts(now).day;
  }

  function getOpenState(now) {
    const parts = getEkaterinburgParts(now);
    const today = SCHEDULE.find(function (day) {
      return day.days.indexOf(parts.day) !== -1;
    });

    if (today && parts.minutes >= today.openMin && parts.minutes < today.closeMin) {
      return {
        isOpen: true,
        text: 'Jetzt geöffnet · bis ' + today.close,
        day: parts.day
      };
    }

    if (today && parts.minutes < today.openMin) {
      return {
        isOpen: false,
        text: 'Jetzt geschlossen · öffnet um ' + today.open,
        day: parts.day
      };
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const nextDay = (parts.day + offset) % 7;
      const schedule = SCHEDULE.find(function (day) {
        return day.days.indexOf(nextDay) !== -1;
      });
      if (schedule) {
        const when = offset === 1 ? 'tomorrow' : 'on ' + DAY_NAMES[nextDay];
        return {
          isOpen: false,
          text: 'Jetzt geschlossen · öffnet ' + when + ' at ' + schedule.open,
          day: parts.day
        };
      }
    }

    return {
      isOpen: false,
      text: 'Jetzt geschlossen',
      day: parts.day
    };
  }

  return {
    PHONE: PHONE,
    PHONE_HREF: PHONE_HREF,
    VK_URL: VK_URL,
    ADDRESS: ADDRESS,
    TIME_ZONE: TIME_ZONE,
    DEVICES: DEVICES,
    SERVICES: SERVICES,
    DELIVERY: DELIVERY,
    DELIVERY_CARRIERS: DELIVERY_CARRIERS,
    DEFAULT_STATE: DEFAULT_STATE,
    SCHEDULE: SCHEDULE,
    GENERIC_VK_TEXT: GENERIC_VK_TEXT,
    getDevice: getDevice,
    getService: getService,
    getAvailableServices: getAvailableServices,
    isServiceAvailable: isServiceAvailable,
    getDefaultService: getDefaultService,
    normalizeState: normalizeState,
    formatNumber: formatNumber,
    getEstimate: getEstimate,
    buildRequestText: buildRequestText,
    getEkaterinburgParts: getEkaterinburgParts,
    getTodayDayIndex: getTodayDayIndex,
    getOpenState: getOpenState
  };
});
