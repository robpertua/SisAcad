
(function() {
  // Theme persistence
  const savedTheme = localStorage.getItem('sa_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  window.toggleTheme = function() {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('sa_theme', next);
  };

  // Age verification gate
  window.addEventListener('DOMContentLoaded', () => {
    const gate = document.getElementById('ageGate');
    if (gate && localStorage.getItem('sa_age_verified') === 'true') {
      gate.classList.add('hidden');
      document.documentElement.classList.add('age-ok');
      setPageInert(false);
    } else if (gate) {
      setPageInert(true);
      gate.querySelector('button')?.focus();
    }
    updateProgressUI();
  });

  window.confirmAge = function() {
    localStorage.setItem('sa_age_verified', 'true');
    const gate = document.getElementById('ageGate');
    if (gate) gate.classList.add('hidden');
    document.documentElement.classList.add('age-ok');
    setPageInert(false);
    document.dispatchEvent(new Event('sa:age-confirmed'));
  };

  // Keep keyboard and screen reader focus inside the age gate until it is answered
  function setPageInert(on) {
    document.querySelectorAll('body > .site-header, body > main, body > .site-footer, body > .skip-link')
      .forEach(el => { el.inert = on; });
  }

  // Progress tracking
  window.getCompletedDays = function() {
    try {
      return JSON.parse(localStorage.getItem('sa_completed_days') || '[]');
    } catch (e) { return []; }
  };

  window.toggleDayComplete = function(dayNum) {
    let list = getCompletedDays();
    if (list.includes(dayNum)) {
      list = list.filter(d => d !== dayNum);
    } else {
      list.push(dayNum);
      list.sort((a,b) => a - b);
    }
    localStorage.setItem('sa_completed_days', JSON.stringify(list));
    updateProgressUI();
  };

  window.updateProgressUI = function() {
    const list = getCompletedDays();
    const pct = Math.round((list.length / 60) * 100);
    const fill = document.getElementById('progressFill');
    const label = document.getElementById('progressLabel');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = `${list.length} of 60 Days Completed (${pct}%)`;

    // Local Academy rank progression
    const rankLabel = document.getElementById('rankLabel');
    const rankProgressLabel = document.getElementById('rankProgressLabel');
    const rankProgressFill = document.getElementById('rankProgressFill');
    const ranks = [
      { min: 0, name: 'Candidate' },
      { min: 10, name: 'Initiate' },
      { min: 20, name: 'Apprentice' },
      { min: 35, name: 'Adept' },
      { min: 50, name: 'Senior Trainee' },
      { min: 60, name: 'Graduate' }
    ];
    const rankIndex = ranks.reduce((idx, rank, i) => list.length >= rank.min ? i : idx, 0);
    const rank = ranks[rankIndex];
    const nextRank = ranks[rankIndex + 1];
    if (rankLabel) rankLabel.textContent = rank.name;
    if (rankProgressLabel) {
      rankProgressLabel.textContent = nextRank
        ? `Next rank: ${nextRank.name} · ${nextRank.min - list.length} day${nextRank.min - list.length === 1 ? '' : 's'} to go`
        : 'All 60 days completed';
    }
    if (rankProgressFill) {
      const rangeStart = rank.min;
      const rangeEnd = nextRank ? nextRank.min : 60;
      const rankPct = nextRank ? Math.max(0, Math.min(100, ((list.length - rangeStart) / (rangeEnd - rangeStart)) * 100)) : 100;
      rankProgressFill.style.width = rankPct + '%';
    }

    document.querySelectorAll('[data-reg]').forEach(cell => {
      const done = list.includes(Number(cell.dataset.reg));
      cell.classList.toggle('done', done);
      cell.setAttribute('aria-label', 'Day ' + cell.dataset.reg + (done ? ', completed' : ''));
    });

    // Update lesson button if on lesson page
    const dayBtn = document.getElementById('completeDayBtn');
    if (dayBtn) {
      const d = parseInt(dayBtn.getAttribute('data-day'), 10);
      if (list.includes(d)) {
        dayBtn.textContent = '✓ Day ' + d + ' Completed (Click to Undo)';
        dayBtn.style.background = 'var(--mint)';
      } else {
        dayBtn.textContent = 'Mark Day ' + d + ' as Obeyed & Complete';
        dayBtn.style.background = '';
      }
    }

    // Update index cards if on home/curriculum page
    document.querySelectorAll('.day-card[data-day]').forEach(card => {
      const d = parseInt(card.getAttribute('data-day'), 10);
      const pill = card.querySelector('.status-pill');
      if (list.includes(d)) {
        card.classList.add('completed');
        if (pill) { pill.textContent = 'Completed'; pill.className = 'status-pill done'; }
      } else {
        card.classList.remove('completed');
        if (pill) { pill.textContent = 'Pending'; pill.className = 'status-pill pending'; }
      }
    });
  };

  // Private local journal per day
  window.initJournal = function(dayNum) {
    const area = document.getElementById('dayJournal');
    const savedMsg = document.getElementById('journalSavedMsg');
    if (!area) return;
    area.value = localStorage.getItem('sa_journal_day_' + dayNum) || '';
    area.addEventListener('input', () => {
      localStorage.setItem('sa_journal_day_' + dayNum, area.value);
      if (savedMsg) {
        savedMsg.textContent = 'Saved privately in your browser.';
        setTimeout(() => savedMsg.textContent = '', 2000);
      }
    });
  };

  // Continue button + streak
  window.addEventListener('DOMContentLoaded', () => {
    const done = getCompletedDays();
    const btn = document.getElementById('continueBtn');
    if (btn && done.length) {
      const next = Math.min(60, Math.max(...done) + 1);
      btn.href = '/days/day-' + String(next).padStart(2, '0');
      btn.textContent = 'Continue with Day ' + next;
      btn.hidden = false;
    }
    const st = document.getElementById('streakLabel');
    if (st && done.length) {
      let run = 1, best = 1;
      for (let i = 1; i < done.length; i++) { run = done[i] === done[i-1] + 1 ? run + 1 : 1; best = Math.max(best, run); }
      st.textContent = 'Longest streak: ' + best + ' day' + (best > 1 ? 's' : '');
    }
  });

  // Export / import progress and journals
  window.exportProgress = function() {
    const out = {completed: getCompletedDays(), journals: {}};
    for (let i = 1; i <= 60; i++) { const v = localStorage.getItem('sa_journal_day_' + i); if (v) out.journals[i] = v; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], {type: 'application/json'}));
    a.download = 'sissy-academy-progress.json'; a.click();
  };
  window.importProgress = function(input) {
    const f = input.files && input.files[0]; if (!f) return;
    f.text().then(t => {
      try {
        const o = JSON.parse(t);
        if (Array.isArray(o.completed)) localStorage.setItem('sa_completed_days', JSON.stringify(o.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 60)));
        Object.entries(o.journals || {}).forEach(([k, v]) => { if (+k >= 1 && +k <= 60) localStorage.setItem('sa_journal_day_' + k, String(v)); });
        updateProgressUI(); location.reload();
      } catch (e) { alert('That file is not a valid progress export.'); }
    });
  };

  // Keyboard lesson navigation (left/right arrows)
  window.initLessonNav = function(dayNum) {
    document.addEventListener('keydown', e => {
      if (/input|textarea/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const sel = e.key === 'ArrowLeft' ? '.lesson-nav a:first-child' : e.key === 'ArrowRight' ? '.lesson-nav a:last-child' : null;
      const a = sel && document.querySelector(sel);
      if (a) location.href = a.href;
    });
  };

  // Ad placements: in-article banner, one vertical unit, native block after the article,
  // and a small dismissible sponsored card. No popunders or social bar.
  function initSissyAds() {
    // No ad or tracker scripts until the visitor has confirmed they are 18+
    if (!document.documentElement.classList.contains('age-ok')) {
      document.addEventListener('sa:age-confirmed', initSissyAds, { once: true });
      return;
    }
    const config = window.SISSY_AD_CONFIG || {};
    if (!config.enabled || window.__saAdsInitialized) return;
    window.__saAdsInitialized = true;

    const main = document.querySelector('main');
    const footer = document.querySelector('.site-footer');

    // Keep contact, legal and error pages free of ads
    if (/\/(about|contact|privacy-policy|disclaimer|404)(\.html)?\/?$/.test(location.pathname)) return;

    function makeSlot(name, className) {
      if (document.querySelector('[data-ad-slot="' + name + '"]')) return null;
      const slot = document.createElement('aside');
      slot.className = 'sa-ad-slot ' + className;
      slot.dataset.adSlot = name;
      slot.setAttribute('aria-label', 'Advertisement');
      const label = document.createElement('span');
      label.className = 'sa-ad-label';
      label.textContent = 'Advertisement';
      slot.appendChild(label);
      return slot;
    }

    function addAtOptions(slot, key, width, height) {
      if (!slot) return;
      const mount = document.createElement('div');
      mount.className = 'sa-ad-mount';
      mount.style.width = width + 'px';
      mount.style.height = height + 'px';
      mount.dataset.adWidth = width;
      mount.dataset.adHeight = height;
      slot.appendChild(mount);
      const run = () => new Promise(resolve => {
        window.atOptions = { key, format: 'iframe', height, width, params: {} };
        const script = document.createElement('script');
        script.dataset.cfasync = 'false';
        script.async = false;
        script.src = 'https://carwheelcn.com/22/' + encodeURIComponent(key);
        script.onload = () => {
          // Hide the reserved space when the network loads but returns no creative.
          window.setTimeout(() => {
            if (!mount.querySelector('iframe, ins, img, video')) slot.remove();
          }, 15000);
          resolve();
        };
        script.onerror = () => {
          slot.remove();
          resolve();
        };
        mount.appendChild(script);
      });
      window.__saAdQueue = (window.__saAdQueue || Promise.resolve()).then(run);
    }

    if (!main) return;
    const content = main.querySelector('.lesson-body') || main.querySelector('article') ||
      main.querySelector('.resource-hub') || main;
    const headings = content.querySelectorAll('h2');

    // 1. Banner: after the introduction, never above the page title. Skipped where 468px does not fit.
    if (window.matchMedia('(min-width: 520px)').matches) {
      const banner = makeSlot('leaderboard', 'sa-ad-leaderboard');
      if (banner) {
        addAtOptions(banner, 'b949501a7617d345dc2701d47ab7cf39', 468, 60);
        if (headings[0] && content !== main) headings[0].before(banner);
        else if (main.firstElementChild) main.firstElementChild.after(banner);
        else main.appendChild(banner);
      }
    }

    // 2. Vertical unit: side rail on wide article pages, otherwise midway through the content.
    const wrap = main.querySelector('.article-wrap.narrow');
    const useRail = wrap && window.matchMedia('(min-width: 1220px)').matches;
    const isDesktop = window.matchMedia('(min-width: 900px)').matches;
    const vertical = makeSlot(isDesktop ? 'vertical-desktop' : 'vertical-mobile',
      isDesktop ? 'sa-ad-skyscraper sa-ad-skyscraper-desktop' : 'sa-ad-skyscraper sa-ad-skyscraper-mobile');
    if (vertical) {
      if (isDesktop) addAtOptions(vertical, 'e3def0b017c46f2216e05be0c5db91e8', 160, 600);
      else addAtOptions(vertical, '0ed561616d9ca401d4d20a14c3f01f6f', 160, 300);
      if (useRail) {
        const rail = document.createElement('div');
        rail.className = 'sa-ad-rail';
        rail.appendChild(vertical);
        wrap.appendChild(rail);
      } else if (headings.length >= 3) headings[2].before(vertical);
      else content.appendChild(vertical);
    }

    // 3. Native block: after the article, before related guides.
    const nativeSlot = makeSlot('native', 'sa-ad-native');
    if (nativeSlot) {
      const mount = document.createElement('div');
      mount.id = 'container-44e643f3da8e1de9eae785bcec8068ef';
      mount.className = 'sa-ad-mount sa-native-mount';
      nativeSlot.appendChild(mount);
      const script = document.createElement('script');
      script.async = true;
      script.dataset.cfasync = 'false';
      script.src = 'https://carwheelcn.com/21/44e643f3da8e1de9eae785bcec8068ef';
      script.onload = () => window.setTimeout(() => {
        if (!mount.querySelector('iframe, ins, img, video, a')) nativeSlot.remove();
      }, 15000);
      script.onerror = () => nativeSlot.remove();
      nativeSlot.appendChild(script);
      const related = content.querySelector('nav[aria-label="Related guides"]');
      if (related) related.before(nativeSlot);
      else if (footer) footer.before(nativeSlot);
    }

    // 4. True click-triggered popunder, limited per browser using localStorage.
    initPopunder(config.popunder);
  }

  function initPromoCard(promo) {
    if (!promo?.enabled || !/^https:\/\//.test(promo.url || '')) return;
    const key = 'sa_promo_last_shown';
    const gap = Math.max(1, Number(promo.frequencyCapHours) || 24) * 3600000;
    try { if (Date.now() - Number(localStorage.getItem(key) || 0) < gap) return; } catch (e) { return; }

    let timer;
    const show = () => {
      // Do not interrupt someone who is typing
      if (/input|textarea/i.test(document.activeElement?.tagName || '')) { timer = setTimeout(show, 10000); return; }
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      if (document.querySelector('.sa-promo')) return;
      try { localStorage.setItem(key, String(Date.now())); } catch (e) { return; }
      const card = document.createElement('aside');
      card.className = 'sa-promo';
      card.setAttribute('aria-label', 'Sponsored');
      card.innerHTML = '<span class="sa-ad-label">Sponsored</span>' +
        '<button type="button" class="sa-promo-close" aria-label="Close sponsored message">&times;</button>' +
        '<p>An offer from our advertising partner.</p>' +
        '<a class="btn btn-outline btn-sm" target="_blank" rel="sponsored noopener noreferrer">View offer</a>';
      card.querySelector('a').href = promo.url;
      card.querySelector('button').addEventListener('click', () => card.remove());
      card.querySelector('a').addEventListener('click', () => setTimeout(() => card.remove(), 0));
      document.body.appendChild(card);
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max > 400 && scrollY / max >= 0.6) show();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    timer = setTimeout(show, Math.max(10, Number(promo.delaySeconds) || 40) * 1000);
  }

  // True popunder: opens the configured Smart Link only from a real visitor click.
  // Browser popup policies may block it; when allowed, return focus to the site tab.
  function initPopunder(popunder) {
    if (!popunder?.enabled || !/^https:\/\//.test(popunder.url || '')) return;

    const dailyLimit = Math.max(1, Number(popunder.maxPerDay) || 3);
    const intervalMs = Math.max(1, Number(popunder.intervalMinutes) || 5) * 60 * 1000;
    const storageKey = 'sa_popunder_state_v1';
    const localDay = () => {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };

    document.addEventListener('click', e => {
      // Ads are never eligible until the visitor has passed the age gate.
      if (!document.documentElement.classList.contains('age-ok')) return;
      // Privacy, menu and search controls never open an ad
      if (e.target.closest?.('[data-no-pop]')) return;

      let state;
      try {
        state = JSON.parse(localStorage.getItem(storageKey) || '{}');
      } catch (e) {
        return; // Fail closed if frequency-cap storage is unavailable.
      }

      const today = localDay();
      if (state.day !== today) state = { day: today, count: 0, lastAt: 0 };
      const now = Date.now();
      if (state.count >= dailyLimit || (state.lastAt && now - state.lastAt < intervalMs)) return;

      // Save the cap before opening so popup blockers cannot cause repeated attempts.
      state.count += 1;
      state.lastAt = now;
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (e) {
        return;
      }

      // This call runs directly inside the user's click gesture.
      const popup = window.open(popunder.url, '_blank');
      if (popup) {
        try { popup.opener = null; } catch (e) {}
        try { window.focus(); } catch (e) {}
      }
    }, true);
  }

  // Load the separate configuration file relative to this app.js, regardless of page depth.
  const appScript = document.currentScript;
  if (appScript && appScript.src) {
    const configScript = document.createElement('script');
    configScript.src = new URL('ads-config.js', appScript.src).href;
    configScript.onload = initSissyAds;
    configScript.onerror = initSissyAds;
    document.head.appendChild(configScript);
  } else {
    initSissyAds();
  }

})();

  // Add each day's second editorial image within the lesson flow.
  // This keeps the original hero and reminder artwork intact while avoiding side-by-side thumbnails.
  window.addEventListener('DOMContentLoaded', () => {
    const dayButton = document.getElementById('completeDayBtn');
    const lessonBody = document.querySelector('.lesson-body');
    if (!dayButton || !lessonBody || lessonBody.querySelector('.lesson-secondary-visual')) return;
    const day = Number(dayButton.getAttribute('data-day'));
    if (!Number.isInteger(day) || day < 1 || day > 60) return;

    const figure = document.createElement('figure');
    figure.className = 'lesson-secondary-visual';
    const img = document.createElement('img');
    img.src = '/assets/images/days/day-' + String(day).padStart(2, '0') + '-second.webp';
    img.alt = 'Additional Day ' + day + ' lesson visual';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onerror = () => figure.remove();
    const caption = document.createElement('figcaption');
    caption.textContent = 'Day ' + day + ' · Additional lesson visual';
    figure.append(img, caption);

    const headings = lessonBody.querySelectorAll('h2');
    const placement = headings.length > 2 ? headings[2] : null;
    if (placement) placement.before(figure);
    else lessonBody.append(figure);
  });

  // Keep lesson pages focused: use the hero plus one contextual second image.
  // The legacy two-image moodboard duplicated the visual sequence on mobile and desktop.
  window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.moodboard').forEach(section => section.remove());
  });

