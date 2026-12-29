"use strict";

// No network calls, tracking, cookies, or runtime dependencies.
// Replace these values with the approved release URLs when available.
const releaseLinks = {
  appStore: "",
  privacy: "",
  terms: "",
  support: "",
  contact: ""
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

const dialog = document.querySelector("#info-dialog");
const info = {
  download: ["Coming to iOS", "Dozpi is preparing for release. The App Store link will be available at launch."],
  privacy: ["Privacy Policy", "Dozpi version 1.0 is designed to work locally on your iPhone without a Dozpi account or a Dozpi-operated server. The full approved privacy policy will be available here before release."],
  terms: ["Terms of Use", "Dozpi is a medication tracking and reminder tool, not a medical advice or treatment service. The full terms will be available here before release."],
  support: ["Support", "The Dozpi support contact will be available here before release."],
  contact: ["Contact", "The Dozpi contact details will be available here before release."]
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
document.querySelectorAll("[data-info]").forEach(el => el.addEventListener("click", () => openInfo(el.dataset.info)));
dialog.querySelectorAll(".dialog-close,.dialog-ok").forEach(el => el.addEventListener("click", () => dialog.close()));
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

const resize = new ResizeObserver(entries => {
  for (const {target, contentRect} of entries) target.style.setProperty("--phone-scale", contentRect.width / 375);
});
document.querySelectorAll(".phone-viewport").forEach(el => resize.observe(el));

// Carefully staggered phone/interface demonstrations. Each component keeps its
// elapsed phase when scrolled away; no hidden animation timers.
const sequences = {
  add: [[0,3900],[1,3000],[2,650],[3,3400],[4,650],[5,1700],[6,2200],[7,650],[8,2500],[9,1800],[10,1600],[11,2600],[12,650],[13,4500]],
  "feature-add": [[0,3800],[1,5000],[2,1900]],
  reminder: [[0,4300],[1,1100],[2,2400]],
  timeline: [[0,4500],[1,4500]],
  recovery: [[0,4500],[1,1000],[2,5200]]
};
class Demo {
  constructor(node) {
    this.node = node;
    this.sequence = sequences[node.dataset.demo];
    this.index = 0;
    this.remaining = this.sequence[0][1];
    this.visible = false;
    this.timer = null;
    this.scrollFrame = 0;
    this.render(this.sequence[0][0], true);
  }
  pause() {
    this.node.classList.add("demo-paused");
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
      this.remaining = Math.max(50, this.end - performance.now());
    }
    cancelAnimationFrame(this.scrollFrame);
  }
  reset() {
    this.pause();
    this.index = 0;
    this.remaining = this.sequence[0][1];
    this.render(this.sequence[0][0], true);
  }
  render(phase, immediate = false) {
    const n = this.node;
    n.dataset.phase = phase;
    if (n.dataset.demo === "add") {
      const completed = phase === 13;
      n.querySelector(".medicine-count").textContent = completed ? "6 active medications" : "5 active medications";
      n.querySelector(".remaining").textContent = completed ? "5" : "4";
      n.querySelector(".dose-total").textContent = completed ? "6" : "5";
      // Keep message nodes stable while collapsing only the currently answered controls.
      for (const row of n.querySelectorAll("[data-show]")) {
        const shown = phase >= +row.dataset.show && phase <= +(row.dataset.until || 13);
        row.classList.toggle("revealed",shown);
      }
      n.dataset.stage = phase >= 8 ? "3" : phase >= 3 ? "2" : "1";
      if (phase === 0) {
        n.querySelector(".conversation").scrollTop = 0;
      } else if (phase !== 13) {
        this.follow(immediate);
      }
      n.querySelector(".schedule-time").textContent = phase >= 11 ? "08:00" : "09:00";
    }
    if (n.dataset.demo === "timeline") {
      n.querySelector(".upcoming-label").textContent = phase === 1 ? "Overdue" : "In 2 hours";
    }
  }
  follow(immediate) {
    const pane = this.node.querySelector(".conversation");
    const start = pane.scrollTop;
    cancelAnimationFrame(this.scrollFrame);
    const t0 = performance.now(), duration = immediate ? 0 : 780;
    function tick(now) {
      const k = duration ? Math.min(1,(now-t0)/duration) : 1;
      const ease = 1-Math.pow(1-k,3);
      // The target follows the expanding message groups as their heights settle.
      const bottom = Math.max(0,pane.scrollHeight-pane.clientHeight);
      pane.scrollTop = start+(bottom-start)*ease;
      if (k < 1) this.scrollFrame = requestAnimationFrame(tick.bind(this));
    }
    this.scrollFrame = requestAnimationFrame(tick.bind(this));
  }
  sync() {
    if (reduced.matches) { this.reset(); return; }
    if (!this.visible || document.hidden) { this.pause(); return; }
    this.node.classList.remove("demo-paused");
    if (this.timer !== null) return;
    if (this.node.dataset.demo === "add" && this.index > 0) this.follow(false);
    this.end = performance.now() + this.remaining;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.index = (this.index + 1) % this.sequence.length;
      const [phase, duration] = this.sequence[this.index];
      this.remaining = duration;
      this.render(phase);
      this.sync();
    }, this.remaining);
  }
}
const demos = new Map(Array.from(document.querySelectorAll("[data-demo]"), node => [node, new Demo(node)]));
const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const demo = demos.get(entry.target);
    demo.visible = entry.isIntersecting;
    demo.sync();
  }
}, {threshold:0.18});
demos.forEach((_, node) => visibility.observe(node));
document.addEventListener("visibilitychange", () => demos.forEach(d => d.sync()));
reduced.addEventListener("change", () => demos.forEach(d => d.sync()));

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
  reminder: [["tablet-02",19,12,93,14,"far"],["capsule-06",96,68,158,35,"near"],["softgel-10",2,93,155,-25,"mid"],["capsule-04",57,91,70,25,"far"]],
  timeline: [["softgel-07",6,15,128,22,"mid"],["tablet-04",97,15,210,-28,"near"],["capsule-07",65,95,81,12,"far"],["tablet-10",10,95,95,-18,"far"]],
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
  reminder: [["softgel-05",5,15,88,-12,"far"],["tablet-07",73,6,104,-32,"mid"],["capsule-03",2,60,178,38,"near"],["softgel-02",87,94,105,6,"far"]],
  timeline: [["capsule-01",26,5,95,32,"far"],["softgel-10",75,5,111,14,"mid"],["tablet-06",2,76,145,-6,"near"],["capsule-08",95,76,107,21,"mid"],["softgel-04",43,96,98,35,"far"]],
  recovery: [["capsule-05",2,9,142,24,"mid"],["tablet-03",95,9,132,34,"far"],["softgel-08",14,44,109,-16,"mid"],["tablet-10",85,56,123,17,"mid"],["capsule-04",12,94,119,-26,"mid"],["softgel-02",95,97,170,15,"near"]],
  faq: [["tablet-05",0,45,165,18,"near"],["capsule-10",93,14,100,-15,"far"],["softgel-01",2,85,100,16,"mid"],["tablet-07",91,96,88,-24,"far"]],
  closing: [["softgel-06",2,6,127,12,"mid"],["capsule-07",97,31,133,37,"mid"],["tablet-02",11,87,104,-15,"far"],["softgel-04",88,73,125,-12,"mid"]]
};
for (const key of Object.keys(extraLayouts)) layouts[key].push(...extraLayouts[key]);
const depths = {
  far:{blur:0,opacity:.8,pull:34,radius:340},
  mid:{blur:0,opacity:1,pull:55,radius:440},
  near:{blur:2.7,opacity:.96,pull:76,radius:535}
};
const pills = [];
const sections = new Set();
for (const section of document.querySelectorAll("[data-pills]")) {
  for (const [asset,x,y,width,angle,depth] of layouts[section.dataset.pills] || []) {
    const layer = section.querySelector(depth === "near" ? ".pills-front" : ".pills-back");
    const el = document.createElement("span");
    el.className = "pill";
    el.dataset.depth = depth;
    const d = depths[depth], w = Math.round(width*1.48);
    const mobileX = x < 50 ? Math.min(12,x) : Math.max(88,x);
    Object.entries({"--x":x+"%","--mobile-x":mobileX+"%","--y":y+"%","--w":"clamp("+Math.round(w*.32)+"px,"+(w/19.2)+"vw,"+w+"px)","--angle":angle+"deg","--blur":d.blur+"px","--opacity":d.opacity}).forEach(([k,v])=>el.style.setProperty(k,v));
    const img = document.createElement("img");
    img.src = "assets/pills/"+asset+".webp";
    img.alt = "";
    img.decoding = "async";
    img.loading = section.dataset.pills === "hero" ? "eager" : "lazy";
    img.draggable = false;
    el.append(img);
    layer.append(el);
    pills.push({el, section, depth:d, x:0,y:0,vx:0,vy:0, applied:""});
  }
}
const visibleSections = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) sections.add(entry.target);
    else sections.delete(entry.target);
  }
  wake();
}, {rootMargin:"150px"});
document.querySelectorAll("[data-pills]").forEach(el => visibleSections.observe(el));

