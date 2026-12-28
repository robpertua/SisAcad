/* Offers the visitor's browser language when this page has it. Never redirects. */
(function () {
  const offers = {
    en: 'Read this page in English',
    es: 'Ver esta página en español',
    de: 'Diese Seite auf Deutsch lesen'
  };
  const read = () => { try { return localStorage.getItem('sa_lang'); } catch (e) { return null; } };
  const save = lang => { try { localStorage.setItem('sa_lang', lang); } catch (e) {} };
  const current = document.documentElement.lang.slice(0, 2);

  document.querySelectorAll('a[data-lang]').forEach(a =>
    a.addEventListener('click', () => save(a.dataset.lang)));

  // A remembered choice wins over the browser setting
  const wanted = read() || (navigator.languages || [navigator.language || ''])
    .map(l => l.slice(0, 2).toLowerCase()).find(l => offers[l]);
  if (!wanted || wanted === current) return;

  const link = document.querySelector('a[data-lang="' + wanted + '"]');
  const main = document.querySelector('main');
  if (!link || !main) return;

  const bar = document.createElement('p');
  bar.className = 'lang-offer';
  const go = document.createElement('a');
  go.href = link.href;
  go.lang = wanted;
  go.textContent = offers[wanted];
  go.addEventListener('click', () => save(wanted));
  const close = document.createElement('button');
  close.type = 'button';
  close.lang = 'en';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Dismiss language suggestion');
  close.addEventListener('click', () => { save(current); bar.remove(); });
  bar.append(go, close);
  main.prepend(bar);
})();
