const { v4: uuidv4 } = require('uuid');
const { readJson, writeJson } = require('./storage');

const TOKEN_FILE = 'sessions.json';

async function createMagicLink(email) {
  const sessions = await readJson(TOKEN_FILE, []);
  const token = uuidv4();
  const record = {
    token,
    email,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 30,
  };
  sessions.push(record);
  await writeJson(TOKEN_FILE, sessions);
  return record;
}

async function verifyToken(token) {
  const sessions = await readJson(TOKEN_FILE, []);
  const match = sessions.find((session) => session.token === token && session.expiresAt > Date.now());
  return match || null;
}

async function clearToken(token) {
  const sessions = await readJson(TOKEN_FILE, []);
  const filtered = sessions.filter((session) => session.token !== token);
  await writeJson(TOKEN_FILE, filtered);
}

module.exports = {
  createMagicLink,
  verifyToken,
  clearToken,
};
