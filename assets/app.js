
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
    }
    updateProgressUI();
  });

  window.confirmAge = function() {
    localStorage.setItem('sa_age_verified', 'true');
    const gate = document.getElementById('ageGate');
    if (gate) gate.classList.add('hidden');
  };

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
      btn.href = 'days/day-' + String(next).padStart(2, '0') + '.html';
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

  // Advertising placements and provider adapter.
  function initSissyAds() {
    const config = window.SISSY_AD_CONFIG || {};
    if (!config.enabled) return;
    const providerUrl = typeof config.providerScriptUrl === 'string' ? config.providerScriptUrl.trim() : '';
    const hasProvider = Boolean(providerUrl && /^https:\/\//i.test(providerUrl));
    const zones = config.zones || {};

    function makeSlot(name, format, zoneId, extraClass) {
      const slot = document.createElement('div');
      slot.className = 'sa-ad-slot ' + (extraClass || '');
      slot.dataset.adSlot = name;
      slot.setAttribute('aria-label', 'Advertisement');
      const label = document.createElement('span');
      label.className = 'sa-ad-label';
      label.textContent = 'Advertisement';
      slot.appendChild(label);

      const mount = document.createElement('div');
      mount.className = 'sa-ad-mount';
      mount.dataset.adFormat = format;
      slot.appendChild(mount);

      if (hasProvider && zoneId && window.SissyAdsProvider &&
          typeof window.SissyAdsProvider.renderSlot === 'function') {
        window.SissyAdsProvider.renderSlot({
          element: mount, format, zoneId, publisherId: config.publisherId || ''
        });
      } else if (config.showPlaceholders) {
        const note = document.createElement('span');
        note.className = 'sa-ad-placeholder';
        note.textContent = format + ' · provider not configured';
        mount.appendChild(note);
      } else {
        slot.hidden = true;
      }
      return slot;
    }

    const main = document.querySelector('main');
    const header = document.querySelector('.site-header');
    const footer = document.querySelector('.site-footer');
    if (main && header && !document.querySelector('[data-ad-slot="leaderboard"]')) {
      const top = makeSlot('leaderboard', 'responsive-leaderboard', zones.leaderboard, 'sa-ad-leaderboard');
      header.insertAdjacentElement('afterend', top);
    }

    if (main && !document.querySelector('[data-ad-slot="rectangle"]')) {
      const rectangle = makeSlot('rectangle', '300x250', zones.rectangle, 'sa-ad-rectangle');
      const lessonBody = main.querySelector('.lesson-body');
      const content = lessonBody || main.querySelector('article') || main.querySelector('.resource-hub') || main;
      const headings = content.querySelectorAll('h2');
      const insertionPoint = headings.length >= 2 ? headings[1] : null;
      if (insertionPoint) insertionPoint.insertAdjacentElement('beforebegin', rectangle);
      else content.appendChild(rectangle);
    }

    if (main && footer && !document.querySelector('[data-ad-slot="native"]')) {
      const nativeSlot = makeSlot('native', 'native', zones.native, 'sa-ad-native');
      footer.insertAdjacentElement('beforebegin', nativeSlot);
    }

    if (!hasProvider) return;
    const loadProvider = () => new Promise(resolve => {
      if (window.SissyAdsProvider) return resolve(true);
      if (window.__sissyAdsProviderLoading) {
        const wait = setInterval(() => {
          if (window.SissyAdsProvider) { clearInterval(wait); resolve(true); }
        }, 100);
        setTimeout(() => { clearInterval(wait); resolve(Boolean(window.SissyAdsProvider)); }, 8000);
        return;
      }
      window.__sissyAdsProviderLoading = true;
      const script = document.createElement('script');
      script.src = providerUrl;
      script.async = true;
      script.onload = () => resolve(Boolean(window.SissyAdsProvider));
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });

    loadProvider().then(ready => {
      if (!ready) return;
      document.querySelectorAll('.sa-ad-slot:not([hidden])').forEach(slot => {
        const mount = slot.querySelector('.sa-ad-mount');
        const format = mount && mount.dataset.adFormat;
        const zone = zones[slot.dataset.adSlot];
        if (mount && zone && typeof window.SissyAdsProvider.renderSlot === 'function') {
          window.SissyAdsProvider.renderSlot({ element: mount, format, zoneId: zone, publisherId: config.publisherId || '' });
        }
      });
      if (config.socialBar?.enabled && zones.socialBar &&
          typeof window.SissyAdsProvider.initSocialBar === 'function') {
        window.SissyAdsProvider.initSocialBar({ zoneId: zones.socialBar, publisherId: config.publisherId || '' });
      }
    });

    // Popunder: wait for a real visitor gesture and apply a per-browser frequency cap.
    if (config.popunder?.enabled && zones.popunder &&
        typeof window.SissyAdsProvider.initPopunder === 'function') {
      const hours = Math.max(1, Number(config.popunder.frequencyCapHours) || 24);
      const key = 'sa_popunder_last_shown';
      const eligible = () => {
        try { return Date.now() - Number(localStorage.getItem(key) || 0) >= hours * 3600000; }
        catch (e) { return false; }
      };
      const activate = () => {
        if (!eligible()) return;
        try { localStorage.setItem(key, String(Date.now())); } catch (e) { return; }
        window.SissyAdsProvider.initPopunder({
          zoneId: zones.popunder, publisherId: config.publisherId || '', frequencyCapHours: hours
        });
      };
      document.addEventListener('click', activate, { once: true, passive: true });
      document.addEventListener('touchend', activate, { once: true, passive: true });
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
    img.src = '../assets/images/days/day-' + String(day).padStart(2, '0') + '-second.webp';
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
