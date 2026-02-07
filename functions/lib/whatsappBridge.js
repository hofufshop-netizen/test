const { readJson, writeJson } = require('./storage');

const SESSION_FILE = 'whatsapp_sessions.json';

async function getSession(storeId) {
  const sessions = await readJson(SESSION_FILE, {});
  return sessions[storeId] || null;
}

async function saveSession(storeId, session) {
  const sessions = await readJson(SESSION_FILE, {});
  sessions[storeId] = session;
  await writeJson(SESSION_FILE, sessions);
  return sessions[storeId];
}

async function disconnectSession(storeId) {
  const sessions = await readJson(SESSION_FILE, {});
  delete sessions[storeId];
  await writeJson(SESSION_FILE, sessions);
}

async function getQr(storeId) {
  const session = await getSession(storeId);
  return session?.qr || null;
}

async function initConnection(storeId) {
  const session = await saveSession(storeId, {
    status: 'pending',
    qr: `QR-${Math.random().toString(36).slice(2, 10)}`,
    createdAt: new Date().toISOString(),
  });
  return session;
}

module.exports = {
  getSession,
  saveSession,
  disconnectSession,
  getQr,
  initConnection,
};
