"use strict";

// No network calls, tracking, cookies, or runtime dependencies.
// Replace these values with the approved release URLs when available.
const releaseLinks = {
  appStore: ""
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

const dialog = document.querySelector("#info-dialog");
const info = {
  download: ["Coming to iOS", "Dozpi is preparing for release. The App Store link will be available at launch."]
};
function openInfo(kind) {
  const url = releaseLinks[kind === "download" ? "appStore" : kind];
  if (url) {
    location.assign(url);
    return;
  }
  const [title, body] = info[kind];
  document.querySelector("#dialog-title").textContent = title;
  document.querySelector("#dialog-text").textContent = body;
  dialog.showModal();
}
document.querySelectorAll("[data-download]").forEach(el => el.addEventListener("click", () => openInfo("download")));
dialog.querySelectorAll(".dialog-close,.dialog-ok").forEach(el => el.addEventListener("click", () => dialog.close()));
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

// Original assets, with intentionally uneven positions, three depth planes and
// fixed resting coordinates. [sprite, x%, y%, width@1920, rotation, depth]
const layouts = {
  hero: [
    ["tablet-03",8,15,108,-20,"far"], ["softgel-02",88,10,95,16,"far"],
    ["capsule-03",1,35,225,-27,"near"], ["softgel-04",94,33,160,-8,"mid"],
    ["tablet-07",17,58,102,14,"far"], ["capsule-08",84,67,180,18,"mid"],
    ["softgel-05",2,77,275,25,"near"], ["tablet-09",96,91,180,-18,"near"],
    ["capsule-02",32,93,65,-40,"far"], ["softgel-08",67,87,76,15,"far"]
  ],
  add: [["capsule-09",8,9,91,20,"far"],["softgel-03",96,15,132,22,"mid"],["tablet-05",0,86,180,-18,"near"],["softgel-09",50,91,82,-10,"far"]],
  reminder: [["tablet-02",19,12,93,14,"far"],["capsule-06",99,86,158,35,"near"],["softgel-10",2,93,155,-25,"mid"],["capsule-04",57,91,70,25,"far"]],
  timeline: [["softgel-07",6,15,128,22,"mid"],["tablet-04",100,3,190,-28,"near"],["capsule-07",65,95,81,12,"far"],["tablet-10",10,95,95,-18,"far"]],
  recovery: [["tablet-01",13,23,105,-20,"far"],["capsule-10",88,26,155,8,"mid"],["softgel-06",4,68,242,22,"near"],["tablet-06",89,84,108,14,"far"],["capsule-01",24,91,82,15,"far"],["softgel-01",98,52,234,-24,"near"]],
  faq: [["softgel-04",4,18,120,21,"far"],["capsule-03",98,71,200,-10,"near"]],
  closing: [["capsule-05",13,24,110,15,"far"],["tablet-08",85,15,110,14,"mid"],["softgel-09",2,72,200,-25,"near"],["capsule-09",96,92,155,15,"near"]]
};
// More sprites in the negative space and along the edges, not across the copy.
const extraLayouts = {
  hero: [
    ["capsule-07",3,5,106,38,"mid"],["tablet-06",96,5,98,-30,"far"],["softgel-01",19,12,65,-16,"far"],
    ["tablet-08",85,23,85,32,"mid"],["capsule-10",12,40,130,31,"mid"],["tablet-02",95,50,154,-15,"mid"],
    ["softgel-09",28,63,92,-20,"far"],["capsule-01",73,59,126,37,"mid"],["tablet-01",17,86,125,-14,"mid"],
    ["softgel-03",90,83,115,22,"far"],["capsule-06",59,97,135,-18,"far"]
  ],
  add: [["tablet-09",4,7,108,24,"far"],["capsule-02",72,4,125,-28,"mid"],["softgel-07",98,53,138,20,"mid"],["capsule-05",16,98,118,22,"mid"],["tablet-04",94,90,160,-21,"near"]],
  reminder: [["softgel-05",5,15,88,-12,"far"],["tablet-07",73,6,104,-32,"mid"],["capsule-03",0,92,178,38,"near"],["softgel-02",87,94,105,6,"far"]],
  timeline: [["capsule-01",26,5,95,32,"far"],["softgel-10",75,5,111,14,"mid"],["tablet-06",2,76,145,-6,"near"],["capsule-08",95,76,107,21,"mid"],["softgel-04",43,96,98,35,"far"]],
  recovery: [["capsule-05",2,9,142,24,"mid"],["tablet-03",95,9,132,34,"far"],["softgel-08",14,44,109,-16,"mid"],["tablet-10",85,56,123,17,"mid"],["capsule-04",12,94,119,-26,"mid"],["softgel-02",95,97,170,15,"near"]],
  faq: [["tablet-05",0,45,165,18,"near"],["capsule-10",93,14,100,-15,"far"],["softgel-01",2,85,100,16,"mid"],["tablet-07",91,96,88,-24,"far"]],
  closing: [["softgel-06",2,6,127,12,"mid"],["capsule-07",97,31,133,37,"mid"],["tablet-02",11,87,104,-15,"far"],["softgel-04",88,73,125,-12,"mid"]]
};
for (const key of Object.keys(extraLayouts)) layouts[key].push(...extraLayouts[key]);
// Three planes: small and sharp behind the content, the sharp main layer, and a soft foreground.
// travel: how far a pill may fly towards the cursor; radius: how far away it notices the cursor;
// speed: spring frequency. Far pills drift lazily, near ones follow briskly, which reads as depth.
const depths = {
  far:{travel:90,radius:560,speed:1.2},
  mid:{travel:180,radius:700,speed:2.4},
  near:{travel:300,radius:800,speed:4.2}
};
// Second pill layout, for comparison: open the site with ?pills=2.
// One plane of top-view pills lying densely on the surface, clear of the content and of each other.
const surface = new URLSearchParams(location.search).get("pills") === "2";
// Sprite pixel sizes (scripts/cut-surface-pills.swift): the pill's longer side is 320px, the rest is its shadow.
const surfaceSizes = {"capsule-1":[384,196],"capsule-2":[384,241],"capsule-3":[384,355],"capsule-4":[317,384],"capsule-5":[201,384],"capsule-6":[262,384],"capsule-7":[379,384],"capsule-8":[325,384],"capsule-9":[384,219],"softgel-1":[384,230],"softgel-2":[384,253],"softgel-3":[384,349],"softgel-4":[309,384],"softgel-5":[247,384],"softgel-6":[269,384],"softgel-7":[384,367],"softgel-8":[384,255],"softgel-9":[384,224],"tablet-1":[380,384],"tablet-2":[381,384],"tablet-3":[381,384],"tablet-4":[379,384],"tablet-5":[380,384],"tablet-6":[380,384],"tablet-7":[382,384],"tablet-8":[381,384],"tablet-9":[381,384]};
// Direction of each sprite's long axis, degrees clockwise from horizontal, in sheet order.
const axes = {capsule:[0,-14,-40,-58,90,-71,45,57,7], softgel:[0,-10,-36,-58,90,70,45,15,0]};
// Longer side relative to a capsule, and width to length. A pill is a run of circles along its axis.
const shapes = {capsule:{length:1,width:.41}, softgel:{length:.94,width:.56}, tablet:{length:.84,width:1}};
// The pull towards the cursor: every pill shifts by PULL of its distance, fading out over SIGMA.
// Neighbours can close in by at most PULL of the space between their centres, which the layout leaves free.
const PULL = .4, SIGMA = 520;
function sway(dx, dy, scale) {
  const k = PULL * Math.exp(-(dx * dx + dy * dy) / (2 * (SIGMA * scale) ** 2));
  return [dx * k, dy * k];
}
function shapeOf(type, index, size) {
  const length = size * shapes[type].length, r = length * shapes[type].width / 2;
  const angle = (axes[type]?.[index - 1] || 0) * Math.PI / 180, reach = length / 2 - r;
  const steps = reach > 1 ? [-1, -.5, 0, .5, 1] : [0];
  return {r, bound: length / 2, circles: steps.map(t => [Math.cos(angle) * reach * t, Math.sin(angle) * reach * t])};
}
// The same seed gives the same scatter on every visit.
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function clearOf(a, ax, ay, b) {
  const apart = Math.hypot(ax - b.hx, ay - b.hy);
  if (apart * (1 - PULL) > a.bound + b.shape.bound + 6) return true;
  const space = Math.max(6, PULL * apart + 2);
  return a.circles.every(([x1, y1]) => b.shape.circles.every(([x2, y2]) =>
    Math.hypot(ax + x1 - b.hx - x2, ay + y1 - b.hy - y2) >= a.r + b.shape.r + space));
}
function scatter(group, number) {
  const layer = group.section.querySelector(".pills-back");
  layer.textContent = "";
  group.pills = [];
  const W = layer.clientWidth, H = layer.clientHeight;
  if (!W || !H) return; // hidden on phones
  const boxes = contentBoxes(group.section), next = random(number * 97 + 11);
  const size = Math.max(64, Math.min(132, innerWidth * .068));
  const types = Object.keys(shapes);
  const wanted = Math.round(W * H / (size * size * 7.5));
  const live = sections.has(group.section) && finePointer.matches && !reducedMotion.matches;
  let type = types[number % 3];
  for (let attempt = 0; attempt < 9000 && group.pills.length < wanted; attempt++) {
    const index = 1 + Math.floor(next() * 9), shape = shapeOf(type, index, size);
    // Drawn towards the sides: the nearer the middle of the page, the fewer pills.
    const inward = next() ** 2 * (W / 2 - shape.bound);
    const x = next() < .5 ? shape.bound + inward : W - shape.bound - inward, y = shape.bound + next() * (H - shape.bound * 2);
    if (shape.circles.some(([cx, cy]) => boxes.some(box => hitsBox(x + cx, y + cy, shape.r + 48, box)))) continue;
    if (!group.pills.every(other => clearOf(shape, x, y, other))) continue;
    const name = type + "-" + index, [pw, ph] = surfaceSizes[name];
    const el = document.createElement("span"), img = document.createElement("img");
    el.className = live ? "pill live" : "pill";
    el.style.cssText = `width:${(pw * size * shapes[type].length / 320).toFixed(1)}px;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px`;
    img.src = "assets/pills/surface/" + name + ".webp";
    img.alt = "";
    img.width = pw;
    img.height = ph;
    img.decoding = "async";
    img.loading = "lazy";
    img.draggable = false;
    el.append(img);
    layer.append(el);
    group.pills.push({el, shape, hx:x, hy:y, x:0, y:0, px:0, py:0, vx:0, vy:0, applied:""});
    // A different kind next, picked at random, so the types stay mixed.
    type = types[(types.indexOf(type) + 1 + Math.floor(next() * 2)) % 3];
  }
}
const pills = [];
const groups = [];
const sections = new Set();
for (const section of document.querySelectorAll("[data-pills]")) {
  const group = {section, pills: []};
  groups.push(group);
  for (const [asset,x,y,width,angle,depth] of surface ? [] : layouts[section.dataset.pills] || []) {
    const layer = section.querySelector(depth === "near" ? ".pills-front" : ".pills-back");
    const el = document.createElement("span");
    el.className = "pill";
    el.dataset.depth = depth;
    const d = depths[depth], w = Math.round(width*1.48);
    Object.entries({"--w":"clamp("+Math.round(w*.32)+"px,"+(w/19.2)+"vw,"+w+"px)","--angle":angle+"deg"}).forEach(([k,v])=>el.style.setProperty(k,v));
    const img = document.createElement("img");
    img.src = "assets/pills/"+(depth === "near" ? "blur/" : "")+asset+".webp";
    img.alt = "";
    img.decoding = "async";
    img.loading = section.dataset.pills === "hero" ? "eager" : "lazy";
    img.draggable = false;
    el.append(img);
    layer.append(el);
    const pill = {el, asset, atX:x/100, atY:y/100, depth:d, r:0, hx:0, hy:0, x:0, y:0, px:0, py:0, vx:0, vy:0, applied:""};
    group.pills.push(pill);
    pills.push(pill);
  }
}

// Sprite proportions (assets/pills/manifest.json), needed before the lazy images load.
const ratios = {"capsule-01":1.395,"capsule-02":0.992,"capsule-03":0.445,"capsule-04":2.401,"capsule-05":0.911,"capsule-06":0.702,"capsule-07":0.794,"capsule-08":0.786,"capsule-09":0.794,"capsule-10":0.477,"tablet-01":0.865,"tablet-02":0.965,"tablet-03":1.035,"tablet-04":1.551,"tablet-05":0.961,"tablet-06":0.845,"tablet-07":0.680,"tablet-08":0.960,"tablet-09":0.893,"tablet-10":0.709,"softgel-01":0.986,"softgel-02":1.059,"softgel-03":0.748,"softgel-04":1.615,"softgel-05":0.814,"softgel-06":0.701,"softgel-07":0.736,"softgel-08":0.871,"softgel-09":0.853,"softgel-10":0.592};
const GAP = 14;

// Text, buttons, phones and cards, in section coordinates.
function contentBoxes(section) {
  const base = section.getBoundingClientRect(), boxes = [];
  const add = r => { if (r.width && r.height) boxes.push({l:r.left-base.left,t:r.top-base.top,r:r.right-base.left,b:r.bottom-base.top}); };
  section.querySelectorAll(".wordmark,.title img,.download,.phone,.card,.blister-box,.faq-list").forEach(el => {
    const r = el.getBoundingClientRect(), stage = el.closest(".phone-stage");
    add(stage ? new DOMRect(r.left, stage.getBoundingClientRect().top, r.width, r.height) : r);
  });
  section.querySelectorAll(".content p").forEach(el => {
    if (el.closest("details")) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    add(range.getBoundingClientRect());
  });
  return boxes;
}
const hitsBox = (x, y, r, box) => Math.hypot(x - Math.max(box.l, Math.min(box.r, x)), y - Math.max(box.t, Math.min(box.b, y))) < r;

// Deterministic resting places: each pill takes its designed spot or the nearest free one,
// so no two ever overlap. A pill with no room left on a small screen is left out.
function placePills() {
  resetPills();
  if (surface) {
    groups.forEach(scatter);
    pills.splice(0, pills.length, ...groups.flatMap(g => g.pills));
    wake();
    return;
  }
  const wide = innerWidth > 900, narrow = innerWidth <= 640;
  for (const group of groups) {
    const layer = group.section.querySelector(".pills-back");
    const W = layer.clientWidth, H = layer.clientHeight;
    const boxes = contentBoxes(group.section);
    const placed = [];
    for (const p of group.pills) {
      p.el.hidden = false;
      const w = p.el.offsetWidth, h = w * ratios[p.asset];
      p.r = Math.max(w, h) * (p.asset.startsWith("capsule") ? .52 : .48);
      // On wide screens every pill is shown whole; phones let them run off the edge.
      const minX = wide ? w / 2 + 8 : 0, maxX = W - minX;
      const atX = narrow ? (p.atX < .5 ? Math.min(.1, p.atX) : Math.max(.9, p.atX)) : p.atX;
      const wantX = Math.max(minX, Math.min(maxX, atX * W));
      const wantY = Math.max(h / 2, Math.min(H - h / 2, p.atY * H));
      const free = (x, y) => x >= minX && x <= maxX && y >= h / 2 && y <= H - h / 2 &&
        placed.every(o => Math.hypot(x - o.hx, y - o.hy) >= p.r + o.r + GAP) &&
        (!wide || !boxes.some(box => hitsBox(x, y, p.r, box)));
      let spot = free(wantX, wantY) ? [wantX, wantY] : null;
      for (let ring = 1; !spot && ring <= (wide ? 28 : 8); ring++) {
        for (let k = 0; !spot && k < ring * 8; k++) {
          const a = k / (ring * 8) * Math.PI * 2, x = wantX + Math.cos(a) * ring * 18, y = wantY + Math.sin(a) * ring * 18;
          if (free(x, y)) spot = [x, y];
        }
      }
      p.el.hidden = !spot;
      if (!spot) continue;
      [p.hx, p.hy] = spot;
      p.el.style.left = p.hx.toFixed(1) + "px";
      p.el.style.top = p.hy.toFixed(1) + "px";
      placed.push(p);
    }
  }
  wake();
}

const visibleSections = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) sections.add(entry.target);
    else sections.delete(entry.target);
    for (const el of entry.target.querySelectorAll(".pill")) el.classList.toggle("live", entry.isIntersecting && finePointer.matches && !reducedMotion.matches);
  }
  wake();
}, {rootMargin:"150px"});
document.querySelectorAll("[data-pills]").forEach(el => visibleSections.observe(el));

