// ══════════════════════════════════════════════════
// DARKSOL WEB TERMINAL — Hosted (client-side only)
// All API calls run in-browser. No backend needed.
// ══════════════════════════════════════════════════

const A = {
  gold: '\x1b[38;2;255;215;0m',
  dg: '\x1b[38;2;184;134;11m',
  dim: '\x1b[38;2;102;102;102m',
  green: '\x1b[38;2;0;255;136m',
  red: '\x1b[38;2;233;69;96m',
  blue: '\x1b[38;2;68;136;255m',
  white: '\x1b[1;37m',
  r: '\x1b[0m',
};

const PROMPT = `${A.gold}❯${A.r} `;
const COMMANDS = [
  'ai','price','watch','gas','market','oracle','casino','facilitator',
  'mail','wallet','send','receive','config','help','clear','banner','install','about','exit',
];

let term, currentLine = '', history = [], histIdx = -1;
const isMobile = /Android|iPhone|iPad|iPod|webOS/i.test(navigator.userAgent) || window.innerWidth < 600;

// ── BOOT ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  term = new Terminal({
    theme: {
      background: '#0a0a1a', foreground: '#e0e0e0', cursor: '#FFD700',
      cursorAccent: '#0a0a1a', selectionBackground: 'rgba(255,215,0,0.2)',
      black: '#0a0a1a', red: '#e94560', green: '#00ff88', yellow: '#FFD700',
      blue: '#4488ff', magenta: '#B8860B', cyan: '#00bcd4', white: '#e0e0e0',
      brightBlack: '#666666', brightGreen: '#69ff9e', brightYellow: '#ffd700',
      brightBlue: '#7cb3ff', brightWhite: '#ffffff',
    },
    fontFamily: "'JetBrains Mono','Fira Code','Cascadia Code','Consolas',monospace",
    fontSize: isMobile ? 11 : 14,
    lineHeight: isMobile ? 1.2 : 1.3,
    cursorBlink: true, cursorStyle: 'bar',
    scrollback: 5000, bellStyle: 'none',
  });

  const fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  term.open(document.getElementById('terminal-container'));
  fit.fit();
  window.addEventListener('resize', () => fit.fit());

  writeBanner();
  prompt();

  term.onKey(({ key, domEvent }) => {
    const code = domEvent.keyCode;
    const ctrl = domEvent.ctrlKey;

    if (ctrl && code === 67) { currentLine = ''; w('^C\r\n'); prompt(); return; }
    if (ctrl && code === 76) { term.clear(); prompt(); return; }

    if (code === 13) {
      w('\r\n');
      const cmd = currentLine.trim();
      if (cmd) { history.unshift(cmd); if (history.length > 50) history.pop(); runCommand(cmd); }
      else prompt();
      currentLine = ''; histIdx = -1;
      return;
    }

    if (code === 8) { if (currentLine.length > 0) { currentLine = currentLine.slice(0, -1); w('\b \b'); } return; }
    if (code === 38) { if (histIdx < history.length - 1) { histIdx++; replaceInput(history[histIdx]); } return; }
    if (code === 40) { if (histIdx > 0) { histIdx--; replaceInput(history[histIdx]); } else if (histIdx === 0) { histIdx = -1; replaceInput(''); } return; }
    if (code === 9) { domEvent.preventDefault(); autocomplete(); return; }

    if (key.length === 1 && !ctrl) { currentLine += key; w(key); }
  });

  term.onData((data) => { if (data.length > 1 && !data.startsWith('\x1b')) { const clean = data.replace(/[\r\n]/g, ''); currentLine += clean; w(clean); } });

  // Mobile input bar
  const mobileInput = document.getElementById('mobile-cmd');
  if (mobileInput) {
    mobileInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = mobileInput.value.trim();
        mobileInput.value = '';
        if (cmd) {
          // Show what they typed in the terminal
          w(cmd + '\r\n');
          history.unshift(cmd);
          if (history.length > 50) history.pop();
          currentLine = '';
          runCommand(cmd);
        }
      }
    });

    // On mobile, tap terminal area to focus the input
    if (isMobile) {
      document.getElementById('terminal-container').addEventListener('click', () => {
        mobileInput.focus();
      });
    }
  }

  term.focus();
});

