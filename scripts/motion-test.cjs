const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const js = fs.readFileSync(path.join(__dirname, "../script.js"), "utf8");
const cut = (from, to) => js.slice(js.indexOf(from), js.indexOf(to));
const spring = vm.runInNewContext(cut("function spring(", "// Where a pill wants") + "\nspring");
const attraction = vm.runInNewContext(cut("function attraction(", "function movePills") + "\nattraction");
function simulate(fps, seconds, target, value = 0, velocity = 0, omega = 2.4) {
  let previous = value;
  for (let i = 0; i < Math.round(fps * seconds); i++) {
    [value, velocity] = spring(value, velocity, target, 1 / fps, omega);
    assert.ok(Number.isFinite(value) && Number.isFinite(velocity));
    if (target >= 0 && previous <= target && velocity >= 0) assert.ok(value <= target + 1e-8, "overshoots");
    previous = value;
  }
  return [value, velocity];
}
const a = simulate(60, 1, 55), b = simulate(120, 1, 55), c = simulate(30, 1, 55);
assert.ok(Math.abs(a[0] - b[0]) < 1e-8 && Math.abs(a[0] - c[0]) < 1e-8);
const returned = simulate(60, 7, 0, ...a);
assert.ok(Math.abs(returned[0]) < .001 && Math.abs(returned[1]) < .002);
const [slow, mid, fast] = [1.2, 2.4, 4.2].map(omega => simulate(60, .5, 55, 0, 0, omega)[0]);
assert.ok(slow < mid && mid < fast, "each plane has its own speed");
let last = 0;
for (let d = 700; d >= 240; d -= 10) {
  const [x, y] = attraction(d, 0, 200, 700);
  assert.ok(x >= last && x < d && y === 0, "pull must grow as the cursor approaches");
  last = x;
}
assert.ok(attraction(40, 0, 200, 700)[0] < 40, "a pill never passes the cursor");
assert.equal(attraction(0, 0, 200, 700).join(), "0,0");
assert.equal(attraction(720, 0, 200, 700).join(), "0,0");
assert.equal((js.match(/\["(?:tablet|capsule|softgel)-\d+"\s*,/g) || []).length, 73);
console.log("PASS: damped return, refresh-rate independence, monotonic magnet, 73 sprite instances");
