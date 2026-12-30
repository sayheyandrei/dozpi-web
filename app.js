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
  function setSheet(screen, p) {
    const h = H0 + (HT - H0) * p, mix = (from, to) => from + (to - from) * p;
    const green = $(screen, ".home-green"), head = $(screen, ".home-head"), details = $(screen, ".details"), card = $(screen, ".shared-card");
    green.style.height = h + "px";
    head.style.transform = `translateY(${-H0 * p}px)`;
    details.style.transform = `translateY(${h - HT}px)`;
    // One wipe: the header leaves under the status bar, the details appear right below it. The scroll
    // can rest at any point, so no part of the surface is left empty in between.
    head.style.clipPath = `inset(${H0 * p + 59}px 0 0 0)`;
    const top = H0 * (1 - p);
    details.style.clipPath = `inset(${Math.max(0, top - (h - HT))}px 0 0 0)`;
    Object.assign(card.style, {top: mix(235, 75) + "px", height: mix(77, 81) + "px"});
    $(card, "strong").style.fontSize = mix(20, 24) + "px";
    const fade = (sel, value) => { $(card, sel).style.opacity = Math.max(0, Math.min(1, value)); };
    fade(".from", 1 - p / .45);
    fade(".into", (p - .55) / .45);
    fade(".next-go", 1 - p / .35);
    fade(".tag", (p - .5) / .5);
    $(screen, ".surface-button").textContent = p > .02 ? "Close" : "Show timeline";
    $(screen, ".home-light").style.filter = `brightness(${1 - .4 * p})`;
  }
  const hero = $(document, "[data-scroll-sheet]");
  const heroScreen = $(hero, ".phone-screen");
  heroScreen.innerHTML = home();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let sheetFrame = 0;
  // Closed at the top of the page; fully open once the phone has reached the middle of the window.
  function followScroll() {
    sheetFrame = 0;
    const box = hero.getBoundingClientRect();
    const centred = box.top + scrollY + box.height / 2 - innerHeight / 2;
    const end = Math.max(centred, innerHeight * .4), start = end * .3;
    setSheet(heroScreen, still.matches ? 0 : Math.max(0, Math.min(1, (scrollY - start) / (end - start))));
  }
  const requestSheet = () => { sheetFrame ||= requestAnimationFrame(followScroll); };
  addEventListener("scroll", requestSheet, {passive: true});
  addEventListener("resize", requestSheet, {passive: true});
  addEventListener("load", requestSheet);
  still.addEventListener("change", requestSheet);
  followScroll();

  const field = label => `<div class="field"><span class="value placeholder">${label}</span></div>`;

  /* ───────── Presentation effects ───────── */
  // Press feedback on the control itself.
  function press(demo, el) {
    return demo.anim(el, [{scale: "1"}, {scale: ".95", offset: .4}, {scale: "1"}], DZ.out(360)).finished;
  }
  // Elements arrive one after another, rising out of a soft blur.
  function reveal(demo, els, {step = 70, x = 0, y = 18, ms = 560, delay = 0} = {}) {
    Array.from(els).forEach((el, i) => demo.anim(el, [{opacity: 0, translate: `${x}px ${y}px`, filter: "blur(3px)", offset: 0}], {...DZ.out(ms), delay: delay + i * step, fill: "backwards"}));
  }
  // Conversation insertion: the row takes its height while rising 8 pt into place. Nothing scrolls: the card shows one exchange at a time.
  function insert(demo, pane, node, ms = 360) {
    pane.firstElementChild.append(node);
    const height = node.offsetHeight;
    node.style.transformOrigin = node.classList.contains("reply") ? "100% 50%" : "0 50%";
    return demo.anim(node, [{height: "0px", minHeight: "0px", marginBottom: "0px", opacity: 0, transform: "translateY(22px) scale(.9)", filter: "blur(2.5px)", overflow: "hidden"}, {height: height + "px", minHeight: "0px", opacity: 1, transform: "none", filter: "blur(0px)", overflow: "hidden"}], DZ.out(ms + 140)).finished;
  }
  async function collapse(demo, node) {
    const height = node.offsetHeight;
    await demo.anim(node, [{height: height + "px", opacity: 1, overflow: "hidden"}, {height: "0px", marginBottom: "0px", opacity: 0, overflow: "hidden"}], {...DZ.out(220), fill: "forwards"}).finished;
    node.remove();
  }
  async function ask(demo, pane, text) {
    await demo.wait(320);
    const bubble = html(`<div class="bubble ask typing"><span class="typing-dots"><i></i><i></i><i></i></span></div>`);
    await insert(demo, pane, bubble);
    await demo.wait(Math.min(1500, Math.max(750, 550 + 14 * text.length)) - 200);
    const from = {width: bubble.offsetWidth + "px", height: bubble.offsetHeight + "px"};
    bubble.classList.remove("typing");
    bubble.innerHTML = `<span class="said">${text}</span>`;
    // The text keeps its final line breaks while the bubble grows around it.
    const said = bubble.firstElementChild;
    said.style.width = Math.ceil(parseFloat(getComputedStyle(said).width)) + "px";
    const to = {width: bubble.offsetWidth + "px", height: bubble.offsetHeight + "px", overflow: "hidden"};
    from.overflow = "hidden";
    demo.anim(said, [{opacity: 0}, {opacity: 1}], DZ.out(260));
    await demo.anim(bubble, [from, to], DZ.layout()).finished;
    await demo.wait(280);
  }
  async function answer(demo, pane, text) {
    await insert(demo, pane, html(`<div class="bubble reply">${text}</div>`), 320);
  }

  // The card never scrolls: before the next question the previous exchange fades away.
  async function turnPage(demo, pane) {
    const inner = pane.firstElementChild;
    const gone = demo.anim(inner, [{opacity: 1}, {opacity: 0}], {...DZ.out(260), fill: "forwards"});
    await gone.finished;
    inner.replaceChildren();
    gone.cancel();
  }

  /* ───────── Feature: add medications (the Figma card, then the conversation continues) ───────── */
  function buildChatCard(demo) {
    const stage = $(demo.node, ".card-screen");
    stage.innerHTML = `<div class="card-talk talk"><div class="talk-inner"><div class="bubble ask">What would you like to add?</div><div class="choices"><span class="pill-choice med on">Medication</span><span class="pill-choice">Treatment</span></div></div></div>`;
  }
  async function chatCardScript(demo) {
    const stage = $(demo.node, ".card-screen");
    const pane = $(stage, ".talk");
    const kinds = $(pane, ".choices");
    reveal(demo, [$(pane, ".ask"), ...kinds.children], {step: 160});
    await demo.wait(1600);
    await press(demo, $(kinds, ".med"));
    await collapse(demo, kinds);
    await answer(demo, pane, "Add medication");
    await demo.wait(900);
    await turnPage(demo, pane);
    await ask(demo, pane, "Scan the package or enter medication details manually");
    const method = html(`<div class="choices halves"><span class="btn btn-accent">Scan package</span><span class="btn btn-white manual">Enter manually</span></div>`);
    await insert(demo, pane, method, 280);
    await demo.wait(1300);
    await press(demo, $(method, ".manual"));
    await collapse(demo, method);
    await answer(demo, pane, "Enter manually");
    await demo.wait(900);
    await turnPage(demo, pane);
    await ask(demo, pane, "Please check the information before continuing");
    await insert(demo, pane, html(`<div class="stack">${field("Medication name")}</div>`), 280);
    await demo.wait(2400);
    const old = $(pane, ".talk-inner");
    await demo.anim(old, [{opacity: 1}, {opacity: 0}], {...DZ.out(260), fill: "forwards"}).finished;
    buildChatCard(demo);
    await demo.anim($(stage, ".talk-inner"), [{opacity: 0, translate: "0 16px", filter: "blur(3px)"}, {opacity: 1, translate: "0 0", filter: "blur(0px)"}], DZ.out(520)).finished;
  }

  /* ───────── Feature: reminder notification ───────── */
  function buildReminder(demo) {
    $(demo.node, ".card-screen").innerHTML = `
      <div class="lock-date">Tuesday, November 24</div>
      <div class="lock-time">08:00</div>
      <div class="push"><img src="assets/ui/app-icon.png" width="38" height="38" alt=""><div><div class="push-top"><strong>Vitamin D3</strong><small>now</small></div><div class="push-body">1 capsule • Me • 08:00</div></div></div>
      <div class="push-actions"><div class="taken">Taken</div><div>Skip</div><div>Remind in 10 min</div></div>`;
  }
  async function reminderScript(demo) {
    const stage = $(demo.node, ".card-screen");
    const note = $(stage, ".push"), actions = $(stage, ".push-actions"), date = $(stage, ".lock-date"), time = $(stage, ".lock-time");
    await demo.wait(700);
    reveal(demo, [date, time], {step: 120, y: 24, ms: 700});
    await demo.wait(300);
    await demo.to(note, {opacity: "1", transform: "translateY(0px) scale(1)"}, DZ.spring(.56, .3)).finished;
    demo.anim($(note, "img"), [{rotate: "0deg", scale: "1"}, {rotate: "-14deg", scale: "1.14", offset: .25}, {rotate: "11deg", offset: .5}, {rotate: "-6deg", offset: .72}, {rotate: "0deg", scale: "1"}], DZ.inOut(620));
    await demo.wait(1500);
    // Long press expands the notification: the clock gives way and the app's three actions appear.
    await demo.anim(note, [{scale: 1}, {scale: .96}], {...DZ.inOut(360), fill: "forwards"}).finished;
    demo.to(date, {opacity: "0"}, DZ.out(220));
    demo.to(time, {opacity: "0", transform: "translateY(-12px)"}, DZ.out(220));
    demo.anim(note, [{scale: .96}, {scale: 1}], {...DZ.panel(), fill: "forwards"});
    demo.to(note, {transform: "translateY(-108px) scale(1)"}, DZ.panel());
    reveal(demo, actions.children, {step: 90, y: 14, delay: 80});
    await demo.to(actions, {opacity: "1", transform: "translateY(0px) scale(1)"}, DZ.spring(.42, .2)).finished;
    await demo.wait(1500);
    const taken = $(actions, ".taken");
    await demo.wait(230);
    await demo.anim(taken, [{background: "rgba(150,211,22,0)"}, {background: "rgba(150,211,22,.9)", offset: .35}, {background: "rgba(150,211,22,.9)", offset: .75}, {background: "rgba(150,211,22,0)"}], DZ.inOut(620)).finished;
    demo.to(actions, {opacity: "0"}, DZ.out(240));
    await demo.to(note, {opacity: "0"}, DZ.out(320)).finished;
    demo.to(date, {opacity: "1"}, DZ.out(400));
    await demo.to(time, {opacity: "1", transform: "translateY(0px)"}, DZ.out(400)).finished;
    await demo.wait(900);
    note.style.transform = "translateY(-40px) scale(.96)";
    actions.style.transform = "translateY(-14px) scale(.96)";
    for (const a of note.getAnimations()) a.cancel();
  }

  /* ───────── Feature: dose history of one medication (calendar, day change, statuses) ───────── */
  function tag(kind, text) { return `<span class="tag ${kind}">${text}</span>`; }
  const box = kind => kind === "taken" ? `<span class="check taken">${ic("ic-check")}</span>`
    : kind === "skipped" ? `<span class="check skipped">${ic("ic-cancel")}</span>` : `<span class="check disabled"></span>`;
  // Today it is 08:00: the 08:00 dose is inside its 20-minute window, later ones are upcoming.
  const days = {
    23: [["08:00", "taken", "Taken"], ["14:00", "skipped", "Not taken"], ["21:00", "missed", "Overdue"]],
    24: [["08:00", "active", "Now"], ["14:00", "upcoming", "In 6 hours"], ["21:00", "upcoming", "In 13 hours"]],
    25: [["08:00", "upcoming", "Upcoming"], ["14:00", "upcoming", "Upcoming"], ["21:00", "upcoming", "Upcoming"]]
  };
  const dotFor = {19: "g", 20: "g", 21: "y", 22: "g", 23: "y", 24: "g", 25: "n", 26: "n", 27: "n", 28: "n", 29: "n"};
  const historyRows = day => days[day].map(([time, state, label]) =>
    `<div class="dose ${state}"><span class="dose-time">${time}</span>${tag(state, label)}${state === "active" ? `<span class="check open"></span>` : box(state)}</div>`).join("");
  const STEP = 56; // calendar cell plus gap

  function buildHistory(demo) {
    const week = "SMTWTFS";
    const cells = Object.keys(dotFor).map(n => `<div class="day-cell" data-day="${n}"><small>${week[new Date(2026, 10, +n).getDay()]}</small><b>${n}</b><i class="${dotFor[n]}"></i></div>`).join("");
    $(demo.node, ".card-screen").innerHTML = `<div class="history">
      <div class="strip"><div class="strip-band"></div><div class="strip-track">${cells}</div></div>
      <div class="history-rows">${historyRows(24)}</div></div>`;
    selectDay(demo, 24, false);
  }
  function selectDay(demo, day, animate) {
    const stage = $(demo.node, ".card-screen");
    const track = $(stage, ".strip-track");
    const index = Object.keys(dotFor).indexOf(String(day));
    const style = {transform: `translateX(${170 - 24 - index * STEP}px)`};
    $$(track, ".day-cell").forEach(c => c.classList.toggle("selected", c.dataset.day === String(day)));
    if (!animate) { Object.assign(track.style, style); return Promise.resolve(); }
    return demo.to(track, style, DZ.spring(.4, .06)).finished;
  }
  async function historyScript(demo) {
    const stage = $(demo.node, ".card-screen");
    for (const day of [23, 24, 25, 24]) {
      await demo.wait(2100);
      const rows = $(stage, ".history-rows");
      const side = day > +$(stage, ".day-cell.selected").dataset.day ? 1 : -1;
      await demo.wait(260);
      demo.anim(rows, [{opacity: 1, translate: "0 0", filter: "blur(0px)"}, {opacity: 0, translate: `${-46 * side}px 0`, filter: "blur(2.5px)"}], {...DZ.inOut(200), fill: "forwards"});
      const moving = selectDay(demo, day, true);
      await demo.wait(270);
      rows.innerHTML = historyRows(day);
      for (const a of rows.getAnimations()) a.cancel();
      reveal(demo, rows.children, {x: 56 * side, y: 0, step: 80});
      demo.anim($(stage, ".strip-band"), [{scale: "1"}, {scale: "1.16", offset: .4}, {scale: "1"}], DZ.inOut(460));
      await moving;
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
    ["21:00", [["21:00", "Vitamin D3", "Me", "3 Drops"], ["22:00", "Magnesium", "Me", "1 tablet"]]]
  ];
  const PAST = 2, NOW_Y = 347, TRACK_Y = 171, FIRST_NOW = 8 * 60;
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
      <div class="tl-view"><div class="tl-track">${items}</div></div>
      <div class="now-line" style="top:${NOW_Y}px"></div>
      <div class="fab">${ic("ic-add")}</div>
    </div>`;
  };
  function buildRecovery(demo) { $(demo.node, ".phone-screen").innerHTML = timelineScreen(); }
  function setTag(demo, row, kind, text) {
    const el = $(row, ".tag");
    el.className = "tag " + kind;
    el.textContent = text;
    demo.anim(el, [{opacity: 0, translate: "0 6px"}, {opacity: 1, translate: "0 0"}], DZ.out(360));
  }
  async function recoveryScript(demo) {
    const screen = $(demo.node, ".phone-screen");
    const track = $(screen, ".tl-track"), clock = $(screen, ".clock");
    const rows = $$(track, ".t-row");
    const setClock = at => { clock.textContent = `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`; };
    setClock(FIRST_NOW);
    await demo.wait(1600);
    const outcomes = plan.flatMap(([, doses]) => doses.map(dose => dose[4]));
    for (let i = PAST; i < rows.length; i++) {
      if (!outcomes[i]) break;
      const row = rows[i], at = +row.dataset.at;
      // The dose travels up to the line; the line sits just under it.
      const shift = NOW_Y - TRACK_Y - (parseFloat(row.style.top) + 62);
      await demo.to(track, {transform: `translateY(${shift}px)`}, DZ.cine(1300)).finished;
      setClock(at);
      for (const later of rows.slice(i + 1)) $(later, ".tag").textContent = until(+later.dataset.at - at);
      setTag(demo, row, "now", "Now");
      await demo.wait(650);
      row.className = "t-row " + outcomes[i];
      setTag(demo, row, outcomes[i], statusText[outcomes[i]]);
      $(row, ".check").outerHTML = box(outcomes[i]);
      demo.anim($(row, ".check"), [{scale: ".4", opacity: 0}, {scale: "1.15", opacity: 1, offset: .6}, {scale: "1", opacity: 1}], DZ.out(420));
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
    if (reduced.matches) {
      demo.reset();
      // Show the reminder's finished state rather than an empty lock screen.
      if (demo.node.dataset.demo === "reminder") $(demo.node, ".push").classList.add("static");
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
