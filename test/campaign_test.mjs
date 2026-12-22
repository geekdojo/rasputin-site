// Unit tests for the campaign capture and the install-report campaign event
// (geekdojo/geekdojo-brain#1210). Both scripts are taken from the built site, not
// from the templates, and run in a node:vm context with fake browser globals, so
// the tests exercise exactly what ships.
//
// Run:  hugo --minify --gc && node --test test/campaign_test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const PUBLIC = process.env.PUBLIC_DIR || "public";
const KEY = "rasputin-campaign";
const DAY = 86400000;
const TTL = 30 * DAY; // 2592000000
const T = 1766300000000;

function scriptWith(file, marker) {
  const html = readFileSync(`${PUBLIC}/${file}`, "utf8");
  const found = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1])
    .filter((s) => s.includes(marker));
  assert.equal(found.length, 1, `${file}: expected one script containing ${marker}`);
  return found[0];
}

const CAMPAIGN = scriptWith("index.html", `"${KEY}"`);
const REPORT = scriptWith("installed/search/index.html", '"installed-campaign-"');

function mapStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    map: m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
}

function throwingStorage() {
  const boom = () => {
    throw new Error("SecurityError");
  };
  return { getItem: boom, setItem: boom, removeItem: boom };
}

// A browser-shaped global. Every write to location or history, every console
// call and every document access other than reading querySelector is recorded.
function browser({ search = "", storage = mapStorage(), now = T, countJs = false } = {}) {
  const log = { document: [], location: [], history: [], console: [], count: [], listeners: [] };
  const tag = {
    addEventListener: (type, fn) => log.listeners.push({ type, fn }),
  };
  const document = new Proxy(
    {
      querySelector: (sel) => (sel === "script[data-goatcounter]" ? tag : null),
    },
    {
      get(t, p) {
        log.document.push(String(p));
        return t[p];
      },
      set(t, p) {
        log.document.push("set:" + String(p));
        return true;
      },
    },
  );
  const writes = (name, target) =>
    new Proxy(target, {
      set(t, p) {
        log[name].push(String(p));
        return true;
      },
      deleteProperty(t, p) {
        log[name].push("delete:" + String(p));
        return true;
      },
    });
  const location = writes("location", { search, href: "https://rasputin.geekdojo.com/" + search });
  const history = writes("history", {
    pushState: () => log.history.push("pushState"),
    replaceState: () => log.history.push("replaceState"),
  });
  const console = Object.fromEntries(
    ["log", "info", "warn", "error", "debug"].map((k) => [k, () => log.console.push(k)]),
  );
  const ctx = { document, location, history, console, URLSearchParams, localStorage: storage };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(`Date.now = () => ${now};`, ctx);
  const goatcounter = { count: (arg) => log.count.push(JSON.parse(JSON.stringify(arg))) };
  if (countJs) ctx.goatcounter = goatcounter;
  return {
    ctx,
    log,
    storage,
    run: (src) => vm.runInContext(src, ctx),
    setNow: (n) => vm.runInContext(`Date.now = () => ${n};`, ctx),
    // count.js finishing its async load: it defines goatcounter, then fires load.
    loadCountJs: () => {
      ctx.goatcounter = goatcounter;
      for (const l of log.listeners) if (l.type === "load") l.fn();
    },
  };
}

const entry = (c, exp) => JSON.stringify({ c, exp });
const stored = (b) => Object.fromEntries(b.storage.map);

test("TC-1210-21 a valid campaign is stored, and only it", () => {
  const b = browser({ search: "?utm_source=youtube&utm_campaign=yt_001" });
  b.run(CAMPAIGN);
  assert.deepEqual(stored(b), { [KEY]: '{"c":"yt_001","exp":' + (T + 2592000000) + "}" });
  assert.deepEqual(JSON.parse(b.storage.map.get(KEY)), { c: "yt_001", exp: T + TTL });
});

test("TC-1210-22 bad values are refused, never stored or echoed", async (t) => {
  const bad = {
    uppercase: "?utm_campaign=YT_001",
    "41 characters": "?utm_campaign=" + "a".repeat(41),
    "a space": "?utm_campaign=a%20b",
    "a tag": "?utm_campaign=%3Cscript%3E",
    empty: "?utm_campaign=",
    "first of two invalid": "?utm_campaign=BAD&utm_campaign=rd_002",
  };
  for (const [name, search] of Object.entries(bad)) {
    await t.test(name, () => {
      const prior = { [KEY]: entry("yt_001", T + DAY) };
      const b = browser({ search, storage: mapStorage(prior) });
      b.run(CAMPAIGN);
      assert.deepEqual(stored(b), prior);
      assert.deepEqual(b.log.console, []);
      assert.deepEqual(b.log.location, []);
      assert.deepEqual(b.log.document, []);
    });
  }
});

