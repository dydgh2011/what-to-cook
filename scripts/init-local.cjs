const { randomBytes } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const file = join(__dirname, '..', '.development.env');
const settings = readFileSync(file + '.example', 'utf8').replace(
  /^(DB_PASSWORD|JWT_KEY|SESSION_SECRET)=$/gm,
  (_, key) => key + '=' + randomBytes(32).toString('hex'),
);

try {
  writeFileSync(file, settings, { flag: 'wx', mode: 0o600 });
  console.log('Created local settings in .development.env');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('Keeping the existing .development.env');
}
