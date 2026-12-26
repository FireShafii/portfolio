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

  const PHONE = '+48 500 100 200';
  const PHONE_HREF = 'tel:+48500100200';
  const VK_URL = 'https://wa.me/48500100200';
  const ADDRESS = 'Warsaw, ul. Puławska 57/2, lokal 4';
  const TIME_ZONE = 'Europe/Warsaw';

  const DEVICES = [
    { id: 'ps5', label: 'PlayStation 5 / PS4', short: 'PS5 / PS4' },
    { id: 'xbox', label: 'Xbox Series / One', short: 'Xbox' },
    { id: 'switch', label: 'Nintendo Switch', short: 'Switch' },
    { id: 'steamdeck', label: 'Steam Deck', short: 'Steam Deck' },
    { id: 'gamepad', label: 'Controller', short: 'Controller' }
  ];

  const SERVICES = [
    {
      id: 'drift',
      label: 'Stick drift fix / Hall-effect sensors',
      price: 20,
      defaultDevice: 'gamepad',
      terms: {
        gamepad: 'from 40 min',
        switch: 'from 1 hour',
        steamdeck: 'from 1 hour'
      }
    },
    {
      id: 'cleaning',
      label: 'Full cleaning + thermal paste / liquid metal',
      price: 25,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'same day',
        xbox: 'same day',
        switch: 'same day',
        steamdeck: 'same day'
      }
    },
    {
      id: 'port',
      label: 'HDMI / Type-C charging port repair',
      price: 35,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'same day',
        xbox: 'same day',
        switch: 'same day',
        steamdeck: 'same day',
        gamepad: 'same day'
      }
    },
    {
      id: 'screen',
      label: 'Screen / button / battery repair',
      price: 30,
      defaultDevice: 'switch',
      terms: {
        switch: 'same day',
        steamdeck: 'same day',
        gamepad: 'same day'
      }
    },
    {
      id: 'firmware',
      label: 'Firmware / chip installation',
      price: 35,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'same day',
        xbox: 'same day',
        switch: 'same day',
        steamdeck: 'same day'
      }
    },
    {
      id: 'diagnostics',
      label: 'Won\'t power on / free diagnostics',
      price: 0,
      defaultDevice: 'ps5',
      terms: {
        ps5: '15–30 min',
        xbox: '15–30 min',
        switch: '15–30 min',
        steamdeck: '15–30 min',
        gamepad: '15–30 min'
      }
    }
  ];

  const DELIVERY = [
    { id: 'local', label: 'I\'ll bring it to the service centre in Warsaw' },
    { id: 'delivery', label: 'I\'ll ship it from another city' }
  ];

  const DELIVERY_CARRIERS = 'InPost Paczkomat · DPD · DHL';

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
    'Hello! I\'d like to know the cost of repairing a game console or controller at Gamer Help. ' +
    'Could you please tell me what\'s needed?';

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
    return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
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
      priceLabel: isFree ? '€0' : 'from €' + formatNumber(service.price),
      term: term,
      termNote: isDelivery
        ? 'Shipping time is not included — repair starts once the device arrives.'
        : 'We\'ll confirm the turnaround after diagnostics.',
      deliveryNote: isDelivery
        ? DELIVERY_CARRIERS + '. Delivery is charged separately.'
        : ADDRESS,
      availableCount: getAvailableServices(device.id).length
    };
  }

  function buildRequestText(state) {
    const estimate = getEstimate(state);
    const lines = [
      'Hello! I would like to book a repair with Gamer Help.',
      'Device: ' + estimate.device.label,
      'Issue: ' + estimate.service.label,
      'Estimated cost: ' + estimate.priceLabel,
      'Repair time: ' + estimate.term
    ];

    if (estimate.isDelivery) {
      lines.push('Handover: shipping from another city (' + DELIVERY_CARRIERS + ')');
      lines.push('Could you please share the terms and the address for shipping?');
    } else {
      lines.push('Handover: I will bring it to the service centre — ' + ADDRESS);
      lines.push('Could you please tell me when I can come in?');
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
        text: 'Open now · until ' + today.close,
        day: parts.day
      };
    }

    if (today && parts.minutes < today.openMin) {
      return {
        isOpen: false,
        text: 'Closed now · opens at ' + today.open,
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
          text: 'Closed now · opens ' + when + ' at ' + schedule.open,
          day: parts.day
        };
      }
    }

    return {
      isOpen: false,
      text: 'Closed now',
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
