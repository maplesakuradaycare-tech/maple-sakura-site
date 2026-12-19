// The page and form work without this file; it adds the menu's tidy closing
// and form errors written in the page's language.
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
    else if (el.type === 'email' && !el.validity.valid) message = el.dataset.invalid;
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
})();