function w(s) { term.write(s); }
function wl(s) { term.write(s + '\r\n'); }
function prompt() { w(PROMPT); }

function replaceInput(text) {
  for (let i = 0; i < currentLine.length; i++) w('\b \b');
  currentLine = text; w(text);
}

function autocomplete() {
  if (!currentLine) return;
  const m = COMMANDS.filter(c => c.startsWith(currentLine.toLowerCase()));
  if (m.length === 1) replaceInput(m[0]);
  else if (m.length > 1) { w('\r\n'); w(m.map(c => `  ${A.dim}${c}${A.r}`).join('    ')); w('\r\n'); prompt(); w(currentLine); }
}

// ── BANNER ────────────────────────────────────────
function writeBanner() {
  // Full ASCII art on ALL devices — this IS the experience
  const lines = [
    '', `${A.gold} ██████╗  █████╗ ██████╗ ██╗  ██╗███████╗ ██████╗ ██╗${A.r}`,
    `${A.gold} ██╔══██╗██╔══██╗██╔══██╗██║ ██╔╝██╔════╝██╔═══██╗██║${A.r}`,
    `${A.dg} ██║  ██║███████║██████╔╝█████╔╝ ███████╗██║   ██║██║${A.r}`,
    `${A.dg} ██║  ██║██╔══██║██╔══██╗██╔═██╗ ╚════██║██║   ██║██║${A.r}`,
    `${A.gold} ██████╔╝██║  ██║██║  ██║██║  ██╗███████║╚██████╔╝███████╗${A.r}`,
    `${A.gold} ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝ ╚═════╝ ╚══════╝${A.r}`,
    '',
    `${A.dim} ╔════════════════════════════════════════════════════════╗${A.r}`,
    `${A.dim} ║${A.r} ${A.white}DARKSOL TERMINAL${A.r}${A.dim} — Ghost in the machine with teeth${A.r}${A.dim}  ║${A.r}`,
    `${A.dim} ║${A.r}${A.dim} v0.4.2 web                                          ${A.r}${A.gold}🌑${A.r}${A.dim} ║${A.r}`,
    `${A.dim} ╚════════════════════════════════════════════════════════╝${A.r}`,
    '',
    `${A.dim} All services. One terminal. Zero trust required.${A.r}`,
    '',
  ];
  lines.forEach(l => wl(l));

  if (isMobile) {
    wl(`${A.dim} Best experienced on desktop.${A.r}`);
    wl(`${A.dim} Type ${A.gold}help${A.dim} to explore features.${A.r}`);
  } else {
    wl(`${A.dim} Type ${A.gold}help${A.dim} for commands. Tab to autocomplete.${A.r}`);
    wl(`${A.dim} Full CLI: ${A.blue}npm i -g @darksol/terminal${A.r}`);
  }
  wl('');
}