let pointer = null, frame = 0, lastTime = 0;
function resetPills() {
  pointer = null;
  if (frame) cancelAnimationFrame(frame);
  frame = 0; lastTime = 0;
  for (const p of pills) {
    p.x=p.y=p.vx=p.vy=0;
    p.el.style.translate = p.applied = "";
  }
}
function wake() {
  if (!frame && !document.hidden && !reduced.matches && finePointer.matches) {
    lastTime = 0;
    frame = requestAnimationFrame(movePills);
  }
}
// Analytic critically damped spring, independent of display refresh rate.
// A bounded continuous vector field avoids direction jumps at the sprite center.
function spring(value, velocity, target, dt) {
  const omega = 7.6, e = value-target, v = velocity+omega*e;
  const decay = Math.exp(-omega*dt);
  return [target+(e+v*dt)*decay,(velocity-omega*v*dt)*decay];
}
function movePills(time) {
  frame = 0;
  if (document.hidden || reduced.matches || !finePointer.matches) {resetPills();return;}
  const dt = lastTime ? Math.min(.05,(time-lastTime)/1000) : 1/60;
  lastTime = time;
  let moving = false;
  // All geometry reads precede writes; only sections near the viewport are measured.
  const measurements = pills.map(p => {
    if (!sections.has(p.section) || !p.el.offsetWidth) return null;
    const r = p.el.getBoundingClientRect();
    return {cx:r.left+r.width/2-p.x,cy:r.top+r.height/2-p.y};
  });
  const scale = Math.min(1,Math.max(.65,innerWidth/1440));
  pills.forEach((p,i) => {
    const m = measurements[i];
    let tx=0,ty=0;
    if (pointer && m) {
      const dx=pointer.x-m.cx,dy=pointer.y-m.cy, radius=p.depth.radius*scale;
      const u=Math.hypot(dx,dy)/radius;
      if (u<1) {
        const gain=(1-u)**2 * (p.depth.pull*scale/radius) * 6.75;
        tx=dx*gain;ty=dy*gain;
      }
    }
    [p.x,p.vx]=spring(p.x,p.vx,tx,dt);
    [p.y,p.vy]=spring(p.y,p.vy,ty,dt);
    if (Math.abs(tx-p.x)+Math.abs(ty-p.y)+Math.abs(p.vx)+Math.abs(p.vy)>.045) moving=true;
    else {p.x=tx;p.y=ty;p.vx=p.vy=0;}
    const next=Math.abs(p.x)+Math.abs(p.y)>.03 ? p.x.toFixed(2)+"px "+p.y.toFixed(2)+"px" : "";
    if(next!==p.applied) {p.el.style.translate=next;p.applied=next;}
  });
  if (moving) frame=requestAnimationFrame(movePills);
}
window.addEventListener("pointermove",e => {
  if (e.pointerType === "touch" || reduced.matches || !finePointer.matches) return;
  pointer={x:e.clientX,y:e.clientY};wake();
},{passive:true});
document.addEventListener("pointerleave",()=>{pointer=null;wake();});
window.addEventListener("blur",()=>{pointer=null;wake();});
window.addEventListener("scroll",wake,{passive:true});
window.addEventListener("resize",wake,{passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden)resetPills();});
reduced.addEventListener("change",resetPills);
finePointer.addEventListener("change",resetPills);

// Smooth discrete wheel steps. Touch scrolling and native trackpad gestures keep
// their OS momentum; keys, scrollbar drag, zoom and nested scroll areas stay native.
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
  wheelCurrent+=(wheelTarget-wheelCurrent)*(1-Math.exp(-dt*12));
  if(Math.abs(wheelTarget-wheelCurrent)<.45) {
    window.scrollTo({top:wheelTarget,behavior:"instant"});
    stopWheel();return;
  }
  window.scrollTo({top:wheelCurrent,behavior:"instant"});
  wheelFrame=requestAnimationFrame(scrollWheel);
}
window.addEventListener("wheel",e=>{
  if(reduced.matches||!finePointer.matches||e.ctrlKey||e.shiftKey||!e.cancelable||
     Math.abs(e.deltaX)>Math.abs(e.deltaY)||dialog.open) {stopWheel();return;}
  // Small fractional pixel deltas come from a touchpad, whose momentum is already smooth.
  if(e.deltaMode===0 && (Math.abs(e.deltaY)<45 || !Number.isInteger(e.deltaY))) {stopWheel();return;}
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
reduced.addEventListener("change",stopWheel);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopWheel();});
