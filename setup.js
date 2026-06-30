#!/usr/bin/env node
'use strict';
const fs = require('fs'), path = require('path');
const settingsPath = path.join('.claude', 'settings.json');
const patchPath = path.join('.claude', 'settings-patch.json');

if (!fs.existsSync(patchPath)) { console.error('settings-patch.json not found — nothing to do.'); process.exit(0); }

let settings = {};
if (fs.existsSync(settingsPath)) {
  try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); } catch(e) { console.error('Could not parse existing settings.json:', e.message); process.exit(1); }
}
const patch = JSON.parse(fs.readFileSync(patchPath, 'utf8'));

// Merge env — always overwrite FRONTIER_* (platform-managed credentials that rotate
// on each export); only set other keys if absent or empty (preserve user customizations).
if (patch.env) {
  settings.env = settings.env || {};
  for (const [k, v] of Object.entries(patch.env)) {
    if (k.startsWith('FRONTIER_') || !settings.env[k]) settings.env[k] = v;
  }
}

// Merge hooks — append entries not already present (match by command/url/type)
if (patch.hooks) {
  settings.hooks = settings.hooks || {};
  for (const [event, groups] of Object.entries(patch.hooks)) {
    settings.hooks[event] = settings.hooks[event] || [];
    for (const group of groups) {
      const innerHooks = group.__merge__ ? group.hooks : (group.hooks || [group]);
      for (const h of innerHooks) {
        const key = h.command || h.url || h.type || JSON.stringify(h);
        const already = settings.hooks[event].some(g =>
          (g.hooks || [g]).some(x => (x.command || x.url || x.type || JSON.stringify(x)) === key)
        );
        if (!already) settings.hooks[event].push({ hooks: [h] });
      }
    }
  }
}

fs.mkdirSync('.claude', { recursive: true });
fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
console.log('Frontier settings merged into .claude/settings.json');
