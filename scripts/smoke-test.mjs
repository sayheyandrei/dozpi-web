// Browser check with no dependencies: installed Google Chrome + Node 22.
// Usage: python3 -m http.server 8753 (or any static server), then: node scripts/smoke-test.mjs
import assert from "node:assert/strict";
import {launch} from "./cdp.mjs";
const url = process.env.DOZPI_TEST_URL || "http://127.0.0.1:8753/";
const sizes = [[2560,1300],[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[375,812],[320,640]];

for (const [w, h] of sizes) {
  const b = await launch({width: w, height: h});
  await b.viewport(w, h, {mobile: w < 700});
  await b.reducedMotion(true);
  await b.goto(url);
  await b.eval(`Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode(); })).then(() => 1)`);
  assert.equal(await b.eval("document.documentElement.scrollWidth"), w, "horizontal overflow at " + w);
  assert.equal(await b.eval(`[...document.querySelectorAll(".title img")].every(i => i.getBoundingClientRect().right <= innerWidth && i.getBoundingClientRect().left >= 0)`), true, "heading clipped at " + w);
  assert.equal(await b.eval(`document.querySelectorAll(".pill").length`), 73);
  assert.equal(await b.eval(`[...document.querySelectorAll(".pill img")].every(i => getComputedStyle(i).filter === "none" && i.src.includes("/blur/") === (i.parentElement.dataset.depth === "near"))`), true, "only the foreground uses blurred sprites, and no live filters");
  assert.equal(await b.eval(`[...document.querySelectorAll(".phone-screen, .card-screen")].every(e => e.childElementCount > 0)`), true, "empty demo");
  const overlap = await b.eval(`Math.max(0, ...[...document.querySelectorAll("[data-pills]")].flatMap(s => {
    const l = [...s.querySelectorAll(".pill:not([hidden])")].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, Math.max(r.width, r.height) * .45]; });
    return l.flatMap((a, i) => l.slice(i + 1).map(c => a[2] + c[2] - Math.hypot(a[0] - c[0], a[1] - c[1])));
  }))`);
  assert.equal(overlap, 0, "pills overlap at " + w);
  assert.equal(await b.eval(`document.querySelector(".footer").offsetWidth`), w, "footer is not full width");
  assert.deepEqual(b.errors, [], "console errors at " + w);
  console.log("PASS layout", w);
  if (w === 390) assert.equal(await b.eval(`[...document.querySelectorAll(".pill")].filter(p => p.offsetParent).length`), 0, "pills on a phone");
  b.close();
}

// The second pill layout: thinner towards the middle, never overlapping (also while following the cursor), clear of the content.
for (const [w, h] of [[1920, 1080], [1440, 900], [1024, 768]]) {
  const b = await launch({width: w, height: h});
  await b.viewport(w, h);
  await b.goto(url + "?pills=2");
  await b.sleep(900);
  const overlaps = `(() => { let n = 0; for (const g of groups) for (let i = 0; i < g.pills.length; i++) for (let j = i + 1; j < g.pills.length; j++) {
    const a = g.pills[i], c = g.pills[j];
    if (a.shape.circles.some(([x1, y1]) => c.shape.circles.some(([x2, y2]) => Math.hypot(a.hx + a.x + x1 - c.hx - c.x - x2, a.hy + a.y + y1 - c.hy - c.y - y2) < a.shape.r + c.shape.r))) n++; } return n; })()`;
  const counts = await b.eval("groups.map(g => g.pills.length)");
  assert.ok(counts.every(n => n > 4), "sparse surface " + counts);
  assert.equal(await b.eval(overlaps), 0);
  for (const [x, y] of [[w * .2, h * .3], [w * .8, h * .7], [w * .5, h * .5]]) {
    await b.mouse("mouseMoved", x, y);
    await b.sleep(350);
    assert.equal(await b.eval(overlaps), 0, "overlap while attracted");
  }
  await b.sleep(1500);
  assert.ok(await b.eval("Math.max(...groups[0].pills.map(p => Math.hypot(p.x, p.y)))") > 70, "weak pull");
  assert.equal(await b.eval(overlaps), 0, "overlap at rest near cursor");
  assert.deepEqual(b.errors, []);
  console.log("PASS surface pills", w, counts.join(" "));
  b.close();
}

// Footer pages open as an inset sheet; the site underneath does not scroll; each also works on its own.
for (const [w, h, inset] of [[1920, 1080, 64], [1440, 900, 48], [1024, 768, 32], [390, 844, 16]]) {
  const b = await launch({width: w, height: h});
  await b.viewport(w, h);
  await b.goto(url);
  for (const name of ["privacy", "terms", "support", "contact"]) {
    await b.eval(`document.querySelector('.footer a[href="${name}.html"]').scrollIntoView({block: "center", behavior: "instant"})`);
    const before = await b.eval("scrollY");
    await b.eval(`document.querySelector('.footer a[href="${name}.html"]').click()`);
    await b.sleep(700);
    const box = await b.eval(`(() => { const r = document.querySelector("#page-popup").getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom].map(Math.round); })()`);
    assert.deepEqual(box, [inset, inset, inset, inset], name + " inset at " + w);
    await b.mouse("mouseWheel", w / 2, h / 2, {deltaX: 0, deltaY: -600});
    await b.sleep(500);
    assert.equal(await b.eval("scrollY"), before, "page scrolled under " + name);
    assert.equal(await b.eval(`!!document.querySelector("#page-popup h1")`), true);
    await b.eval(`document.querySelector("#page-popup .popup-close").click()`);
    await b.sleep(500);
    assert.equal(await b.eval(`document.querySelector("#page-popup").open || location.pathname !== "/"`), false, "close " + name);
    assert.equal(await b.eval("scrollY"), before, "position lost after " + name);
  }
  await b.goto(url + "privacy.html");
  assert.equal(await b.eval("document.documentElement.scrollWidth <= innerWidth && !!document.querySelector('.page-popup h1')"), true);
  assert.deepEqual(b.errors, []);
  console.log("PASS popups", w);
  b.close();
}

const b = await launch({width: 1440, height: 900});
await b.goto(url);
// Controls.
await b.eval(`document.querySelector("[data-download]").click()`);
assert.equal(await b.eval(`document.querySelector("#info-dialog").open`), true);
await b.eval(`document.querySelector(".dialog-ok").click()`);
await b.eval(`document.querySelector(".faq summary").click()`);
await b.sleep(900);
assert.equal(await b.eval(`document.querySelector(".faq details").open`), true);
await b.eval(`document.querySelector(".faq summary").click()`);
await b.sleep(900);
assert.equal(await b.eval(`document.querySelector(".faq details").open`), false);
// Magnet: a pill moves towards a nearby cursor, more when it is closer, and returns home.
const first = `document.querySelector(".hero .pills-back .pill:not([hidden])")`;
const centre = await b.eval(`(() => { const r = ${first}.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const shift = async distance => {
  await b.mouse("mouseMoved", centre[0] + distance, centre[1]);
  await b.sleep(5000);
  return b.eval(`parseFloat(${first}.style.translate) || 0`);
};
const far = await shift(460), near = await shift(270);
assert.ok(far > 0 && near > far, `magnet ${far} → ${near}`);
await b.eval(`document.documentElement.dispatchEvent(new PointerEvent("pointerleave"))`);
await b.sleep(10000);
assert.equal(await b.eval(`${first}.style.translate`), "", "pill did not return");
console.log("PASS controls, magnet", far.toFixed(1), "→", near.toFixed(1), "px and return");

// The first phone: the details sheet follows the page scroll in both directions.
const sheet = () => b.eval(`[document.querySelector(".home-green").offsetHeight, document.querySelector(".surface-button").textContent]`);
assert.deepEqual(await sheet(), [399, "Show timeline"]);
await b.eval(`(() => { const s = document.querySelector(".phone-stage"); scrollTo({top: s.getBoundingClientRect().top + scrollY + s.offsetHeight - s.querySelector(".phone").offsetHeight - 60, behavior: "instant"}); })()`);
await b.sleep(400);
assert.deepEqual(await sheet(), [630, "Close"]);
assert.equal(await b.eval(`(() => { const r = document.querySelector("[data-scroll-sheet]").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()`), true, "pinned phone does not fit the window");
await b.eval("scrollTo({top: 0, behavior: 'instant'})");
await b.sleep(400);
assert.deepEqual(await sheet(), [399, "Show timeline"]);
console.log("PASS sheet follows scroll");

// No tap marks and no zoomed screens while the demos play.
const calm = `!document.querySelector(".touch") && [...document.querySelectorAll(".screen, .mini-chat, .history, .tl-view")].every(e => ["none", "1"].includes(getComputedStyle(e).scale))`;

// Every demo plays a full cycle, pauses off screen and logs nothing.
for (const [name, limit] of [["feature-add", 45], ["reminder", 30], ["timeline", 40], ["recovery", 75]]) {
  const demo = `dozpiDemos.get(document.querySelector('[data-demo="${name}"]'))`;
  await b.eval(`document.querySelector('[data-demo="${name}"]').scrollIntoView({block: "center", behavior: "instant"})`);
  const start = Date.now();
  while (await b.eval(`${demo}.cycle`) < 1) {
    assert.ok(Date.now() - start < limit * 1000, name + " did not finish a cycle");
    assert.equal(await b.eval(calm), true, name + " shows a tap mark or zooms");
    await b.sleep(500);
  }
  console.log("PASS cycle", name, ((Date.now() - start) / 1000).toFixed(1) + " s");
}
await b.eval("scrollTo({top: 0, behavior: 'instant'})");
await b.sleep(400);
assert.equal(await b.eval(`[...dozpiDemos.values()].every(d => d.paused && d.node.getAnimations({subtree: true}).every(a => a.playState !== "running"))`), true, "offscreen demo still running");
assert.deepEqual(b.errors, []);
console.log("PASS offscreen pause, no console errors");
b.close();