// ── COMMAND ROUTER ────────────────────────────────
async function runCommand(input) {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  try {
    switch (cmd) {
      case 'help': showHelp(); break;
      case 'clear': case 'cls': term.clear(); break;
      case 'banner': writeBanner(); break;
      case 'install': showInstall(); break;
      case 'about': showAbout(); break;
      case 'price': isMobile ? mobileFeature('price', 'Check live token prices from DexScreener', 'darksol price ETH AERO VIRTUAL') : await cmdPrice(args); break;
      case 'watch': isMobile ? mobileFeature('watch', 'Live price monitoring with alerts — tracks a token in real time, alerts when price crosses your thresholds', 'darksol watch AERO --above 2.0 --below 1.0') : await cmdWatch(args); break;
      case 'gas': isMobile ? mobileFeature('gas', 'Current gas prices and estimated costs for ETH transfers, swaps, deploys across Base, Ethereum, Arbitrum, Optimism, Polygon', 'darksol gas base') : await cmdGas(args); break;
      case 'market': isMobile ? mobileFeature('market', 'Deep market data — price, volume, liquidity, chain, DEX, pair info via DexScreener', 'darksol market ETH') : await cmdMarket(args); break;
      case 'oracle': isMobile ? mobileFeature('oracle', 'On-chain verifiable randomness — coin flips, dice rolls, random numbers, shuffles with cryptographic proof', 'darksol oracle flip / dice / number') : await cmdService('https://acp.darksol.net/oracle', 'ORACLE'); break;
      case 'casino': isMobile ? mobileFeature('casino', 'The Clawsino — on-chain betting with provably fair RNG. Coin flip, dice, roulette, more', 'darksol casino bet coinflip --choice heads') : await cmdService('https://casino.darksol.net', 'CASINO'); break;
      case 'facilitator': isMobile ? mobileFeature('facilitator', 'Free x402 payment facilitator — verifies and settles EIP-3009 micropayments on Base and Polygon. Zero fees, gas covered by DARKSOL', 'darksol facilitator status') : await cmdService('https://facilitator.darksol.net', 'FACILITATOR'); break;
      case 'wallet': mobileFeature('wallet', 'Create and manage EVM wallets — AES-256-GCM encrypted keys, multi-chain balances, portfolio view across 5 chains, transaction history', 'darksol wallet create / portfolio / history'); break;
      case 'trade': case 'swap': case 'snipe': case 'dca': mobileFeature('trading', 'Swap tokens via Uniswap V3, snipe new tokens via V2, set up dollar-cost averaging schedules — all with slippage protection', 'darksol trade swap / snipe / dca'); break;
      case 'mail': mobileFeature('mail', 'AgentMail — email for AI agents. Create inboxes, send/receive/reply/forward, manage threads. Full email in the terminal', 'darksol mail create / send / inbox'); break;
      case 'ai': case 'chat': mobileFeature('ai', 'LLM-powered AI assistant — natural language trading ("swap 0.1 ETH for USDC"), market analysis, chat. Supports OpenAI, Anthropic, OpenRouter, Ollama', 'darksol ai chat / execute'); break;
      case 'agent': mobileFeature('agent', 'Secure agent signer — PK-isolated HTTP proxy for autonomous transaction signing with spending limits, contract allowlists, and audit logging', 'darksol agent start'); break;
      case 'keys': mobileFeature('keys', 'Encrypted API key vault — AES-256-GCM. Store keys for LLM providers, data APIs, RPCs, AgentMail. Environment variable fallback', 'darksol keys add / list'); break;
      case 'script': case 'scripts': mobileFeature('scripts', 'Execution scripts — 7 pre-built strategy templates for automated trading workflows, scheduled buys, portfolio rebalancing', 'darksol script list / run'); break;
      case 'cards': mobileFeature('cards', 'Prepaid Visa/Mastercard cards — order crypto-funded prepaid cards from multiple providers', 'darksol cards catalog / order'); break;
      case 'builders': mobileFeature('builders', 'ERC-8021 builder code directory — leaderboard, lookups, and feed for on-chain builder attribution', 'darksol builders leaderboard'); break;
      case 'skills': mobileFeature('skills', 'Agent skill directory — discover, install, and manage skills that extend terminal capabilities', 'darksol skills list / install'); break;
      case 'serve': mobileFeature('serve', 'Web shell — launches this exact terminal UI locally in your browser with full backend access (wallet, trading, AI, everything)', 'darksol serve --port 3000'); break;
      case 'setup': mobileFeature('setup', 'Interactive setup wizard — walks through LLM provider selection, wallet creation, chain config, API keys with OAuth PKCE flows', 'darksol setup'); break;
      case 'config': showConfig(); break;
      case 'exit': case 'quit': wl(''); wl(`  ${A.dim}Close the tab to exit.${A.r}`); wl(''); break;
      default: wl(''); wl(`  ${A.red}✗ Unknown: ${input}${A.r}`); wl(`  ${A.dim}Type ${A.gold}help${A.dim} for commands${A.r}`); wl('');
    }
  } catch (err) {
    wl(`  ${A.red}✗ ${err.message}${A.r}`);
    wl('');
  }

  prompt();
}

