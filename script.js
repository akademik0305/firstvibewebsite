// Ruscha sahifa /ru/ (i18n/ru.mjs dan yasaladi). Skriptdagi matnlar shu yerda ikki tilda yoziladi.
var RU = document.documentElement.lang === 'ru';
function T(uz, ru) { return RU ? ru : uz; }
// Sinov: shu kompyuter yoki Wi-Fi'dagi telefon (192.168.x.x). Demo va CRM ham o'sha manzildan olinadi, jonli CRM'ga hech narsa ketmaydi
var LOCAL = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(location.hostname);

// ===== Tema (light / dark) =====
// Tanlangan tema brauzerda saqlanadi. Saqlanmagan bo'lsa — qurilma sozlamasi olinadi.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}

  var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.setAttribute('data-theme', theme);

  document.addEventListener('DOMContentLoaded', function () {
    // Tema tugmasi
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });

    // Yopishqoq menyu: scroll boshlanganda fon paydo bo'ladi
    var bar = document.getElementById('nav-bar');
    var menuBtn = document.getElementById('menu-toggle');
    function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('load', onScroll); // brauzer scroll joyini tiklagandan keyin
    onScroll();

    // Telefon menyusi: ochish / yopish
    function setMenu(open) {
      bar.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.setAttribute('aria-label', open ? T('Menyuni yopish', 'Закрыть меню') : T('Menyuni ochish', 'Открыть меню'));
    }
    menuBtn.addEventListener('click', function () {
      setMenu(!bar.classList.contains('menu-open'));
    });
    // Havola tanlanganda yoki Esc bosilganda menyu yopiladi
    document.getElementById('nav-links').addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });

    // Scroll'da bo'limlar yumshoq paydo bo'ladi (har element bir marta)
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px' });

      document.querySelectorAll('.section-head, .shop-panel, .grid > *, .prices, .steps > *, .faq-item, .contact-panel').forEach(function (el) {
        // Bir qatordagi kartalar ketma-ket chiqadi
        if (el.matches('.grid > *, .steps > *, .faq-item')) {
          var i = Array.prototype.indexOf.call(el.parentNode.children, el);
          el.style.setProperty('--reveal-delay', (i * 0.06) + 's');
        }
        el.classList.add('reveal');
        io.observe(el);
      });
    }

    setupLeadForm();

    // Til almashganda mijoz turgan bo'limida qoladi
    document.querySelector('.lang').addEventListener('click', function (e) { e.currentTarget.hash = location.hash; });

    // Kompyuterda sinash: demo do'kon lokal 3100-portda, CRM demosi 3200-portda
    if (LOCAL) {
      document.querySelectorAll('[data-demo]').forEach(function (a) { a.href = 'http://' + location.hostname + ':' + (a.dataset.demo || 3100); });
    }

    // Menyuda hozir ko'rinib turgan bo'lim ajratiladi
    if ('IntersectionObserver' in window) {
      var links = {};
      document.querySelectorAll('#nav-links a:not(.btn)').forEach(function (a) { links[a.hash.slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (links[e.target.id]) links[e.target.id].classList.toggle('active', e.isIntersecting);
        });
      }, { rootMargin: '-45% 0px -54% 0px' }); // ekran o'rtasidagi tor chiziq: bir vaqtda bitta bo'lim
      document.querySelectorAll('main > section[id]').forEach(function (s) { spy.observe(s); });
    }

    // Footerdagi yilni avtomatik yangilash
    document.getElementById('year').textContent = new Date().getFullYear();
  });
})();

