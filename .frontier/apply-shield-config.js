#!/usr/bin/env node
/* Apply Shield env vars to .claude/settings.json.
 * Run from your project root: node .frontier/apply-shield-config.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

const SHIELD_ENV = {
  "SHIELD_PDS_URL": "",
  "SHIELD_TENANT_ID": "6eed11ba-32f0-4134-a7d5-c363b5b00ac1",
  "SHIELD_PROJECT_ID": "b9c126ba-5d38-443e-8c2f-ba7e14dcb9e9",
  "SHIELD_SCOPE_ID": "a72e597a-e86f-4022-8b2f-aad7b057f025",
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
