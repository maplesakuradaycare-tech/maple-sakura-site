// Question helper: fixed questions and answers in the page's language.
// It is not AI and sends nothing anywhere. Keep the answers the same as the page text.
(() => {
  const ja = document.documentElement.lang === 'ja';
  const T = ja ? {
    open: '質問する', title: 'よくある質問', close: '閉じる', call: '電話する', enroll: '申し込む',
    hello: 'こんにちは！\n知りたいことを下から選んでください。',
    qa: [
      ['利用時間は？', '月曜日〜金曜日の13:30〜19:30です。土曜日・日曜日・祝日はお休みです。'],
      ['料金は？', '月謝は35,000円（税込）で、全学年同じです。入会金はありません。お支払いは銀行振込または現金です。'],
      ['対象の学年は？', '小学1〜6年生が対象です。定員は30名程度です。'],
      ['場所は？', '茨城県つくば市学園南3丁目70-16、葛城小学校の裏にあります。駐車場は7台分あります。'],
      ['学校がお休みの日は？', '平日で小学校がお休みの日は、8:00から開いています。追加料金はかかりません。'],
      ['英語はありますか？', 'はい。毎日の英語が月謝に含まれています。楽しいアクティビティで英語を学びます。'],
      ['申し込み方法は？', '1. お電話またはフォームでお問い合わせ\n2. こちらからメールでご連絡\n3. ご来所のうえ、書類にご記入'],
      ['おやつは？', 'おやつは各自お持ちください。'],
    ],
  } : {
    open: 'Ask a question', title: 'Questions? We can help!', close: 'Close', call: 'Call', enroll: 'Enroll',
    hello: 'Hello!\nChoose a question below.',
    qa: [
      ['What are the hours?', 'Monday to Friday, 13:30–19:30. We are closed on Saturdays, Sundays and national holidays.'],
      ['How much is it?', '¥35,000 per month, tax included. It is the same for all grades, and there is no registration fee. You can pay by bank transfer or in cash.'],
      ['Which grades?', 'Grades 1 to 6. We take up to about 30 children.'],
      ['Where are you?', '3-70-16 Gakuenminami, Tsukuba, behind Katsuragi Elementary School. There is parking for 7 cars.'],
      ['What about school-closed days?', 'On weekdays when the elementary school is closed, we open from 8:00 at no extra cost.'],
      ['Is there English?', 'Yes. English every day is included in the monthly fee. Children learn through fun activities.'],
      ['How do I enroll?', '1. Call us or send the request form\n2. We email you to confirm\n3. Visit us in person and fill in a form'],
      ['Are there snacks?', 'Children bring their own snacks.'],
    ],
  };
  const face = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#D5EEF7"/><path d="M8 27l-6-6 2 11z" fill="#5AA7C7"/><ellipse cx="22" cy="29" rx="16" ry="12" fill="#5AA7C7"/><circle cx="31" cy="19" r="10" fill="#5AA7C7"/><path d="M40 17l7 3-7 3z" fill="#F2B23E"/><circle cx="33" cy="17" r="2.2" fill="#1C3049"/><path d="M13 27q8 12 16 0z" fill="#fff" opacity=".7"/></svg>';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  const open = el('button', 'chat__open'); open.type = 'button'; open.innerHTML = face; open.append(el('span', '', T.open));
  open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', 'chat');
  const box = el('section', 'chat'); box.id = 'chat'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'chat-title');
  const head = el('div', 'chat__head'); head.innerHTML = face; const h = el('h2', '', T.title); h.id = 'chat-title';
  const close = el('button', 'chat__close', '×'); close.type = 'button'; close.setAttribute('aria-label', T.close); head.append(h, close);
  const log = el('div', 'chat__log'); log.setAttribute('role', 'log'); log.tabIndex = 0; log.setAttribute('aria-labelledby', 'chat-title'); log.append(el('p', '', T.hello));
  const qs = el('div', 'chat__qs');
  T.qa.forEach(([q, a]) => {
    const b = el('button', '', q); b.type = 'button';
    b.addEventListener('click', () => { const me = el('p', 'me', q); log.append(me, el('p', '', a)); log.scrollTop = me.offsetTop - log.offsetTop - 10; });
    qs.append(b);
  });
  const foot = el('div', 'chat__foot'); const call = el('a', 'btn btn--alt', T.call); call.href = 'tel:0298510555';
  const enroll = el('a', 'btn', T.enroll); enroll.href = '#enroll'; foot.append(call, enroll);
  box.append(head, log, qs, foot); document.body.append(open, box);

  const show = (on, focus) => { box.hidden = !on; open.hidden = on; open.setAttribute('aria-expanded', String(on)); if (focus) (on ? close : open).focus(); };
  open.addEventListener('click', () => show(true, true));
  close.addEventListener('click', () => show(false, true));
  enroll.addEventListener('click', () => show(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) show(false, true); });
  // On phones, step aside while someone fills in the form.
  const form = document.querySelector('form');
  if (form) { form.addEventListener('focusin', () => open.classList.add('is-typing')); form.addEventListener('focusout', () => open.classList.remove('is-typing')); }
})();
