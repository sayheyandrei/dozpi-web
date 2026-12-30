// Minimal Chrome DevTools driver (Node 22 built-in WebSocket, installed Chrome; no downloads).
import {spawn} from "node:child_process";
import {writeFileSync, mkdirSync, mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";

export async function launch({width = 1920, height = 1080} = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "dzchrome-"));
  const proc = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
    "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + dir, "--hide-scrollbars",
    "--no-first-run", "--no-default-browser-check", "--window-size=" + width + "," + height, "about:blank"
  ], {stdio: ["ignore", "ignore", "pipe"]});
  const wsUrl = await new Promise((res, rej) => {
    let buf = "";
    proc.stderr.on("data", d => { buf += d; const m = buf.match(/DevTools listening on (ws:\S+)/); if (m) res(m[1]); });
    proc.on("exit", c => rej(new Error("chrome exit " + c)));
  });
  const port = new URL(wsUrl).port;
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r, {once: true}));
  let id = 0; const pending = new Map(), listeners = {};
  ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else (listeners[m.method] || []).forEach(f => f(m.params));
  });
  const send = (method, params = {}) => new Promise((res, rej) => { pending.set(++id, {res, rej}); ws.send(JSON.stringify({id, method, params})); });
  const on = (ev, f) => (listeners[ev] ||= []).push(f);
  const errors = [];
  on("Runtime.exceptionThrown", p => errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text));
  on("Runtime.consoleAPICalled", p => { if (p.type === "error" || p.type === "warning") errors.push(p.args.map(a => a.value ?? a.description).join(" ")); });
  on("Log.entryAdded", p => { if (p.entry.level === "error") errors.push(p.entry.text + " " + (p.entry.url || "")); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable"); await send("Network.enable");
  await send("Network.setCacheDisabled", {cacheDisabled: true});
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const api = {
    send, on, errors, sleep,
    async viewport(w, h, {mobile = false, dpr = 1} = {}) {
      await send("Emulation.setDeviceMetricsOverride", {width: w, height: h, deviceScaleFactor: dpr, mobile});
      await send("Emulation.setTouchEmulationEnabled", {enabled: mobile});
    },
    reducedMotion: v => send("Emulation.setEmulatedMedia", {features: [{name: "prefers-reduced-motion", value: v ? "reduce" : "no-preference"}]}),
    async goto(url) { const loaded = new Promise(r => on("Page.loadEventFired", r)); await send("Page.navigate", {url}); await loaded; await api.eval("document.fonts.ready.then(()=>1)"); await sleep(400); },
    async eval(expression) { const r = await send("Runtime.evaluate", {expression, awaitPromise: true, returnByValue: true}); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval failed"); return r.result.value; },
    async shot(file, {full = false, clip} = {}) {
      const params = {format: "png"};
      if (clip) Object.assign(params, {clip: {scale: 1, ...clip}, captureBeyondViewport: true});
      else if (full) params.captureBeyondViewport = true, params.clip = {x: 0, y: 0, scale: 1, width: await api.eval("innerWidth"), height: await api.eval("document.documentElement.scrollHeight")};
      const {data} = await send("Page.captureScreenshot", params);
      writeFileSync(file, Buffer.from(data, "base64"));
    },
    mouse: (type, x, y, extra = {}) => send("Input.dispatchMouseEvent", {type, x, y, ...extra}),
    // Screencast -> numbered jpegs + ffmpeg concat list with real frame timing.
    async record(dir) {
      dir = path.resolve(dir); mkdirSync(dir, {recursive: true});
      const frames = [];
      let active = true;
      on("Page.screencastFrame", p => {
        send("Page.screencastFrameAck", {sessionId: p.sessionId}).catch(() => {});
        if (!active) return;
        const f = path.join(dir, "f" + String(frames.length).padStart(5, "0") + ".jpg");
        writeFileSync(f, Buffer.from(p.data, "base64")); frames.push([f, p.metadata.timestamp]);
      });
      await send("Page.startScreencast", {format: "jpeg", quality: 82, everyNthFrame: 1});
      return async out => {
        active = false; await send("Page.stopScreencast");
        const txt = frames.map(([f, t], i) => `file '${f}'\nduration ${Math.max(.001, (frames[i + 1]?.[1] ?? t + .1) - t).toFixed(4)}`).join("\n") + `\nfile '${frames.at(-1)[0]}'\n`;
        writeFileSync(path.join(dir, "list.txt"), txt);
        await new Promise((res, rej) => spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-vf", "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", out], {stdio: "inherit"}).on("exit", c => c ? rej(new Error("ffmpeg " + c)) : res()));
        return frames.length;
      };
    },
    close() { ws.close(); proc.kill(); }
  };
  await api.viewport(width, height);
  return api;
}