// Quick exit, clear-my-data and the mobile menu, added on every page
(function () {
  const text = {
    en: { menu: 'Menu', exit: 'Quick exit', clear: 'Clear my data', ask: 'Delete your progress, journal entries and settings from this browser? This cannot be undone.' },
    es: { menu: 'Menú', exit: 'Salida rápida', clear: 'Borrar mis datos', ask: '¿Borrar tu progreso, tu diario y tus ajustes de este navegador? No se puede deshacer.' },
    de: { menu: 'Menü', exit: 'Schnell verlassen', clear: 'Meine Daten löschen', ask: 'Fortschritt, Tagebuch und Einstellungen aus diesem Browser löschen? Das lässt sich nicht rückgängig machen.' }
  };
  const t = text[document.documentElement.lang.slice(0, 2)] || text.en;
  const button = (label, className) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = className;
    b.textContent = label;
    b.setAttribute('data-no-pop', '');
    return b;
  };

  // replace() keeps the Back button from returning here
  const exit = button(t.exit, 'quick-exit');
  exit.addEventListener('click', () => location.replace('https://www.google.com'));
  // Live in the sticky header so it is always reachable and never covers page content.
  // Pages without a header keep the floating button.
  const bar = document.querySelector('.site-header .nav-bar');
  const actions = document.createElement('div');
  actions.className = 'header-actions';
  if (bar) { bar.appendChild(actions); actions.appendChild(exit); } else { document.body.appendChild(exit); }

  const footer = document.querySelector('.footer-links');
  if (footer) {
    const clear = button(t.clear, 'clear-data');
    clear.addEventListener('click', () => {
      if (!confirm(t.ask)) return;
      Object.keys(localStorage).filter(k => k.startsWith('sa_')).forEach(k => localStorage.removeItem(k));
      location.replace('/');
    });
    footer.appendChild(clear);
  }

  const header = document.querySelector('.site-header');
  const nav = header && header.querySelector('.nav-links');
  if (!nav) return;
  const menu = button(t.menu, 'menu-toggle');
  nav.id = 'siteMenu';
  menu.setAttribute('aria-controls', 'siteMenu');
  const set = open => {
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  set(false);
  menu.addEventListener('click', () => set(!header.classList.contains('menu-open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { set(false); menu.focus(); }
  });
  actions.appendChild(menu);
  header.classList.add('has-menu');
})();


// "On this page" contents list on long guides, and the progress panel on the homepage
(function () {
  const labels = { en: 'On this page', es: 'En esta página', de: 'Auf dieser Seite' };
  const label = labels[document.documentElement.lang.slice(0, 2)] || labels.en;
  const slug = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9\u00c0-\u024f]+/g, '-').replace(/^-+|-+$/g, '') || 'section';

  document.addEventListener('DOMContentLoaded', () => {
    const body = document.querySelector('.lesson-body');
    if (body && location.pathname.indexOf('/days/') === -1) {
      const skip = /^(related guides|sources|research and further reading|sources and further reading)$/i;
      const heads = Array.from(body.querySelectorAll('h2')).filter(h => !skip.test(h.textContent.trim()) && !h.closest('nav, aside'));
      if (heads.length >= 5 && heads[0]) {
        const used = new Set(Array.from(document.querySelectorAll('[id]')).map(e => e.id));
        const items = heads.map(h => {
          if (!h.id) { let id = slug(h.textContent), n = 2, base = id; while (used.has(id)) id = base + '-' + n++; h.id = id; used.add(id); }
          return '<li><a href="#' + h.id + '">' + h.innerHTML.replace(/<[^>]+>/g, '') + '</a></li>';
        });
        const toc = document.createElement('details');
        toc.className = 'toc';
        toc.open = window.matchMedia('(min-width: 769px)').matches;
        toc.innerHTML = '<summary>' + label + '</summary><ol>' + items.join('') + '</ol>';
        heads[0].before(toc);
      }
    }

    const panel = document.getElementById('trackerPanel');
    if (panel) {
      try { if (JSON.parse(localStorage.getItem('sa_completed_days') || '[]').length > 0) panel.open = true; } catch (e) {}
    }
  });
})();
