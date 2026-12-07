/* ==========================================================================
   Kalyana Mandapam — Standalone Scene & Interaction Engine
   Reads configuration from window.KM_INVITE (invite.config.js)
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  root.classList.add('km-js');

  const inv = window.KM_INVITE || {};
  const ui = inv.ui || {};
  const t = (key, vars = {}) =>
    String(ui[key] ?? '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

  const getPath = (obj, path) =>
    path.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);

  // ---- 1. Hydrate DOM from invite.config.js ----
  const groomName = inv.groom?.name || 'Groom';
  const brideName = inv.bride?.name || 'Bride';

  document.title = `${groomName} & ${brideName} | ${ui.titleSuffix || 'Wedding Invitation'}`;
  const metaDesc = $('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute(
      'content',
      `You are warmly invited to the wedding of ${groomName} & ${brideName} on ${inv.dateRangeShort || ''} at ${inv.venue || ''}.`
    );
  }

  $$('[data-km-text]').forEach((el) => {
    const val = getPath(inv, el.dataset.kmText);
    if (val !== undefined) el.textContent = val;
  });

  $$('[data-km-ui]').forEach((el) => {
    const key = el.dataset.kmUi;
    if (ui[key] !== undefined) el.textContent = ui[key];
  });

  // Split hero names into per-character spans for staggered entrance
  $$('[data-km-chars]').forEach((el) => {
    const who = el.dataset.kmChars;
    const text = who === 'groom' ? groomName : brideName;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    [...text].forEach((ch) => {
      const span = document.createElement('span');
      span.className = 'km-hero__char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
    });
  });

  // Couple portraits (custom image if provided, elegant monogram fallback otherwise)
  $$('[data-km-photo]').forEach((slot) => {
    const who = slot.dataset.kmPhoto;
    const person = inv[who] || {};
    const initial = (person.name || who[0] || '?').charAt(0).toUpperCase();
    const showFallback = () => {
      slot.textContent = '';
      const span = document.createElement('span');
      span.className = 'km-couple__initials';
      span.textContent = initial;
      slot.appendChild(span);
    };
    if (person.photo) {
      const img = document.createElement('img');
      img.className = 'km-couple__photo';
      img.src = person.photo;
      img.alt = person.name || who;
      img.decoding = 'async';
      img.addEventListener('error', showFallback);
      slot.appendChild(img);
    } else {
      showFallback();
    }
  });

  // Optional hero video for mobile
  let heroVideo = null;
  const heroVideoBox = $('.km-hero__video');
  if (heroVideoBox && (inv.media?.heroVideoMp4 || inv.media?.heroVideoHevc)) {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('aria-hidden', 'true');
    if (inv.media.heroVideoHevc) {
      const s1 = document.createElement('source');
      s1.src = inv.media.heroVideoHevc;
      s1.type = 'video/mp4; codecs="hvc1"';
      v.appendChild(s1);
    }
    if (inv.media.heroVideoMp4) {
      const s2 = document.createElement('source');
      s2.src = inv.media.heroVideoMp4;
      s2.type = 'video/mp4';
      v.appendChild(s2);
    }
    const art = $('.km-hero__mobile-art', heroVideoBox);
    if (art) art.style.display = 'none';
    heroVideoBox.appendChild(v);
    heroVideo = v;
  }

  // Verse section
  const verseSec = $('#km-verse-section');
  const verse = inv.verse || {};
  if (verseSec && verse.enabled === false) {
    verseSec.hidden = true;
  } else if (verseSec) {
    const poemBox = $('#kmx-poem');
    const linesWrap = $('#kmx-poem-lines');
    const endEl = $('#kmx-poem-end');
    const trWrap = $('#kmx-poem-tr');
    if (poemBox && verse.lang) poemBox.setAttribute('lang', verse.lang);
    if (linesWrap && Array.isArray(verse.lines)) {
      verse.lines.forEach((line, idx) => {
        const p = document.createElement('p');
        p.style.setProperty('--i', idx);
        if (line.en) p.dataset.en = line.en;
        if (line.highlight) {
          const b = document.createElement('b');
          b.className = 'kmx-poem__n';
          b.textContent = line.highlight;
          p.appendChild(b);
        }
        p.appendChild(document.createTextNode(line.text || ''));
        linesWrap.appendChild(p);
      });
    }
    if (endEl) {
      endEl.style.setProperty('--i', (verse.lines || []).length);
      endEl.textContent = verse.closing || '';
      if (verse.closingEn) endEl.dataset.en = verse.closingEn;
    }
    if (trWrap) {
      const btn = $('button', trWrap);
      if (!verse.showToggle) {
        trWrap.hidden = true;
      } else if (btn) {
        btn.dataset.show = verse.toggleToEn || 'Read in English';
        btn.dataset.hide = verse.toggleToNative || 'Back';
        $('span', btn).textContent = btn.dataset.show;
      }
    }
  }

  // Footer Blessing & Hashtag
  const kuralEl = $('#kmx-kural');
  const kuralTr = $('#kmx-kural-tr');
  const kuralCfg = inv.footer?.blessing || inv.footer?.kural;
  if (kuralEl && kuralCfg?.enabled !== false && kuralCfg?.text) {
    kuralEl.setAttribute('lang', kuralCfg.lang || 'kn');
    kuralEl.innerHTML = kuralCfg.text;
    if (kuralCfg.en) kuralEl.dataset.en = kuralCfg.en;
    const btn = kuralTr && $('button', kuralTr);
    if (btn && kuralCfg.en) {
      btn.dataset.show = kuralCfg.toggleToEn || 'Read in English';
      btn.dataset.hide = kuralCfg.toggleToNative || 'Back';
      $('span', btn).textContent = btn.dataset.show;
    } else if (kuralTr) {
      kuralTr.hidden = true;
    }
  } else {
    if (kuralEl) kuralEl.hidden = true;
    if (kuralTr) kuralTr.hidden = true;
  }

  const tagEl = $('#kmx-hashtag');
  if (tagEl && inv.hashtag) {
    tagEl.hidden = false;
    tagEl.textContent = inv.hashtag;
  }

  // ---- 2. Dynamic Events Journey (S-curve + Walking Footprints) ----
  const MEDALLION_IMAGES = {
    haldi: 'img/haldi-bowl.png',
    nadaswaram: 'img/nadaswaram.png',
  };
  const ICONS = {
    rings: `<svg viewBox="0 0 48 48" fill="none" stroke="#c9932f" stroke-width="2.4"><circle cx="19" cy="26" r="10"/><circle cx="29" cy="26" r="10" stroke="#8a1c3b"/><path d="M29 12l3 4-3 3-3-3z" fill="#c9932f"/></svg>`,
    diya: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 10c4 5 5 9 0 13-5-4-4-8 0-13z" fill="#c9932f"/><path d="M10 26c2 8 8 12 14 12s12-4 14-12H10z" fill="#8a1c3b"/><path d="M16 38h16" stroke="#c9932f" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    feast: `<svg viewBox="0 0 48 48" fill="none" stroke="#8a1c3b" stroke-width="2"><path d="M12 20c8-8 20-8 26 2-8 10-20 10-26-2z" fill="#f3e19c"/><circle cx="22" cy="21" r="2.5" fill="#c9932f" stroke="none"/><circle cx="29" cy="20" r="2" fill="#8a1c3b" stroke="none"/></svg>`,
  };

  const makeFootImg = (side) => {
    const img = document.createElement('img');
    img.className = `km-events__foot km-events__foot--${side}`;
    img.src = side === 'left' ? 'img/yatra-foot-left.png' : 'img/yatra-foot-right.png';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async';
    return img;
  };

  const stage = $('#km-events-stage');
  const eventsList = Array.isArray(inv.events) ? inv.events : [];
  if (stage && eventsList.length) {
    const svg = $('.km-events__svg', stage);
    const pathEl = $('.km-events__path', svg);
    const W = 400;
    const stepH = 260;
    const topPad = 56;
    const totalH = topPad + eventsList.length * stepH + 60;

    stage.style.aspectRatio = `${W} / ${totalH}`;
    svg.setAttribute('viewBox', `0 0 ${W} ${totalH}`);

    // Build alternating S-curve path through each event node
    const anchors = eventsList.map((_, i) => ({
      x: i % 2 === 0 ? 118 : 282,
      y: topPad + 110 + i * stepH,
    }));

    let d = `M 200 24 C 200 ${(24 + anchors[0].y) / 2}, ${anchors[0].x} ${(24 + anchors[0].y) / 2}, ${anchors[0].x} ${anchors[0].y}`;
    for (let i = 1; i < anchors.length; i++) {
      const prev = anchors[i - 1];
      const curr = anchors[i];
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
    }
    const last = anchors[anchors.length - 1];
    d += ` C ${last.x} ${(last.y + totalH) / 2}, 200 ${(last.y + totalH) / 2}, 200 ${totalH - 20}`;
    pathEl.setAttribute('d', d);

    // Sample footprints evenly along the SVG curve
    const totalLen = pathEl.getTotalLength();
    const stepLen = 22;
    const count = Math.max(12, Math.floor(totalLen / stepLen));
    for (let i = 0; i <= count; i++) {
      const dist = (i / count) * totalLen;
      const pt = pathEl.getPointAtLength(dist);
      const ptNext = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
      const ptPrev = pathEl.getPointAtLength(Math.max(0, dist - 2));
      const dx = ptNext.x - ptPrev.x;
      const dy = ptNext.y - ptPrev.y;
      const rad = Math.atan2(dy, dx);
      const deg = (rad * 180) / Math.PI + 90;

      const side = i % 2 === 0 ? 'left' : 'right';
      const offset = side === 'left' ? -7 : 7;
      // Perpendicular normal vector
      const nx = -Math.sin(rad) * offset;
      const ny = Math.cos(rad) * offset;

      const foot = makeFootImg(side);
      foot.dataset.frac = String(i / count);
      foot.style.left = `${((pt.x + nx) / W) * 100}%`;
      foot.style.top = `${((pt.y + ny) / totalH) * 100}%`;
      foot.style.setProperty('--r', `${deg.toFixed(1)}deg`);
      foot.style.transitionDelay = side === 'left' ? '0ms' : '40ms';
      stage.appendChild(foot);
    }

    // Build alternating event cards
    eventsList.forEach((ev, i) => {
      const side = i % 2 === 0 ? 'left' : 'right';
      const stop = document.createElement('div');
      stop.className = `km-events__stop km-events__stop--${side}`;
      stop.style.top = `${(anchors[i].y / totalH) * 100}%`;

      const med = document.createElement('div');
      med.className = 'km-events__medallion';
      med.style.left = side === 'left' ? '29.5%' : '70.5%';
      med.setAttribute('aria-hidden', 'true');
      const medSrc = MEDALLION_IMAGES[ev.icon];
      if (medSrc) {
        const mImg = document.createElement('img');
        mImg.className = 'km-events__medallion-art';
        mImg.src = medSrc;
        mImg.alt = '';
        mImg.decoding = 'async';
        med.appendChild(mImg);
      } else {
        med.innerHTML = ICONS[ev.icon] || `<img class="km-events__medallion-art" src="${MEDALLION_IMAGES.nadaswaram}" alt="" decoding="async">`;
      }

      const card = document.createElement('div');
      card.className = 'km-events__card';

      const head = document.createElement('div');
      head.className = 'km-events__card-head';
      const h3 = document.createElement('h3');
      h3.className = 'km-events__name km-font-heading';
      h3.setAttribute('aria-label', ev.name);
      [...String(ev.name || '')].forEach((ch, ci) => {
        const span = document.createElement('span');
        span.className = 'km-events__char';
        span.style.setProperty('--i', ci);
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        h3.appendChild(span);
      });
      head.appendChild(h3);

      const when = document.createElement('p');
      when.className = 'km-events__when km-font-serif';
      when.textContent = [ev.dateLabel, ev.time].filter(Boolean).join(' · ');

      const venueP = document.createElement('p');
      venueP.className = 'km-events__venue km-font-serif';
      venueP.textContent = ev.venue || inv.venue || '';

      card.append(head, when, venueP);

      const mapHref = ev.mapUrl || inv.mapUrl;
      if (mapHref) {
        const mapA = document.createElement('a');
        mapA.className = 'km-events__map km-font-label';
        mapA.href = mapHref;
        mapA.target = '_blank';
        mapA.rel = 'noopener noreferrer';
        mapA.innerHTML = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>`;
        mapA.appendChild(document.createTextNode(t('viewMap') || 'View Map'));
        card.appendChild(mapA);
      }

      stop.append(med, card);
      stage.appendChild(stop);
    });
  }

  // ---- 3. Entry Gate & Hero Entrance ----
  const entry = $('.km-entry');
  const hero = $('.km-hero');
  const cue = $('.kmx-scroll');
  let opened = false;

  const showCue = () => cue && scrollY < 40 && cue.classList.add('is-on');
  if (cue) {
    cue.addEventListener('click', () => {
      const next = hero && hero.nextElementSibling;
      if (!next) return;
      scrollTo({ top: next.getBoundingClientRect().top + scrollY, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  const heroSequence = () => {
    const set = (el, d) => el && el.style.setProperty('--d', `${d}s`);
    set($('.km-hero__invocation'), 0.5);
    const groomChars = $$('.km-hero__groom .km-hero__char');
    groomChars.forEach((c, i) => set(c, 0.85 + i * 0.08));
    const ampAt = 0.95 + groomChars.length * 0.08;
    set($('.km-hero__amp'), ampAt);
    const brideStart = ampAt + 0.15;
    const brideChars = $$('.km-hero__bride .km-hero__char');
    brideChars.forEach((c, i) => set(c, brideStart + i * 0.07));
    const afterBride = brideStart + brideChars.length * 0.07 + 0.15;
    set($('.km-hero__date'), afterBride);
    set($('.km-hero__venue'), afterBride + 0.3);
  };

  const openInvitation = () => {
    if (opened) return;
    opened = true;
    window.scrollTo(0, 0);
    if (heroVideo) {
      heroVideo.loop = true;
      heroVideo.muted = true;
      heroVideo.play().catch(() => {});
    }
    if (entry) entry.classList.add('km-entry--closing');
    setMusic(true);
    setTimeout(() => hero && hero.classList.add('km-hero--go'), reduce ? 0 : 650);
    setTimeout(showCue, reduce ? 300 : 4200);
    setTimeout(() => {
      if (entry) entry.remove();
      document.body.style.overflow = '';
      onScroll();
    }, reduce ? 50 : 1750);
  };

  heroSequence();
  if (entry) {
    entry.addEventListener('click', openInvitation);
    entry.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInvitation();
      }
    });
    const cta = $('.km-entry__cta', entry);
    if (cta) cta.focus({ preventScroll: true });
  } else {
    document.body.style.overflow = '';
    hero && hero.classList.add('km-hero--go');
    setTimeout(showCue, reduce ? 300 : 4200);
  }

  // ---- 4. Scroll Reveals & Translation Toggles ----
  const REVEAL = [
    '.km-couple__heading', '.km-couple__sub', '.km-couple__card', '.km-couple__name',
    '.km-couple__parent-label', '.km-couple__parents', '.km-couple__divider',
    '.km-countdown__stage', '.km-events__heading', '.km-events__sub',
    '.km-gallery__heading', '.km-gallery__sub', '.kmx-poem',
  ].join(',');
  $$(REVEAL).forEach((el) => el.classList.add('km-rv'));
  $$('.km-gallery__mote').forEach((m, i) => m.style.setProperty('--md', `${(i * 0.83) % 6}s`));

  const revealTargets = [
    ...$$('.km-rv'),
    ...$$('.km-events__stop'),
    ...$$('.km-footer__greeting > *'),
    ...$$('.kmx-fx > *'),
  ];
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    },
    { threshold: 0.01, rootMargin: '120px 0px 80px 0px' }
  );
  revealTargets.forEach((el) => io.observe(el));

  $$('.kmx-tr__btn').forEach((btn) => {
    const box = document.getElementById(btn.getAttribute('aria-controls'));
    if (!box) return;
    const items = box.matches('[data-en]') ? [box] : $$('[data-en]', box);
    if (!items.length) return;
    const orig = items.map((el) => el.innerHTML);
    const origLang = box.getAttribute('lang') || 'kn';
    btn.addEventListener('click', () => {
      const en = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(en));
      items.forEach((el, i) => {
        el.innerHTML = en ? el.dataset.en : orig[i];
      });
      box.classList.toggle('is-en', en);
      box.setAttribute('lang', en ? 'en' : origLang);
      btn.firstElementChild.textContent = en ? btn.dataset.hide : btn.dataset.show;
      box.classList.remove('kmx-flip');
      void box.offsetWidth;
      box.classList.add('kmx-flip');
    });
  });

  // ---- 5. Scroll-Linked Parallax & Footprint Trail ----
  const feet = $$('.km-events__foot').map((el) => ({
    el,
    f: parseFloat(el.dataset.frac) || 0,
    on: false,
  }));
  const heroContent = $('.km-hero__content');
  const kolam = $('.km-events__kolam');
  const parasol = $('.km-gallery__parasol');
  const scenery = $$('.km-couple__scenery');
  const wide = matchMedia('(min-aspect-ratio: 3/5)');
  const narrow = matchMedia('(max-width: 1280px)');
  let ticking = false;

  function frame() {
    ticking = false;
    const vh = innerHeight;
    const y = scrollY;

    revealTargets.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      if (el.getBoundingClientRect().top <= vh * 1.08) {
        el.classList.add('is-in');
        io.unobserve(el);
      }
    });

    if (cue && y > 40) cue.classList.add('is-gone');

    if (hero && y < vh * 1.2) {
      if (heroVideoBox) heroVideoBox.style.transform = `translate3d(0, ${y * 0.22}px, 0) scale(1.06)`;
      if (heroContent) {
        const progress = clamp(y / (vh * 0.7), 0, 1);
        heroContent.style.transform = wide.matches
          ? `translate(-50%, calc(-50% + ${y * 0.3}px))`
          : `translate(-50%, ${y * 0.3}px)`;
        heroContent.style.opacity = String(1 - progress);
      }
    }

    if (stage) {
      const r = stage.getBoundingClientRect();
      const p = (vh * 0.72 - r.top) / r.height;
      feet.forEach((ft) => {
        const on = ft.f <= p;
        if (on !== ft.on) {
          ft.on = on;
          ft.el.classList.toggle('is-on', on);
        }
      });
    }

    if (kolam) {
      const r = kolam.getBoundingClientRect();
      kolam.style.backgroundPositionY = `${r.top * -0.2}px`;
    }

    scenery.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.translate = `0 ${offset * (i ? -22 : 22)}px`;
    });

    if (parasol) {
      const r = parasol.parentElement.getBoundingClientRect();
      const [lo, hi] = narrow.matches ? [-24, 0] : [-60, 140];
      parasol.style.transform = `translate3d(0, ${clamp(-r.top * 0.12, lo, hi)}px, 0)`;
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  // ---- 6. Countdown Timer ----
  const cdStage = $('.km-countdown__stage');
  if (inv.countdown?.target && cdStage) {
    const target = new Date(inv.countdown.target).getTime();
    const cells = Object.fromEntries($$('[data-kmx-cd]', cdStage).map((el) => [el.dataset.kmxCd, el]));
    const arrived = $('.km-countdown__arrived', cdStage);
    const units = $$('.km-countdown__unit', cdStage);
    let timer = null;

    const put = (el, v) => {
      if (!el) return;
      const s = String(v).padStart(2, '0');
      if (el.textContent === s) return;
      el.textContent = s;
      el.classList.remove('kmx-tick');
      void el.offsetWidth;
      el.classList.add('kmx-tick');
    };

    const tick = () => {
      const ms = target - Date.now();
      if (Number.isNaN(target) || ms <= 0) {
        clearInterval(timer);
        units.forEach((u) => { u.hidden = true; });
        if (arrived) arrived.hidden = false;
        return;
      }
      const s = Math.floor(ms / 1000);
      put(cells.days, Math.floor(s / 86400));
      put(cells.hours, Math.floor((s % 86400) / 3600));
      put(cells.minutes, Math.floor((s % 3600) / 60));
      put(cells.seconds, s % 60);
    };

    tick();
    timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => !document.hidden && tick());
  }

  // ---- 7. Footer: Calendar (.ics) & Share ----
  const calBtn = $('[data-kmx="calendar"]');
  const shareBtn = $('[data-kmx="share"]');
  const toast = (msg) => {
    const el = document.createElement('div');
    el.className = 'kmx-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-on'));
    setTimeout(() => {
      el.classList.remove('is-on');
      setTimeout(() => el.remove(), 400);
    }, 2200);
  };

  const dated = eventsList.filter((e) => e.date && e.start);
  if (calBtn && !dated.length) calBtn.hidden = true;

  const pad = (n) => String(n).padStart(2, '0');
  const localStamp = (d) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const fold = (line) => {
    const enc = new TextEncoder();
    const out = [''];
    let bytes = 0;
    for (const ch of line) {
      const n = enc.encode(ch).length;
      if (bytes + n > (out.length > 1 ? 74 : 75)) {
        out.push('');
        bytes = 0;
      }
      out[out.length - 1] += ch;
      bytes += n;
    }
    return out.map((l, i) => (i ? ' ' : '') + l).join('\r\n');
  };
  const buildIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'CALSCALE:GREGORIAN'];
    dated.forEach((e, i) => {
      const [y, m, d] = e.date.split('-').map(Number);
      const [hh, mm] = e.start.split(':').map(Number);
      const start = new Date(y, m - 1, d, hh, mm);
      const end = new Date(start.getTime() + (e.durationMin || 60) * 60000);
      lines.push(
        'BEGIN:VEVENT',
        `UID:kmx-${i}-${localStamp(start)}@invitation`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${localStamp(start)}`,
        `DTEND:${localStamp(end)}`,
        `SUMMARY:${esc(`${e.name} - ${groomName} & ${brideName}`)}`,
        `LOCATION:${esc(e.venue || inv.venue || '')}`,
        `DESCRIPTION:${esc(`${e.note ? e.note + '. ' : ''}${t('icsDirections')}: ${e.mapUrl || inv.mapUrl || ''}`)}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  };

  const buildGoogleCalUrl = (e) => {
    const [y, m, d] = e.date.split('-').map(Number);
    const [hh, mm] = e.start.split(':').map(Number);
    const startUtc = new Date(Date.UTC(y, m - 1, d, hh, mm));
    const endUtc = new Date(startUtc.getTime() + (e.durationMin || 60) * 60000);
    const fmt = (dt) =>
      `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${e.name} - ${groomName} & ${brideName}`,
      dates: `${fmt(startUtc)}/${fmt(endUtc)}`,
      ctz: 'Asia/Kolkata',
      location: e.venue || inv.venue || '',
      details: `${e.note ? e.note + '. ' : ''}${t('icsDirections')}: ${e.mapUrl || inv.mapUrl || ''}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const downloadIcsFallback = () => {
    const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = inv.icsName || 'wedding.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(t('toastCal') || 'Calendar file downloaded');
  };

  const calModal = $('#kmx-cal-modal');
  const calList = $('#kmx-cal-list');
  const closeCalModal = () => {
    if (!calModal || calModal.hidden) return;
    calModal.hidden = true;
    calModal.classList.remove('is-open');
  };
  const openCalModal = () => {
    if (!calModal || !calList) {
      downloadIcsFallback();
      return;
    }
    if (!calList.childElementCount) {
      dated.forEach((e) => {
        const a = document.createElement('a');
        a.className = 'kmx-cal-opt';
        a.href = buildGoogleCalUrl(e);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const title = document.createElement('span');
        title.className = 'kmx-cal-opt__title km-font-label';
        title.textContent = `Google Calendar · ${e.name}`;
        const meta = document.createElement('span');
        meta.className = 'kmx-cal-opt__meta km-font-serif';
        meta.textContent = [e.dateLabel, e.time].filter(Boolean).join(' · ');
        a.append(title, meta);
        calList.appendChild(a);
      });

      const icsA = document.createElement('a');
      icsA.className = 'kmx-cal-opt kmx-cal-opt--ics';
      icsA.href = inv.icsName || 'Varadendra-Megha-wedding.ics';
      const title = document.createElement('span');
      title.className = 'kmx-cal-opt__title km-font-label';
      title.textContent = 'Apple / Outlook Calendar (.ics)';
      const meta = document.createElement('span');
      meta.className = 'kmx-cal-opt__meta km-font-serif';
      meta.textContent = 'Saves all events together';
      icsA.append(title, meta);
      icsA.addEventListener('click', (ev) => {
        if (!inv.icsName) {
          ev.preventDefault();
          downloadIcsFallback();
        }
      });
      calList.appendChild(icsA);
    }
    calModal.hidden = false;
    requestAnimationFrame(() => calModal.classList.add('is-open'));
  };

  if (calModal) {
    calModal.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-cal-close]')) closeCalModal();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') closeCalModal();
    });
  }

  if (calBtn) {
    calBtn.addEventListener('click', openCalModal);
  }

  const shareLink = () => {
    try {
      const u = new URL(inv.shareUrl || location.href);
      u.search = '';
      u.hash = '';
      if (inv.lang && inv.lang !== 'en') u.searchParams.set('lang', inv.lang);
      return u.toString();
    } catch {
      return location.href;
    }
  };

  const buildShareText = () =>
    [
      t('shareGreeting'),
      t('shareNews'),
      t('shareBody'),
      `📅 *${inv.dateRangeShort || ''}*\n📍 *${inv.venue || ''}*`,
      `${t('shareLinkLead')}\n${shareLink()}`,
      t('shareBring'),
      `${t('shareSignoff')}\n*${groomName} & ${brideName}*`,
    ].join('\n\n');

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const data = {
        title: t('shareTitle', { groom: groomName, bride: brideName }),
        text: buildShareText(),
      };
      if (navigator.share) {
        try {
          await navigator.share(data);
        } catch {
          /* cancelled by user */
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(data.text);
        toast(t('toastCopied') || 'Invitation text copied');
      } catch {
        toast(t('toastNoShare') || 'Sharing is not available here');
      }
    });
  }

  // ---- 9. Music Bell ----
  const bell = $('.km-bell');
  let audio = null;
  function setMusic(on) {
    if (!bell) return;
    const musicSrc = inv.media?.music;
    if (!musicSrc) {
      bell.classList.add('kmx-nosound');
      bell.title = t('musicMissing') || 'No music file configured';
      return;
    }
    if (!audio) {
      audio = new Audio(musicSrc);
      audio.loop = true;
      audio.addEventListener('error', () => {
        bell.classList.remove('km-bell--playing');
        bell.classList.add('kmx-nosound');
        bell.setAttribute('aria-pressed', 'false');
        bell.title = t('musicMissing');
      });
    }
    const show = (playing) => {
      bell.classList.toggle('km-bell--playing', playing);
      bell.setAttribute('aria-pressed', String(playing));
      bell.setAttribute('aria-label', t(playing ? 'bellPause' : 'bellPlay'));
    };
    show(on);
    if (on) audio.play().catch(() => show(false));
    else audio.pause();
  }
  if (bell) {
    bell.addEventListener('click', () => {
      if (!inv.media?.music) {
        toast(t('musicMissing') || 'Add a music MP3 in invite.config.js');
        return;
      }
      setMusic(!audio || audio.paused);
    });
  }

  // Pause music when reaching the end of the page
  let atEnd = false;
  addEventListener(
    'scroll',
    () => {
      const end = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      if (end && !atEnd && audio && !audio.paused) setMusic(false);
      atEnd = end;
    },
    { passive: true }
  );
})();
