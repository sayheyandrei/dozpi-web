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

  /* ───────────────────────── Home ───────────────────────── */
  const home = (d) => `
  <div class="screen home">
    <div class="home-green">
      ${status("on-dark")}
      <div class="home-date">Tuesday, Nov 24</div>
      <h3 class="home-title"><span class="count"><em>${d.left}</em> of ${d.total} doses</span><br>remaining</h3>
      ${svg("figma-bell", 24, 24, "home-bell")}${svg("figma-settings", 24, 24, "home-settings")}
      <div class="day-bar"><i></i><b class="on" style="left:32.5px"></b><b class="on" style="left:63.3px"></b><b class="now" style="left:155.7px"></b><b style="left:217.3px"></b><b style="left:248.1px"></b>${d.added ? `<b class="added" style="left:287px"></b>` : ""}</div>
      <div class="next-card"><div><strong>Vitamin D3</strong><small><span>1 capsule</span><span class="sep">•</span><b>08:00</b><span class="sep">•</span><b>In 2 hours</b></small></div><span class="next-go">${svg("figma-chevron-lime", 24, 24)}</span></div>
      <div class="btn btn-contrast home-timeline">Show timeline</div>
    </div>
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
      <div class="med-row">${svg("figma-asterisk", 24, 24)}<strong>${d.meds} active medications</strong>${svg("figma-chevron-card", 24, 24)}</div>
    </div>
    <div class="home-footer"><div class="btn btn-accent btn-tall add-new">Add new</div></div>
  </div>`;
  const before = {left: 4, total: 5, meds: 5, added: false};
  const after = {left: 5, total: 6, meds: 6, added: true};

  /* ───────────────────────── Add flow ───────────────────────── */
  const chat = () => `
  <div class="screen chat">
    ${status("on-light")}
    <div class="steps"><i class="done"></i><i></i><i></i></div>
    <div class="talk"><div class="talk-inner"></div></div>
    <div class="chat-footer"><div class="btn btn-accent btn-tall save disabled">Add</div><div class="btn btn-white btn-tall cancel">Cancel</div></div>
    ${keyboard()}
    <div class="scrim"></div>
  </div>`;

  function keyboard() {
    const row = keys => `<div class="kb-row">${keys.split(" ").map(k => `<span data-k="${k}">${k}</span>`).join("")}</div>`;
    return `<div class="keyboard">
      <div class="kb-set letters">${row("q w e r t y u i o p")}${row("a s d f g h j k l")}<div class="kb-row"><span class="kb-fn">⇧</span>${"z x c v b n m".split(" ").map(k => `<span data-k="${k}">${k}</span>`).join("")}<span class="kb-fn">⌫</span></div><div class="kb-row"><span class="kb-fn kb-wide">123</span><span class="kb-space" data-k=" ">space</span><span class="kb-fn kb-wide">return</span></div></div>
      <div class="kb-set numbers">${row("1 2 3 4 5 6 7 8 9 0")}${row("- / : ; ( ) € & @")}<div class="kb-row"><span class="kb-fn">#+=</span>${". , ? ! '".split(" ").map(k => `<span data-k="${k}">${k}</span>`).join("")}<span class="kb-fn">⌫</span></div><div class="kb-row"><span class="kb-fn kb-wide">ABC</span><span class="kb-space" data-k=" ">space</span><span class="kb-fn kb-wide">return</span></div></div>
    </div>`;
  }

  const field = (label, {icon = "ic-plus-20", placeholder = false, cls = ""} = {}) =>
    `<div class="field ${cls}"><span class="value ${placeholder ? "placeholder" : ""}">${label}</span>${icon ? ic(icon) : ""}</div>`;

  /* ───────── Presentation effects ───────── */
  // A visible fingertip: lands on the control, then leaves a ring behind.
  function touch(demo, el) {
    const host = el.closest(".screen, .panel, .card-screen");
    const box = host.getBoundingClientRect(), r = el.getBoundingClientRect();
    const k = box.width / host.offsetWidth || 1;
    const dot = html(`<i class="touch"></i>`);
    dot.style.left = (r.left + r.width / 2 - box.left) / k + "px";
    dot.style.top = (r.top + r.height / 2 - box.top) / k + "px";
    host.append(dot);
    demo.anim(dot, [{opacity: 0, scale: "1.8"}, {opacity: 1, scale: "1", offset: .3}, {opacity: .8, scale: ".72", offset: .52}, {opacity: 0, scale: "2.1"}], {...DZ.out(620), fill: "both"}).finished.then(() => dot.remove(), () => {});
  }
  // Press feedback: the fingertip, a deeper squeeze and a small rebound.
  async function press(demo, el) {
    touch(demo, el);
    await demo.wait(230);
    await demo.anim(el, [{scale: "1"}, {scale: ".94", offset: .35}, {scale: "1.02", offset: .72}, {scale: "1"}], DZ.out(330)).finished;
  }
  // Elements arrive one after another, rising out of a soft blur.
  function reveal(demo, els, {step = 70, x = 0, y = 18, ms = 560, delay = 0} = {}) {
    Array.from(els).forEach((el, i) => demo.anim(el, [{opacity: 0, translate: `${x}px ${y}px`, filter: "blur(3px)", offset: 0}], {...DZ.out(ms), delay: delay + i * step, fill: "backwards"}));
  }
  // Camera move inside a screen. Always return to 1 before aiming somewhere else.
  // ZOOM scales down every push-in at once; call sites keep their relative strengths.
  const ZOOM = .45;
  function camera(demo, el, origin, scale, ms = 1100) {
    if (scale !== 1) el.style.transformOrigin = origin;
    return demo.to(el, {scale: (1 + (scale - 1) * ZOOM).toFixed(3)}, DZ.cine(ms)).finished;
  }
  // The screen underneath steps back and softens while something is presented over it.
  function depth(demo, el, on, ms = 760) {
    if (on) el.style.transformOrigin = "50% 50%";
    return demo.to(el, {scale: on ? ".9" : "1", filter: on ? "blur(2px) brightness(.8)" : "blur(0px) brightness(1)", borderRadius: on ? "44px" : "0px"}, DZ.cine(ms)).finished;
  }
  // A soft lime halo that calls out what has just changed.
  function glow(demo, el) {
    return demo.anim(el, [{boxShadow: "0 0 0 0 rgba(150,211,22,.75)"}, {boxShadow: "0 0 0 14px rgba(150,211,22,0)"}], {...DZ.out(900), iterations: 2}).finished;
  }

  // Conversation insertion: the row takes its height while rising 8 pt into place, and the history follows.
  function follow(demo, pane) {
    const inner = pane.firstElementChild;
    const overflow = Math.max(0, inner.offsetHeight - pane.clientHeight);
    return demo.to(inner, {transform: `translateY(${-overflow}px)`}, DZ.out(440)).finished;
  }
  function insert(demo, pane, node, ms = 360) {
    pane.firstElementChild.append(node);
    const height = node.offsetHeight;
    follow(demo, pane);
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
    follow(demo, pane);
    await demo.anim(bubble, [from, to], DZ.layout()).finished;
    await demo.wait(280);
  }
  async function answer(demo, pane, text) {
    await insert(demo, pane, html(`<div class="bubble reply">${text}</div>`), 320);
  }

  /* ───────── Sheets and wheels ───────── */
  function sheet(title, columns) {
    const col = c => `<div class="wheel-col" style="flex:${c.flex || 1}"><div class="wheel-track">${c.items.map(x => `<span>${x}</span>`).join("")}</div></div>`;
    return html(`<div class="sheet"><div class="sheet-title">${title}</div>${ic("ic-close", "sheet-close")}
      <div class="wheel"><div class="wheel-band"></div>${columns.map(col).join("")}</div>
      <div class="sheet-actions"><div class="btn btn-accent apply">Apply</div><div class="btn btn-white">Cancel</div></div></div>`);
  }
  function spinTo(demo, col, index, timing) {
    const track = $(col, ".wheel-track");
    Array.from(track.children).forEach((s, i) => s.classList.toggle("picked", i === index));
    const style = {transform: `translateY(${88 - index * 44}px)`};
    if (!timing) { Object.assign(track.style, style); return Promise.resolve(); }
    return demo.to(track, style, timing).finished;
  }
  async function pick(demo, screen, title, columns) {
    const panel = sheet(title, columns);
    screen.append(panel);
    const cols = $$(panel, ".wheel-col");
    cols.forEach((c, i) => spinTo(demo, c, columns[i].from));
    demo.to($(screen, ".scrim"), {opacity: "1"}, DZ.out(300));
    reveal(demo, $$(panel, ".sheet-title, .wheel, .sheet-actions .btn"), {delay: 160, step: 80});
    camera(demo, $(panel, ".wheel"), "50% 50%", 1.1, 900);
    await demo.anim(panel, [{transform: "translateY(100%)"}, {transform: "translateY(0)"}], DZ.sheetOpen()).finished;
    await demo.wait(420);
    for (let i = 0; i < columns.length; i++) {
      if (columns[i].to === columns[i].from) continue;
      await spinTo(demo, cols[i], columns[i].to, DZ.spring(.85, .16));
      await demo.wait(180);
    }
    await demo.wait(420);
    await press(demo, $(panel, ".apply"));
    demo.to($(screen, ".scrim"), {opacity: "0"}, DZ.out(300));
    camera(demo, $(panel, ".wheel"), "", 1, 600);
    await demo.to(panel, {transform: "translateY(100%)"}, DZ.sheetClose()).finished;
    panel.remove();
  }

  /* ───────── Typing ───────── */
  async function type(demo, screen, fieldEl, text) {
    const value = $(fieldEl, ".value");
    value.classList.remove("placeholder");
    value.textContent = "";
    value.classList.add("caret");
    const kb = $(screen, ".keyboard");
    for (const ch of text) {
      const numeric = !/[a-z ]/i.test(ch);
      if (ch !== " ") kb.classList.toggle("numeric", numeric);
      const key = $(kb, `.kb-set.${kb.classList.contains("numeric") ? "numbers" : "letters"} [data-k="${ch.toLowerCase()}"]`);
      if (key) demo.anim(key, [{background: "#b9c0c9"}, {background: getComputedStyle(key).backgroundColor}], {duration: 180});
      value.textContent += ch;
      await demo.wait(ch === " " ? 150 : 95);
    }
  }
  const blur = fieldEl => $(fieldEl, ".value").classList.remove("caret");
  function showKeyboard(demo, screen, up) {
    screen.classList.toggle("typing-up", up);
    return demo.to($(screen, ".keyboard"), {transform: up ? "translateY(0)" : "translateY(100%)"}, DZ.navigation()).finished;
  }

  /* ───────── Hero scenario ───────── */
  function buildHero(demo) {
    const screen = $(demo.node, ".phone-screen");
    screen.innerHTML = home(before);
  }
  async function heroScript(demo) {
    const screen = $(demo.node, ".phone-screen");
    const homeEl = $(screen, ".home");
    await demo.wait(2400);
    await press(demo, $(homeEl, ".add-new"));

    const flow = html(chat());
    screen.append(flow);
    depth(demo, homeEl, true);
    const pane = $(flow, ".talk");
    const steps = $$(flow, ".steps i");
    await demo.anim(flow, [{transform: "translateY(100%)"}, {transform: "translateY(0)"}], DZ.spring(.46, 0)).finished;

    await ask(demo, pane, "What would you like to add?");
    const kinds = html(`<div class="choices"><span class="pill-choice med">Medication</span><span class="pill-choice">Treatment</span></div>`);
    await insert(demo, pane, kinds, 280);
    await demo.wait(900);
    const med = $(kinds, ".med");
    await press(demo, med);
    await demo.to(med, {backgroundColor: "rgb(13, 56, 35)", color: "rgb(255, 255, 255)", borderColor: "rgb(13, 56, 35)"}, DZ.selection()).finished;
    await demo.wait(200);
    steps[1].classList.add("done");
    await collapse(demo, kinds);
    await answer(demo, pane, "Add medication");

    await ask(demo, pane, "Scan the package or enter medication details manually");
    const method = html(`<div class="choices halves"><span class="btn btn-accent">Scan package</span><span class="btn btn-white manual">Enter manually</span></div>`);
    await insert(demo, pane, method, 280);
    await demo.wait(900);
    await press(demo, $(method, ".manual"));
    await collapse(demo, method);
    await answer(demo, pane, "Enter manually");

    await ask(demo, pane, "Please check the information before continuing");
    const check = html(`<div class="stack">${field("Medication name", {icon: "", placeholder: true, cls: "name"})}${field("Strength (e.g. 1000 IU)", {icon: "", placeholder: true, cls: "strength"})}<div class="btn btn-accent next disabled">Continue</div></div>`);
    await insert(demo, pane, check, 280);
    await demo.wait(500);
    const nameField = $(check, ".name"), strengthField = $(check, ".strength");
    nameField.classList.add("focus");
    camera(demo, pane, "50% 100%", 1.05, 1300);
    showKeyboard(demo, flow, true);
    await demo.wait(80);
    follow(demo, pane);
    await demo.wait(420);
    await type(demo, flow, nameField, "Magnesium");
    $(check, ".next").classList.remove("disabled");
    await demo.wait(400);
    blur(nameField);
    nameField.classList.remove("focus");
    strengthField.classList.add("focus");
    await demo.wait(200);
    await type(demo, flow, strengthField, "200 mg");
    await demo.wait(500);
    blur(strengthField);
    strengthField.classList.remove("focus");
    camera(demo, pane, "", 1, 800);
    await showKeyboard(demo, flow, false);
    follow(demo, pane);
    await demo.wait(300);
    await press(demo, $(check, ".next"));
    steps[2].classList.add("done");
    await collapse(demo, check);
    await answer(demo, pane, "Magnesium, 200 mg");

    await ask(demo, pane, "Choose when and how often to take this medication");
    const schedule = html(`<div class="stack">
      <div class="pair">${field("Dose", {placeholder: true, cls: "f-dose"})}${field("Unit", {placeholder: true, cls: "unit"})}</div>
      <div class="pair">${field("Daily", {icon: "ic-calendar-20"})}${field("08:00", {icon: "ic-time-20", cls: "time"})}</div>
      <div class="another">${ic("ic-plus-20")}Add another time</div>
      <div class="pair">${field("Nov 24, 2026", {icon: "ic-calendar-20"})}${field("Ongoing", {icon: "ic-calendar-20"})}</div>
      ${field("Me")}
      <div class="field remind"><span class="value">Remind me to take it</span><span class="switch"></span></div>
      ${field("Remind before 10 minutes", {cls: "before"})}
    </div>`);
    const arriving = insert(demo, pane, schedule, 420);
    reveal(demo, schedule.children, {delay: 120}); // only once the rows are in the page
    await arriving;
    await demo.wait(900);

    const set = (sel, text) => {
      const el = $(schedule, sel);
      const value = $(el, ".value");
      value.textContent = text;
      value.classList.remove("placeholder");
      demo.anim(value, [{opacity: 0, transform: "translateY(14px)", filter: "blur(2px)"}, {opacity: 1, transform: "none", filter: "blur(0px)"}], DZ.out(380));
      glow(demo, el);
    };
    const save = $(flow, ".save");
    await press(demo, $(schedule, ".f-dose"));
    await pick(demo, flow, "Dose", [{items: ["1", "2", "3", "4", "5", "6"], from: 0, to: 0}]);
    set(".f-dose", "1");
    await demo.wait(350);
    await press(demo, $(schedule, ".unit"));
    await pick(demo, flow, "Unit", [{items: ["Capsule", "Tablet", "Drops", "Spray", "Cream"], from: 0, to: 1}]);
    set(".unit", "Tablet");
    demo.to(save, {backgroundColor: "rgb(150, 211, 22)", color: "rgb(13, 56, 35)"}, DZ.out(200));
    save.classList.remove("disabled");
    await demo.wait(450);
    await press(demo, $(schedule, ".time"));
    const hours = Array.from({length: 24}, (_, i) => String(i));
    const minutes = Array.from({length: 12}, (_, i) => String(i * 5).padStart(2, "0"));
    await pick(demo, flow, "Time", [{items: hours, from: 8, to: 21}, {items: minutes, from: 0, to: 0}]);
    set(".time", "21:00");
    await demo.wait(600);

    // Bring the reminder rows into view, then adjust the lead time.
    await follow(demo, pane);
    await demo.wait(700);
    await press(demo, $(schedule, ".before"));
    await pick(demo, flow, "Remind before", [{items: ["0", "1", "5", "10", "15", "20", "30", "45"], from: 3, to: 4}, {items: ["Minutes", "Hours"], from: 0, to: 0}]);
    set(".before", "Remind before 15 minutes");
    await demo.wait(900);
    await press(demo, save);

    // Saving dismisses the cover; Home underneath already shows the new medication.
    homeEl.remove();
    const updated = html(home(after));
    screen.prepend(updated);
    Object.assign(updated.style, {scale: ".9", filter: "blur(2px) brightness(.8)", borderRadius: "44px"});
    depth(demo, updated, false, 1000);
    await demo.to(flow, {transform: "translateY(100%)"}, DZ.spring(.5, 0)).finished;
    flow.remove();
    reveal(demo, [$(updated, ".count"), $(updated, ".med-row strong"), $(updated, ".day-bar .added")], {step: 220, y: 22, ms: 700});
    await camera(demo, updated, "14% 17%", 1.16, 1200);
    glow(demo, $(updated, ".day-bar .added"));
    await demo.wait(1100);
    await camera(demo, updated, "", 1, 1000);
    await glow(demo, $(updated, ".med-row"));
    await demo.wait(900);

    // Loop: the next cycle's Home dissolves in over the finished one, so there is never a blank frame.
    const fresh = html(home(before));
    fresh.style.opacity = "0";
    screen.append(fresh);
    demo.anim(fresh, [{scale: "1.025", filter: "blur(3px)"}, {scale: "1", filter: "blur(0px)"}], DZ.cine(1100));
    await demo.to(fresh, {opacity: "1"}, DZ.inOut(700)).finished;
    updated.remove();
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
    camera(demo, pane, "30% 46%", 1.08, 1400);
    await press(demo, $(kinds, ".med"));
    await collapse(demo, kinds);
    await answer(demo, pane, "Add medication");
    camera(demo, pane, "", 1, 1200);
    await ask(demo, pane, "Scan the package or enter medication details manually");
    const method = html(`<div class="choices halves"><span class="btn btn-accent">Scan package</span><span class="btn btn-white manual">Enter manually</span></div>`);
    await insert(demo, pane, method, 280);
    await demo.wait(1300);
    await press(demo, $(method, ".manual"));
    await collapse(demo, method);
    await answer(demo, pane, "Enter manually");
    await ask(demo, pane, "Please check the information before continuing");
    await insert(demo, pane, html(`<div class="stack">${field("Medication name", {icon: "", placeholder: true})}</div>`), 280);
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
    touch(demo, note);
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
    touch(demo, taken);
    await demo.wait(230);
    await demo.anim(taken, [{background: "rgba(150,211,22,0)"}, {background: "rgba(150,211,22,.9)", offset: .35}, {background: "rgba(150,211,22,.9)", offset: .75}, {background: "rgba(150,211,22,0)"}], DZ.inOut(620)).finished;
    demo.to(actions, {opacity: "0", transform: "translateY(-10px) scale(.96)"}, DZ.out(240));
    await demo.to(note, {opacity: "0", transform: "translateY(-120px) scale(.96)"}, DZ.out(320)).finished;
    demo.to(date, {opacity: "1"}, DZ.out(400));
    await demo.to(time, {opacity: "1", transform: "translateY(0px)"}, DZ.out(400)).finished;
    await demo.wait(900);
    note.style.transform = "translateY(-40px) scale(.96)";
    actions.style.transform = "translateY(-14px) scale(.96)";
    for (const a of note.getAnimations()) a.cancel();
  }

  /* ───────── Feature: dose history of one medication (calendar, day change, statuses) ───────── */
  const tag = (kind, text) => `<span class="tag ${kind}">${text}</span>`;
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
      touch(demo, $(stage, `.day-cell[data-day="${day}"]`));
      await demo.wait(260);
      demo.anim(rows, [{opacity: 1, translate: "0 0", filter: "blur(0px)"}, {opacity: 0, translate: `${-46 * side}px 0`, filter: "blur(2.5px)"}], {...DZ.inOut(200), fill: "forwards"});
      const moving = selectDay(demo, day, true);
      await demo.wait(270);
      rows.innerHTML = historyRows(day);
      for (const a of rows.getAnimations()) a.cancel();
      reveal(demo, rows.children, {x: 56 * side, y: 0, step: 80});
      demo.anim($(stage, ".strip-band"), [{scale: "1"}, {scale: "1.16", offset: .4}, {scale: "1"}], DZ.inOut(460));
      camera(demo, $(stage, ".history"), "50% 62%", 1.04, 900).then(() => camera(demo, $(stage, ".history"), "", 1, 900), () => {});
      await moving;
    }
  }

  /* ───────── Recovery phone: Timeline → Treatments → Cold & Flu → measurements ───────── */
  const nav = (title, right) => `<div class="nav">${ic("ic-back", "nav-back")}<span>${title}</span>${ic(right, "nav-right")}</div>`;
  const todayRow = (top, name, meta, state, label) =>
    `<div class="t-row ${state}" style="top:${top}px">${tag(state === "taken" ? "taken" : state === "skipped" ? "skipped" : "upcoming", label)}<strong>${name}</strong><small>${meta}</small>${state === "upcoming" ? `<span class="check disabled"></span>` : box(state)}</div>`;
  const meta = (person, time, dose) => `<b>${person}</b><span class="sep">•</span><b>${time}</b><span class="sep">•</span>${dose}`;
  const timelineScreen = () => `
    <div class="screen timeline">
      ${status("on-light")}${nav("Timeline", "ic-filters")}
      <div class="segmented"><i></i><span class="on">Today</span><span>Medications</span><span class="treatments-tab">Treatments</span></div>
      <div class="tab-body today">
        <div class="t-hour" style="top:171px">6:00</div>
        ${todayRow(211, "Vitamin D3", meta("Me", "06:00", "3 Drops"), "taken", "Taken")}
        ${todayRow(281, "Vitamin B12", meta("Anna", "06:30", "1 capsule"), "skipped", "Not taken")}
        <div class="now-line" style="top:347px"></div>
        <div class="t-hour" style="top:368px">10:00</div>
        ${todayRow(407, "Vitamin D3", meta("Me", "10:00", "3 Drops"), "upcoming", "In 2 hours")}
        <div class="t-hour" style="top:494px">19:00</div>
        ${todayRow(533, "Vitamin D3", meta("Me", "19:00", "3 Drops"), "upcoming", "In 11 hours")}
        ${todayRow(603, "Vitamin B12", meta("Anna", "19:05", "1 capsule"), "upcoming", "In 11 hours")}
        <div class="t-hour" style="top:689px">21:00</div>
        ${todayRow(729, "Vitamin D3", meta("Me", "21:00", "3 Drops"), "upcoming", "In 13 hours")}
      </div>
      <div class="tab-body treatments">
        <div class="filters"><span class="on">3 active</span><span>10 Completed</span></div>
        ${[["3", "Cold &amp; Flu", "Anna", "Started Nov 22", ["Last: 37.2°C", "Check: 18:00 Today"]], ["1", "Head Pain", "Me", "Started today", ["Last pain level: 4/10", "Check: 18:00 Today"]], ["1", "Angina", "Me", "2 medications<span class=\"sep\">•</span>Started Nov 24", []]]
          .map(([day, name, person, info, chips], i) => `<div class="course ${i ? "" : "flu"}" style="top:${236 + i * 104}px"><div class="day-box"><b>${day}</b><small>DAY</small></div><strong>${name}</strong><small><b>${person}</b><span class="sep">•</span>${info}</small>${chips.length ? `<div class="course-chips"><span>${chips[0]}</span><span class="check-chip">${chips[1]}</span></div>` : ""}${ic("ic-chevron", "course-go")}</div>`).join("")}
      </div>
      <div class="fab">${ic("ic-add")}</div>
      <div class="scrim"></div>
    </div>`;
  const record = (time, name, value, cls = "") => `<div class="record ${cls}"><span>${time}</span><strong>${name}</strong>${value === "TAKEN" ? tag("taken", "Taken") : `<em>${value}</em>`}</div>`;
  const detailPanel = () => `
    <div class="panel">
      ${status("on-dark")}
      <div class="course-card"><h5>Cold &amp; Flu</h5>${tag("active-tag", "Active")}<p>Anna<span class="sep">•</span>Day 3</p>
        <div class="metric"><small>Last temperature</small><b>38.2°C</b><small>Today, 14:30</small></div>
        <div class="metric next"><small>Next check</small><b>18:30</b><small>Temperature</small></div></div>
      <div class="panel-pair"><div class="btn btn-contrast">Edit</div><div class="btn btn-danger">End</div></div>
      <div class="panel-week">${[["S", 21, "r"], ["S", 22, "r"], ["M", 23, "y"], ["T", 24, "r"], ["W", 25, ""], ["T", 26, ""], ["F", 27, ""]].slice(0, 7).map(([w, n, c], i) => `<div class="day-cell ${n === 24 ? "selected" : ""} ${n > 24 ? "future" : ""}" style="left:${-33 + (i) * 64}px"><small>${w}</small><b>${n}</b><i class="${c}"></i></div>`).join("")}</div>
      <div class="panel-title">Last measurements<span class="more">${ic("ic-chevron")}</span></div>
      <div class="panel-records">${record("14:30", "Nurofen", "TAKEN")}${record("14:30", "Temperature", "38.2°C")}${record("08:00", "Paracetamol", "TAKEN")}${record("08:00", "Temperature", "37.9°C")}</div>
      <div class="panel-pair bottom"><div class="btn btn-accent">New record</div><div class="btn btn-contrast close">Close</div></div>
    </div>`;
  const measurements = () => `
    <div class="screen measurements">
      ${status("on-light")}${nav("Measurements", "ic-chart")}
      <div class="summary"><strong>Cold &amp; Flu</strong><small>Anna</small>${tag("active-tag", "Active")}</div>
      <div class="records-scroll"><div class="records-track">
        <div class="day-label"><span>Day 3</span><span>Nov 24, 2026</span></div>
        ${record("14:30", "Nurofen", "TAKEN", "med")}${record("14:30", "Temperature", "38.2°C", "high")}${record("08:00", "Paracetamol", "TAKEN", "med")}${record("08:00", "Temperature", "37.9°C")}${record("02:00", "Temperature", "35.9°C")}
        <div class="day-label"><span>Day 2</span><span>Nov 23, 2026</span></div>
        ${record("18:00", "Nurofen", "TAKEN", "med")}${record("18:00", "Temperature", "38.4°C", "high")}${record("14:00", "Paracetamol", "TAKEN", "med")}${record("14:00", "Temperature", "37.6°C")}${record("08:00", "Temperature", "37.4°C")}
        <div class="day-label"><span>Day 1</span><span>Nov 22, 2026</span></div>
        ${record("20:00", "Paracetamol", "TAKEN", "med")}${record("20:00", "Temperature", "38.0°C", "high")}
      </div></div>
      <div class="records-footer"><div class="btn btn-accent btn-tall">New record</div></div>
    </div>`;

  function buildRecovery(demo) { $(demo.node, ".phone-screen").innerHTML = timelineScreen(); }
  async function recoveryScript(demo) {
    const screen = $(demo.node, ".phone-screen");
    const base = $(screen, ".timeline");
    const indicator = $(base, ".segmented i"), tabs = $$(base, ".segmented span");
    const today = $(base, ".today"), treatments = $(base, ".treatments");
    const selectTab = async (i) => {
      tabs.forEach((t, n) => t.classList.toggle("on", n === i));
      demo.to(indicator, {transform: `translateX(${i * 113.67}px)`}, DZ.spring(.34, .2));
      const out = i ? today : treatments, into = i ? treatments : today;
      await demo.to(out, {opacity: "0"}, DZ.out(100)).finished;
      demo.to(into, {opacity: "1"}, DZ.out(220));
      reveal(demo, i ? into.querySelectorAll(".filters span, .course") : into.children, {step: i ? 90 : 45});
      await demo.wait(620);
    };
    await demo.wait(2400);
    await press(demo, tabs[2]);
    await selectTab(2);
    await demo.wait(1500);
    await press(demo, $(treatments, ".flu"));

    const panel = html(detailPanel());
    screen.append(panel);
    depth(demo, base, true);
    reveal(demo, panel.querySelectorAll(".course-card, .panel-pair .btn, .panel-week .day-cell, .panel-title, .panel-records .record"), {delay: 220, step: 45});
    await demo.anim(panel, [{transform: "translateY(-100%)"}, {transform: "translateY(0)"}], DZ.spring(.5, .14)).finished;
    await demo.wait(900);
    await camera(demo, panel, "50% 17%", 1.08, 1100);
    await demo.wait(600);
    await camera(demo, panel, "", 1, 900);
    await press(demo, $(panel, ".more"));

    const list = html(measurements());
    screen.append(list);
    demo.to(panel, {translate: "-30% 0", filter: "brightness(.6)"}, DZ.spring(.5, 0));
    reveal(demo, list.querySelectorAll(".summary, .day-label, .record"), {delay: 160, step: 50});
    await demo.anim(list, [{transform: "translateX(100%)"}, {transform: "translateX(0)"}], DZ.spring(.5, 0)).finished;
    await demo.wait(1200);
    await demo.to($(list, ".records-track"), {transform: "translateY(-248px)"}, DZ.inOut(2600)).finished;
    await demo.wait(1400);
    await press(demo, $(list, ".nav-back"));
    demo.to(panel, {translate: "0% 0", filter: "brightness(1)"}, DZ.spring(.5, 0));
    await demo.to(list, {transform: "translateX(100%)"}, DZ.spring(.5, 0)).finished;
    list.remove();
    await demo.wait(700);
    await press(demo, $(panel, ".close"));
    depth(demo, base, false);
    await demo.to(panel, {transform: "translateY(-100%)"}, DZ.panel()).finished;
    panel.remove();
    await demo.wait(600);
    await press(demo, tabs[0]);
    await selectTab(0);
  }

  /* ───────── Registry, visibility and reduced motion ───────── */
  const catalog = {
    add: [buildHero, heroScript],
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