let pointer = null, frame = 0, lastTime = 0;
function resetPills() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0; lastTime = 0;
  for (const p of pills) {
    p.x=p.y=p.px=p.py=p.vx=p.vy=0;
    p.el.style.translate = p.applied = "";
  }
}
function wake() {
  if (!frame && !document.hidden && !reducedMotion.matches && finePointer.matches) {
    lastTime = 0;
    frame = requestAnimationFrame(movePills);
  }
}
// Analytic critically damped spring, independent of display refresh rate.
// A low frequency makes the pills drift towards the cursor rather than snap to it.
function spring(value, velocity, target, dt, omega) {
  const e = value-target, v = velocity+omega*e;
  const decay = Math.exp(-omega*dt);
  return [target+(e+v*dt)*decay,(velocity-omega*v*dt)*decay];
}
// Where a pill wants to be, relative to home: most of the way to the cursor, up to its travel,
// fading in smoothly from the edge of the zone. It never passes the cursor, so it cannot flip.
function attraction(dx, dy, travel, radius) {
  const distance = Math.hypot(dx, dy);
  if (distance >= radius || distance === 0) return [0, 0];
  const t = Math.min(1, (radius - distance) / (radius * .55));
  const strength = Math.min(distance * .85, travel) * t * t * (3 - 2 * t);
  return [dx / distance * strength, dy / distance * strength];
}
function movePills(time) {
  frame = 0;
  if (document.hidden || reducedMotion.matches || !finePointer.matches) {resetPills();return;}
  const dt = lastTime ? Math.min(.05,(time-lastTime)/1000) : 1/60;
  lastTime = time;
  let moving = false;
  // All geometry reads precede writes; only sections near the viewport move.
  const active = groups.filter(g => sections.has(g.section)).map(g => [g, g.section.querySelector(".pills-back").getBoundingClientRect()]);
  const scale = Math.min(1.2,Math.max(.65,innerWidth/1440));
  for (const [group, rect] of active) {
    for (const p of group.pills) {
      if (p.el.hidden) continue;
      let tx=0,ty=0;
      if (pointer) {
        const dx=pointer.x-rect.left-p.hx, dy=pointer.y-rect.top-p.hy;
        [tx,ty]=surface ? sway(dx,dy,scale) : attraction(dx,dy,p.depth.travel*scale,p.depth.radius*scale);
      }
      // One spring for the whole surface keeps its pills from running into each other.
      const speed=surface ? 3.2 : p.depth.speed;
      [p.x,p.vx]=spring(p.x,p.vx,tx,dt,speed);
      [p.y,p.vy]=spring(p.y,p.vy,ty,dt,speed);
      if (!pointer && Math.abs(p.x)+Math.abs(p.y)+Math.abs(p.vx)+Math.abs(p.vy)<.2) p.x=p.y=p.vx=p.vy=0;
    }
    for (const p of group.pills) {
      const next=Math.abs(p.x)+Math.abs(p.y)>.05 ? p.x.toFixed(1)+"px "+p.y.toFixed(1)+"px" : "";
      if(next!==p.applied) {p.el.style.translate=next;p.applied=next;}
      // Run until the drift has really ended: its last pixels are slower than one step per frame.
      if(Math.abs(p.x-p.px)+Math.abs(p.y-p.py)>.01 || (!pointer && (p.x||p.y))) moving=true;
      p.px=p.x; p.py=p.y;
    }
  }
  if (moving) frame=requestAnimationFrame(movePills);
}
window.addEventListener("pointermove",e => {
  if (e.pointerType === "touch" || reducedMotion.matches || !finePointer.matches) return;
  pointer={x:e.clientX,y:e.clientY};wake();
},{passive:true});
document.documentElement.addEventListener("pointerleave",()=>{pointer=null;wake();});
window.addEventListener("blur",()=>{pointer=null;wake();});
window.addEventListener("scroll",wake,{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)resetPills();});
reducedMotion.addEventListener("change",resetPills);
finePointer.addEventListener("change",resetPills);
// Lay out once fonts and images have given the sections their size, then on width changes.
let placedWidth = 0;
const replace = () => { placedWidth = innerWidth; placePills(); };
replace();
window.addEventListener("load", replace);
window.addEventListener("resize", () => { if (innerWidth !== placedWidth) requestAnimationFrame(replace); }, {passive:true});

