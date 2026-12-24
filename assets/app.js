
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

  // Responsive ad placements: one banner, one viewport-appropriate vertical unit, native, social and capped popunder.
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
    const header = document.querySelector('.site-header');
    const footer = document.querySelector('.site-footer');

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

    // Use the supplied 468x60 banner at every breakpoint; constrain its iframe on narrow screens.
    if (main && header) {
      const banner = makeSlot('leaderboard', 'sa-ad-leaderboard');
      if (banner) {
        addAtOptions(banner, 'b949501a7617d345dc2701d47ab7cf39', 468, 60);
        header.insertAdjacentElement('afterend', banner);
      }
    }

    // Never stack both tall formats: desktop gets 160x600; mobile/tablet gets 160x300.
    if (main) {
      const isDesktop = window.matchMedia('(min-width: 900px)').matches;
      const vertical = makeSlot(isDesktop ? 'vertical-desktop' : 'vertical-mobile',
        isDesktop ? 'sa-ad-skyscraper sa-ad-skyscraper-desktop' : 'sa-ad-skyscraper sa-ad-skyscraper-mobile');
      if (vertical) {
        if (isDesktop) addAtOptions(vertical, 'e3def0b017c46f2216e05be0c5db91e8', 160, 600);
        else addAtOptions(vertical, '0ed561616d9ca401d4d20a14c3f01f6f', 160, 300);
        const content = main.querySelector('.lesson-body') || main.querySelector('article') ||
          main.querySelector('.resource-hub') || main;
        const headings = content.querySelectorAll('h2');
        const target = headings.length >= (isDesktop ? 2 : 3) ? headings[isDesktop ? 1 : 2] : null;
        if (target) target.insertAdjacentElement('beforebegin', vertical);
        else content.appendChild(vertical);
      }
    }

    if (main && footer) {
      const nativeSlot = makeSlot('native', 'sa-ad-native');
      if (nativeSlot) {
        const mount = document.createElement('div');
        mount.id = 'container-44e643f3da8e1de9eae785bcec8068ef';
        mount.className = 'sa-ad-mount sa-native-mount';
        nativeSlot.appendChild(mount);
        const script = document.createElement('script');
        script.async = true;
        script.fetchPriority = 'high';
        script.dataset.cfasync = 'false';
        script.src = 'https://carwheelcn.com/21/44e643f3da8e1de9eae785bcec8068ef';
        script.onload = () => window.setTimeout(() => {
          if (!mount.querySelector('iframe, ins, img, video, a')) nativeSlot.remove();
        }, 15000);
        script.onerror = () => nativeSlot.remove();
        nativeSlot.appendChild(script);
        footer.insertAdjacentElement('beforebegin', nativeSlot);
      }
    }

    if (config.socialBar?.enabled && !window.__saSocialBarLoaded) {
      window.__saSocialBarLoaded = true;
      const social = document.createElement('script');
      social.async = true;
      social.dataset.cfasync = 'false';
      social.src = 'https://sufae.com/1/8fdf96fc1e9042dac197483bc338bf10';
      document.body.appendChild(social);
    }

    // A single pointerdown handler prevents click + touch double activation.
    if (config.popunder?.enabled && !window.__saPopunderArmed) {
      window.__saPopunderArmed = true;
      const hours = Math.max(1, Number(config.popunder.frequencyCapHours) || 24);
      const key = 'sa_popunder_last_loaded';
      const activate = () => {
        try {
          if (Date.now() - Number(localStorage.getItem(key) || 0) < hours * 3600000) return;
          localStorage.setItem(key, String(Date.now()));
        } catch (e) { return; }
        const pop = document.createElement('script');
        pop.async = true;
        pop.dataset.cfasync = 'false';
        pop.src = 'https://carwheelcn.com/14/72ed500a0f9f77d8f2a7a5915f8f3355';
        document.body.appendChild(pop);
      };
      document.addEventListener('pointerdown', activate, { once: true, passive: true });
    }

    if (footer) {
      const smart = makeSlot('smart-link', 'sa-ad-smart-link');
      if (smart) {
        const link = document.createElement('a');
        link.href = 'https://apiguinee.org/4/89b51587643b7de431b3966df5d280c9';
        link.target = '_blank';
        link.rel = 'sponsored noopener noreferrer';
        link.textContent = 'Visit sponsored link';
        smart.appendChild(link);
        footer.insertAdjacentElement('beforebegin', smart);
      }
    }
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
