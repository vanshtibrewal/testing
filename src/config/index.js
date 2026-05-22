import { group1Config } from "./group1.js";
import { group2Config } from "./group2.js";

const configs = { 1: group1Config, 2: group2Config };

export function loadConfig() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("group");
  const id = raw ? Number(raw) : NaN;
  if (!configs[id]) {
    throw new Error(
      `Missing or invalid ?group= URL parameter (got ${JSON.stringify(raw)}). Use ?group=1 or ?group=2.`
    );
  }
  return configs[id];
}
