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
  'price','watch','gas','market','oracle','casino','facilitator',
  'mail','wallet','config','help','clear','banner','install','about','exit',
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
  if (isMobile) {
    // Compact banner for mobile
    const lines = [
      '',
      `${A.gold}  🌑 DARKSOL TERMINAL${A.r} ${A.dim}v0.4.2${A.r}`,
      `${A.dim}  ─────────────────────────${A.r}`,
      `${A.dim}  Ghost in the machine with teeth${A.r}`,
      '',
      `${A.dim}  Type ${A.gold}help${A.dim} for commands${A.r}`,
      '',
    ];
    lines.forEach(l => wl(l));
  } else {
    // Full ASCII banner for desktop
    const lines = [
      '', `${A.gold}  ██████╗  █████╗ ██████╗ ██╗  ██╗███████╗ ██████╗ ██╗     ${A.r}`,
      `${A.gold}  ██╔══██╗██╔══██╗██╔══██╗██║ ██╔╝██╔════╝██╔═══██╗██║     ${A.r}`,
      `${A.dg}  ██║  ██║███████║██████╔╝█████╔╝ ███████╗██║   ██║██║     ${A.r}`,
      `${A.dg}  ██║  ██║██╔══██║██╔══██╗██╔═██╗ ╚════██║██║   ██║██║     ${A.r}`,
      `${A.gold}  ██████╔╝██║  ██║██║  ██║██║  ██╗███████║╚██████╔╝███████╗${A.r}`,
      `${A.gold}  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝ ╚═════╝ ╚══════╝${A.r}`,
      '', `${A.dim}  ╔══════════════════════════════════════════════════════════╗${A.r}`,
      `${A.dim}  ║${A.r} ${A.gold}${A.white} DARKSOL TERMINAL${A.r}${A.dim}  —  ${A.r}${A.dim}Ghost in the machine with teeth${A.r}${A.dim}  ║${A.r}`,
      `${A.dim}  ║${A.r}${A.dim}  v0.4.2 web                                           ${A.r}${A.gold}🌑${A.r}${A.dim} ║${A.r}`,
      `${A.dim}  ╚══════════════════════════════════════════════════════════╝${A.r}`,
      '', `${A.dim}  All services. One terminal. Zero trust required.${A.r}`,
      '', `${A.dim}  Type ${A.gold}help${A.dim} for commands. Tab to autocomplete.${A.r}`,
      `${A.dim}  Full CLI: ${A.blue}npm i -g @darksol/terminal${A.r}`, '',
    ];
    lines.forEach(l => wl(l));
  }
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
      case 'install': wl(''); wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`); wl(`  ${A.dim}Full CLI with wallet, trading, AI, agent signer & more${A.r}`); wl(''); break;
      case 'about': showAbout(); break;
      case 'price': await cmdPrice(args); break;
      case 'watch': await cmdWatch(args); break;
      case 'gas': await cmdGas(args); break;
      case 'market': await cmdMarket(args); break;
      case 'oracle': await cmdService('https://acp.darksol.net/oracle', 'ORACLE'); break;
      case 'casino': await cmdService('https://casino.darksol.net', 'CASINO'); break;
      case 'facilitator': await cmdService('https://facilitator.darksol.net', 'FACILITATOR'); break;
      case 'wallet': wl(''); wl(`  ${A.dim}Wallet management requires the full CLI:${A.r}`); wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`); wl(`  ${A.dim}then: darksol wallet create${A.r}`); wl(''); break;
      case 'mail': wl(''); wl(`  ${A.dim}AgentMail requires the full CLI:${A.r}`); wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`); wl(`  ${A.dim}then: darksol mail setup${A.r}`); wl(''); break;
      case 'config': showConfig(); break;
      case 'exit': case 'quit': wl(''); wl(`  ${A.dim}This is a web terminal — close the tab to exit.${A.r}`); wl(''); break;
      default: wl(''); wl(`  ${A.red}✗ Unknown: ${input}${A.r}`); wl(`  ${A.dim}Type ${A.gold}help${A.dim} for commands${A.r}`); wl('');
    }
  } catch (err) {
    wl(`  ${A.red}✗ ${err.message}${A.r}`);
    wl('');
  }

  prompt();
}

// ── HELP ──────────────────────────────────────────
function showHelp() {
  const cmds = [
    ['price <token>', 'Price check'],
    ['watch <token>', 'Live monitor'],
    ['gas [chain]', 'Gas estimates'],
    ['market <token>', 'Token data'],
    ['oracle', 'Oracle status'],
    ['casino', 'Casino status'],
    ['facilitator', 'Facilitator'],
    ['install', 'Install CLI'],
    ['about', 'About'],
    ['clear', 'Clear'],
    ['help', 'Help'],
  ];
  const pad = isMobile ? 16 : 22;
  wl('');
  wl(`${A.gold}  ◆ COMMANDS${A.r}`);
  wl(`${A.dim}  ${'─'.repeat(isMobile ? 30 : 50)}${A.r}`);
  cmds.forEach(([c, d]) => wl(`  ${A.green}${c.padEnd(pad)}${A.r}${A.dim}${d}${A.r}`));
  wl('');
  if (!isMobile) {
    wl(`${A.dim}  Full features (wallet, trading, AI, mail):${A.r}`);
    wl(`  ${A.gold}npm i -g @darksol/terminal${A.r}`);
    wl('');
  }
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
