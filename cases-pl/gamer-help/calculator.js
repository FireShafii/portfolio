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
  const WA_URL = 'https://wa.me/48500100200';
  const MESSENGER_URL = 'https://www.messenger.com/new';
  const ADDRESS = 'Warszawa, ul. Puławska 57/2, lokal 4';
  const TIME_ZONE = 'Europe/Warsaw';

  const DEVICES = [
    { id: 'ps5', label: 'PlayStation 5 / PS4', short: 'PS5 / PS4' },
    { id: 'xbox', label: 'Xbox Series / One', short: 'Xbox' },
    { id: 'switch', label: 'Nintendo Switch', short: 'Switch' },
    { id: 'steamdeck', label: 'Steam Deck', short: 'Steam Deck' },
    { id: 'gamepad', label: 'Pad', short: 'Pad' }
  ];

  const SERVICES = [
    {
      id: 'drift',
      label: 'Usuwanie dryftu / czujniki Halla',
      price: 90,
      defaultDevice: 'gamepad',
      terms: {
        gamepad: 'od 40 minut',
        switch: 'od 1 godziny',
        steamdeck: 'od 1 godziny'
      }
    },
    {
      id: 'cleaning',
      label: 'Pełne czyszczenie + pasta termoprzewodząca / ciekły metal',
      price: 115,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'w dniu zgłoszenia',
        xbox: 'w dniu zgłoszenia',
        switch: 'w dniu zgłoszenia',
        steamdeck: 'w dniu zgłoszenia'
      }
    },
    {
      id: 'port',
      label: 'Naprawa HDMI / ładowania Type-C',
      price: 160,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'w dniu zgłoszenia',
        xbox: 'w dniu zgłoszenia',
        switch: 'w dniu zgłoszenia',
        steamdeck: 'w dniu zgłoszenia',
        gamepad: 'w dniu zgłoszenia'
      }
    },
    {
      id: 'screen',
      label: 'Naprawa ekranu / przycisków / akumulatora',
      price: 140,
      defaultDevice: 'switch',
      terms: {
        switch: 'w dniu zgłoszenia',
        steamdeck: 'w dniu zgłoszenia',
        gamepad: 'w dniu zgłoszenia'
      }
    },
    {
      id: 'firmware',
      label: 'Wgrywanie firmware / montaż chipa',
      price: 160,
      defaultDevice: 'ps5',
      terms: {
        ps5: 'w dniu zgłoszenia',
        xbox: 'w dniu zgłoszenia',
        switch: 'w dniu zgłoszenia',
        steamdeck: 'w dniu zgłoszenia'
      }
    },
    {
      id: 'diagnostics',
      label: 'Nie włącza się / darmowa diagnostyka',
      price: 0,
      defaultDevice: 'ps5',
      terms: {
        ps5: '15–30 minut',
        xbox: '15–30 minut',
        switch: '15–30 minut',
        steamdeck: '15–30 minut',
        gamepad: '15–30 minut'
      }
    }
  ];

  const DELIVERY = [
    { id: 'local', label: 'Przyniosę do serwisu w Warszawie' },
    { id: 'delivery', label: 'Wyślę kurierem lub Paczkomatem InPost' }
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
      label: 'Pn–Pt',
      days: [1, 2, 3, 4, 5],
      open: '10:00',
      close: '20:00',
      openMin: 600,
      closeMin: 1200
    },
    {
      id: 'weekend',
      label: 'Sb–Nd',
      days: [6, 0],
      open: '10:00',
      close: '18:00',
      openMin: 600,
      closeMin: 1080
    }
  ];

  const DAY_NAMES_ACCUSATIVE = [
    'w niedzielę',
    'w poniedziałek',
    'we wtorek',
    'w środę',
    'w czwartek',
    'w piątek',
    'w sobotę'
  ];

  const GENERIC_MESSAGE_TEXT =
    'Dzień dobry! Chciałbym poznać koszt naprawy konsoli do gier lub pada w Gamer Help. ' +
    'Proszę o informację, co jest do tego potrzebne.';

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
      pricePrefix: isFree ? '' : 'od',
      priceLabel: isFree ? '0 zł' : 'od ' + formatNumber(service.price) + ' zł',
      term: term,
      termNote: isDelivery
        ? 'Czas dostawy nie jest wliczony — naprawę zaczniemy po otrzymaniu urządzenia.'
        : 'Termin potwierdzimy po diagnostyce.',
      deliveryNote: isDelivery
        ? DELIVERY_CARRIERS + '. Dostawa jest płatna osobno.'
        : ADDRESS,
      availableCount: getAvailableServices(device.id).length
    };
  }

  function buildRequestText(state) {
    const estimate = getEstimate(state);
    const lines = [
      'Dzień dobry! Chciałbym złożyć zgłoszenie w Gamer Help.',
      'Urządzenie: ' + estimate.device.label,
      'Usterka: ' + estimate.service.label,
      'Orientacyjny koszt: ' + estimate.priceLabel,
      'Termin: ' + estimate.term
    ];

    if (estimate.isDelivery) {
      lines.push('Sposób przekazania: wyślę kurierem lub Paczkomatem InPost (InPost Paczkomat · DPD · DHL)');
      lines.push('Proszę o informację o warunkach i adresie do wysyłki.');
    } else {
      lines.push('Sposób przekazania: przyniosę do serwisu — Warszawa, ul. Puławska 57/2, lokal 4');
      lines.push('Proszę o informację, kiedy mogę przyjechać.');
    }

    return lines.join('\n');
  }

  function getWarsawParts(now) {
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
    return getWarsawParts(now).day;
  }

  function getOpenState(now) {
    const parts = getWarsawParts(now);
    const today = SCHEDULE.find(function (day) {
      return day.days.indexOf(parts.day) !== -1;
    });

    if (today && parts.minutes >= today.openMin && parts.minutes < today.closeMin) {
      return {
        isOpen: true,
        text: 'Otwarte teraz · do ' + today.close,
        day: parts.day
      };
    }

    if (today && parts.minutes < today.openMin) {
      return {
        isOpen: false,
        text: 'Zamknięte · otwieramy o ' + today.open,
        day: parts.day
      };
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const nextDay = (parts.day + offset) % 7;
      const schedule = SCHEDULE.find(function (day) {
        return day.days.indexOf(nextDay) !== -1;
      });
      if (schedule) {
        const when = offset === 1 ? 'jutro' : DAY_NAMES_ACCUSATIVE[nextDay];
        return {
          isOpen: false,
          text: 'Zamknięte · otwieramy ' + when + ' o ' + schedule.open,
          day: parts.day
        };
      }
    }

    return {
      isOpen: false,
      text: 'Zamknięte',
      day: parts.day
    };
  }

  return {
    PHONE: PHONE,
    PHONE_HREF: PHONE_HREF,
    WA_URL: WA_URL,
    MESSENGER_URL: MESSENGER_URL,
    ADDRESS: ADDRESS,
    TIME_ZONE: TIME_ZONE,
    DEVICES: DEVICES,
    SERVICES: SERVICES,
    DELIVERY: DELIVERY,
    DELIVERY_CARRIERS: DELIVERY_CARRIERS,
    DEFAULT_STATE: DEFAULT_STATE,
    SCHEDULE: SCHEDULE,
    GENERIC_MESSAGE_TEXT: GENERIC_MESSAGE_TEXT,
    getDevice: getDevice,
    getService: getService,
    getAvailableServices: getAvailableServices,
    isServiceAvailable: isServiceAvailable,
    getDefaultService: getDefaultService,
    normalizeState: normalizeState,
    formatNumber: formatNumber,
    getEstimate: getEstimate,
    buildRequestText: buildRequestText,
    getWarsawParts: getWarsawParts,
    getTodayDayIndex: getTodayDayIndex,
    getOpenState: getOpenState
  };
});