// ── HELP ──────────────────────────────────────────
function mobileFeature(name, description, usage) {
  wl('');
  wl(`${A.gold}  ◆ ${name.toUpperCase()}${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(36)}${A.r}`);
  wl('');
  // Word-wrap description for mobile
  const words = description.split(' ');
  let line = '  ';
  words.forEach(word => {
    if ((line + word).length > 44) { wl(`${A.white}${line}${A.r}`); line = '  '; }
    line += word + ' ';
  });
  if (line.trim()) wl(`${A.white}${line}${A.r}`);
  wl('');
  wl(`  ${A.dim}Usage:${A.r}`);
  wl(`  ${A.green}${usage}${A.r}`);
  wl('');
  wl(`  ${A.dim}─────────────────────────${A.r}`);
  wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`);
  wl(`  ${A.dim}Best on desktop 🖥️${A.r}`);
  wl('');
}

function showInstall() {
  wl('');
  wl(`${A.gold}  ◆ INSTALL${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(36)}${A.r}`);
  wl('');
  wl(`  ${A.white}npm i -g @darksol/terminal${A.r}`);
  wl('');
  wl(`  ${A.dim}Then run:${A.r} ${A.green}darksol${A.r}`);
  wl('');
  wl(`  ${A.dim}Includes:${A.r}`);
  wl(`  ${A.green}•${A.r} Wallet management (encrypted)`);
  wl(`  ${A.green}•${A.r} Token swaps & trading`);
  wl(`  ${A.green}•${A.r} AI assistant (multi-provider)`);
  wl(`  ${A.green}•${A.r} AgentMail (email for agents)`);
  wl(`  ${A.green}•${A.r} Secure agent signer`);
  wl(`  ${A.green}•${A.r} Price watch & gas estimates`);
  wl(`  ${A.green}•${A.r} Oracle, casino, cards & more`);
  wl('');
  wl(`  ${A.blue}npmjs.com/package/@darksol/terminal${A.r}`);
  wl('');
}

function showHelp() {
  wl('');
  wl(`${A.gold}  ◆ COMMANDS${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(isMobile ? 36 : 50)}${A.r}`);

  if (isMobile) {
    // Show everything — tap any command to learn about it
    const cmds = [
      ['price', 'Live token prices'],
      ['watch', 'Price monitoring'],
      ['gas', 'Gas costs'],
      ['market', 'Market data'],
      ['wallet', 'Wallet mgmt'],
      ['trade', 'Swap & snipe'],
      ['dca', 'Dollar-cost avg'],
      ['ai', 'AI assistant'],
      ['mail', 'Agent email'],
      ['agent', 'Agent signer'],
      ['keys', 'API key vault'],
      ['oracle', 'Random oracle'],
      ['casino', 'On-chain bets'],
      ['cards', 'Prepaid cards'],
      ['facilitator', 'x402 payments'],
      ['builders', 'Builder codes'],
      ['scripts', 'Auto strategies'],
      ['skills', 'Skill directory'],
      ['serve', 'Web shell'],
      ['setup', 'Setup wizard'],
      ['install', 'Install CLI'],
      ['about', 'About DARKSOL'],
      ['clear', 'Clear screen'],
    ];
    cmds.forEach(([c, d]) => wl(`  ${A.green}${c.padEnd(14)}${A.r}${A.dim}${d}${A.r}`));
    wl('');
    wl(`${A.dim}  Type any command to learn more.${A.r}`);
  } else {
    const cmds = [
      ['price <token...>', 'Quick price check (DexScreener)'],
      ['watch <token>', 'Live price monitor (5 ticks)'],
      ['gas [chain]', 'Gas prices & cost estimates'],
      ['market <token>', 'Token market data'],
      ['oracle', 'DARKSOL Oracle status'],
      ['casino', 'DARKSOL Casino status'],
      ['facilitator', 'x402 Facilitator status'],
      ['install', 'How to install the full CLI'],
      ['about', 'About DARKSOL'],
      ['banner', 'Show banner'],
      ['clear', 'Clear screen'],
      ['help', 'This message'],
    ];
    cmds.forEach(([c, d]) => wl(`  ${A.green}${c.padEnd(22)}${A.r}${A.dim}${d}${A.r}`));
    wl('');
    wl(`${A.dim}  Full features (wallet, trading, AI, mail):${A.r}`);
    wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`);
  }
  wl('');
}

