// Run: node scripts/check-fenying-storage.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Vue = require("vue");

async function main() {
  const source = fs.readFileSync(
    path.join(__dirname, "../src/common/skills/fenying.js"),
    "utf8"
  );
  const skillUrl =
    "data:text/javascript;base64," + Buffer.from(source).toString("base64");
  const skills = await import(skillUrl);
  const storageSource = fs
    .readFileSync(
      path.join(__dirname, "../src/util/fenying-storage.js"),
      "utf8"
    )
    .replace(/(['"])@\/common\/skills\/fenying\1/g, JSON.stringify(skillUrl));
  const storage = await import(
    "data:text/javascript;base64," +
      Buffer.from(storageSource).toString("base64")
  );
  const defaults = storage.createDefaultConfig();
  const record = storage.createSavedRecord({
    ...defaults,
    snapshots: { A: null, B: null },
    chart: { circular: "not saved" },
  });
  assert.deepEqual(
    storage.readSavedRecord(JSON.stringify(record)).config,
    defaults
  );
  assert.equal(record.config.chart, undefined);
  assert.equal(record.version, 1);
  for (const mutate of [
    (r) => {
      r.version = 2;
    },
    (r) => {
      r.config.元气 = "2779";
    },
    (r) => {
      r.config.基础攻击 = -1;
    },
    (r) => {
      delete r.config.会心值;
    },
    (r) => {
      r.config.chengwu = 1;
    },
    (r) => {
      r.config.无间影狱 = 99;
    },
    (r) => {
      r.config.consumables.food = "medicine-attack-203";
    },
    (r) => {
      r.config.jiNengXuLie = ["不存在的技能"];
    },
    (r) => {
      r.config.jiNengXuLie = ["无明缚夜"];
    },
    (r) => {
      r.config.jiNengXuLie = ["圣裁刑晷", "圣裁刑晷(原地)"];
    },
    (r) => {
      r.config.wumingyingfu = true;
      r.config.jiNengXuLie = ["无明缚夜", "无明缚夜"];
    },
    (r) => {
      r.config.wumingyingfu = true;
      r.config.mingyueduxin = true;
    },
    (r) => {
      r.snapshots.A = { 元气: 1 };
    },
    (r) => {
      r.snapshots.B = { ...storage.pickOwnStats(defaults), 基础攻击: null };
    },
  ]) {
    const invalid = JSON.parse(JSON.stringify(record));
    mutate(invalid);
    assert.throws(
      () => storage.readSavedRecord(JSON.stringify(invalid)),
      /Invalid saved configuration/
    );
  }
  assert.throws(() => storage.readSavedRecord("{bad json"));
  const extras = JSON.parse(JSON.stringify(record));
  extras.config.chart = { disposed: true };
  extras.config.consumables.unknown = "unknown";
  extras.extra = true;
  assert.deepEqual(
    storage.readSavedRecord(JSON.stringify(extras)),
    record,
    "unknown fields never become reactive state"
  );

  let saved = null,
    writes = 0,
    failRead = false,
    failWrite = false;
  const listeners = new Map();
  const browser = {
    localStorage: {
      getItem(key) {
        assert.equal(key, storage.STORAGE_KEY);
        if (failRead) throw new Error("denied");
        return saved;
      },
      setItem(key, value) {
        assert.equal(key, storage.STORAGE_KEY);
        if (failWrite) throw new Error("quota");
        writes++;
        saved = value;
      },
    },
    addEventListener(event, fn) {
      listeners.set(event, fn);
    },
    removeEventListener(event, fn) {
      if (listeners.get(event) === fn) listeners.delete(event);
    },
  };
  const vueSource = fs.readFileSync(
    path.join(__dirname, "../src/views/FenYing.vue"),
    "utf8"
  );
  const script = require("vue-template-compiler").parseComponent(vueSource)
    .script.content;
  const code = require("@babel/core").transformSync(script, {
    babelrc: false,
    configFile: false,
    plugins: ["@babel/plugin-transform-modules-commonjs"],
  }).code;
  const componentModule = { exports: {} };
  const imports = (name) => {
    if (name === "@/common/skills/fenying") return skills;
    if (name === "@/util/fenying-storage") return storage;
    if (name === "echarts/core") return { use() {} };
    if (
      ["echarts/charts", "echarts/components", "echarts/renderers"].includes(
        name
      )
    )
      return {};
    throw new Error("Unexpected import: " + name);
  };
  new Function("require", "module", "exports", "window", code)(
    imports,
    componentModule,
    componentModule.exports,
    browser
  );
  const component = componentModule.exports.default;
  const view = new Vue(component);
  await Vue.nextTick();
  assert.equal(writes, 0, "initialization does not replace existing storage");
  view.元气 += 100;
  view.御劲 += 20;
  view.mingjiaozhen = true;
  view.consumables.food = "food-attack-158";
  view.jiNengXuLie = ["驱夜", "日破", "日破"];
  view.saveSnapshot("A");
  view.基础攻击 += 500;
  view.saveSnapshot("B");
  await Vue.nextTick();
  assert.ok(writes > 0, "input changes are saved");
  const beforeReload = JSON.stringify(view.savedRecord);
  const reloaded = new Vue(component);
  await Vue.nextTick();
  assert.equal(
    JSON.stringify(reloaded.savedRecord),
    beforeReload,
    "all inputs, buffs, consumables, combos and snapshots survive navigation"
  );
  assert.ok(
    view.comparisonDelta.value > 0,
    "B with more attack has a positive same-environment difference"
  );
  for (const row of view.comparisonRows) {
    assert.equal(
      row.damage,
      skills.expectedDamage(
        skills.buildCtxFromState({ ...view.$data, ...row.stats })
      )
    );
  }
  const snapshotA = view.snapshots.A.基础攻击;
  view.基础攻击 += 100;
  assert.equal(
    view.snapshots.A.基础攻击,
    snapshotA,
    "saved snapshots do not alias current inputs"
  );
  const previousDamage = view.comparisonRows[0].damage;
  view.内防值 += 200;
  assert.ok(
    view.comparisonRows[0].damage < previousDamage,
    "both snapshots use the current shared enemy"
  );
  view.applySnapshot("A");
  assert.equal(view.基础攻击, snapshotA);
  assert.equal(
    view.consumables.food,
    "food-attack-158",
    "loading a snapshot preserves the comparison environment"
  );
  view.元气 = undefined;
  await Vue.nextTick();
  assert.equal(
    JSON.parse(saved).config.元气,
    null,
    "cleared fields have an explicit storage representation"
  );
  const cleared = new Vue(component);
  await Vue.nextTick();
  assert.equal(cleared.元气, undefined, "reload keeps a cleared input empty");
  assert.equal(
    cleared.statsReady,
    false,
    "cleared input cannot silently become a valid zero"
  );
  view.restoreDefaults();
  await Vue.nextTick();
  assert.deepEqual(
    JSON.parse(saved).config,
    defaults,
    "restore defaults resets all calculation inputs"
  );
  assert.equal(
    view.snapshots.A.基础攻击,
    snapshotA,
    "restore defaults retains A/B snapshots as labeled"
  );

  let resized = 0,
    disposed = 0;
  view.chart = {
    resize() {
      resized++;
    },
    dispose() {
      disposed++;
    },
    setOption() {},
  };
  view.chartCrit = {
    resize() {
      resized++;
    },
    dispose() {
      disposed++;
    },
    setOption() {},
  };
  component.mounted.call(view);
  assert.ok(listeners.has("resize"));
  view.lianzhaoDialog = true;
  await Vue.nextTick();
  listeners.get("resize")();
  await Vue.nextTick();
  assert.equal(resized, 2, "viewport changes resize both charts");
  view.$destroy();
  assert.equal(disposed, 2);
  assert.equal(
    listeners.has("resize"),
    false,
    "navigation removes the window listener"
  );
  reloaded.$destroy();
  cleared.$destroy();

  saved = "{corrupt";
  const beforeCorruptWrites = writes;
  const corrupt = new Vue(component);
  await Vue.nextTick();
  corrupt.元气 += 1;
  await Vue.nextTick();
  assert.ok(corrupt.storageWarning);
  assert.equal(
    writes,
    beforeCorruptWrites,
    "corrupt records remain untouched until an explicit reset"
  );
  assert.equal(saved, "{corrupt");
  corrupt.restoreDefaults();
  await Vue.nextTick();
  assert.equal(corrupt.storageBlocked, false);
  assert.equal(corrupt.storageWarning, "");
  failWrite = true;
  corrupt.元气 += 1;
  await Vue.nextTick();
  assert.ok(
    corrupt.storageWarning,
    "quota or permission errors are visible without breaking calculation"
  );
  assert.equal(corrupt.statsReady, true);
  failWrite = false;
  corrupt.$destroy();
  failRead = true;
  const unavailable = new Vue(component);
  await Vue.nextTick();
  assert.ok(unavailable.storageWarning);
  assert.equal(unavailable.statsReady, true);
  unavailable.$destroy();

  failRead = false;
  for (const initialRecord of [null, JSON.stringify(record)]) {
    saved = initialRecord;
    const olderTab = new Vue(component);
    const newerTab = new Vue(component);
    await Vue.nextTick();
    newerTab.基础攻击 = 9999;
    await Vue.nextTick();
    const latestRecord = saved;
    const latestWrites = writes;
    olderTab.$destroy();
    assert.equal(
      saved,
      latestRecord,
      "an unchanged older tab cannot overwrite a newer saved configuration on navigation"
    );
    assert.equal(
      writes,
      latestWrites,
      "unchanged destruction does not write, even when no record existed on load"
    );
    newerTab.基础攻击 = 10001;
    newerTab.$destroy();
    assert.equal(
      JSON.parse(saved).config.基础攻击,
      10001,
      "same-tick edits are still saved when navigating before the watcher runs"
    );
  }
  console.log(
    "PASS: versioned whitelist, malformed data, cleared fields, full configuration restore, A/B comparisons, explicit reset, storage errors and chart cleanup."
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
