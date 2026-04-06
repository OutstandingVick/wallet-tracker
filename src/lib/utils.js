export function shortAddr(addr = '') {
  if (addr.length <= 12) return addr;
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function fmtAge(hours) {
  const h = parseFloat(hours);
  if (isNaN(h)) return '—';
  if (h < 1) return `${(h * 60).toFixed(0)}m`;
  if (h < 24) return `${h.toFixed(1)}h`;
  return `${(h / 24).toFixed(1)}d`;
}

export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
    + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function fmtSol(val, decimals = 3) {
  const n = parseFloat(val);
  if (isNaN(n)) return '—';
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(decimals)}`;
}

export function poolSignal(lpers) {
  if (!lpers.length) return { label: '—', type: 'neutral' };
  const avgWin = lpers.reduce((s, d) => s + d.win_rate, 0) / lpers.length;
  const avgRoi = lpers.reduce((s, d) => s + d.roi, 0) / lpers.length;
  if (avgWin >= 0.68 && avgRoi >= 0.14) return { label: 'ENTER', type: 'enter' };
  if (avgWin >= 0.55 && avgRoi >= 0.08) return { label: 'WATCH', type: 'watch' };
  return { label: 'AVOID', type: 'avoid' };
}

export function getMostCommon(arr) {
  if (!arr.length) return '—';
  const counts = {};
  arr.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export function buildWalletInsight(positions, lper) {
  if (!positions.length) return 'No positions to analyze.';
  const wins = positions.filter(p => p.pnlNative > 0);
  const wr = wins.length / positions.length;
  const avgHold = positions.reduce((s, p) => s + parseFloat(p.ageHour || 0), 0) / positions.length;
  const domStrat = getMostCommon(positions.map(p => p.strategyType || '—'));
  const copyCount = positions.filter(p => p.followInfo).length;
  const parts = [];

  if (wr >= 0.7) parts.push(`High win rate (${(wr * 100).toFixed(0)}%) — entries are selective and consistent.`);
  else if (wr >= 0.55) parts.push(`Moderate win rate (${(wr * 100).toFixed(0)}%) — some noise in entries.`);
  else parts.push(`Low win rate (${(wr * 100).toFixed(0)}%) — high variance, mirror with caution.`);

  parts.push(`Preferred strategy: ${domStrat}. Avg hold: ${avgHold.toFixed(1)}h.`);

  if (copyCount > 0)
    parts.push(`${copyCount} of ${positions.length} positions are copy trades — factor these out before mirroring.`);

  return parts.join(' ');
}

// Compounding simulator
export function simulateCompound({ start, target, roi, winRate, lossPct = 0.08, maxAttempts = 5000 }) {
  let bal = start;
  const path = [start];
  let attempts = 0;

  while (bal < target && attempts < maxAttempts) {
    attempts++;
    if (Math.random() < winRate) {
      bal = bal * (1 + roi * 0.6);
    } else {
      bal = bal * (1 - lossPct);
    }
    path.push(parseFloat(bal.toFixed(4)));
  }

  const netWins = Math.ceil(Math.log(target / start) / Math.log(1 + roi * 0.6));
  const totalAttempts = Math.ceil(netWins / winRate);
  const streakLossProb = Math.pow(1 - winRate, 3);
  const maxDrawdown = lossPct * 3 * 100;

  return { path, attempts, netWins, totalAttempts, streakLossProb, maxDrawdown };
}