// Inertial page scrolling for mouse wheels and trackpads alike. Touch scrolling,
// keys, zoom and nested scroll areas stay native.
let wheelFrame=0, wheelTarget=0, wheelCurrent=0, wheelTime=0;
function stopWheel() {
  if(wheelFrame) cancelAnimationFrame(wheelFrame);
  wheelFrame=0;
  document.documentElement.classList.remove("wheel-scrolling");
}
function scrollWheel(t) {
  const dt=wheelTime ? Math.min(.05,(t-wheelTime)/1000) : 1/60;
  wheelTime=t;
  wheelTarget=Math.max(0,Math.min(wheelTarget,document.documentElement.scrollHeight-innerHeight));
  wheelCurrent+=(wheelTarget-wheelCurrent)*(1-Math.exp(-dt*7.5));
  if(Math.abs(wheelTarget-wheelCurrent)<.45) {
    window.scrollTo({top:wheelTarget,behavior:"instant"});
    stopWheel();return;
  }
  window.scrollTo({top:wheelCurrent,behavior:"instant"});
  wheelFrame=requestAnimationFrame(scrollWheel);
}
window.addEventListener("wheel",e=>{
  if(reducedMotion.matches||!finePointer.matches||e.ctrlKey||e.shiftKey||!e.cancelable||
     Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.querySelector("dialog[open]")) {stopWheel();return;}
  for(let n=e.target;n&&n!==document.body;n=n.parentElement) {
    if(n instanceof HTMLElement && n.scrollHeight>n.clientHeight+1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) {stopWheel();return;}
  }
  e.preventDefault();
  const amount=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
  if(!wheelFrame){wheelCurrent=wheelTarget=window.scrollY;wheelTime=0;document.documentElement.classList.add("wheel-scrolling");}
  wheelTarget=Math.max(0,Math.min(wheelTarget+amount,document.documentElement.scrollHeight-innerHeight));
  if(!wheelFrame)wheelFrame=requestAnimationFrame(scrollWheel);
},{passive:false});
for(const event of ["pointerdown","touchstart","keydown","resize","blur","hashchange"])window.addEventListener(event,stopWheel,{passive:true});
reducedMotion.addEventListener("change",stopWheel);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopWheel();});

