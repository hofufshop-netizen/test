let express;
try {
  express = require('express');
} catch (error) {
  throw error;
}
let cors;
try {
  cors = require('cors');
} catch (error) {
  throw error;
}
let cookieParser;
try {
  cookieParser = require('cookie-parser');
} catch (error) {
  throw error;
}
let crypto;
try {
  crypto = require('crypto');
} catch (error) {
  throw error;
}
let auth;
try {
  auth = require('./lib/auth');
} catch (error) {
  auth = null;
}
let storage;
try {
  storage = require('./lib/storage');
} catch (error) {
  storage = null;
}
let aiMessenger;
try {
  aiMessenger = require('./lib/aiMessenger');
} catch (error) {
  aiMessenger = null;
}
let offerGenerator;
try {
  offerGenerator = require('./lib/offerGenerator');
} catch (error) {
  offerGenerator = null;
}
let whatsappBridge;
try {
  whatsappBridge = require('./lib/whatsappBridge');
} catch (error) {
  whatsappBridge = null;
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

const COOKIE_NAME = 'ribhToken';

function normalizeSaudiPhone(input) {
  const digits = `${input || ''}`.replace(/\D/g, '');
  if (digits.startsWith('966')) {
    return `+${digits}`;
  }
  if (digits.startsWith('00966')) {
    return `+${digits.slice(2)}`;
  }
  if (digits.startsWith('05')) {
    return `+966${digits.slice(1)}`;
  }
  if (digits.startsWith('5')) {
    return `+966${digits}`;
  }
  return input;
}

async function verifyStoreToken(req, res, next) {
  try {
    const token = req.cookies[COOKIE_NAME] || req.query.token;
    if (!token || !auth) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const session = await auth.verifyToken(token);
    if (!session) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.store = { email: session.email, storeId: session.email };
    return next();
  } catch (error) {
    return res.status(500).json({ error: 'Auth check failed' });
  }
}

function timingSafeCompare(signature, expected) {
  const sigBuffer = Buffer.from(signature || '', 'utf8');
  const expectedBuffer = Buffer.from(expected || '', 'utf8');
  if (sigBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
}

app.post('/api/auth/send-link', async (req, res) => {
  if (!auth) {
    return res.status(500).json({ error: 'Auth module missing' });
  }
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email required' });
  }
  const session = await auth.createMagicLink(email);
  return res.json({ message: 'Link generated', token: session.token });
});

app.get('/api/auth/verify', async (req, res) => {
  if (!auth) {
    return res.status(500).json({ error: 'Auth module missing' });
  }
  const token = req.query.token;
  if (!token) {
    return res.status(400).json({ error: 'Token required' });
  }
  const session = await auth.verifyToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
    maxAge: 1000 * 60 * 60 * 24 * 30,
  });
  return res.json({ store: { email: session.email } });
});

app.get('/api/auth/logout', async (req, res) => {
  if (auth) {
    const token = req.cookies[COOKIE_NAME];
    if (token) {
      await auth.clearToken(token);
    }
  }
  res.clearCookie(COOKIE_NAME);
  return res.redirect('/login.html');
});

app.use('/api', verifyStoreToken);

app.get('/api/whatsapp/connect', async (req, res) => {
  if (!whatsappBridge) {
    return res.status(500).json({ error: 'WhatsApp module missing' });
  }
  const session = await whatsappBridge.initConnection(req.store.storeId);
  return res.json({ qr: session.qr, status: session.status });
});

app.get('/api/whatsapp/status', async (req, res) => {
  if (!whatsappBridge) {
    return res.status(500).json({ error: 'WhatsApp module missing' });
  }
  const session = await whatsappBridge.getSession(req.store.storeId);
  return res.json({ status: session?.status || 'disconnected' });
});

app.get('/api/whatsapp/qr', async (req, res) => {
  if (!whatsappBridge) {
    return res.status(500).json({ error: 'WhatsApp module missing' });
  }
  const qr = await whatsappBridge.getQr(req.store.storeId);
  return res.json({ qr });
});

app.post('/api/whatsapp/send', async (req, res) => {
  const { to, message } = req.body;
  if (!to || !message) {
    return res.status(400).json({ error: 'to and message required' });
  }
  const normalized = normalizeSaudiPhone(to);
  return res.json({ status: 'queued', to: normalized, message });
});

app.post('/api/whatsapp/disconnect', async (req, res) => {
  if (!whatsappBridge) {
    return res.status(500).json({ error: 'WhatsApp module missing' });
  }
  await whatsappBridge.disconnectSession(req.store.storeId);
  return res.json({ status: 'disconnected' });
});

