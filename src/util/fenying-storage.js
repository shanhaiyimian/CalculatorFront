import { consumableGroups, comboButtons } from "@/common/skills/fenying";

export const STORAGE_KEY = "calculator.fenying.v1";
export const ownStatKeys = ["元气", "基础攻击", "会心值", "会效值", "破防值"];
export const exclusiveSkills = {
  无明缚夜: "无明缚夜(斩杀)",
  "无明缚夜(斩杀)": "无明缚夜",
  圣裁刑晷: "圣裁刑晷(原地)",
  "圣裁刑晷(原地)": "圣裁刑晷",
};

export function createDefaultConfig() {
  return {
    元气: 2779,
    基础攻击: 7151,
    会心值: 951,
    会效值: 175,
    破防值: 4151,
    化劲: 3438,
    御劲: 380,
    内防值: 1200,
    敌方基础化劲: true,
    无间影狱: 1.1,
    tiandi: false,
    chengwu: false,
    mingjiaozhen: false,
    yonghuierming: false,
    youyinChenJi: false,
    wumingyingfu: false,
    mingyueduxin: false,
    jimieJiehui: false,
    texiaoyaozhui: false,
    shengyong: false,
    zhanlong: false,
    yijifuhuodian: false,
    erjifuhuodian: false,
    zhanjie14: false,
    yuHuaDaQi: false,
    consumables: Object.fromEntries(
      consumableGroups.map(({ key }) => [key, ""])
    ),
    jiNengXuLie: [],
  };
}

export function pickOwnStats(state) {
  return Object.fromEntries(ownStatKeys.map((key) => [key, state[key]]));
}

// Only editable calculation inputs are persisted; charts and dialog state never enter storage.
export function createSavedRecord(state) {
  const config = Object.fromEntries(
    Object.entries(createDefaultConfig()).map(([key, defaultValue]) => [
      key,
      typeof defaultValue === "number" && state[key] == null
        ? null
        : state[key],
    ])
  );
  config.consumables = Object.fromEntries(
    consumableGroups.map(({ key }) => [key, state.consumables[key]])
  );
  config.jiNengXuLie = [...state.jiNengXuLie];
  const snapshots = Object.fromEntries(
    ["A", "B"].map((slot) => [
      slot,
      state.snapshots[slot] ? pickOwnStats(state.snapshots[slot]) : null,
    ])
  );
  return { version: 1, config, snapshots };
}

const validNumber = (value) => Number.isFinite(value) && value >= 0;
const validStats = (stats) =>
  stats && ownStatKeys.every((key) => validNumber(stats[key]));

export function readSavedRecord(raw) {
  const record = JSON.parse(raw);
  const config = record && record.config;
  if (!record || record.version !== 1 || !config || !record.snapshots)
    throw new Error("Invalid saved configuration");
  const validFields = Object.entries(createDefaultConfig()).every(
    ([key, value]) => {
      if (typeof value === "boolean") return typeof config[key] === "boolean";
      if (typeof value === "number")
        return config[key] === null || validNumber(config[key]);
      return true;
    }
  );
  const validConsumables =
    config.consumables &&
    consumableGroups.every(
      ({ key, options }) =>
        config.consumables[key] === "" ||
        options.some(({ id }) => id === config.consumables[key])
    );
  const allowed = config.wumingyingfu
    ? [...comboButtons, "无明缚夜", "无明缚夜(斩杀)"]
    : comboButtons;
  const sequence = config.jiNengXuLie;
  const validSequence =
    Array.isArray(sequence) &&
    sequence.every(
      (skill, index) =>
        allowed.includes(skill) &&
        !sequence.includes(exclusiveSkills[skill]) &&
        (!skill.startsWith("无明缚夜") || sequence.indexOf(skill) === index)
    );
  const validSnapshots = ["A", "B"].every(
    (slot) =>
      record.snapshots[slot] === null || validStats(record.snapshots[slot])
  );
  if (
    !validFields ||
    !validConsumables ||
    !validSequence ||
    !validSnapshots ||
    ![1, 1.1].includes(config.无间影狱) ||
    (config.wumingyingfu && config.mingyueduxin)
  ) {
    throw new Error("Invalid saved configuration");
  }
  // Rebuild from the whitelist, discarding unknown fields even in otherwise valid records.
  const clean = createSavedRecord({ ...config, snapshots: record.snapshots });
  for (const [key, value] of Object.entries(createDefaultConfig())) {
    if (typeof value === "number" && clean.config[key] === null)
      clean.config[key] = undefined;
  }
  return clean;
}
