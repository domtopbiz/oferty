(function () {
  // Реестр активных номеров оферт (добавляйте новых партнёров сюда в 1 строку)
  const VALID_OFFERS = {
    'Б05': 'Центр защиты «твойЮрист» (Брянск)',
    'И01': 'Партнёр (Иркутск)',
    'АДМИН': 'Цифровое агентство (Администратор)',
    'TOP': 'Цифровое агентство (Администратор)'
  };

  const STORAGE_KEY = 'ca_partner_offer_v1';

  // Приводим ввод к единому виду: убираем №, пробелы, дефисы, приводим латинские двойники к кириллице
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

  function unlock(code) {
    localStorage.setItem(STORAGE_KEY, code);
    const gate = document.getElementById('offerGate');
    if (gate) gate.remove();
    document.body.classList.remove('gate-locked');
    renderPartnerBadge(code);
  }

  function renderPartnerBadge(code) {
    const existing = document.getElementById('partnerSessionBar');
    if (existing) existing.remove();
    const container = document.querySelector('.container');
    if (!container) return;

    const bar = document.createElement('div');
    bar.id = 'partnerSessionBar';
    bar.className = 'partner-session-bar';
    bar.innerHTML =
      '<span>Доступ открыт по оферте: <strong>№ ' + code + '</strong> (' + VALID_OFFERS[code] + ')</span>' +
      '<button type="button" id="partnerLogoutBtn" class="partner-logout-btn">Сменить № оферты</button>';

    container.appendChild(bar);
    document.getElementById('partnerLogoutBtn').addEventListener('click', function () {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    });
  }

  function showGate() {
    document.body.classList.add('gate-locked');
    const overlay = document.createElement('div');
    overlay.id = 'offerGate';
    overlay.className = 'gate-overlay';
    overlay.innerHTML =
      '<div class="gate-modal">' +
        '<div class="gate-badge">Закрытая база знаний • Цифровое агентство</div>' +
        '<h2>Подтвердите доступ партнёра</h2>' +
        '<p class="gate-desc">Введите номер вашей персональной оферты (указан в шапке документа, например: <strong>Б05</strong>). Вводится один раз — браузер запомнит доступ.</p>' +
        '<form id="offerGateForm">' +
          '<input type="text" id="offerCodeInput" class="gate-input" placeholder="Например: Б05" autocomplete="off" required />' +
          '<div id="offerGateError" class="gate-error"></div>' +
          '<button type="submit" class="gate-submit">Войти в базу знаний</button>' +
        '</form>' +
        '<p class="gate-help">Не помните номер оферты? Напишите вашему менеджеру в рабочий чат MAX.</p>' +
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

  // Поддержка быстрого параметра ?offer=Б05 (если нужно дать авто-вход)
  const params = new URLSearchParams(window.location.search);
  const urlOffer = normalizeOffer(params.get('offer'));
  if (urlOffer && Object.prototype.hasOwnProperty.call(VALID_OFFERS, urlOffer)) {
    localStorage.setItem(STORAGE_KEY, urlOffer);
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (isAuthorized()) {
      renderPartnerBadge(localStorage.getItem(STORAGE_KEY));
    } else {
      showGate();
    }
  });
})();
