// The page and form work without this file; it adds the menu's tidy closing,
// form errors written in the page's language, the Information tabs, the hero
// photo fade, and the scroll animations (none of the motion runs when the
// visitor prefers reduced motion).
(() => {
  const menu = document.querySelector('.menu');
  document.addEventListener('click', (event) => {
    if (menu.open && (event.target.closest('.menu nav a') || !menu.contains(event.target))) menu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const form = document.querySelector('form[name="enrollment"]');
  const draftNote = document.getElementById('draft-note');
  const isFile = location.protocol === 'file:'; // opened by double-click, no host to receive the form
  draftNote.hidden = !isFile;
  form.noValidate = true;
  // The date picker offers today or later (Japan time).
  document.getElementById('start-date').min = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
  const fields = [...form.querySelectorAll('[data-error]')];

  const check = (el) => {
    const value = el.value.trim();
    let message = '';
    if (!value && !el.validity.badInput) message = el.dataset.error;
    // The browser accepts name@host; we also ask for a dot in the part after @ (name@example.com).
    else if (el.type === 'email' && (!el.validity.valid || !/@[^@\s]+\.[^@\s.]+$/.test(value))) message = el.dataset.invalid;
    // NFKC turns full-width digits into normal ones, so both are accepted.
    else if (el.type === 'tel' && value.normalize('NFKC').replace(/\D/g, '').length < 10) message = el.dataset.invalid;
    document.getElementById(el.id + '-error').textContent = message;
    if (message) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    return !message;
  };

  fields.forEach((el) => el.addEventListener('input', () => {
    if (el.hasAttribute('aria-invalid')) check(el);
  }));
  form.addEventListener('submit', (event) => {
    const bad = fields.filter((el) => !check(el));
    if (bad.length) {
      event.preventDefault();
      bad[0].focus();
    } else if (isFile) {
      event.preventDefault();
      draftNote.focus();
    }
  });

  const motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // Header gets a soft shadow once the page scrolls.
  const top = document.querySelector('.top');
  const onScroll = () => top.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Information tabs, from 700px wide. On phones (and without this script)
  // every panel simply shows, one under another.
  const wideEnough = matchMedia('(min-width: 700px)');
  document.querySelectorAll('[data-tabs]').forEach((box) => {
    const list = box.querySelector('[role="tablist"]');
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panelOf = (t) => document.getElementById(t.getAttribute('aria-controls'));
    let current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    const select = (tab, focus) => {
      current = tab;
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panelOf(t).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t) => t.addEventListener('click', () => select(t)));
    list.addEventListener('keydown', (event) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[(next + tabs.length) % tabs.length], true);
    });
    const apply = () => {
      const on = wideEnough.matches;
      list.hidden = !on;
      box.classList.toggle('tabs-on', on);
      tabs.forEach((t) => {
        const panel = panelOf(t);
        if (on) {
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', t.id);
          panel.tabIndex = 0;
        } else {
          panel.removeAttribute('role');
          panel.removeAttribute('aria-labelledby');
          panel.removeAttribute('tabindex');
          panel.hidden = false;
        }
      });
      if (on) select(current);
    };
    wideEnough.addEventListener('change', apply);
    apply();
  });

  // Hero photos fade from one to the next every 5 seconds, with a pause button.
  // Not started when the visitor prefers reduced motion.
  const slides = [...document.querySelectorAll('[data-slides] .slide')];
  const pause = document.querySelector('.slides__pause');
  if (motionOK && slides.length > 1 && pause) {
    let current = 0;
    let timer = 0;
    const show = () => {
      slides[current].classList.remove('is-active');
      current = (current + 1) % slides.length;
      slides[current].classList.add('is-active');
    };
    const play = () => { clearInterval(timer); timer = setInterval(show, 5000); };
    const stopped = () => pause.getAttribute('aria-pressed') === 'true';
    pause.hidden = false;
    pause.addEventListener('click', () => {
      pause.setAttribute('aria-pressed', String(!stopped()));
      if (stopped()) clearInterval(timer); else play();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInterval(timer); else if (!stopped()) play();
    });
    play();
  }

  // Gentle fade-and-rise as sections scroll into view. Content is only hidden
  // after this script has run, and anything already on screen shows at once.
  if (motionOK && 'IntersectionObserver' in window) {
    document.querySelectorAll('[data-stagger]').forEach((group) => {
      [...group.children].forEach((child, i) => {
        if (child.classList.contains('deco')) return;
        child.setAttribute('data-reveal', group.dataset.stagger || '');
        child.style.setProperty('--d', i);
      });
    });
    const items = [...document.querySelectorAll('[data-reveal]')];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in');
      else io.observe(el);
    });
    document.documentElement.classList.add('reveal-on');
    // A jump link (menu, skip link) shows its whole section straight away.
    window.addEventListener('hashchange', () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    });
    window.addEventListener('beforeprint', () => items.forEach((el) => el.classList.add('is-in')));
  }
})();
