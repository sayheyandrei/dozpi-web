const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const js = fs.readFileSync(path.join(__dirname, "../script.js"), "utf8");
const excerpt = js.slice(js.indexOf("function spring("), js.indexOf("function movePills("));
const spring = vm.runInNewContext(excerpt+"\nspring");
function simulate(fps,seconds,target,value=0,velocity=0){
  let previous=value;
  for(let i=0;i<Math.round(fps*seconds);i++){
    [value,velocity]=spring(value,velocity,target,1/fps);
    assert.ok(Number.isFinite(value)&&Number.isFinite(velocity));
    if(target>=0&&previous<=target&&velocity>=0) assert.ok(value<=target+1e-8,"overshoots");
    previous=value;
  }
  return [value,velocity];
}
const a=simulate(60,1,55),b=simulate(120,1,55),c=simulate(30,1,55);
assert.ok(Math.abs(a[0]-b[0])<1e-8&&Math.abs(a[0]-c[0])<1e-8);
const returned=simulate(60,2,0,...a);
assert.ok(Math.abs(returned[0])<.001&&Math.abs(returned[1])<.002);
assert.equal((js.match(/\["(?:tablet|capsule|softgel)-\d+"\s*,/g)||[]).length,73);
console.log("PASS: critically damped return, refresh-rate independence, 73 sprite instances");
