/* ==========================================================================
   «ТИХОЕ МЕСТО» — общий JS для всех страниц
   Разделы: хедер при скролле, мобильное меню, reveal-анимации,
   лайтбокс-галерея, демо-календарь занятости, форма заявки, табы правил.

   ВАЖНО ДЛЯ БУДУЩЕЙ АДМИНКИ:
   Блок renderCalendar() ниже сейчас использует статичный массив занятых
   дат прямо в HTML-странице дома (data-busy-dates у элемента .calendar).
   Когда будет готова админ-панель с базой данных, этот массив будет
   подгружаться оттуда через fetch() — сама разметка календаря меняться
   не должна.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initReveal();
  initGallery();
  initCalendars();
  initBookingForm();
  initRulesTabs();
});

/* ---------- Хедер: смена фона при скролле ---------- */
function initHeader(){
  const header = document.querySelector('.site-header');
  if(!header) return;
  const onScroll = () => {
    if(window.scrollY > 40){ header.classList.add('is-scrolled'); }
    else{ header.classList.remove('is-scrolled'); }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Мобильное меню ---------- */
function initMobileNav(){
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.mobile-nav');
  if(!burger || !nav) return;
  burger.addEventListener('click', () => {
    nav.classList.toggle('is-open');
    document.body.style.overflow = nav.classList.contains('is-open') ? 'hidden' : '';
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    document.body.style.overflow = '';
  }));
}

/* ---------- Плавное появление блоков при скролле ---------- */
function initReveal(){
  const items = document.querySelectorAll('.reveal');
  if(!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  items.forEach(i => io.observe(i));
}

/* ---------- Лайтбокс-галерея ----------
   Разметка ожидается такая:
   <div class="gallery-grid" id="gallery">
     <button data-full="images/houses/1/1_1.jpg"><img src="..." alt=""></button>
     ...
   </div>
   <div class="lightbox" id="lightbox"> ... </div>
*/
function initGallery(){
  const grid = document.querySelector('.gallery-grid');
  const lightbox = document.getElementById('lightbox');
  if(!grid || !lightbox) return;

  const buttons = Array.from(grid.querySelectorAll('button[data-full]'));
  const imgEl = lightbox.querySelector('img');
  const counterEl = lightbox.querySelector('.lightbox-counter');
  let currentIndex = 0;

  function open(index){
    currentIndex = index;
    updateImage();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function close(){
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function updateImage(){
    const btn = buttons[currentIndex];
    imgEl.src = btn.dataset.full;
    imgEl.alt = btn.querySelector('img')?.alt || '';
    if(counterEl) counterEl.textContent = `${currentIndex + 1} / ${buttons.length}`;
  }
  function next(){ currentIndex = (currentIndex + 1) % buttons.length; updateImage(); }
  function prev(){ currentIndex = (currentIndex - 1 + buttons.length) % buttons.length; updateImage(); }

  buttons.forEach((btn, i) => btn.addEventListener('click', () => open(i)));
  lightbox.querySelector('.lightbox-close')?.addEventListener('click', close);
  lightbox.querySelector('.lightbox-next')?.addEventListener('click', next);
  lightbox.querySelector('.lightbox-prev')?.addEventListener('click', prev);
  lightbox.addEventListener('click', (e) => { if(e.target === lightbox) close(); });
  document.addEventListener('keydown', (e) => {
    if(!lightbox.classList.contains('is-open')) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowRight') next();
    if(e.key === 'ArrowLeft') prev();
  });
}

/* ---------- Демо-календарь занятости ----------
   Пока без базы данных: массив занятых чисел месяца зашит в data-атрибут
   контейнера прямо в HTML (см. dom-1.html). После появления админки
   эти же числа будет подставлять сервер.
*/
function initCalendars(){
  document.querySelectorAll('.calendar').forEach(cal => {
    const grid = cal.querySelector('.calendar-grid');
    if(!grid) return;
    const busy = (cal.dataset.busyDates || '').split(',').map(s => parseInt(s.trim(), 10)).filter(Boolean);
    const monthLabel = cal.dataset.monthLabel || '';
    const daysInMonth = parseInt(cal.dataset.daysInMonth || '30', 10);
    const firstWeekday = parseInt(cal.dataset.firstWeekday || '1', 10); // 1 = понедельник

    cal.querySelector('.month').textContent = monthLabel;

    const dow = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
    let html = dow.map(d => `<div class="dow">${d}</div>`).join('');

    for(let i = 1; i < firstWeekday; i++){ html += `<div class="day empty"></div>`; }
    for(let d = 1; d <= daysInMonth; d++){
      const isBusy = busy.includes(d);
      html += `<div class="day ${isBusy ? 'busy' : 'free'}">${d}</div>`;
    }
    grid.innerHTML = html;
  });
}

/* ---------- Форма заявки на бронирование ----------
   Пока онлайн-приём отключён по требованию заказчика: форма только
   собирает контакт и показывает подтверждение. При подключении бэкенда
   на TimeWeb сюда добавляется реальный fetch() к PHP-обработчику,
   который пишет заявку в базу и отправляет уведомление в Telegram.
*/
function initBookingForm(){
  const form = document.querySelector('.booking-form');
  if(!form) return;
  const success = document.querySelector('.form-success');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if(!form.checkValidity()){ form.reportValidity(); return; }

    // ЗАГЛУШКА: здесь будет отправка на сервер, например:
    // fetch('/send-request.php', { method: 'POST', body: new FormData(form) })
    console.log('Заявка отправлена (демо):', Object.fromEntries(new FormData(form)));

    form.style.display = 'none';
    if(success) success.classList.add('is-visible');
  });
}

/* ---------- Табы «Правила в доме / в бане» ---------- */
function initRulesTabs(){
  const tabs = document.querySelectorAll('.rules-tab');
  if(!tabs.length) return;
  const panels = document.querySelectorAll('[data-rules-panel]');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const target = tab.dataset.target;
      panels.forEach(p => {
        p.style.display = (p.dataset.rulesPanel === target) ? 'flex' : 'none';
      });
    });
  });
}
