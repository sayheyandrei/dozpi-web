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
  add: [[0,2700],[1,2600],[2,3000],[3,3300],[4,2700],[5,2400],[6,1400],[7,2700],[8,1000]],
  "feature-add": [[0,2400],[1,3400],[2,1400]],
  reminder: [[0,2200],[1,1700],[2,2600]],
  timeline: [[0,3200],[1,3200]],
  recovery: [[0,3600],[1,1500],[2,3900]]
};
class Demo {
  constructor(node) {
    this.node = node;
    this.sequence = sequences[node.dataset.demo];
    this.index = 0;
    this.remaining = this.sequence[0][1];
    this.visible = false;
    this.timer = null;
  }
  pause() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
      this.remaining = Math.max(50, this.end - performance.now());
    }
  }
  reset() {
    this.pause();
    this.index = 0;
    this.remaining = this.sequence[0][1];
    this.node.dataset.phase = this.sequence[0][0];
  }
  sync() {
    if (reduced.matches) { this.reset(); return; }
    if (!this.visible || document.hidden) { this.pause(); return; }
    if (this.timer !== null) return;
    this.end = performance.now() + this.remaining;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.index = (this.index + 1) % this.sequence.length;
      const [phase, duration] = this.sequence[this.index];
      this.node.dataset.phase = phase;
      this.remaining = duration;
      // The success state only updates the illustrative local preview.
      if (this.node.dataset.demo === "add") {
        this.node.querySelector(".medicine-count").textContent = phase === 7 ? "6 active medications" : "5 active medications";
      }
      if (this.node.dataset.demo === "timeline") {
        const label = this.node.querySelector(".upcoming-label");
        label.textContent = phase === 1 ? "Missed" : "Upcoming";
      }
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
const depths = {
  far:{blur:1.4,opacity:.65,pull:17,radius:180},
  mid:{blur:0,opacity:.95,pull:29,radius:260},
  near:{blur:8,opacity:.9,pull:43,radius:330}
};
const pills = [];
const sections = new Set();
for (const section of document.querySelectorAll("[data-pills]")) {
  for (const [asset,x,y,width,angle,depth] of layouts[section.dataset.pills] || []) {
    const layer = section.querySelector(depth === "near" ? ".pills-front" : ".pills-back");
    const el = document.createElement("span");
    el.className = "pill";
    const d = depths[depth];
    Object.entries({"--x":x+"%","--y":y+"%","--w":"clamp(42px,"+(width/19.2)+"vw,"+width+"px)","--angle":angle+"deg","--blur":d.blur+"px","--opacity":d.opacity}).forEach(([k,v])=>el.style.setProperty(k,v));
    const img = document.createElement("img");
    img.src = "assets/pills/"+asset+".webp";
    img.alt = "";
    img.decoding = "async";
    img.loading = section.dataset.pills === "hero" ? "eager" : "lazy";
    img.draggable = false;
    el.append(img);
    layer.append(el);
    pills.push({el, section, depth:d, x:0,y:0,vx:0,vy:0});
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
    p.el.style.translate = "";
  }
}
function wake() {
  if (!frame && !document.hidden && !reduced.matches && finePointer.matches) {
    lastTime = 0;
    frame = requestAnimationFrame(movePills);
  }
}
function movePills(time) {
  frame = 0;
  if (document.hidden || reduced.matches || !finePointer.matches) {resetPills();return;}
  const dt = lastTime ? Math.min(2,(time-lastTime)/16.67) : 1;
  lastTime = time;
  let moving = false;
  const measurements = pills.map(p => {
    if (!sections.has(p.section) || !p.el.offsetWidth) return null;
    const r = p.el.getBoundingClientRect();
    return {cx:r.left+r.width/2-p.x,cy:r.top+r.height/2-p.y};
  });
  pills.forEach((p,i) => {
    const m = measurements[i];
    let tx=0,ty=0;
    if (pointer && m) {
      const dx=pointer.x-m.cx,dy=pointer.y-m.cy,dist=Math.hypot(dx,dy);
      if (dist>0 && dist<p.depth.radius) {
        const falloff=(1-dist/p.depth.radius);
        const strength=p.depth.pull*falloff*falloff;
        tx=dx/dist*strength;ty=dy/dist*strength;
      }
    }
    const damp=Math.pow(.76,dt);
    p.vx=(p.vx+(tx-p.x)*.10*dt)*damp;p.vy=(p.vy+(ty-p.y)*.10*dt)*damp;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    const residual=Math.abs(tx-p.x)+Math.abs(ty-p.y)+Math.abs(p.vx)+Math.abs(p.vy);
    if (residual>.045) moving=true;
    else {p.x=tx;p.y=ty;p.vx=p.vy=0;}
    p.el.style.translate = Math.abs(p.x)+Math.abs(p.y)>.03 ? p.x.toFixed(2)+"px "+p.y.toFixed(2)+"px" : "";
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
