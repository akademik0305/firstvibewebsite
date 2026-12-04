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
      menuBtn.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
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

      document.querySelectorAll('.section-head, .shop-panel, .skills-panel, .grid > *, .prices, .steps > *, .faq-item, .contact-panel').forEach(function (el) {
        // Bir qatordagi kartalar ketma-ket chiqadi
        if (el.matches('.grid > *, .steps > *, .faq-item')) {
          var i = Array.prototype.indexOf.call(el.parentNode.children, el);
          el.style.setProperty('--reveal-delay', (i * 0.06) + 's');
        }
        el.classList.add('reveal');
        io.observe(el);
      });
    }

    // Ko'nikmalar slayderi (strelkalar)
    var track = document.getElementById('skills-track');
    var prev = document.getElementById('skills-prev');
    var next = document.getElementById('skills-next');

    function step() {
      var card = track.querySelector('.skill-card');
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return card.offsetWidth + gap;
    }
    function updateArrows() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step() }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step() }); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();

    setupLeadForm();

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
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var url = local ? 'http://' + location.hostname + ':4200/api/public/leads' : form.action;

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
    if (form.elements.name.value.trim().length < 2) errors.name = 'Ismingizni yozing';
    if (!contact) errors.contact = 'Telefon yoki Telegram yozing';
    else if (isPhone && contact.replace(/\D/g, '').length < 9) errors.contact = "Raqam to'liq emas, masalan 90 123 45 67";
    else if (!isPhone && !/^(@?[a-z]\w{3,31}|(https?:\/\/)?[\w-]+(\.[\w-]+)+\/\S+)$/i.test(contact)) errors.contact = 'Telefon raqami yoki @username yozing';
    if (!form.elements.consent.checked) errors.consent = 'Davom etish uchun belgilang';
    if (showErrors(errors)) return;

    var body = {
      name: form.elements.name.value.trim(),
      service: form.elements.service.value || null,
      message: form.elements.message.value.trim() || null,
      consent: true,
      website: form.elements.website.value,
      sourceDetail: source
    };
    body[isPhone ? 'phone' : 'contact'] = contact;

    button.disabled = true;
    label.textContent = 'Yuborilmoqda';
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
        if (r.status === 400 && r.data.errors && showErrors(r.data.errors)) return;
        showFail(r.status === 429 ? "So'rovlar juda ko'p yuborildi." : "So'rov yuborilmadi.");
      })
      .catch(function () { showFail("So'rov yuborilmadi, internetni tekshiring."); })
      .then(function () {
        clearTimeout(timer);
        button.disabled = false;
        label.textContent = "So'rovni yuborish";
      });
  });

  function showFail(text) {
    fail.innerHTML = '';
    fail.append(text + " Yozganlaringiz saqlanib turibdi: birozdan keyin qayta yuboring yoki ");
    var tg = document.createElement('a');
    tg.href = 'https://t.me/onecoder_admin';
    tg.target = '_blank';
    tg.rel = 'noopener';
    tg.textContent = "Telegram'da yozing";
    var tel = document.createElement('a');
    tel.href = 'tel:+998331801008';
    tel.textContent = "qo'ng'iroq qiling";
    fail.append(tg, ' yoxud ', tel, '.');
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