test("TC-1210-23 a later valid click replaces the entry and restarts the 30 days", async (t) => {
  await t.test("new valid value replaces", () => {
    const b = browser({
      search: "?utm_campaign=rd_002",
      now: T + 10 * DAY,
      storage: mapStorage({ [KEY]: entry("yt_001", T + TTL) }),
    });
    b.run(CAMPAIGN);
    assert.deepEqual(JSON.parse(b.storage.map.get(KEY)), { c: "rd_002", exp: T + 10 * DAY + TTL });
    assert.equal(b.storage.map.size, 1);
  });
  await t.test("no utm_campaign leaves it unchanged", () => {
    const prior = { [KEY]: entry("yt_001", T + TTL) };
    const b = browser({ search: "?utm_source=x", now: T + 10 * DAY, storage: mapStorage(prior) });
    b.run(CAMPAIGN);
    assert.deepEqual(stored(b), prior);
  });
});

test("TC-1210-24 expiry after 30 days", () => {
  const E = T + TTL;
  const b = browser({ now: E - 1, storage: mapStorage({ [KEY]: entry("yt_001", E) }) });
  b.run(CAMPAIGN);
  assert.equal(b.ctx.rasputinCampaign.get(), "yt_001");
  b.setNow(E + 1);
  assert.equal(b.ctx.rasputinCampaign.get(), null);
  assert.equal(b.storage.map.has(KEY), false);
});

test("TC-1210-25 malformed storage means no campaign", async (t) => {
  const malformed = {
    "non-JSON": "{not json",
    "bad pattern": '{"c":"YT"}',
    "no exp": '{"c":"yt_001"}',
    "non-string c": JSON.stringify({ c: 5, exp: T + DAY }),
  };
  for (const [name, raw] of Object.entries(malformed)) {
    await t.test(name, () => {
      const b = browser({ storage: mapStorage({ [KEY]: raw }) });
      b.run(CAMPAIGN);
      assert.equal(b.ctx.rasputinCampaign.get(), null);
      assert.equal(b.storage.map.has(KEY), false);
    });
  }
  await t.test("throwing storage", () => {
    const b = browser({ search: "?utm_campaign=yt_001", storage: throwingStorage() });
    assert.doesNotThrow(() => b.run(CAMPAIGN));
    assert.equal(b.ctx.rasputinCampaign.get(), null);
  });
});

test("TC-1210-26 the report page fires one campaign event", async (t) => {
  const want = [{ path: "installed-campaign-yt_001", event: true }];
  await t.test("count.js already loaded", () => {
    const b = browser({ countJs: true, storage: mapStorage({ [KEY]: entry("yt_001", T + DAY) }) });
    b.run(CAMPAIGN);
    b.run(REPORT);
    assert.deepEqual(b.log.count, want);
  });
  await t.test("count.js loads afterwards", () => {
    const b = browser({ storage: mapStorage({ [KEY]: entry("yt_001", T + DAY) }) });
    b.run(CAMPAIGN);
    b.run(REPORT);
    assert.deepEqual(b.log.count, []);
    b.loadCountJs();
    assert.deepEqual(b.log.count, want);
  });
});

test("TC-1210-27 with no stored campaign, behaviour is exactly as now", async (t) => {
  const cases = {
    "no entry": { storage: mapStorage() },
    "expired entry": { storage: mapStorage({ [KEY]: entry("yt_001", T - 1) }) },
    "throwing storage": { storage: throwingStorage() },
  };
  for (const [name, opts] of Object.entries(cases)) {
    await t.test(name, () => {
      const b = browser(opts);
      b.run(CAMPAIGN);
      assert.doesNotThrow(() => b.run(REPORT));
      b.loadCountJs();
      b.run(REPORT); // and again with count.js already present
      assert.deepEqual(b.log.count, []);
    });
  }
  await t.test("rasputinCampaign undefined (non-production build)", () => {
    const b = browser({ storage: mapStorage({ [KEY]: entry("yt_001", T + DAY) }) });
    assert.doesNotThrow(() => b.run(REPORT));
    b.loadCountJs();
    b.run(REPORT);
    assert.deepEqual(b.log.count, []);
  });
  for (const search of ["", "?utm_campaign=yt_001"]) {
    await t.test(`home page campaign script, search=${JSON.stringify(search)}`, () => {
      const b = browser({ search, countJs: true });
      b.run(CAMPAIGN);
      assert.deepEqual(b.log.count, []);
    });
  }
});

test("TC-1210-28 the campaign never reaches the page or the URL", async (t) => {
  for (const countJs of [true, false]) {
    await t.test(`count.js ${countJs ? "present" : "absent"}`, () => {
      const b = browser({
        search: "?utm_campaign=yt_001",
        countJs,
        storage: mapStorage({ [KEY]: entry("yt_001", T + DAY) }),
      });
      b.run(CAMPAIGN);
      b.run(REPORT);
      if (!countJs) b.loadCountJs();
      assert.equal(b.log.count.length, 1);
      assert.deepEqual(b.log.document, countJs ? [] : ["querySelector"]);
      assert.deepEqual(b.log.location, []);
      assert.deepEqual(b.log.history, []);
      assert.deepEqual(b.log.console, []);
    });
  }
});
