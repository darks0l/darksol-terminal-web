import { readFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const ACCOUNT_ID = '70318aadaf672102726343b4e3aca98a';
const PROJECT = 'darksol-terminal';

const configPath = join(homedir(), 'AppData', 'Roaming', 'xdg.config', '.wrangler', 'config', 'default.toml');
const config = readFileSync(configPath, 'utf-8');
const tokenMatch = config.match(/oauth_token\s*=\s*"([^"]+)"/);
const token = tokenMatch[1];

const resp = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/pages/projects/${PROJECT}/domains`,
  { headers: { Authorization: `Bearer ${token}` } }
);
const data = await resp.json();
console.log(JSON.stringify(data, null, 2));
