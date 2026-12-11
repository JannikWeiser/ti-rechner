// Test-Umgebung: statischer Server für das Repo, Headless-Chrome per DevTools-Protokoll, optional ein lokaler Callzone-Server.
// Keine Abhängigkeiten außer Node ≥ 22 (fetch, WebSocket) und Google Chrome.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json",
  ".png": "image/png", ".jpg": "image/jpeg", ".pdf": "application/pdf", ".svg": "image/svg+xml", ".css": "text/css" };

// Liefert das Repo aus. index.html wird nur für den Test angepasst: CSP erlaubt zusätzlich den Test-Callzone-Server,
// der Service Worker wird nicht registriert (sonst käme beim Neuladen evtl. eine alte Fassung aus dem Cache).
export function startStatic({ extraConnect = [], port = 0 } = {}) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
    let body = fs.readFileSync(file);
    if (path.basename(file) === "index.html") {
      let s = body.toString("utf8");
      if (extraConnect.length) s = s.replace("connect-src 'self' https://callzone-management.onrender.com;", `connect-src 'self' https://callzone-management.onrender.com ${extraConnect.join(" ")};`);
      s = s.replace("<script>if('serviceWorker' in navigator)", "<script>if(false)");
      body = Buffer.from(s);
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  });
  return new Promise((r) => server.listen(port, "127.0.0.1", () => r({ server, origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

// Callzone-Server aus dem Nachbar-Repo (CALLZONE_DIR, Standard ~/Desktop/CallZonemanagement) mit den Testdaten von dort
export async function startCallzone(origins) {
  const dir = process.env.CALLZONE_DIR || path.join(os.homedir(), "Desktop/CallZonemanagement");
  if (!fs.existsSync(path.join(dir, "sessions.js")) || !fs.existsSync(path.join(dir, "node_modules/express"))) return null;
  const { default: express } = await import(path.join(dir, "node_modules/express/index.js"));
  const { createSessionRouter } = await import(path.join(dir, "sessions.js"));
  const fx = path.join(dir, "test/fixtures");
  const ROUNDS = Object.fromEntries(fs.readdirSync(fx).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(fx, f), "utf8"))).filter((d) => d && d.id).map((d) => [String(d.id), d]));
  const tempo = { value: [{ routeId: 21961, name: "1", sec: 330, n: 5 }, { routeId: 21962, name: "2", sec: 270, n: 5 }] };
  const router = createSessionRouter({
    hostNames: ["stage"],
    roundDiscipline: async (h, id) => ROUNDS[id]?.discipline ?? null,
    roundData: async (h, id) => ROUNDS[id] ?? null,
    leadTempo: () => tempo.value,
    rechnerOrigins: origins,
  });
  const app = express();
  app.use("/api/session", router);
  const server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base, tempo, router, close: () => server.close(),
    async newSession() {
      const r = await fetch(`${base}/api/session`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: "geheim", plan: { kind: "watch", host: "stage", eventId: "1594", sequence: ["13712", "13711", "13682"].map((id) => ({ type: "round", id })), showNextPreview: true } }) });
      return (await r.json()).id;
    },
    tis: (sid) => router.sessions.get(sid)?.ti || [],
  };
}

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// Vor jedem Laden: Uhr steuerbar (__setClock), Rückfragen automatisch, Callzone-Adresse setzen
const prelude = (czBase) => `
(()=>{
  const RD=Date; let off=+(sessionStorage.getItem('__off')||0);
  window.__setClock=(h,m=0,s=0)=>{ const d=new RD(); d.setHours(h,m,s,0); off=d.getTime()-RD.now(); sessionStorage.setItem('__off',off); };
  window.__advance=sec=>{ off+=sec*1000; sessionStorage.setItem('__off',off); };
  { const f=window.fetch.bind(window); window.fetch=(u,o)=>(sessionStorage.getItem('__offline') && !String(u).startsWith(location.origin)) ? Promise.reject(new TypeError('Failed to fetch')) : f(u,o);
    window.__online=on=>on?sessionStorage.removeItem('__offline'):sessionStorage.setItem('__offline','1'); }
  window.__getOff=()=>off; window.__setOff=v=>{ off=v; sessionStorage.setItem('__off',v); };
  class FD extends RD{ constructor(...a){ if(a.length) super(...a); else super(RD.now()+off); } static now(){ return RD.now()+off; } }
  window.Date=FD;
  window.__alerts=[]; window.__confirmAnswer=true;
  window.alert=m=>{ window.__alerts.push(String(m)); };
  window.confirm=m=>{ window.__alerts.push('confirm: '+String(m)); return window.__confirmAnswer; };
  ${czBase ? `if(!localStorage.getItem('ti.czBase')) localStorage.setItem('ti.czBase', JSON.stringify(${JSON.stringify(czBase)}));` : ""}
})();
${fs.readFileSync(path.join(ROOT, "tests/lib/page.js"), "utf8")}`;

