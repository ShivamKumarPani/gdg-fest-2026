/* ==========================================================================
   GDG FEST — COMMUNITY DEVELOPER FESTIVAL
   MODERN ES6+ APPLICATION SCRIPT (script.js)
   --------------------------------------------------------------------------
   Vanilla JavaScript only. Content comes from data.js (GDG_DATA).
   Frontend demo: nothing is sent to a server. Only "My Fest Day" picks
   are persisted locally in localStorage.
========================================================================== */

(() => {
  "use strict";

  if (typeof GDG_DATA === "undefined") {
    console.error("GDG_DATA not found. Make sure data.js is loaded before script.js.");
    return;
  }

  /* ---------- 0. Setup & Helpers ---------- */
  const D = GDG_DATA;
  const STORAGE_KEY = "gdgfest-my-day";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Reduced motion preference (live-updated)
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = motionQuery.matches;

  const onMotionChange = (e) => {
    reduceMotion = e.matches;
    if (reduceMotion) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
  };
  motionQuery.addEventListener?.("change", onMotionChange);

  let toastTimer = null;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 3200);
  }

  function toMinutes(time) {
    const [hours, mins] = time.split(":").map(Number);
    return hours * 60 + mins;
  }

  /* ---------- 1. Inline SVG Icons ---------- */
  const ICONS = {
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    lifebuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    arrowup: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'
  };

  const icon = (name) =>
    `<svg class="icon-svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;

  const initIcons = (root = document) => {
    $$("[data-icon]", root).forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
    });
  };

  /* ---------- 2. Rendering from Data ---------- */
  const tag = (track, label) =>
    `<span class="tag tag--${track}">${label || D.tracks[track]}</span>`;

  function renderStats() {
    const el = $("#stats");
    if (!el) return;
    el.innerHTML = D.stats
      .map(
        (s) => `
        <div class="card stat reveal">
          <span class="stat__value">${s.value}</span>
          <span class="stat__label">${s.label}</span>
          <span class="tag tag--sample">Sample</span>
        </div>`
      )
      .join("");
  }

  function renderHighlights() {
    const el = $("#highlights-grid");
    if (!el) return;
    el.innerHTML = D.highlights
      .map(
        (h) => `
        <article class="card tile tile--${h.size} card--${h.track} reveal">
          <div>
            <span class="tile__icon">${icon(h.icon)}</span>
            <h3>${h.title}</h3>
            <p>${h.text}</p>
          </div>
          ${tag(h.track)}
        </article>`
      )
      .join("");
  }

  function renderSpeakers() {
    const el = $("#speakers-grid");
    if (!el) return;
    el.innerHTML = D.speakers
      .map(
        (s) => `
        <article class="card speaker card--${s.track} reveal">
          <span class="speaker__avatar" aria-hidden="true">${s.initials}</span>
          <h3>${s.name}</h3>
          <p class="speaker__role">${s.role}</p>
          ${tag(s.track, s.topic)}
          <span class="tag tag--sample">Sample</span>
          <p class="speaker__bio" id="bio-${s.id}">${s.bio}</p>
          <button class="speaker__btn" type="button" aria-expanded="false" aria-controls="bio-${s.id}">Read bio</button>
        </article>`
      )
      .join("");
  }

  function renderWorkshops() {
    const el = $("#workshops-grid");
    if (!el) return;
    el.innerHTML = D.workshops
      .map(
        (w) => `
        <article class="card card--workshops card--lift reveal">
          <div class="session__meta">
            ${tag("workshops")}
            <span class="tag tag--level">${w.level}</span>
          </div>
          <h3>${w.title}</h3>
          <ul class="workshop__list">
            <li><strong>Prerequisites:</strong> ${w.prerequisites}</li>
            <li><strong>Duration:</strong> ${w.duration}</li>
            <li><strong>Seats:</strong> ${w.seats}</li>
          </ul>
          <span class="tag tag--sample">Sample</span>
        </article>`
      )
      .join("");
  }

  function renderHackathon() {
    const infoEl = $("#hackathon-info");
    const timelineEl = $("#timeline");
    const h = D.hackathon;

    if (infoEl) {
      infoEl.innerHTML = `
        <article class="card card--hackathon">
          <h3>Tracks</h3>
          <ul>${h.tracks.map((t) => `<li>${t}</li>`).join("")}</ul>
        </article>
        <article class="card card--hackathon">
          <h3>Rules summary</h3>
          <p>${h.rules}</p>
        </article>
        <article class="card card--hackathon">
          <h3>Team, judging and prizes</h3>
          <p>${h.team}</p>
          <p>${h.judging}</p>
        </article>`;
    }

    if (timelineEl) {
      timelineEl.innerHTML = h.phases
        .map((p, i) => `<li><h3>${i + 1}. ${p.title}</h3><p>${p.text}</p></li>`)
        .join("");
    }
  }

  const PARTNER_MARKS = {
    hex: '<path d="M20 4 34 12v16L20 36 6 28V12z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="4" fill="currentColor"/>',
    ring: '<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="20" r="5" fill="currentColor"/>',
    diamond: '<path d="M20 4 36 20 20 36 4 20z" fill="currentColor"/><path d="M20 13 27 20 20 27 13 20z" fill="var(--bg)"/>',
    bars: '<rect x="6" y="20" width="7" height="14" rx="2" fill="currentColor"/><rect x="16.5" y="10" width="7" height="24" rx="2" fill="currentColor"/><rect x="27" y="15" width="7" height="19" rx="2" fill="currentColor"/>',
    triangle: '<path d="M20 6 35 33H5z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="25" r="3.5" fill="currentColor"/>',
    wave: '<path d="M4 24c5-12 9-12 16 0s11 12 16 0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    squares: '<rect x="5" y="5" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><rect x="15" y="15" width="20" height="20" rx="5" fill="currentColor" opacity="0.85"/>',
    cross: '<path d="M16 6h8v10h10v8H24v10h-8V24H6v-8h10z" fill="currentColor"/>',
    stack: '<rect x="6" y="7" width="28" height="7" rx="3.5" fill="currentColor"/><rect x="6" y="17" width="20" height="7" rx="3.5" fill="currentColor"/><rect x="6" y="27" width="12" height="7" rx="3.5" fill="currentColor"/>'
  };

  function partnerHtml(p) {
    const color = p.color || "blue";
    const logo = p.logo
      ? `<img src="${p.logo}" alt="" width="48" height="48" loading="lazy">`
      : `<svg viewBox="0 0 40 40" width="48" height="48" aria-hidden="true" focusable="false">${PARTNER_MARKS[p.mark] || PARTNER_MARKS.ring}</svg>`;

    const inner = `
      <span class="partner__logo partner__logo--${color}">${logo}</span>
      <span class="partner__text">
        <span class="partner__name">${p.name}</span>
        ${p.sample ? '<span class="tag tag--sample">Sample</span>' : ""}
      </span>`;

    const cls = `partner partner--${color}`;
    if (p.url) {
      return `<a class="${cls}" href="${p.url}" target="_blank" rel="noopener noreferrer" aria-label="${p.name} (opens in a new tab)">${inner}</a>`;
    }
    return `<div class="${cls}">${inner}</div>`;
  }

  function renderSponsors() {
    const el = $("#sponsors");
    if (!el) return;
    el.innerHTML = D.sponsors
      .map(
        (tier) => `
        <div class="sponsors__tier reveal">
          <h3>${tier.tier}</h3>
          <div class="sponsors__row">${tier.partners.map(partnerHtml).join("")}</div>
        </div>`
      )
      .join("");
  }

  function renderFaq() {
    const el = $("#faq-list");
    if (!el) return;
    el.innerHTML = D.faq
      .map(
        (item, i) => `
        <div class="faq__item reveal">
          <h3 class="faq__q">
            <button class="faq__btn" type="button" id="faq-btn-${i}" aria-expanded="false" aria-controls="faq-panel-${i}">
              <span>${item.q}</span>${icon("chevron")}
            </button>
          </h3>
          <div class="faq__panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}">
            <div class="faq__inner"><p>${item.a}</p></div>
          </div>
        </div>`
      )
      .join("");
  }

  /* ---------- 3. Navigation & Scroll-Spy ---------- */
  let menuBtn, menuPanel, navEl;

  const isMenuOpen = () => menuPanel?.classList.contains("is-open") ?? false;

  function setMenu(open) {
    if (!menuPanel || !menuBtn) return;
    menuPanel.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("no-scroll", open);
    if (open) $("a", menuPanel)?.focus();
  }

  function initMenu() {
    navEl = $("#nav");
    menuBtn = $("#menu-btn");
    menuPanel = $("#site-nav");
    if (!menuBtn || !menuPanel) return;

    menuBtn.addEventListener("click", () => {
      const open = !isMenuOpen();
      setMenu(open);
      if (!open) menuBtn.focus();
    });

    menuPanel.addEventListener("click", (e) => {
      if (e.target === menuPanel || e.target.tagName === "UL") {
        setMenu(false);
        menuBtn.focus();
      }
    });

    window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => {
      if (e.matches && isMenuOpen()) setMenu(false);
    });
  }

  function initActiveLink() {
    const links = $$(".nav__link");
    const sections = ["home", "about", "schedule", "speakers", "tracks", "faq", "venue"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!links.length || !sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            const match = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("is-active", match);
            if (match) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- 4. Smooth Scroll & Reveal ---------- */
  function initSmoothScroll() {
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      e.preventDefault();

      if (isMenuOpen()) setMenu(false);
      if (drawerEl?.classList.contains("is-open")) closeDrawer(true);

      const navHeight = navEl?.offsetHeight || 0;
      const top = id === "home" ? 0 : target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });

      history.pushState?.(null, "", `#${id}`);
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  }

  let revealObserver = null;

  function observeReveal(root = document) {
    $$(".reveal", root).forEach((el) => {
      if (reduceMotion || !revealObserver) {
        el.classList.add("is-visible");
        return;
      }
      revealObserver.observe(el);
    });
  }

  function initReveal() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    observeReveal(document);
  }

  /* ---------- 5. Accessible Tabs ---------- */
  function initTabs(tablist, onSelect) {
    if (!tablist) return;
    const tabs = $$('[role="tab"]', tablist);

    const select = (tab, moveFocus) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      if (moveFocus) tab.focus();
      onSelect(tab);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab, false));
      tab.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
  }

  function replayFade(el) {
    if (!el) return;
    el.classList.remove("fade-in");
    void el.offsetWidth;
    el.classList.add("fade-in");
  }

  function initTrackTabs() {
    const panels = { workshops: $("#panel-workshops"), hackathon: $("#panel-hackathon") };
    initTabs($("#tracks-tabs"), (tab) => {
      const key = tab.id.replace("tab-", "");
      Object.entries(panels).forEach(([k, panel]) => {
        if (panel) panel.hidden = k !== key;
      });
      replayFade(panels[key]);
    });
  }

  /* ---------- 6. Schedule & Track Filters ---------- */
  const scheduleState = { day: D.days[0].id, filter: "all" };
  const FILTERS = [
    { id: "all", label: "All" },
    { id: "talks", label: "Talks" },
    { id: "workshops", label: "Workshops" },
    { id: "hackathon", label: "Hackathon" }
  ];

  const dayLabel = (dayId) => D.days.find((d) => d.id === dayId)?.label || "";

  function sessionHtml(s) {
    return `
      <article class="session reveal" data-id="${s.id}">
        <div class="session__time"><span>${s.start} – ${s.end}</span></div>
        <div class="card session__card card--${s.track}">
          <div class="session__meta">
            ${tag(s.track)}
            <span class="tag tag--level">${s.level}</span>
            <span class="tag tag--clash" data-clash hidden>Clash</span>
            <span class="tag tag--sample">Sample</span>
          </div>
          <h3>${s.title}</h3>
          <p class="session__info">${icon("clock")}<span>${s.duration}</span></p>
          <button class="btn btn--secondary btn--sm" type="button" data-add="${s.id}" aria-pressed="false">Add to my day</button>
        </div>
      </article>`;
  }

  function renderSchedule(announce) {
    const panel = $("#schedule-panel");
    if (!panel) return;

    const list = D.sessions.filter(
      (s) => s.day === scheduleState.day && (scheduleState.filter === "all" || s.track === scheduleState.filter)
    );

    panel.setAttribute("aria-labelledby", `tab-${scheduleState.day}`);
    panel.innerHTML = list.length
      ? list.map(sessionHtml).join("")
      : '<p class="empty">No sessions match this filter. Try another track.</p>';

    observeReveal(panel);
    updatePlannerUI();

    if (announce) {
      const live = $("#schedule-live");
      if (live) live.textContent = `${list.length} ${list.length === 1 ? "session" : "sessions"} shown`;
    }
  }

  function initSchedule() {
    const dayTabs = $("#day-tabs");
    const filterChips = $("#filter-chips");
    if (!dayTabs || !filterChips) return;

    dayTabs.innerHTML = D.days
      .map(
        (d, i) => `
        <button class="tab" type="button" role="tab" id="tab-${d.id}" aria-selected="${i === 0}" aria-controls="schedule-panel" tabindex="${i === 0 ? 0 : -1}" data-day="${d.id}">
          ${d.label}
        </button>`
      )
      .join("");

    filterChips.innerHTML = FILTERS.map(
      (f) =>
        `<button class="chip-btn" type="button" data-filter="${f.id}" aria-pressed="${f.id === "all"}">${f.label}</button>`
    ).join("");

    initTabs(dayTabs, (tab) => {
      scheduleState.day = tab.dataset.day;
      renderSchedule(true);
      replayFade($("#schedule-panel"));
    });

    filterChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-filter]");
      if (!chip) return;
      scheduleState.filter = chip.dataset.filter;
      $$("[data-filter]").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      renderSchedule(true);
    });

    $("#schedule-panel")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (btn) togglePick(btn.dataset.add);
    });

    renderSchedule(false);
  }

  /* ---------- 7. My Fest Day Planner & Drawer ---------- */
  function loadPicks() {
    const valid = new Set(D.sessions.map((s) => s.id));
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return new Set(saved.filter((id) => valid.has(id)));
    } catch {
      return new Set();
    }
  }

  const picks = loadPicks();
  let lastFocus = null;
  let drawerEl, backdropEl, dayBtn;
  let closeDrawerTimer = null;

  const savePicks = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(picks)));
    } catch {
      /* storage unavailable */
    }
  };

  const sessionById = (id) => D.sessions.find((s) => s.id === id);

  function sortedPicks() {
    return Array.from(picks)
      .map(sessionById)
      .filter(Boolean)
      .sort((a, b) => {
        if (a.day !== b.day) return a.day < b.day ? -1 : 1;
        return toMinutes(a.start) - toMinutes(b.start);
      });
  }

  function findClashes() {
    const items = sortedPicks();
    const clashes = new Set();
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        if (a.day === b.day && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end)) {
          clashes.add(a.id);
          clashes.add(b.id);
        }
      }
    }
    return clashes;
  }

  function togglePick(id) {
    if (picks.has(id)) picks.delete(id);
    else picks.add(id);
    savePicks();
    updatePlannerUI();
  }

  function updatePlannerUI() {
    const clashes = findClashes();

    $$("[data-add]").forEach((btn) => {
      const on = picks.has(btn.dataset.add);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "Added" : "Add to my day";
      btn.classList.toggle("is-added", on);
    });

    $$(".session").forEach((card) => {
      const flag = $("[data-clash]", card);
      if (flag) flag.hidden = !clashes.has(card.dataset.id);
    });

    const count = picks.size;
    const badge = $("#myday-count");
    if (badge) {
      badge.textContent = count;
      badge.setAttribute("aria-label", `${count} ${count === 1 ? "session" : "sessions"}`);
    }

    renderDrawer(clashes);
    updatePass();
  }

  function renderDrawer(clashes) {
    const items = sortedPicks();
    const emptyEl = $("#drawer-empty");
    const clashEl = $("#drawer-clash");
    const listEl = $("#drawer-list");

    if (emptyEl) emptyEl.hidden = items.length > 0;
    if (clashEl) clashEl.hidden = clashes.size === 0;
    if (!listEl) return;

    listEl.innerHTML = items
      .map(
        (s) => `
        <li class="mini">
          <div>
            <p class="mini__time">${dayLabel(s.day)} · ${s.start} – ${s.end}</p>
            <p class="mini__title">${s.title}</p>
            ${clashes.has(s.id) ? '<span class="tag tag--clash">Clash</span>' : tag(s.track)}
          </div>
          <button class="icon-btn" type="button" data-remove="${s.id}" aria-label="Remove ${s.title} from my day">${icon("x")}</button>
        </li>`
      )
      .join("");
  }

  function openDrawer() {
    if (!drawerEl || !backdropEl) return;
    clearTimeout(closeDrawerTimer);
    lastFocus = document.activeElement;

    drawerEl.hidden = false;
    backdropEl.hidden = false;
    document.body.classList.add("no-scroll");

    // Allow display change before triggering CSS transition
    requestAnimationFrame(() => {
      drawerEl.classList.add("is-open");
      backdropEl.classList.add("is-open");
      $("#drawer-close")?.focus();
    });
  }

  function closeDrawer(skipFocus = false) {
    if (!drawerEl || !backdropEl) return;
    drawerEl.classList.remove("is-open");
    backdropEl.classList.remove("is-open");
    document.body.classList.remove("no-scroll");

    const finishClose = () => {
      drawerEl.hidden = true;
      backdropEl.hidden = true;
    };

    if (reduceMotion) {
      finishClose();
    } else {
      closeDrawerTimer = setTimeout(finishClose, 360);
    }

    if (!skipFocus) (lastFocus || dayBtn)?.focus();
  }

  function initPlanner() {
    drawerEl = $("#drawer");
    backdropEl = $("#backdrop");
    dayBtn = $("#myday-btn");
    if (!drawerEl || !backdropEl || !dayBtn) return;

    dayBtn.addEventListener("click", openDrawer);
    $("#drawer-close")?.addEventListener("click", () => closeDrawer());
    backdropEl.addEventListener("click", () => closeDrawer());

    $("#drawer-list")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove]");
      if (!btn) return;
      togglePick(btn.dataset.remove);
      ($("#drawer-list [data-remove]") || $("#drawer-empty-link"))?.focus();
    });

    // Focus trap inside drawer
    drawerEl.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const focusable = $$("a[href], button:not([disabled])", drawerEl);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- 8. Registration Form & Live Pass ---------- */
  let form;
  let submitting = false;
  let forceError = false;
  const FIELD_KEYS = ["name", "email", "org", "role", "interests", "consent"];

  const fieldEl = (key) => {
    const map = {
      name: "#f-name",
      email: "#f-email",
      org: "#f-org",
      role: "#f-role",
      interests: "#fs-interests",
      consent: "#f-consent"
    };
    return $(map[key]);
  };

  const firstFocusTarget = (key) =>
    key === "interests" ? $('input[name="interests"]', form) : fieldEl(key);

  function errorFor(key) {
    switch (key) {
      case "name":
        return $("#f-name").value.trim().length >= 2
          ? ""
          : "Please enter your full name (at least 2 characters).";
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($("#f-email").value.trim())
          ? ""
          : "Please enter a valid email address.";
      case "org":
        return $("#f-org").value.trim() ? "" : "Please enter your college or organization.";
      case "role":
        return $("#f-role").value ? "" : "Please choose a role.";
      case "interests":
        return $$('input[name="interests"]:checked', form).length ? "" : "Choose at least one interest.";
      case "consent":
        return $("#f-consent").checked ? "" : "Please tick the box to continue.";
      default:
        return "";
    }
  }

  function validateField(key) {
    const message = errorFor(key);
    const el = fieldEl(key);
    const errEl = $(`#err-${key}`);
    if (errEl) errEl.textContent = message;
    if (el) {
      if (message) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }
    return message === "";
  }

  function validateAll() {
    let firstBad = null;
    FIELD_KEYS.forEach((key) => {
      if (!validateField(key) && !firstBad) firstBad = firstFocusTarget(key);
    });
    return firstBad;
  }

  function keyFromTarget(el) {
    const idMap = {
      "f-name": "name",
      "f-email": "email",
      "f-org": "org",
      "f-role": "role",
      "f-consent": "consent"
    };
    return idMap[el.id] || (el.name === "interests" ? "interests" : null);
  }

  function updatePass() {
    const nameInput = $("#f-name");
    const roleInput = $("#f-role");
    const list = $("#pass-list");
    if (!nameInput || !roleInput || !list) return;

    const name = nameInput.value.trim();
    const role = roleInput.value;
    const items = sortedPicks();

    $("#pass-name").textContent = name || "Your name";
    $("#pass-role").textContent = role ? `Role: ${role}` : "Role: not selected";
    $("#pass-count").textContent = items.length;

    list.textContent = "";
    if (!items.length) {
      const empty = document.createElement("li");
      empty.className = "muted";
      empty.textContent = "No sessions added yet.";
      list.appendChild(empty);
      return;
    }

    items.slice(0, 3).forEach((s) => {
      const li = document.createElement("li");
      li.textContent = `${s.start} · ${s.title}`;
      list.appendChild(li);
    });

    if (items.length > 3) {
      const more = document.createElement("li");
      more.className = "muted";
      more.textContent = `+${items.length - 3} more`;
      list.appendChild(more);
    }
  }

  function setLoading(loading) {
    const btn = $("#submit-btn");
    if (!btn) return;
    btn.disabled = loading;
    btn.classList.toggle("is-loading", loading);
    $(".btn__label", btn).textContent = loading ? "Submitting" : "Submit registration";
  }

  function sendRegistration() {
    submitting = true;
    $("#form-error").hidden = true;
    setLoading(true);

    setTimeout(() => {
      submitting = false;
      setLoading(false);
      if (forceError) {
        forceError = false;
        $("#form-error").hidden = false;
        $("#retry-btn")?.focus();
      } else {
        showSuccess();
      }
    }, 1000);
  }

  function showSuccess() {
    const name = $("#f-name").value.trim();
    $("#success-text").textContent = `Thanks, ${name}. This was a demo registration, so nothing was sent or stored.`;
    form.hidden = true;
    $("#form-success").hidden = false;
    $("#pass").classList.add("is-issued");
    $("#pass-status").hidden = false;
    $("#form-success").focus();
  }

  function summaryText() {
    const sessions =
      sortedPicks()
        .map((s) => `${dayLabel(s.day)} ${s.start} ${s.title}`)
        .join("; ") || "none yet";

    return [
      "GDG Fest (demo pass, sample content)",
      `Name: ${$("#f-name").value.trim()}`,
      `Role: ${$("#f-role").value}`,
      `Sessions: ${sessions}`,
      "Note: This is a demo. Nothing was registered."
    ].join("\n");
  }

  async function copySummary() {
    const text = summaryText();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        toast("Summary copied.");
        return;
      }
    } catch {
      /* fall through to legacy fallback */
    }

    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;opacity:0;";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand?.("copy");
    document.body.removeChild(area);
    toast(ok ? "Summary copied." : "Could not copy. Select the pass text instead.");
  }

  function resetForm() {
    form.reset();
    FIELD_KEYS.forEach((key) => {
      const errEl = $(`#err-${key}`);
      if (errEl) errEl.textContent = "";
      fieldEl(key)?.removeAttribute("aria-invalid");
    });
    form.hidden = false;
    $("#form-success").hidden = true;
    $("#form-error").hidden = true;
    $("#pass").classList.remove("is-issued");
    $("#pass-status").hidden = true;
    updatePass();
    $("#f-name")?.focus();
  }

  function initForm() {
    form = $("#reg-form");
    if (!form) return;

    form.addEventListener("focusout", (e) => {
      const key = keyFromTarget(e.target);
      if (key && key !== "interests" && key !== "consent") validateField(key);
    });

    form.addEventListener("change", (e) => {
      const key = keyFromTarget(e.target);
      if (key) validateField(key);
      updatePass();
    });

    form.addEventListener("input", (e) => {
      const key = keyFromTarget(e.target);
      if (key && e.target.getAttribute("aria-invalid") === "true") validateField(key);
      updatePass();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (submitting) return;
      const firstBad = validateAll();
      if (firstBad) {
        firstBad.focus();
        return;
      }
      sendRegistration();
    });

    $("#retry-btn")?.addEventListener("click", () => {
      if (!submitting) sendRegistration();
    });
    $("#print-btn")?.addEventListener("click", () => window.print());
    $("#copy-btn")?.addEventListener("click", copySummary);
    $("#again-btn")?.addEventListener("click", resetForm);

    $("#demo-error-link")?.addEventListener("click", () => {
      forceError = true;
      toast("Demo: the next submit will show the error state.");
    });

    updatePass();
  }

  /* ---------- 9. FAQ, Speakers, Scroll Effects & Countdown ---------- */
  function initFaq() {
    $("#faq-list")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq__btn");
      if (!btn) return;
      const willOpen = btn.getAttribute("aria-expanded") !== "true";

      $$(".faq__btn").forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        document.getElementById(b.getAttribute("aria-controls"))?.classList.remove("is-open");
      });

      if (willOpen) {
        btn.setAttribute("aria-expanded", "true");
        document.getElementById(btn.getAttribute("aria-controls"))?.classList.add("is-open");
      }
    });
  }

  function initSpeakers() {
    $("#speakers-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".speaker__btn");
      if (!btn) return;
      const card = btn.closest(".speaker");
      const willOpen = !card.classList.contains("is-open");

      $$(".speaker.is-open").forEach((c) => {
        c.classList.remove("is-open");
        const b = $(".speaker__btn", c);
        if (b) {
          b.setAttribute("aria-expanded", "false");
          b.textContent = "Read bio";
        }
      });

      if (willOpen) {
        card.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        btn.textContent = "Hide bio";
      }
    });
  }

  function initScrollEffects() {
    const backTop = $("#backtop");
    const progressBar = $("#scroll-progress");
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.round((y / docHeight) * 100)) : 0;

      navEl?.classList.toggle("is-scrolled", y > 8);
      backTop?.classList.toggle("is-visible", y > 600);

      if (progressBar) {
        progressBar.style.width = `${progress}%`;
        progressBar.setAttribute("aria-valuenow", String(progress));
      }

      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    backTop?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      $("#home")?.setAttribute("tabindex", "-1");
      $("#home")?.focus({ preventScroll: true });
    });

    update();
  }

  function initCountdown() {
    const chip = $("#chip-date");
    if (!chip || typeof EVENT_DATE === "undefined" || !EVENT_DATE) return;

    const target = new Date(EVENT_DATE).getTime();
    if (Number.isNaN(target)) return;

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        chip.textContent = "The festival has ended";
        return false;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor(diff / 3600000) % 24;
      const m = Math.floor(diff / 60000) % 60;
      const s = Math.floor(diff / 1000) % 60;
      chip.textContent = `Starts in ${d}d ${h}h ${m}m ${s}s`;
      return true;
    };

    if (tick()) {
      const timer = setInterval(() => {
        if (!tick()) clearInterval(timer);
      }, 1000);
    }
  }

  /* ---------- 10. Start-up ---------- */
  function init() {
    renderStats();
    renderHighlights();
    renderSpeakers();
    renderWorkshops();
    renderHackathon();
    renderSponsors();
    renderFaq();
    initIcons(document);

    initMenu();
    initSmoothScroll();
    initReveal();
    initActiveLink();
    initTrackTabs();
    initSchedule();
    initPlanner();
    initForm();
    initFaq();
    initSpeakers();
    initScrollEffects();
    initCountdown();

    updatePlannerUI();

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (drawerEl?.classList.contains("is-open")) closeDrawer();
      else if (isMenuOpen()) {
        setMenu(false);
        menuBtn?.focus();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