// Questions open and close by height instead of jumping.
for (const details of document.querySelectorAll(".faq details")) {
  const summary = details.querySelector("summary");
  let running = null;
  summary.addEventListener("click", event => {
    if (reducedMotion.matches) return;
    event.preventDefault();
    const from = details.offsetHeight;
    const opening = !details.open || details.classList.contains("closing-answer");
    running?.cancel();
    details.open = true;
    details.classList.toggle("closing-answer", !opening);
    details.style.height = "";
    const border = details.offsetHeight - details.clientHeight;
    const to = opening ? details.offsetHeight : summary.offsetHeight + border;
    details.style.overflow = "hidden";
    running = details.animate([{height: from + "px"}, {height: to + "px"}], {duration: 620, easing: "cubic-bezier(.65,0,.25,1)"});
    running.onfinish = () => {
      details.style.overflow = "";
      if (!opening) details.open = false;
      details.classList.remove("closing-answer");
      running = null;
    };
  });
}

// Scroll-linked details of the lower page: the price panel tilts in depth, the footer's arc flattens.
const pricingPanel = document.querySelector(".pricing-panel");
const footer = document.querySelector(".footer");
const arc = document.querySelector(".footer-arc");
let decorFrame = 0;
function decorate() {
  decorFrame = 0;
  const clamp = v => Math.max(0, Math.min(1, v));
  const panel = pricingPanel.parentElement.getBoundingClientRect();
  // 1 below the window, 0 from the moment it reaches the middle: after that it stands straight.
  const q = reducedMotion.matches ? 0 : clamp((panel.top + panel.height / 2 - innerHeight / 2) / ((innerHeight + panel.height) / 2));
  pricingPanel.style.setProperty("--q", q.toFixed(4));
  const box = footer.getBoundingClientRect();
  const shown = Math.max(0, Math.min(1, (innerHeight - box.top) / Math.min(box.height, innerHeight)));
  arc.style.height = (reducedMotion.matches ? 0 : (1 - shown) * Math.min(160, innerWidth * .11)).toFixed(1) + "px";
}
const requestDecor = () => { decorFrame ||= requestAnimationFrame(decorate); };
for (const event of ["scroll", "resize", "load"]) window.addEventListener(event, requestDecor, {passive: true});
reducedMotion.addEventListener("change", requestDecor);
decorate();

