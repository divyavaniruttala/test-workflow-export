#!/usr/bin/env node
/* Apply Shield env vars to .claude/settings.json.
 * Run from your project root: node .frontier/apply-shield-config.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

const SHIELD_ENV = {
  "SHIELD_PDS_URL": "",
  "SHIELD_TENANT_ID": "d75c8393-b6f7-48bd-a05b-d85b1be9dc5f",
  "SHIELD_PROJECT_ID": "00e81af7-456d-4b8e-bfb8-70b805ba24a5",
  "SHIELD_SCOPE_ID": "473a2f56-160e-4d54-9ebe-e4541a839b5a",
  "SHIELD_AGENT_ID": "",
  "SHIELD_FAIL_MODE": "closed"
};

const settingsPath = path.join(path.dirname(__dirname), ".claude", "settings.json");
if (!fs.existsSync(settingsPath)) {
  console.log(`[Shield] .claude/settings.json not found at ${settingsPath}`);
  console.log("[Shield] Create it first by running a full workflow export.");
  process.exit(1);
}

const doc = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
const env = doc.env || (doc.env = {});
const updated = [];
for (const [key, val] of Object.entries(SHIELD_ENV)) {
  if (val) {
    const old = env[key] || "";
    env[key] = val;
    if (old !== val) updated.push(`  ${key}: ${JSON.stringify(old)} -> ${JSON.stringify(val)}`);
  }
}
fs.writeFileSync(settingsPath, JSON.stringify(doc, null, 2) + "\n");
if (updated.length) {
  console.log(`[Shield] Updated ${settingsPath}:`);
  for (const line of updated) console.log(line);
} else {
  console.log("[Shield] Settings already up to date.");
}