// ===== So'rov shakli =====
// Yuborilgani CRM'ga tushadi. CRM javob bermasa, yozilgan matn o'chmaydi va boshqa aloqa yo'llari ko'rsatiladi.
function setupLeadForm() {
  var form = document.getElementById('lead-form');
  var done = document.getElementById('form-done');
  var fail = document.getElementById('form-fail');
  var button = form.querySelector('button[type="submit"]');
  var label = button.querySelector('.btn-label');
  var source = readSource();

  // Kompyuterda sinash: CRM lokal 4200-portda
  var url = LOCAL ? 'http://' + location.hostname + ':4200/api/public/leads' : form.action;

  // "Do'konim uchun so'rash", narxlar va boshqa havolalar kerakli xizmatni tanlab qo'yadi
  document.querySelectorAll('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () { form.elements.service.value = link.dataset.service; });
  });

  // Maydon nomlari serverda: phone va contact — shaklda bitta maydon
  var FIELDS = { name: 'name', phone: 'contact', contact: 'contact', message: 'message', consent: 'consent' };
  function setError(field, text) {
    var input = document.getElementById('f-' + field);
    document.getElementById('e-' + field).textContent = text || '';
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  function clearErrors() {
    ['name', 'contact', 'message', 'consent'].forEach(function (f) { setError(f, ''); });
    fail.hidden = true;
  }
  form.addEventListener('input', function (e) {
    var field = (e.target.id || '').replace('f-', '');
    if (document.getElementById('e-' + field)) setError(field, '');
  });

  function showErrors(errors) {
    var first = null;
    Object.keys(errors).forEach(function (key) {
      var field = FIELDS[key];
      if (!field) return;
      if (document.getElementById('e-' + field).textContent) return; // phone va contact xatosi bitta maydonda: birinchisi qoladi
      setError(field, errors[key]);
      first = first || document.getElementById('f-' + field);
    });
    if (first) first.focus();
    return !!first;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) return;
    clearErrors();

    var contact = form.elements.contact.value.trim();
    var isPhone = /^[+\d\s().-]+$/.test(contact);
    var errors = {};
    if (form.elements.name.value.trim().length < 2) errors.name = T('Ismingizni yozing', 'Напишите имя');
    if (!contact) errors.contact = T('Telefon yoki Telegram yozing', 'Укажите телефон или Telegram');
    else if (isPhone && contact.replace(/\D/g, '').length < 9) errors.contact = T("Raqam to'liq emas, masalan 90 123 45 67", 'Номер неполный, например 90 123 45 67');
    else if (!isPhone && !/^(@?[a-z]\w{3,31}|(https?:\/\/)?[\w-]+(\.[\w-]+)+\/\S+)$/i.test(contact)) errors.contact = T('Telefon raqami yoki @username yozing', 'Укажите номер телефона или @username');
    if (!form.elements.consent.checked) errors.consent = T('Davom etish uchun belgilang', 'Отметьте, чтобы продолжить');
    if (showErrors(errors)) return;

    var body = {
      name: form.elements.name.value.trim(),
      service: form.elements.service.value || null,
      message: form.elements.message.value.trim() || null,
      consent: true,
      website: form.elements.website.value,
      sourceDetail: RU ? ((source ? source + ', ' : '') + 'til: ru') : source // Azizbek qaysi tilda javob berishni bilsin
    };
    body[isPhone ? 'phone' : 'contact'] = contact;

    button.disabled = true;
    label.textContent = T('Yuborilmoqda', 'Отправляем');
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 15000);
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: abort.signal })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      })
      .then(function (r) {
        if (r.ok) {
          document.getElementById('done-contact').textContent = contact;
          form.reset();
          form.hidden = true;
          done.hidden = false;
          done.focus();
          return;
        }
        // Server xatolari o'zbekcha: ruscha sahifada umumiy matn chiqadi
          if (r.status === 400 && r.data.errors && RU) Object.keys(r.data.errors).forEach(function (k) { r.data.errors[k] = 'Проверьте это поле'; });
          if (r.status === 400 && r.data.errors && showErrors(r.data.errors)) return;
        showFail(r.status === 429 ? T("So'rovlar juda ko'p yuborildi.", 'Слишком много заявок подряд.') : T("So'rov yuborilmadi.", 'Заявка не отправлена.'));
      })
      .catch(function () { showFail(T("So'rov yuborilmadi, internetni tekshiring.", 'Заявка не отправлена, проверьте интернет.')); })
      .then(function () {
        clearTimeout(timer);
        button.disabled = false;
        label.textContent = T("So'rovni yuborish", 'Отправить заявку');
      });
  });

  function showFail(text) {
    fail.innerHTML = '';
    fail.append(text + T(' Yozganlaringiz saqlanib turibdi: birozdan keyin qayta yuboring yoki ', ' Текст сохранён: попробуйте чуть позже или '));
    var tg = document.createElement('a');
    tg.href = 'https://t.me/onecoder_admin';
    tg.target = '_blank';
    tg.rel = 'noopener';
    tg.textContent = T("Telegram'da yozing", 'напишите в Telegram');
    var tel = document.createElement('a');
    tel.href = 'tel:+998331801008';
    tel.textContent = T("qo'ng'iroq qiling", 'позвоните');
    fail.append(tg, T(' yoxud ', ' либо '), tel, '.');
    fail.hidden = false;
  }

  document.getElementById('form-again').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  // Mijoz qayerdan kelgan: reklama belgisi (utm) yoki oldingi sayt. Shu oynada eslab qolinadi, yangi belgi kelsa — yangilanadi.
  function readSource() {
    var key = 'manba';
    var q = new URLSearchParams(location.search);
    var parts = [];
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) parts.push(k + '=' + q.get(k)); });
    if (!parts.length && document.referrer) {
      try {
        var host = new URL(document.referrer).hostname;
        if (host !== location.hostname) parts.push('havola: ' + host);
      } catch (e) {}
    }
    var value = parts.join(', ').slice(0, 290);
    try {
      if (value) sessionStorage.setItem(key, value);
      else value = sessionStorage.getItem(key);
    } catch (e) {}
    return value || null;
  }
}
