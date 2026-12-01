const fs = require('fs');
const path = require('path');

const dataDir = path.join(process.cwd(), 'data');
const settingsFile = path.join(dataDir, 'settings.json');

function ensureStore() {
  fs.mkdirSync(dataDir, { recursive: true });

  if (!fs.existsSync(settingsFile)) {
    fs.writeFileSync(
      settingsFile,
      JSON.stringify({ groups: {} }, null, 2)
    );
  }
}

function readSettings() {
  ensureStore();

  try {
    return JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
  } catch {
    return { groups: {} };
  }
}

function writeSettings(value) {
  ensureStore();
  fs.writeFileSync(settingsFile, JSON.stringify(value, null, 2));
}

function getGroupSettings(groupId) {
  const db = readSettings();
  return {
    welcome: true,
    goodbye: true,
    ...db.groups[groupId]
  };
}

function setGroupSettings(groupId, patch) {
  const db = readSettings();

  db.groups[groupId] = {
    welcome: true,
    goodbye: true,
    ...db.groups[groupId],
    ...patch
  };

  writeSettings(db);
  return db.groups[groupId];
}

module.exports = {
  readSettings,
  getGroupSettings,
  setGroupSettings
};
