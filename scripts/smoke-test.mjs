// Browser check with no dependencies: installed Google Chrome + Node 22.
// Usage: python3 -m http.server 8753 (or any static server), then: node scripts/smoke-test.mjs
import assert from "node:assert/strict";
import {launch} from "./cdp.mjs";
const url = process.env.DOZPI_TEST_URL || "http://127.0.0.1:8753/";
const sizes = [[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[375,812],[320,640]];

for (const [w, h] of sizes) {
  const b = await launch({width: w, height: h});
  await b.viewport(w, h, {mobile: w < 700});
  await b.reducedMotion(true);
  await b.goto(url);
  await b.eval(`Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode(); })).then(() => 1)`);
  assert.equal(await b.eval("document.documentElement.scrollWidth"), w, "horizontal overflow at " + w);
  assert.equal(await b.eval(`[...document.querySelectorAll(".title img")].every(i => i.getBoundingClientRect().right <= innerWidth && i.getBoundingClientRect().left >= 0)`), true, "heading clipped at " + w);
  assert.equal(await b.eval(`document.querySelectorAll(".pill").length`), 73);
  assert.equal(await b.eval(`[...document.querySelectorAll('.pill:not([data-depth="near"]) img')].every(i => getComputedStyle(i).filter === "none")`), true, "only the foreground may be blurred");
  assert.equal(await b.eval(`[...document.querySelectorAll("[data-demo] .scaled, [data-demo].scaled, .phone-screen, .card-screen")].every(e => e.childElementCount > 0)`), true, "empty demo");
  assert.deepEqual(b.errors, [], "console errors at " + w);
  console.log("PASS layout", w);
  b.close();
}

const b = await launch({width: 1440, height: 900});
await b.goto(url);
// Controls.
await b.eval(`document.querySelector("[data-download]").click()`);
assert.equal(await b.eval(`document.querySelector("dialog").open`), true);
await b.eval(`document.querySelector(".dialog-ok").click()`);
await b.eval(`document.querySelector(".faq summary").click()`);
await b.sleep(500);
assert.equal(await b.eval(`document.querySelector(".faq details").open`), true);
await b.eval(`document.querySelector(".faq summary").click()`);
await b.sleep(500);
assert.equal(await b.eval(`document.querySelector(".faq details").open`), false);
// Magnet: a pill moves towards a nearby cursor, more when it is closer, and returns home.
const first = `document.querySelector(".hero .pills-back .pill")`;
const centre = await b.eval(`(() => { const r = ${first}.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const shift = async distance => {
  await b.mouse("mouseMoved", centre[0] + distance, centre[1]);
  await b.sleep(1100);
  return b.eval(`parseFloat(${first}.style.translate) || 0`);
};
const far = await shift(300), near = await shift(90);
assert.ok(far > 0 && near > far, `magnet ${far} → ${near}`);
await b.eval(`document.dispatchEvent(new PointerEvent("pointerleave"))`);
await b.sleep(2000);
assert.equal(await b.eval(`${first}.style.translate`), "", "pill did not return");
console.log("PASS controls, magnet", far.toFixed(1), "→", near.toFixed(1), "px and return");

// Every demo plays a full cycle, pauses off screen and logs nothing.
for (const [name, limit] of [["add", 70], ["feature-add", 30], ["reminder", 20], ["timeline", 25], ["recovery", 45]]) {
  const demo = `dozpiDemos.get(document.querySelector('[data-demo="${name}"]'))`;
  await b.eval(`document.querySelector('[data-demo="${name}"]').scrollIntoView({block: "center", behavior: "instant"})`);
  const start = Date.now();
  while (await b.eval(`${demo}.cycle`) < 1) {
    assert.ok(Date.now() - start < limit * 1000, name + " did not finish a cycle");
    await b.sleep(500);
  }
  console.log("PASS cycle", name, ((Date.now() - start) / 1000).toFixed(1) + " s");
}
await b.eval("scrollTo({top: 0, behavior: 'instant'})");
await b.sleep(400);
assert.equal(await b.eval(`[...dozpiDemos.values()].filter(d => d.node.dataset.demo !== "add").every(d => d.paused && d.node.getAnimations({subtree: true}).every(a => a.playState !== "running"))`), true, "offscreen demo still running");
assert.deepEqual(b.errors, []);
console.log("PASS offscreen pause, no console errors");
b.close();
