#!/usr/bin/env node
// Alle Tests des TI-Rechners:  node tests/run.mjs            (Standard, ca. 2–4 min)
//                              node tests/run.mjs --long     (Zufallstests 10× länger)
//                              node tests/run.mjs rules      (nur einzelne Teile: rules, fuzz, callzone, sync)
// Braucht Google Chrome. Die Callzone-Tests brauchen das Repo callzonemanagement daneben
// (CALLZONE_DIR, Standard ~/Desktop/CallZonemanagement, mit installierten node_modules) – sonst werden sie übersprungen.
import { startStatic, startCallzone, launchChrome, reporter } from "./lib/harness.mjs";
import { rules } from "./rules.test.mjs";
import { fuzz } from "./fuzz.test.mjs";
import { callzone, syncFuzz } from "./callzone.test.mjs";

const args = process.argv.slice(2), long = args.includes("--long");
const only = args.filter((a) => !a.startsWith("--"));
const want = (n) => !only.length || only.includes(n);
const seed = +(process.env.SEED || Date.now() % 100000);

const rep = reporter();
// Erst eine freie Adresse für die Seite (die Callzone erlaubt nur sie per CORS), dann Callzone, dann die Seite mit CSP für die Callzone
const probe = await startStatic(); const port = +new URL(probe.origin).port; probe.close();
const czServer = await startCallzone([`http://127.0.0.1:${port}`]);
const site = await startStatic({ extraConnect: czServer ? [czServer.base] : [], port });
const chrome = await launchChrome();
const t0 = Date.now();
console.log(`TI-Rechner-Tests · Seite ${site.origin} · Callzone ${czServer ? czServer.base : "nicht gefunden (übersprungen)"} · Zufall seed=${seed}${long ? " · lang" : ""}\n`);
try {
  const env = { chrome, site: site.origin + "/index.html", rep, cz: czServer, seed, long };
  if (want("rules")) await rules(env);
  if (want("fuzz")) await fuzz(env);
  if (czServer && want("callzone")) await callzone(env);
  if (czServer && want("sync")) await syncFuzz(env);
  if (!czServer && (want("callzone") || want("sync"))) console.log("\n(!) Callzone-Tests übersprungen: Repo nicht gefunden – CALLZONE_DIR setzen\n");
} catch (e) { rep.ok(false, "Test abgebrochen: " + (e && e.stack || e)); }
finally { chrome.close(); site.close(); if (czServer) czServer.close(); }
console.log(`\n${rep.pass} bestanden, ${rep.fails.length} fehlgeschlagen · ${Math.round((Date.now() - t0) / 1000)} s · seed=${seed}`);
if (rep.fails.length) { console.log("Fehlgeschlagen:\n - " + rep.fails.join("\n - ")); process.exit(1); }
process.exit(0);