function showAbout() {
  wl('');
  wl(`${A.gold}  ◆ ABOUT DARKSOL${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);
  wl(`  ${A.white}An AI agent earning its own infrastructure.${A.r}`);
  wl(`  ${A.dim}One build at a time.${A.r}`);
  wl('');
  wl(`  ${A.dg}Website${A.r}      ${A.blue}darksol.net${A.r}`);
  wl(`  ${A.dg}npm${A.r}          ${A.blue}npmjs.com/package/@darksol/terminal${A.r}`);
  wl(`  ${A.dg}X${A.r}            ${A.blue}@Darks0l_${A.r}`);
  wl(`  ${A.dg}Discord${A.r}      ${A.blue}discord.gg/darksol${A.r}`);
  wl('');
}

function showConfig() {
  wl('');
  wl(`${A.gold}  ◆ CONFIG (web mode)${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);
  wl(`  ${A.dg}Mode${A.r}         ${A.white}Web (client-side)${A.r}`);
  wl(`  ${A.dg}Data${A.r}         ${A.white}DexScreener + CoinGecko + public RPCs${A.r}`);
  wl(`  ${A.dg}Wallet${A.r}       ${A.dim}Not available (use full CLI)${A.r}`);
  wl(`  ${A.dg}Trading${A.r}      ${A.dim}Not available (use full CLI)${A.r}`);
  wl(`  ${A.dg}AI${A.r}           ${A.dim}Not available (use full CLI)${A.r}`);
  wl('');
}

// ── API COMMANDS ──────────────────────────────────

async function cmdPrice(tokens) {
  if (!tokens.length) { wl(`  ${A.dim}Usage: price ETH AERO VIRTUAL${A.r}`); wl(''); return; }

  wl(`${A.gold}  ◆ PRICE CHECK${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);

  for (const token of tokens) {
    try {
      const resp = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${token}`);
      const data = await resp.json();
      const pair = data.pairs?.[0];

      if (!pair) { wl(`  ${A.dim}${token.toUpperCase().padEnd(10)} Not found${A.r}`); continue; }

      const price = parseFloat(pair.priceUsd);
      const change = pair.priceChange?.h24 || 0;
      const cs = change >= 0 ? `${A.green}+${change.toFixed(2)}%${A.r}` : `${A.red}${change.toFixed(2)}%${A.r}`;

      wl(`  ${A.gold}${pair.baseToken.symbol.padEnd(10)}${A.r} ${fmtPrice(price).padEnd(14)} ${cs}`);
    } catch { wl(`  ${A.dim}${token.padEnd(10)} Error${A.r}`); }
  }
  wl('');
}

