#!/usr/bin/env node
// Reads Claude Code status line JSON from stdin, outputs context usage.
const { writeFileSync } = require('fs');

const DEBUG = process.env.STATUSLINE_DEBUG === '1';
const debugFile = __dirname + '/.statusline-debug.json';

const chunks = [];
process.stdin.on('data', (c) => chunks.push(c));
process.stdin.on('end', () => {
  try {
    const raw = Buffer.concat(chunks).toString().trim();
    if (!raw) { process.stdout.write(''); return; }
    const d = JSON.parse(raw);

    // Dump full JSON when debugging (set STATUSLINE_DEBUG=1 to enable)
    if (DEBUG) {
      try { writeFileSync(debugFile, JSON.stringify({ keys: Object.keys(d), full: d }, null, 2)); } catch (_) {}
    }

    // Try known context-usage field names.
    const pct = d.context_window_used_pct
      ?? d.context_used_pct
      ?? d.usage?.context_pct
      ?? d.context_pct
      ?? d.context_percent;

    // Try recursive search for context-percentage-like fields
    function findPct(obj, depth) {
      if (depth > 3 || obj == null) return undefined;
      if (typeof obj !== 'object') return undefined;
      for (const [k, v] of Object.entries(obj)) {
        const kl = k.toLowerCase();
        if ((kl.includes('context') || kl.includes('usage') || kl.includes('token')) && (kl.includes('pct') || kl.includes('percent') || kl.includes('percentage'))) {
          if (typeof v === 'number' || (typeof v === 'string' && !isNaN(Number(v)))) return Number(v);
        }
        if (typeof v === 'object') {
          const found = findPct(v, depth + 1);
          if (found !== undefined) return found;
        }
      }
      return undefined;
    }

    const foundPct = pct !== undefined && pct !== null ? Number(pct) : findPct(d, 0);

    if (foundPct !== undefined && !isNaN(foundPct)) {
      const rounded = Math.round(foundPct);
      const blocks = Math.min(10, Math.max(0, Math.round(rounded / 10)));
      const bar = '█'.repeat(blocks) + '░'.repeat(10 - blocks);
      process.stdout.write(`CTX ${bar} ${rounded}%`);
    } else {
      // Fallback: show model name so we know the script is alive.
      const model = d.model || '';
      process.stdout.write(model || '...');
    }
  } catch (_e) {
    process.stdout.write('');
  }
});
