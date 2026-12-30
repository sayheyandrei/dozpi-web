"use strict";
// Motion primitives shared by the demos. Springs use the same (duration, bounce) pairs as DozpiMotion.swift.
// Every delay is itself a Web Animation, so pausing a demo's animations freezes its whole script.
// The demos play like a presentation film, so every timing from the app is stretched by TEMPO
// and eased harder at both ends.
const DZ = (() => {
  const cache = new Map();
  const TEMPO = 1.35;
  function spring(response, bounce = 0) {
    response *= TEMPO;
    const key = response + "/" + bounce;
    if (cache.has(key)) return cache.get(key);
    const zeta = 1 - bounce, w = 2 * Math.PI / response;
    const at = t => {
      if (zeta >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
      const wd = w * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + zeta * w / wd * Math.sin(wd * t));
    };
    const settle = response * 1.6, n = 48, points = [];
    for (let i = 0; i <= n; i++) points.push(i === n ? 1 : +at(settle * i / n).toFixed(4));
    const linear = "linear(" + points.join(",") + ")";
    const supported = window.CSS && CSS.supports("animation-timing-function", linear);
    const result = {duration: settle * 1000, easing: supported ? linear : "cubic-bezier(.22,1,.36,1)"};
    cache.set(key, result);
    return result;
  }
  return {
    spring,
    out: ms => ({duration: ms * TEMPO, easing: "cubic-bezier(.16,1,.3,1)"}),
    inOut: ms => ({duration: ms * TEMPO, easing: "cubic-bezier(.72,0,.18,1)"}),
    cine: ms => ({duration: ms, easing: "cubic-bezier(.66,0,.2,1)"}),
    selection: () => spring(.2, .14),
    layout: () => spring(.26, .08),
    navigation: () => spring(.28, 0),
    panel: () => spring(.34, .1),
    sheetOpen: () => spring(.44, .2),
    sheetClose: () => spring(.36, 0)
  };
})();

// One looping demonstration. `build` renders the initial screen into the node, `script` plays one cycle.
class Demo {
  constructor(node, build, script) {
    this.node = node;
    this.build = build;
    this.script = script;
    this.visible = false;
    this.paused = true;
    this.started = false;
    this.cycle = 0;
    // The hero loop is by far the longest scenario, so all of it (holds included) plays faster.
    this.rate = node.dataset.demo === "add" ? 1.25 : 1;
    build(this);
  }
  // Animate towards the given inline style from whatever is on screen now (interruptible, no fill state).
  to(el, style, timing) {
    const computed = getComputedStyle(el), from = {};
    for (const key in style) from[key] = computed[key];
    Object.assign(el.style, style);
    return this.anim(el, [from, style], timing);
  }
  anim(el, frames, timing) {
    const a = el.animate(frames, timing);
    a.playbackRate = this.rate;
    if (this.paused) a.pause();
    return a;
  }
  wait(ms) { return this.anim(this.node, null, {duration: ms}).finished; }
  async run() {
    this.started = true;
    for (;;) {
      try { await this.script(this); this.cycle++; }
      catch (error) { if (error.name !== "AbortError") console.error(error); return; }
    }
  }
  setRunning(running) {
    this.paused = !running;
    this.node.classList.toggle("demo-paused", !running);
    for (const a of this.node.getAnimations({subtree: true})) {
      if (running && a.playState === "paused") a.play();
      else if (!running && a.playState === "running") a.pause();
    }
    if (running && !this.started) this.run();
  }
  reset() {
    for (const a of this.node.getAnimations({subtree: true})) a.cancel();
    this.started = false;
    this.paused = true;
    this.build(this);
  }
}
