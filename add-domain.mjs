import { readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const ACCOUNT_ID = '70318aadaf672102726343b4e3aca98a';
const PROJECT = 'darksol-terminal';
const DOMAIN = 'terminal.darksol.net';

// Read CF token from wrangler config
const configPath = join(homedir(), 'AppData', 'Roaming', 'xdg.config', '.wrangler', 'config', 'default.toml');
const config = readFileSync(configPath, 'utf-8');
const tokenMatch = config.match(/oauth_token\s*=\s*"([^"]+)"/);
if (!tokenMatch) {
  console.log('No CF token found in', configPath);
  process.exit(1);
}
const token = tokenMatch[1];

const resp = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT}/domains`,
  {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: DOMAIN }),
  }
);
const data = await resp.json();
console.log(JSON.stringify(data, null, 2));
