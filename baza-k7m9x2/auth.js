(function () {
  // Реестр активных номеров оферт (добавляйте новых партнёров сюда в 1 строку)
  const VALID_OFFERS = {
    'Б05': 'Брянск • твойЮрист',
    'И01': 'Иркутск',
    'АДМИН': 'Администратор',
    'TOP': 'Администратор'
  };

  const STORAGE_KEY = 'ca_partner_offer_v1';

  function normalizeOffer(raw) {
    if (!raw) return '';
    const map = {
      'A': 'А', 'B': 'Б', 'C': 'С', 'E': 'Е', 'H': 'Н',
      'K': 'К', 'M': 'М', 'O': 'О', 'P': 'Р', 'T': 'Т', 'X': 'Х'
    };
    let s = String(raw).toUpperCase().replace(/[№#\s\-_.,]/g, '');
    if (s === 'TOP' || s === 'ADMIN') return s === 'ADMIN' ? 'АДМИН' : 'TOP';
    return s.split('').map(ch => map[ch] || ch).join('');
  }

  function isAuthorized() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && Object.prototype.hasOwnProperty.call(VALID_OFFERS, saved);
  }

  function renderPartnerChip(code) {
    const slot = document.getElementById('partnerSlot');
    if (!slot) return;
    slot.innerHTML =
      '<div class="partner-chip">' +
        '<span>Оферта <strong>№ ' + code + '</strong></span>' +
        '<button type="button" id="partnerLogoutBtn" class="partner-logout-btn">Сменить</button>' +
      '</div>';

    document.getElementById('partnerLogoutBtn').addEventListener('click', function () {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    });
  }

  function unlock(code) {
    localStorage.setItem(STORAGE_KEY, code);
    const gate = document.getElementById('offerGate');
    if (gate) gate.remove();
    document.body.classList.remove('gate-locked');
    renderPartnerChip(code);
  }

  function showGate() {
    document.body.classList.add('gate-locked');
    const overlay = document.createElement('div');
    overlay.id = 'offerGate';
    overlay.className = 'gate-overlay';
    overlay.innerHTML =
      '<div class="gate-modal">' +
        '<div class="gate-logo">ЦА</div>' +
        '<h2>Вход в базу знаний</h2>' +
        '<p class="gate-desc">Введите номер вашей оферты (например, <strong>Б05</strong>). Вводится один раз — браузер запомнит доступ.</p>' +
        '<form id="offerGateForm">' +
          '<input type="text" id="offerCodeInput" class="gate-input" placeholder="Номер оферты (например: Б05)" autocomplete="off" required />' +
          '<div id="offerGateError" class="gate-error"></div>' +
          '<button type="submit" class="gate-submit">Продолжить</button>' +
        '</form>' +
        '<p class="gate-help">Не помните номер? Напишите менеджеру в рабочий чат MAX.</p>' +
      '</div>';

    document.body.appendChild(overlay);

    const input = document.getElementById('offerCodeInput');
    const errorEl = document.getElementById('offerGateError');
    setTimeout(() => input.focus(), 50);

    document.getElementById('offerGateForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const norm = normalizeOffer(input.value);
      if (Object.prototype.hasOwnProperty.call(VALID_OFFERS, norm)) {
        unlock(norm);
      } else {
        errorEl.textContent = 'Номер оферты не найден. Проверьте написание (например, Б05) или уточните у менеджера в MAX.';
        errorEl.style.display = 'block';
        input.focus();
      }
    });
  }

  function initLightbox() {
    document.querySelectorAll('.step-media img').forEach(img => {
      img.addEventListener('click', () => {
        const lb = document.createElement('div');
        lb.className = 'lightbox-overlay';
        lb.innerHTML = '<img src="' + img.src + '" alt="' + (img.alt || '') + '">';
        lb.addEventListener('click', () => lb.remove());
        document.body.appendChild(lb);
      });
    });
  }

  const params = new URLSearchParams(window.location.search);
  const urlOffer = normalizeOffer(params.get('offer'));
  if (urlOffer && Object.prototype.hasOwnProperty.call(VALID_OFFERS, urlOffer)) {
    localStorage.setItem(STORAGE_KEY, urlOffer);
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLightbox();
    if (isAuthorized()) {
      renderPartnerChip(localStorage.getItem(STORAGE_KEY));
    } else {
      showGate();
    }
  });
})();
