const app = require('../server');

if (!app) {
  throw new Error('Server not loaded');
}

console.log('Smoke test passed');