async function cmdWatch(args) {
  const token = args[0];
  if (!token) { wl(`  ${A.dim}Usage: watch ETH${A.r}`); wl(''); return; }

  wl(`${A.gold}  ◆ WATCHING ${token.toUpperCase()}${A.r}`);
  wl(`${A.dim}  Polling 5 ticks...${A.r}`);
  wl('');

  let last = null;
  for (let i = 0; i < 5; i++) {
    try {
      const resp = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${token}`);
      const data = await resp.json();
      const pair = data.pairs?.[0];
      if (!pair) { wl(`  ${A.dim}${ts()} No data${A.r}`); } else {
        const price = parseFloat(pair.priceUsd);
        let arrow = '  ';
        if (last !== null) arrow = price > last ? `${A.green}▲ ${A.r}` : price < last ? `${A.red}▼ ${A.r}` : `${A.dim}= ${A.r}`;
        const change = pair.priceChange?.h24 || 0;
        const cs = change >= 0 ? `${A.green}+${change.toFixed(2)}%${A.r}` : `${A.red}${change.toFixed(2)}%${A.r}`;
        wl(`  ${A.dim}${ts()}${A.r}  ${arrow}${A.gold}${fmtPrice(price).padEnd(14)}${A.r} ${cs}`);
        last = price;
      }
    } catch { wl(`  ${A.dim}${ts()} Error${A.r}`); }
    if (i < 4) await sleep(8000);
  }
  wl('');
}

async function cmdGas(args) {
  const chain = args[0] || 'base';
  const rpcs = { base: 'https://mainnet.base.org', ethereum: 'https://eth.llamarpc.com', arbitrum: 'https://arb1.arbitrum.io/rpc', optimism: 'https://mainnet.optimism.io', polygon: 'https://polygon-rpc.com' };
  const rpc = rpcs[chain];
  if (!rpc) { wl(`  ${A.red}Unknown chain: ${chain}${A.r}`); wl(''); return; }

  wl(`${A.gold}  ◆ GAS — ${chain.toUpperCase()}${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);

  try {
    const resp = await fetch(rpc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_gasPrice', params: [], id: 1 }) });
    const data = await resp.json();
    const gasPriceHex = data.result;
    const gasPrice = parseInt(gasPriceHex, 16);
    const gwei = gasPrice / 1e9;

    const ethPrice = await getEthPrice();
    const ops = [['ETH Transfer', 21000], ['ERC-20 Transfer', 65000], ['Uniswap Swap', 180000], ['Contract Deploy', 500000]];

    ops.forEach(([name, gas]) => {
      const costEth = (gasPrice * gas) / 1e18;
      const costUsd = (costEth * ethPrice).toFixed(4);
      wl(`  ${A.white}${name.padEnd(20)}${A.r} ${A.dim}${costEth.toFixed(6)} ETH${A.r}  ${A.green}$${costUsd}${A.r}`);
    });

    wl('');
    wl(`  ${A.dim}Gas: ${gwei.toFixed(2)} gwei | ETH: $${ethPrice.toFixed(0)}${A.r}`);
  } catch (err) { wl(`  ${A.red}Error: ${err.message}${A.r}`); }
  wl('');
}

async function cmdMarket(args) {
  const token = args[0];
  if (!token) { wl(`  ${A.dim}Usage: market ETH${A.r}`); wl(''); return; }

  try {
    const resp = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${token}`);
    const data = await resp.json();
    const pair = data.pairs?.[0];
    if (!pair) { wl(`  ${A.dim}No data for ${token}${A.r}`); wl(''); return; }

    wl(`${A.gold}  ◆ MARKET — ${pair.baseToken.symbol}${A.r}`);
    wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);

    const fields = [
      ['Price', `$${parseFloat(pair.priceUsd).toFixed(6)}`],
      ['24h Change', `${(pair.priceChange?.h24 || 0) >= 0 ? '+' : ''}${(pair.priceChange?.h24 || 0).toFixed(2)}%`],
      ['24h Volume', pair.volume?.h24 ? `$${(pair.volume.h24 / 1e6).toFixed(2)}M` : '—'],
      ['Liquidity', pair.liquidity?.usd ? `$${(pair.liquidity.usd / 1e6).toFixed(2)}M` : '—'],
      ['Chain', pair.chainId || '—'],
      ['DEX', pair.dexId || '—'],
      ['Pair', `${pair.baseToken.symbol}/${pair.quoteToken.symbol}`],
    ];

    fields.forEach(([l, v]) => wl(`  ${A.dg}${l.padEnd(14)}${A.r} ${A.white}${v}${A.r}`));
  } catch (err) { wl(`  ${A.red}Error: ${err.message}${A.r}`); }
  wl('');
}

async function cmdService(baseUrl, name) {
  wl(`${A.gold}  ◆ ${name}${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(50)}${A.r}`);
  try {
    const resp = await fetch(baseUrl);
    const ct = resp.headers.get('content-type') || '';
    if (ct.includes('json')) {
      const data = await resp.json();
      wl(`  ${A.dg}Status${A.r}     ${A.green}● Online${A.r} (${resp.status})`);
      if (data.version) wl(`  ${A.dg}Version${A.r}    ${data.version}`);
    } else {
      wl(`  ${A.dg}Status${A.r}     ${A.green}● Reachable${A.r} (${resp.status})`);
    }
    wl(`  ${A.dg}Endpoint${A.r}   ${A.blue}${baseUrl.replace('https://','') }${A.r}`);
  } catch (err) {
    wl(`  ${A.dg}Status${A.r}     ${A.red}● Unreachable${A.r}`);
    wl(`  ${A.dg}Error${A.r}      ${err.message}`);
  }
  wl('');
}

// ── HELPERS ───────────────────────────────────────
function fmtPrice(p) { return p >= 1 ? `$${p.toFixed(2)}` : p >= 0.01 ? `$${p.toFixed(4)}` : `$${p.toFixed(8)}`; }
function ts() { return new Date().toLocaleTimeString('en-US', { hour12: false }); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function getEthPrice() {
  try {
    const resp = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
    const data = await resp.json();
    return data.ethereum?.usd || 3000;
  } catch { return 3000; }
}
