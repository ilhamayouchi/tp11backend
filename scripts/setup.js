const fs = require('node:fs');
const {randomBytes} = require('node:crypto');
if (!fs.existsSync('.env')) {
  const password = () => randomBytes(24).toString('hex');
  fs.writeFileSync('.env', [
    'MYSQL_ROOT_PASSWORD=' + password(), 'DB_PASSWORD=' + password(),
    'APP_KEY=base64:' + randomBytes(32).toString('base64'), ''
  ].join('\n'), {mode:0o600, flag:'wx'});
}
