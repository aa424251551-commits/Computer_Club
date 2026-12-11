(() => {
  /* =========================================================
     1) Scroll Reveal
     ========================================================= */
  function initReveal() {
    // لا أنيميشن إذا المتصفح قديم أو المستخدم مفعّل "تقليل الحركة"
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduceMotion) return;

    // الكلاس js يفعّل الحالة المخفية في CSS (فإذا فشل JS تبقى العناصر ظاهرة)
    document.documentElement.classList.add('js');

    // [العنصر, اتجاه الأنيميشن]
    const groups = [
      ['.hero .hero-content',  'from-left'],
      ['.hero img',            'from-right'],
      ['.logo22',              'from-bottom'],
      ['#countdown',           'from-bottom'],
      ['.sec2',                'from-bottom'],
      ['.sec3',                'from-bottom'],
      ['.sec5',                'from-bottom'],
      ['.sec6',                'from-bottom'],
      ['.sec77',               'from-bottom'],
      ['.sec7:not(.sec77) h2', 'from-bottom'],
      ['.sec7 .pp',            'from-bottom'],
      ['.card10',              'from-left'],
      ['.card11',              'from-right'],
      ['.container1 form',     'from-left'],
      ['.contact',             'from-right'],
      ['.footer-bottom',       'fade'],
    ];

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target); // مرة واحدة فقط
        }
      });
    }, { threshold: 0.1 });

    groups.forEach(([selector, type]) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (el.classList.contains('reveal')) return; // لا تكرر نفس العنصر
        el.classList.add('reveal', type);

        // تأخير بسيط بين كروت نفس الصف
        if (el.parentElement.classList.contains('card5')) {
          const i = [...el.parentElement.children].indexOf(el);
          el.style.setProperty('--delay', `${i * 0.15}s`);
        }
        observer.observe(el);
      });
    });
  }

  /* =========================================================
     2) قائمة الموبايل (Hamburger)
     ========================================================= */
  function initMobileMenu() {
    const nav = document.querySelector('header nav');
    if (!nav) return;

    nav.id = nav.id || 'main-nav';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-toggle';
    btn.setAttribute('aria-controls', nav.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '☰ Menu';
    nav.before(btn);
    document.documentElement.classList.add('nav-js');

    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '✕ Close' : '☰ Menu';
    };

    btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* =========================================================
     3) تحقق فورم الانضمام
     ========================================================= */
  function initJoinForm() {
    const form = document.querySelector('.container1 form');
    if (!form) return;
    form.noValidate = true; // نستخدم رسائلنا بدل رسائل المتصفح

    const rules = {
      name:  (v) => (v.length >= 3 ? '' : 'Please enter your full name (at least 3 characters).'),
      email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.'),
      id:    (v) => (/^\d{6,12}$/.test(v) ? '' : 'Student ID must be 6–12 digits.'),
      year:  (v) => (v ? '' : 'Please select your academic year.'),
    };
    const fields = Object.keys(rules).map((id) => form.querySelector('#' + id)).filter(Boolean);

    // عنصر رسالة الخطأ تحت كل حقل
    fields.forEach((field) => {
      const err = document.createElement('small');
      err.className = 'field-error';
      err.id = field.id + '-error';
      err.setAttribute('role', 'alert');
      field.after(err);
      field.setAttribute('aria-describedby', err.id);
    });

    const idField = form.querySelector('#id');
    if (idField) idField.inputMode = 'numeric';

    function validate(field) {
      const msg = rules[field.id](field.value.trim());
      field.classList.toggle('invalid', !!msg);
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      document.getElementById(field.id + '-error').textContent = msg;
      return !msg;
    }

    // عدّاد أحرف لحقل الاهتمامات
    const interest = form.querySelector('#inter');
    const MAX = 300;
    const counter = document.createElement('small');
    counter.className = 'char-count';
    if (interest) {
      interest.maxLength = MAX;
      interest.after(counter);
    }
    const updateCounter = () => { if (interest) counter.textContent = `${interest.value.length}/${MAX}`; };
    updateCounter();
    interest?.addEventListener('input', updateCounter);

    // رسالة النجاح
    const success = document.createElement('div');
    success.className = 'form-success';
    success.setAttribute('role', 'status');
    success.hidden = true;
    form.prepend(success);

    fields.forEach((field) => {
      field.addEventListener('blur', () => validate(field));
      const evt = field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(evt, () => {
        success.hidden = true;
        if (field.classList.contains('invalid')) validate(field);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const results = fields.map(validate);
      if (results.includes(false)) {
        fields[results.indexOf(false)].focus();
        return;
      }
      const name = form.querySelector('#name').value.trim();
      success.textContent = `✅ Thank you, ${name}! Your registration has been received.`;
      success.hidden = false;
      form.reset();
      updateCounter();
      fields.forEach((f) => { f.classList.remove('invalid'); f.removeAttribute('aria-invalid'); });
    });
  }

  /* =========================================================
     4) بحث جدول الفعاليات
     ========================================================= */
  function initEventSearch() {
    const input = document.getElementById('eventSearch');
    if (!input) return;
    const wrap = input.closest('.sec6');
    const rows = [...wrap.querySelectorAll('tbody tr')];

    const empty = document.createElement('p');
    empty.className = 'no-results';
    empty.textContent = 'No events match your search.';
    empty.hidden = true;
    wrap.querySelector('table').after(empty);

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      rows.forEach((row) => {
        const hit = row.textContent.toLowerCase().includes(q);
        row.hidden = !hit;
        if (hit) visible++;
      });
      empty.hidden = visible > 0;
    });
  }

  /* =========================================================
     5) عدّاد تنازلي لأقرب فعالية (يقرأ التواريخ من الجدول نفسه)
     ========================================================= */
  function initCountdown() {
    const box = document.getElementById('countdown');
    const table = document.querySelector('.sec6 table');
    if (!box || !table) return;

    const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim().toLowerCase());
    const dateCol = heads.indexOf('date');
    const nameCol = heads.indexOf('event name');
    if (dateCol < 0) return;

    // التاريخ بصيغة dd/mm/yyyy
    const events = [...table.querySelectorAll('tbody tr')].map((tr) => {
      const m = tr.children[dateCol].textContent.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return null;
      return {
        name: nameCol >= 0 ? tr.children[nameCol].textContent.trim() : 'Next event',
        date: new Date(+m[3], +m[2] - 1, +m[1]),
      };
    }).filter(Boolean).sort((a, b) => a.date - b.date);

    const next = () => events.find((e) => e.date > new Date());
    if (!next()) return; // كل الفعاليات انتهت

    box.className = 'countdown';
    box.innerHTML = `
      <p class="cd-label">Next event</p>
      <h3 class="cd-title"></h3>
      <p class="cd-date"></p>
      <div class="cd-boxes">
        <div class="cd-box"><span data-u="d">0</span><small>Days</small></div>
        <div class="cd-box"><span data-u="h">0</span><small>Hours</small></div>
        <div class="cd-box"><span data-u="m">0</span><small>Minutes</small></div>
        <div class="cd-box"><span data-u="s">0</span><small>Seconds</small></div>
      </div>`;
    const title = box.querySelector('.cd-title');
    const dateEl = box.querySelector('.cd-date');
    const unit = (u) => box.querySelector(`[data-u="${u}"]`);

    function tick() {
      const ev = next();
      if (!ev) { box.hidden = true; clearInterval(timer); return; }
      title.textContent = ev.name;
      dateEl.textContent = ev.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      const diff = ev.date - new Date();
      unit('d').textContent = Math.floor(diff / 86400000);
      unit('h').textContent = String(Math.floor(diff / 3600000) % 24).padStart(2, '0');
      unit('m').textContent = String(Math.floor(diff / 60000) % 60).padStart(2, '0');
      unit('s').textContent = String(Math.floor(diff / 1000) % 60).padStart(2, '0');
    }
    tick();
    const timer = setInterval(tick, 1000);
  }

  /* ===== تشغيل كل شيء (Reveal آخراً لأن الـ countdown يُبنى قبله) ===== */
  initMobileMenu();
  initJoinForm();
  initEventSearch();
  initCountdown();
  initReveal();
})();