export async function launchChrome() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "ti-test-"));
  const port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--no-first-run", "--no-default-browser-check", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-features=IntensiveWakeUpThrottling", "about:blank"], { stdio: "ignore" });
  let ver;
  for (let i = 0; i < 100 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(100); } }
  if (!ver) throw new Error("Chrome startet nicht (CHROME=Pfad setzen)");
  const browser = await connect(ver.webSocketDebuggerUrl);
  return {
    // Jedes Gerät in einem eigenen Browser-Kontext = eigener Speicher (localStorage)
    async device(url, { czBase = null, width = 390, height = 844 } = {}) {
      const { browserContextId } = await browser.send("Target.createBrowserContext");
      const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
      const page = await connect(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
      await page.send("Runtime.enable"); await page.send("Page.enable");
      await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
      await page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: true });
      await page.send("Page.addScriptToEvaluateOnNewDocument", { source: prelude(czBase) });
      const dev = makeDevice(page, url);
      await dev.load();
      return dev;
    },
    close() { try { browser.send("Browser.close"); } catch {} setTimeout(() => { try { proc.kill(); } catch {} }, 300); },
  };
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map(); const listeners = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } else listeners.forEach((f) => f(d)); };
  return { send: (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, (d) => r(d.result || d)); ws.send(JSON.stringify({ id: i, method, params })); }), on: (f) => listeners.push(f) };
}

function makeDevice(page, url) {
  const errors = [];
  page.on((d) => {
    if (d.method === "Runtime.exceptionThrown") errors.push("Exception: " + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text));
    if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push("console.error: " + d.params.args.map((a) => a.value ?? a.description).join(" "));
  });
  const dev = {
    errors, page,
    async load(u = url) {
      await page.send("Page.navigate", { url: u });
      for (let i = 0; i < 100; i++) { await sleep(50); try { if (await dev.ev(`return typeof czRenderAll==='function' && document.readyState==='complete'`)) return; } catch {} }
      throw new Error("Seite lädt nicht: " + u);
    },
    reload: () => dev.load(),
    // Ausdruck im Seitenkontext (async-Funktionskörper); Hilfsfunktionen aus helpers.js stehen als T.* bereit
    async ev(body) {
      const r = await page.send("Runtime.evaluate", { expression: `(async()=>{ ${body} })()`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file) { const x = await page.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(file, Buffer.from(x.data, "base64")); },
  };
  return dev;
}

// Ergebnisliste
export function reporter() {
  const fails = []; let pass = 0;
  const ok = (cond, name, info) => {
    if (cond) { pass++; if (process.env.VERBOSE) console.log("  ✓ " + name); }
    else { fails.push(name); console.log("  ✗ " + name + (info !== undefined ? "\n      → " + JSON.stringify(info).slice(0, 600) : "")); }
    return cond;
  };
  const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { got: a, want: b });
  return { ok, eq, get pass() { return pass; }, fails };
}
