(function () {
  const input = document.getElementById('guideSearch');
  const list = document.getElementById('guideResults');
  if (!input || !list) return;
  let guides;
  input.addEventListener('input', async () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { list.replaceChildren(); return; }
    try {
      guides = guides || await (await fetch('/assets/guides.json')).json();
    } catch (e) {
      list.textContent = 'Search is unavailable right now.';
      return;
    }
    const found = guides.filter(g => words.every(w => (g.title + ' ' + g.text).toLowerCase().includes(w)));
    list.replaceChildren(...found.map(g => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = g.url;
      a.textContent = g.title;
      li.append(a);
      return li;
    }));
    if (!found.length) list.textContent = 'No guides match. Try another word.';
  });
})();
