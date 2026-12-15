const fs = require('node:fs');
const path = require('node:path');
const root = process.env.INSIGHTS_DATA_DIR;
if (!root || !path.isAbsolute(root)) throw new Error('Persistent INSIGHTS_DATA_DIR required');
const auth = JSON.parse(fs.readFileSync(path.join(root, 'auth.json')));
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json')));
if (!auth.salt || !auth.hash) throw new Error('Admin configuration missing');
for (const key of ['posts', 'media', 'sessions', 'attempts']) {
  if (!Array.isArray(content[key])) throw new Error('Invalid content store: ' + key);
}
if (!fs.statSync(path.join(root, 'uploads')).isDirectory()) throw new Error('Uploads directory missing');
console.log('Persistent data configuration verified');