app.get('/api/whatsapp/connected', async (req, res) => {
  return res.json({ ok: true });
});

app.post('/api/ai/generate-message', async (req, res) => {
  if (!aiMessenger) {
    return res.status(500).json({ error: 'AI module missing' });
  }
  const message = await aiMessenger.generateMessage(req.body || {});
  return res.json({ message });
});

app.post('/api/ai/generate-offer', async (req, res) => {
  if (!offerGenerator) {
    return res.status(500).json({ error: 'Offer module missing' });
  }
  const offer = offerGenerator.generateOffer(req.body || {});
  return res.json({ offer });
});

app.post('/api/ai/generate-cart-offer', async (req, res) => {
  if (!offerGenerator) {
    return res.status(500).json({ error: 'Offer module missing' });
  }
  const offer = offerGenerator.generateOffer(req.body || {});
  return res.json({ offer, cartId: req.body?.cartId });
});

app.get('/api/ai/insights', async (req, res) => {
  return res.json({
    topSegments: ['VIP', 'REPEAT'],
    bestOffer: 'خصم 10% مع توصيل مجاني',
  });
});

app.get('/api/analytics/v2', async (req, res) => {
  return res.json({
    kpis: {
      cartsReceived: 120,
      recovered: 32,
      recoveryRate: 26.6,
      revenueRecovered: 18450,
    },
  });
});

app.get('/api/customers/:id/predictions', async (req, res) => {
  return res.json({
    clv: 1200,
    churnRisk: 0.22,
    nextOrderDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 12).toISOString(),
  });
});

app.get('/api/segments/dashboard', async (req, res) => {
  return res.json({
    segments: [
      { name: 'Champions', count: 12 },
      { name: 'New', count: 48 },
    ],
  });
});

app.post('/api/events/track', async (req, res) => {
  if (!storage) {
    return res.status(500).json({ error: 'Storage missing' });
  }
  const events = await storage.readJson('analytics_events.json', []);
  events.push({ ...req.body, receivedAt: new Date().toISOString() });
  await storage.writeJson('analytics_events.json', events);
  return res.json({ status: 'tracked' });
});

app.post('/api/campaigns/create', async (req, res) => {
  if (!storage) {
    return res.status(500).json({ error: 'Storage missing' });
  }
  const campaigns = await storage.readJson('campaigns.json', []);
  const record = { id: `cmp_${Date.now()}`, status: 'draft', ...req.body };
  campaigns.push(record);
  await storage.writeJson('campaigns.json', campaigns);
  return res.json({ campaign: record });
});

app.post('/api/campaigns/:id/start', async (req, res) => {
  return res.json({ status: 'running' });
});

app.post('/api/campaigns/:id/pause', async (req, res) => {
  return res.json({ status: 'paused' });
});

app.get('/api/campaigns/:id/stats', async (req, res) => {
  return res.json({ sent: 120, opened: 64, clicked: 24, converted: 8 });
});

app.get('/api/campaigns/list', async (req, res) => {
  if (!storage) {
    return res.status(500).json({ error: 'Storage missing' });
  }
  const campaigns = await storage.readJson('campaigns.json', []);
  return res.json({ campaigns });
});

app.post('/api/campaigns/broadcast', async (req, res) => {
  return res.json({ status: 'broadcast_queued' });
});

app.get('/api/carts', async (req, res) => {
  if (!storage) {
    return res.status(500).json({ error: 'Storage missing' });
  }
  const carts = await storage.readJson('abandoned_carts.json', []);
  return res.json({ carts });
});

app.get('/api/stats', async (req, res) => {
  return res.json({ stores: 1, carts: 120, recovered: 32 });
});

app.get('/api/stores', async (req, res) => {
  return res.json({ stores: [{ id: 'store_1', name: 'متجر تجريبي' }] });
});

function handleWebhook(req, res) {
  const secret = process.env.WEBHOOK_SECRET || 'dev-secret';
  const signature = req.headers['x-webhook-signature'] || '';
  const expected = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(req.body || {}))
    .digest('hex');
  if (!timingSafeCompare(signature, expected)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  return res.json({ received: true });
}

app.all('/webhooks/salla', handleWebhook);
app.all('/api/webhooks/salla', handleWebhook);
app.all('/webhook', handleWebhook);
app.post('/api/shopify/webhook/:topic', handleWebhook);

app.get('/health', (req, res) => {
  return res.json({ ok: true, time: new Date().toISOString() });
});

module.exports = app;

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`RIBH server listening on ${port}`);
  });
}