// Price in the visitor's currency. The country comes from the hosting provider's own header (api/geo.js).
// These points are placeholders until they are matched with the App Store Connect price tier.
const prices = {
  US: "$0.99", GB: "£0.99", CH: "CHF 1.00", RU: "99 ₽", BY: "2,99 Br", KZ: "499 ₸", UA: "39,99 ₴", PL: "4,99 zł", CZ: "25 Kč",
  SE: "12 kr", NO: "12 kr", DK: "9 kr", TR: "₺39,99", GE: "$0.99", AE: "AED 3.99", IL: "₪3.90", IN: "₹99", CN: "¥8", JP: "¥160",
  KR: "₩1,500", CA: "CA$1.39", AU: "A$1.49", NZ: "NZ$1.69", BR: "R$ 5,90", MX: "MX$19"
};
async function localPrice() {
  let country = new URLSearchParams(location.search).get("country");
  if (!country) {
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return; // no edge functions locally
    try { country = (await (await fetch("api/geo")).json()).country; } catch { return; }
  }
  const text = prices[String(country).toUpperCase()];
  if (!text) return; // the euro price of the design stays
  const price = document.querySelector(".price");
  price.innerHTML = `<span class="price-text">${text}</span>`;
}
localPrice();

// Footer pages open as a sheet over the site. The address follows, so Back closes it and a reload
// (or a visit without scripts) shows the same text as a standalone page.
const popup = document.querySelector("#page-popup");
const popupScroll = popup.querySelector(".popup-scroll");
async function showPage(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(response.status);
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    popup.querySelector(".doc").innerHTML = page.querySelector(".doc").innerHTML;
  } catch { location.assign(url); return false; }
  stopWheel();
  document.documentElement.classList.add("modal-open");
  if (!popup.open) popup.showModal();
  popupScroll.scrollTop = 0;
  popupScroll.focus({preventScroll: true});
  return true;
}
for (const link of document.querySelectorAll(".footer nav a")) {
  link.addEventListener("click", async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    const url = link.getAttribute("href");
    if (await showPage(url)) history.pushState({popup: url}, "", url);
  });
}
popup.querySelector(".popup-close").addEventListener("click", () => popup.close());
popup.addEventListener("click", event => { if (event.target === popup) popup.close(); });
popup.addEventListener("close", () => {
  document.documentElement.classList.remove("modal-open");
  if (history.state?.popup) history.back();
});
window.addEventListener("popstate", event => {
  if (event.state?.popup) showPage(event.state.popup);
  else if (popup.open) popup.close();
});
