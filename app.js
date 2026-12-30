"use strict";
// Web reconstruction of Dozpi screens in the app's own 375 × 812 pt coordinate system.
// Copy, component sizes, sheet behaviour and status rules follow the iOS sources; nothing is stored or sent.
(() => {
  const $ = (root, sel) => root.querySelector(sel);
  const $$ = (root, sel) => Array.from(root.querySelectorAll(sel));
  const html = markup => { const t = document.createElement("template"); t.innerHTML = markup.trim(); return t.content.firstElementChild; };
  const ic = (name, cls = "") => `<i class="ic ${cls}" style="--ic:url(assets/ui/${name}.svg)"></i>`;
  const svg = (name, w, h, cls = "") => `<img class="${cls}" src="assets/ui/${name}.svg" width="${w}" height="${h}" alt="">`;

  const status = tone => `<div class="status ${tone}"><span class="clock">5:13</span><span class="status-icons">${svg("figma-signal", 17.3, 11.5)}${svg("figma-wifi", 16.3, 11.4)}<span class="battery"></span></span></div>`;

  /* ───────────────────────── Home and Medication Details ───────────────────────── */
  // One persistent green surface, as in the app (PanelHost.swift, SharedCard.swift): the Home header travels up,
  // the details arrive attached to the moving bottom edge, and the next-dose card becomes the details card.
  const H0 = 399, HT = 630; // collapsed Home header and Medication Details heights
  const week = [["S", 21, "y"], ["S", 22, "g"], ["M", 23, "y"], ["T", 24, "g"], ["W", 25, "g"], ["T", 26, "g"], ["F", 27, "g"]];
  const home = () => `
  <div class="screen home">
    <div class="home-light">
      <div class="section-head"><h4>Active treatments</h4><span>See all</span></div>
      <div class="treatment">
        <div class="day-box"><b>3</b><small>DAY</small></div>
        <div class="treatment-text"><strong>Cold &amp; Flu</strong><small>Last temperature: <b class="bad">37.8°C</b></small><small>Next check: <b>18:00</b></small></div>
        ${svg("figma-chevron-card", 24, 24, "treatment-go")}
        <div class="dots"></div>
        <div class="add-record">${ic("ic-plus-20")}Add new record</div>
      </div>
      <div class="section-head meds"><h4>My medications</h4><span>See all</span></div>
      <div class="med-row">${svg("figma-asterisk", 24, 24)}<strong>5 active medications</strong>${svg("figma-chevron-card", 24, 24)}</div>
      <div class="home-footer"><div class="btn btn-accent btn-tall">Add new</div></div>
    </div>
    <div class="home-green">
      <div class="home-head">
        <div class="home-date">Tuesday, Nov 24</div>
        <h3 class="home-title"><span class="count"><em>4</em> of 5 doses</span><br>remaining</h3>
        ${svg("figma-bell", 24, 24, "home-bell")}${svg("figma-settings", 24, 24, "home-settings")}
        <div class="day-bar"><i></i><b class="on" style="left:32.5px"></b><b class="on" style="left:63.3px"></b><b class="now" style="left:155.7px"></b><b style="left:217.3px"></b><b style="left:248.1px"></b></div>
      </div>
      ${detailsPanel()}
      <div class="shared-card">
        <strong>Vitamin D3</strong>
        <small class="from"><span>1 capsule</span><span class="sep">•</span><b>08:00</b><span class="sep">•</span><b>In 2 hours</b></small>
        <small class="into">1000 IU<span class="sep">•</span>1 capsule<span class="sep">•</span><b>3 times daily</b></small>
        <span class="next-go">${svg("figma-chevron-lime", 24, 24)}</span>
        <span class="tag person">Me</span>
      </div>
      <div class="btn btn-contrast surface-button">Show timeline</div>
    </div>
    ${status("on-dark")}
  </div>`;
  const detailsPanel = () => `
      <div class="details">
        <div class="details-actions"><div class="btn btn-contrast">Pause</div><div class="btn btn-danger">End</div><div class="btn btn-contrast">Edit</div></div>
        <div class="details-title">Dose history<span>Nov 2026<i class="ic" style="--ic:url(assets/imgDropdown.svg)"></i></span></div>
        <div class="details-week">${week.map(([w, n, dot], i) => `<div class="day-cell ${n === 24 ? "selected" : ""}" style="left:${-33 + i * 64}px"><small>${w}</small><b>${n}</b><i class="${dot}"></i></div>`).join("")}</div>
        <div class="details-rows">${[["08:00", "In 2 hours"], ["14:00", "In 8 hours"], ["21:00", "In 15 hours"]].map(([time, label]) => `<div class="details-row"><span>${time}</span>${tag("upcoming", label)}<span class="check disabled"></span></div>`).join("")}</div>
      </div>`;

  // p is the only state: every position is derived from it, so the sheet follows the scroll in both directions.
  // The details hang below the travelling card and the surface edge uncovers them: at any resting point
  // nothing is cut through or half-covered.
  function setSheet(screen, p) {
    const h = H0 + (HT - H0) * p, mix = (from, to) => from + (to - from) * p;
    const clamp = value => Math.max(0, Math.min(1, value));
    const head = $(screen, ".home-head"), details = $(screen, ".details"), card = $(screen, ".shared-card");
    const cardTop = mix(235, 75), offset = cardTop - 75;
    $(screen, ".home-green").style.height = h + "px";
    head.style.transform = `translateY(${-60 * p}px)`;
    head.style.opacity = clamp(1 - p / .4);
    details.style.transform = `translateY(${offset}px)`;
    details.style.opacity = clamp((p - .2) / .45);
    details.style.clipPath = `inset(0 0 ${Math.max(0, HT - (h - 72 - offset))}px 0)`;
    Object.assign(card.style, {top: cardTop + "px", height: mix(77, 81) + "px"});
    $(card, "strong").style.fontSize = mix(20, 24) + "px";
    const fade = (sel, value) => { $(card, sel).style.opacity = clamp(value); };
    fade(".from", 1 - p / .45);
    fade(".into", (p - .55) / .45);
    fade(".next-go", 1 - p / .35);
    fade(".tag", (p - .5) / .5);
    $(screen, ".surface-button").textContent = p > .02 ? "Close" : "Show timeline";
    $(screen, ".home-light").style.filter = `brightness(${1 - .4 * p})`;
  }
  const hero = $(document, "[data-scroll-sheet]"), stage = hero.parentElement;
  const heroScreen = $(hero, ".phone-screen");
  const heroPills = $$(hero.closest("section"), ".pills-back, .pills-front");
  heroScreen.innerHTML = home();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let sheetFrame = 0;
  // The phone is pinned (CSS sticky) while the page scrolls through its stage; that distance lowers the shade.
  function followScroll() {
    sheetFrame = 0;
    const pinTop = parseFloat(getComputedStyle(hero).top) || 0;
    const travel = stage.offsetHeight - hero.offsetHeight;
    const done = travel > 0 ? (pinTop - stage.getBoundingClientRect().top) / (travel * .82) : 0;
    const held = Math.max(0, Math.min(travel, pinTop - stage.getBoundingClientRect().top));
    for (const layer of heroPills) layer.style.translate = `0 ${held.toFixed(1)}px`;
    setSheet(heroScreen, still.matches ? 0 : Math.max(0, Math.min(1, done)));
  }
  const requestSheet = () => { sheetFrame ||= requestAnimationFrame(followScroll); };
  addEventListener("scroll", requestSheet, {passive: true});
  addEventListener("resize", requestSheet, {passive: true});
  addEventListener("load", requestSheet);
  still.addEventListener("change", requestSheet);
  followScroll();

  // Every element already has its place; it only fades up into it, so nothing is cropped or shifts.
  const show = (demo, el, ms = 420) => demo.to(el, {opacity: "1", translate: "0px 0px"}, DZ.out(ms)).finished;
  const hide = (demo, el, ms = 260) => demo.to(el, {opacity: "0"}, DZ.out(ms)).finished;
  async function cascade(demo, els, gap = 320) {
    for (const el of els) { show(demo, el); await demo.wait(gap); }
  }

  /* ───────── Feature: add medications ───────── */
  const page = (question, content) => `<div class="page"><div class="bubble ask rise">${question}</div>${content}</div>`;
  const step = (choices, reply) => `<div class="slot"><div class="choices">${choices}</div><div class="bubble reply rise">${reply}</div></div>`;
  function buildChatCard(demo) {
    $(demo.node, ".card-screen").innerHTML = `<div class="mini-chat">
      ${page("What would you like to add?", step(`<span class="pill-choice on rise">Medication</span><span class="pill-choice rise">Treatment</span>`, "Add medication"))}
      ${page("Scan the package or enter medication details manually", step(`<span class="btn btn-accent rise">Scan package</span><span class="btn btn-white rise">Enter manually</span>`, "Enter manually"))}
      ${page("Please check the information before continuing", `<div class="field rise"><span class="value placeholder">Medication name</span></div><div class="field rise"><span class="value placeholder">Strength (e.g. 1000 IU)</span></div>`)}
    </div>`;
  }
  async function chatCardScript(demo) {
    const pages = $$(demo.node, ".page");
    for (const current of pages) {
      await demo.wait(350);
      const choices = $(current, ".choices");
      if (choices) {
        await cascade(demo, [$(current, ".ask"), ...choices.children], 420);
        await demo.wait(1100);
        await hide(demo, choices);
        await show(demo, $(current, ".reply"));
        await demo.wait(900);
      } else {
        await cascade(demo, current.children, 420);
        await demo.wait(1700);
      }
      await hide(demo, current, 320);
    }
    buildChatCard(demo);
  }

  /* ───────── Feature: reminders stack up like on the Lock Screen ───────── */
  const notes = [["Vitamin D3", "1 capsule • Me • 08:00"], ["Vitamin B12", "1 capsule • Anna • 08:00"], ["Magnesium", "1 tablet • Me • 08:00"]];
  function buildReminder(demo) {
    $(demo.node, ".card-screen").innerHTML = notes.map(([name, body]) =>
      `<div class="push"><img src="assets/ui/app-icon.png" width="34" height="34" alt=""><div><div class="push-top"><strong>${name}</strong><small>now</small></div><div class="push-body">${body}</div></div></div>`).join("") +
      `<div class="push-actions"><div class="rise">Taken</div><div class="rise">Skip</div><div class="rise">Remind in 10 min</div></div>`;
  }
  // depth 0 is the front of the stack; deeper ones peek out below it.
  const stacked = depth => ({transform: `translateY(${78 + depth * 11}px) scale(${1 - depth * .065})`, opacity: String(1 - depth * .22)});
  async function reminderScript(demo) {
    const screen = $(demo.node, ".card-screen");
    const pushes = $$(screen, ".push"), actions = $(screen, ".push-actions");
    const move = (el, style, timing = DZ.spring(.45, .16)) => demo.to(el, style, timing).finished;
    await demo.wait(500);
    // Newest on top: Magnesium arrives first, Vitamin D3 last.
    const arriving = [...pushes].reverse();
    for (let i = 0; i < arriving.length; i++) {
      arriving.slice(0, i).forEach((el, n) => { move(el, stacked(i - n)); el.classList.add("behind"); });
      move(arriving[i], stacked(0));
      await demo.wait(750);
    }
    await demo.wait(900);
    pushes.forEach((el, i) => { el.classList.remove("behind"); move(el, {transform: `translateY(${20 + i * 64}px) scale(1)`, opacity: "1"}); });
    await demo.wait(2200);
    // The first reminder opens into the app's three actions.
    pushes.slice(1).forEach(el => hide(demo, el));
    await move(pushes[0], {transform: "translateY(28px) scale(1)"});
    show(demo, actions);
    await cascade(demo, actions.children, 140);
    await demo.wait(2000);
    hide(demo, actions, 340);
    await hide(demo, pushes[0], 340);
    buildReminder(demo);
    await demo.wait(300);
  }

  /* ───────── Feature: dose history of one medication — three dates, the rows stay where they are ───────── */
  function tag(kind, text) { return `<span class="tag ${kind}">${text}</span>`; }
  const box = kind => kind === "taken" ? `<span class="check taken">${ic("ic-check")}</span>`
    : kind === "skipped" ? `<span class="check skipped">${ic("ic-cancel")}</span>` : `<span class="check disabled"></span>`;
  const dates = ["Mon, Nov 23", "Tue, Nov 24", "Wed, Nov 25"];
  const times = ["08:00", "14:00", "21:00"];
  // Today (the 24th) it is 08:00: that dose is inside its 20-minute window, later ones are upcoming.
  const states = [
    [["taken", "Taken"], ["skipped", "Not taken"], ["missed", "Overdue"]],
    [["active", "Now"], ["upcoming", "In 6 hours"], ["upcoming", "In 13 hours"]],
    [["upcoming", "Upcoming"], ["upcoming", "Upcoming"], ["upcoming", "Upcoming"]]
  ];
  function buildHistory(demo) {
    const layers = make => states.map((day, d) => `<span class="v${d === 1 ? " on" : ""}" data-day="${d}">${make(day)}</span>`).join("");
    $(demo.node, ".card-screen").innerHTML = `<div class="history">
      <div class="dates"><i></i>${dates.map((date, d) => `<span${d === 1 ? ' class="on"' : ""}>${date}</span>`).join("")}</div>
      <div class="history-rows">${times.map((time, row) => `<div class="dose"><span class="dose-time">${time}</span><span class="layers">${layers(day => tag(...day[row]))}</span><span class="layers end">${layers(day => day[row][0] === "active" ? `<span class="check open"></span>` : box(day[row][0]))}</span></div>`).join("")}</div>
    </div>`;
  }
  async function historyScript(demo) {
    const screen = $(demo.node, ".card-screen");
    const indicator = $(screen, ".dates i"), labels = $$(screen, ".dates span");
    for (const day of [0, 1, 2, 1]) {
      await demo.wait(2000);
      labels.forEach((label, d) => label.classList.toggle("on", d === day));
      demo.to(indicator, {transform: `translateX(${(day - 1) * 100}%)`}, DZ.spring(.4, .08));
      for (const v of $$(screen, ".v")) demo.to(v, {opacity: +v.dataset.day === day ? "1" : "0"}, DZ.inOut(340));
    }
  }

  /* ───────── Last phone: the Today timeline moves past "now" and doses are marked ───────── */
  const nav = (title, right) => `<div class="nav">${ic("ic-back", "nav-back")}<span>${title}</span>${ic(right, "nav-right")}</div>`;
  const meta = (person, time, dose) => `<b>${person}</b><span class="sep">•</span><b>${time}</b><span class="sep">•</span>${dose}`;
  // [hour heading, doses: time, name, person, amount, outcome]
  const plan = [
    ["6:00", [["06:00", "Vitamin D3", "Me", "3 Drops", "taken"], ["06:30", "Vitamin B12", "Anna", "1 capsule", "skipped"]]],
    ["10:00", [["10:00", "Vitamin D3", "Me", "3 Drops", "taken"], ["10:30", "Magnesium", "Me", "1 tablet", "taken"]]],
    ["14:00", [["14:00", "Vitamin D3", "Me", "3 Drops", "taken"], ["14:30", "Vitamin B12", "Anna", "1 capsule", "skipped"]]],
    ["19:00", [["19:00", "Vitamin D3", "Me", "3 Drops", "taken"], ["19:05", "Vitamin B12", "Anna", "1 capsule", "taken"]]],
    ["21:00", [["21:00", "Vitamin D3", "Me", "3 Drops", "taken"], ["22:00", "Magnesium", "Me", "1 tablet", "taken"]]]
  ];
  const PAST = 2, FIRST_NOW = 8 * 60;
  // In the track's own coordinates: where the line starts, how low it may sit before the screen follows,
  // and how far the screen can follow (day height + room for the button − visible height).
  const LINE_START = 176, LINE_LOW = 440, DAY_END = 5 * 197, MAX_SCROLL = DAY_END + 100 - 649;
  const minutes = time => +time.slice(0, 2) * 60 + +time.slice(3);
  const until = gap => gap < 60 ? `In ${gap} min` : `In ${Math.round(gap / 60)} hour${Math.round(gap / 60) > 1 ? "s" : ""}`;
  const statusText = {taken: "Taken", skipped: "Not taken"};
  const todayRow = ([time, name, person, amount, outcome], index, top) => {
    const past = index < PAST;
    return `<div class="t-row ${past ? outcome : "upcoming"}" style="top:${top}px" data-at="${minutes(time)}">${tag(past ? outcome : "upcoming", past ? statusText[outcome] : until(minutes(time) - FIRST_NOW))}<strong>${name}</strong><small>${meta(person, time, amount)}</small>${past ? box(outcome) : `<span class="check disabled"></span>`}</div>`;
  };
  const timelineScreen = () => {
    let y = 0, index = 0;
    const items = plan.map(([hour, doses]) => {
      const head = `<div class="t-hour" style="top:${y}px">${hour}</div>`;
      y += 40;
      const rows = doses.map(dose => { const row = todayRow(dose, index++, y); y += 70; return row; }).join("");
      y += 17;
      return head + rows;
    }).join("");
    return `
    <div class="screen timeline">
      ${status("on-light")}${nav("Timeline", "ic-filters")}
      <div class="segmented"><i></i><span class="on">Today</span><span>Medications</span><span>Treatments</span></div>
      <div class="tl-view"><div class="tl-track">${items}<div class="now-line" style="transform:translateY(${LINE_START}px)"></div></div></div>
      <div class="fab">${ic("ic-add")}</div>
    </div>`;
  };
  function buildRecovery(demo) { $(demo.node, ".phone-screen").innerHTML = timelineScreen(); }
  function setTag(demo, row, kind, text) {
    const el = $(row, ".tag");
    el.className = "tag " + kind;
    el.textContent = text;
    demo.anim(el, [{opacity: 0}, {opacity: 1}], DZ.out(360));
  }
  async function recoveryScript(demo) {
    const screen = $(demo.node, ".phone-screen");
    const track = $(screen, ".tl-track"), line = $(screen, ".now-line"), clock = $(screen, ".clock");
    const rows = $$(track, ".t-row");
    const setClock = at => { clock.textContent = `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`; };
    setClock(FIRST_NOW);
    await demo.wait(1600);
    const outcomes = plan.flatMap(([, doses]) => doses.map(dose => dose[4]));
    for (let i = PAST; i < rows.length; i++) {
      const row = rows[i], at = +row.dataset.at;
      // The line travels down to just below the dose.
      const lineY = parseFloat(row.style.top) + 62;
      const scroll = Math.max(0, Math.min(MAX_SCROLL, lineY - LINE_LOW));
      demo.to(track, {transform: `translateY(${-scroll}px)`}, DZ.cine(1200));
      await demo.to(line, {transform: `translateY(${lineY}px)`}, DZ.cine(1200)).finished;
      setClock(at);
      for (const later of rows.slice(i + 1)) $(later, ".tag").textContent = until(+later.dataset.at - at);
      setTag(demo, row, "now", "Now");
      await demo.wait(650);
      row.className = "t-row " + outcomes[i];
      setTag(demo, row, outcomes[i], statusText[outcomes[i]]);
      $(row, ".check").outerHTML = box(outcomes[i]);
      demo.anim($(row, ".check"), [{opacity: 0}, {opacity: 1}], DZ.out(360));
      await demo.wait(800);
    }
    await demo.wait(1200);
    // Loop: the day fades out and returns to the morning.
    const view = $(screen, ".tl-view");
    const gone = demo.anim(view, [{opacity: 1}, {opacity: 0}], {...DZ.out(400), fill: "forwards"});
    await gone.finished;
    buildRecovery(demo);
    await demo.anim($(screen, ".tl-view"), [{opacity: 0}, {opacity: 1}], DZ.out(500)).finished;
  }

  /* ───────── Registry, visibility and reduced motion ───────── */
  const catalog = {
    "feature-add": [buildChatCard, chatCardScript],
    reminder: [buildReminder, reminderScript],
    timeline: [buildHistory, historyScript],
    recovery: [buildRecovery, recoveryScript]
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const demos = new Map($$(document, "[data-demo]").map(node => [node, new Demo(node, ...catalog[node.dataset.demo])]));

  // Screens are laid out in points; scale each to the size of its frame.
  const sizes = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) target.style.setProperty("--scale", contentRect.width / +target.dataset.width);
  });
  $$(document, ".scaled").forEach(el => sizes.observe(el));

  function sync(demo) {
    demo.node.classList.toggle("is-static", reduced.matches);
    if (reduced.matches) {
      demo.reset();
      return;
    }
    demo.setRunning(demo.visible && !document.hidden);
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const demo = demos.get(entry.target);
      demo.visible = entry.isIntersecting;
      sync(demo);
    }
  }, {threshold: .25});
  demos.forEach((_, node) => visibility.observe(node));
  document.addEventListener("visibilitychange", () => demos.forEach(sync));
  reduced.addEventListener("change", () => demos.forEach(sync));
  window.dozpiDemos = demos; // used by the browser test
})();
