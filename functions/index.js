const app = require('./server');

exports.api = app;

exports.keepAlive = (req, res) => {
  res.json({ ok: true });
};

exports.triggerKeepAlive = (req, res) => {
  res.json({ ok: true });
};
