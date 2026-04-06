import React, { useState, useCallback } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, LineElement, PointElement,
  LinearScale, CategoryScale, Filler, Tooltip
} from 'chart.js';
import { fetchOpenPositions, fetchHistoricalPositions } from '../lib/api';
import { shortAddr, fmtAge, fmtDate, fmtSol, getMostCommon } from '../lib/utils';
import { useLocalStorage } from '../hooks/useLocalStorage';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip);

const MILESTONES = [0.5, 1, 2, 5, 10, 20, 50, 100];

const DEMO_OPEN = [
  {
    pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pool: '2DeF1QHA...riKC',
    pnl: { percentNative: 8.4 }, pnlNative: 0.041, inputNative: 0.3,
    collectedFeeNative: 0.006, inRange: true,
    createdAt: new Date(Date.now() - 5.2 * 3600000).toISOString(),
    ageHour: '5.2', age: '5.20',
    token0Info: { token_symbol: 'SOL' }, token1Info: { token_symbol: 'USDC' },
  },
  {
    pairName: 'JUP/SOL', strategyType: 'BidAsk', pool: '7GnK2mP...xQzT',
    pnl: { percentNative: -1.2 }, pnlNative: -0.004, inputNative: 0.18,
    collectedFeeNative: 0.002, inRange: false,
    createdAt: new Date(Date.now() - 2.1 * 3600000).toISOString(),
    ageHour: '2.1', age: '2.10',
    token0Info: { token_symbol: 'JUP' }, token1Info: { token_symbol: 'SOL' },
  },
];

const DEMO_CLOSED = [
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.087, pnl: { percentNative: 18.2 }, ageHour: '14.3', collectedFeeNative: 0.012, closeAt: new Date(Date.now() - 1.2 * 86400000).toISOString(), followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.062, pnl: { percentNative: 13.7 }, ageHour: '11.1', collectedFeeNative: 0.009, closeAt: new Date(Date.now() - 2.1 * 86400000).toISOString(), followInfo: null },
  { pairName: 'JUP/SOL',  strategyType: 'BidAsk',         pnlNative: -0.011, pnl: { percentNative: -3.8 }, ageHour: '2.8', collectedFeeNative: 0.002, closeAt: new Date(Date.now() - 2.8 * 86400000).toISOString(), followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.071, pnl: { percentNative: 15.9 }, ageHour: '16.2', collectedFeeNative: 0.011, closeAt: new Date(Date.now() - 3.5 * 86400000).toISOString(), followInfo: null },
  { pairName: 'WIF/SOL',  strategyType: 'Spot',           pnlNative: -0.008, pnl: { percentNative: -2.1 }, ageHour: '1.9', collectedFeeNative: 0.001, closeAt: new Date(Date.now() - 4.0 * 86400000).toISOString(), followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'BidAsk',         pnlNative: 0.094, pnl: { percentNative: 21.3 }, ageHour: '19.4', collectedFeeNative: 0.014, closeAt: new Date(Date.now() - 4.8 * 86400000).toISOString(), followInfo: null },
  { pairName: 'JUP/SOL',  strategyType: 'SpotImBalanced', pnlNative: 0.038, pnl: { percentNative: 9.1 },  ageHour: '8.7', collectedFeeNative: 0.006, closeAt: new Date(Date.now() - 5.5 * 86400000).toISOString(), followInfo: null },
  { pairName: 'BONK/SOL', strategyType: 'Spot',           pnlNative: -0.019, pnl: { percentNative: -5.4 }, ageHour: '3.2', collectedFeeNative: 0.003, closeAt: new Date(Date.now() - 6.2 * 86400000).toISOString(), followInfo: null },
];
const DEMO_BAL = 0.682;

export default function WalletTracker({ apiKey }) {
  const [walletInput, setWalletInput] = useLocalStorage('lpi_my_wallet', '');
  const [open, setOpen] = useState([]);
  const [closed, setClosed] = useState([]);
  const [balance, setBalance] = useState(null);
  const [closedPage, setClosedPage] = useState(1);
  const [closedTotalPages, setClosedTotalPages] = useState(1);
  const [closedTotal, setClosedTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async (pg = 1) => {
    if (!walletInput.trim()) { setError('Enter your wallet address.'); return; }
    if (!apiKey.trim()) { setError('API key missing — add it in the top bar.'); return; }
    setError('');
    setLoading(true);
    setIsDemo(false);
    try {
      const [openData, closedData] = await Promise.all([
        fetchOpenPositions(walletInput.trim(), apiKey.trim()),
        fetchHistoricalPositions(walletInput.trim(), apiKey.trim(), { page: pg, limit: 20 }),
      ]);
      setOpen(openData);
      setClosed(closedData.data);
      setClosedPage(closedData.pagination.currentPage || pg);
      setClosedTotalPages(closedData.pagination.totalPages || 1);
      setClosedTotal(closedData.pagination.totalCount || closedData.data.length);
      setBalance(null);
      setLoaded(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [walletInput, apiKey]);

  const loadDemo = () => {
    setError('');
    setIsDemo(true);
    setOpen(DEMO_OPEN);
    setClosed(DEMO_CLOSED);
    setClosedPage(1);
    setClosedTotalPages(3);
    setClosedTotal(DEMO_CLOSED.length);
    setBalance(DEMO_BAL);
    setLoaded(true);
    setWalletInput('7KHx2Uc5qsqz652eXbu8Qtabi5KLxWJLgxFzcaBzP32i');
  };

  const changePage = (dir) => {
    const next = closedPage + dir;
    if (next < 1 || next > closedTotalPages) return;
    setClosedPage(next);
    if (!isDemo) load(next);
  };

  // Stats from closed positions
  const wins = closed.filter(p => p.pnlNative > 0);
  const losses = closed.filter(p => p.pnlNative <= 0);
  const winRate = closed.length ? (wins.length / closed.length * 100).toFixed(0) : null;
  const totalPnl = closed.reduce((s, p) => s + (p.pnlNative || 0), 0);
  const totalFees = closed.reduce((s, p) => s + (p.collectedFeeNative || 0), 0);
  const avgHold = closed.length ? closed.reduce((s, p) => s + parseFloat(p.ageHour || 0), 0) / closed.length : 0;
  const avgWinPnl = wins.length ? wins.reduce((s, p) => s + p.pnlNative, 0) / wins.length : 0;
  const avgLossPnl = losses.length ? losses.reduce((s, p) => s + p.pnlNative, 0) / losses.length : 0;
  const riskReward = losses.length && avgLossPnl !== 0 ? Math.abs(avgWinPnl / avgLossPnl).toFixed(2) : null;
  const domStrat = closed.length ? getMostCommon(closed.map(p => p.strategyType || '—')) : '—';

  // Live PnL from open positions
  const openPnl = open.reduce((s, p) => s + (p.pnlNative || 0), 0);
  const openCapital = open.reduce((s, p) => s + (p.inputNative || 0), 0);

  // Effective balance for milestone: stored balance or estimate from open capital
  const effectiveBal = balance ?? (openCapital > 0 ? openCapital + openPnl : null);

  // PnL sparkline (last 20 closed)
  const sparkVals = closed.slice(0, 20).map(p => p.pnlNative || 0);
  const maxAbs = Math.max(...sparkVals.map(Math.abs), 0.001);

  // Cumulative PnL chart
  const cumPnl = closed.slice().reverse().reduce((acc, p) => {
    const last = acc[acc.length - 1] ?? 0;
    acc.push(parseFloat((last + (p.pnlNative || 0)).toFixed(4)));
    return acc;
  }, []);
  const chartData = {
    labels: cumPnl.map((_, i) => i),
    datasets: [{
      data: cumPnl,
      borderColor: totalPnl >= 0 ? '#00C87A' : '#FF4D4D',
      borderWidth: 1.5,
      pointRadius: 0,
      fill: true,
      backgroundColor: totalPnl >= 0 ? 'rgba(0,200,122,0.07)' : 'rgba(255,77,77,0.07)',
      tension: 0.3,
    }],
  };
  const chartOptions = {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => (ctx.parsed.y >= 0 ? '+' : '') + ctx.parsed.y.toFixed(4) + ' SOL' } } },
    scales: {
      x: { display: false },
      y: { grid: { color: 'rgba(128,128,128,0.08)' }, ticks: { color: 'rgba(128,128,128,0.5)', font: { size: 10 }, callback: v => v.toFixed(2) } },
    },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Input row */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Your Solana wallet address"
          value={walletInput}
          onChange={e => setWalletInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && load(1)}
          style={{ fontFamily: 'var(--mono)', fontSize: 11, height: 34, padding: '0 11px', flex: 1, minWidth: 220, borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-secondary)', background: 'var(--color-background-secondary)', color: 'var(--color-text-primary)' }}
        />
        <button className="b sec" onClick={() => load(1)} disabled={loading}>
          {loading ? 'Loading…' : 'Load wallet ↗'}
        </button>
        <button className="b" onClick={loadDemo}>Demo</button>
      </div>

      {error && <div className="err">{error}</div>}

      {!loaded && !loading && (
        <div className="empty">Enter your wallet address above to track your LP positions</div>
      )}

      {loaded && (
        <>
          {/* Milestone progress */}
          <div>
            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--color-text-tertiary)', marginBottom: 8 }}>
              Milestone progress {effectiveBal !== null ? `— current: ${effectiveBal.toFixed(3)} SOL` : ''}
            </div>
            <div style={{ display: 'flex', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', border: '0.5px solid var(--color-border-tertiary)' }}>
              {MILESTONES.map((m, i) => {
                const reached = effectiveBal !== null && effectiveBal >= m;
                const isCurrent = effectiveBal !== null && effectiveBal >= m &&
                  (i === MILESTONES.length - 1 || effectiveBal < MILESTONES[i + 1]);
                return (
                  <div key={m} style={{
                    flex: 1, textAlign: 'center', padding: '8px 2px',
                    borderRight: i < MILESTONES.length - 1 ? '0.5px solid var(--color-border-tertiary)' : 'none',
                    background: isCurrent
                      ? 'color-mix(in srgb, var(--accent) 15%, transparent)'
                      : reached
                        ? 'color-mix(in srgb, var(--ok) 8%, transparent)'
                        : 'transparent',
                  }}>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: reached ? 'var(--ok)' : 'var(--color-text-tertiary)' }}>
                      {m < 1 ? m : m}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--color-text-tertiary)' }}>SOL</div>
                    {isCurrent && <div style={{ fontSize: 8, color: 'var(--accent)', fontFamily: 'var(--mono)', marginTop: 2 }}>here</div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
            {[
              { label: 'Win rate', value: winRate ? winRate + '%' : '—', color: winRate >= 65 ? 'var(--ok)' : winRate >= 50 ? 'var(--warn)' : 'var(--danger)', sub: `${wins.length}W / ${losses.length}L` },
              { label: 'Total PnL', value: totalPnl !== 0 ? fmtSol(totalPnl, 3) + ' SOL' : '—', color: totalPnl >= 0 ? 'var(--ok)' : 'var(--danger)', sub: `${closedTotal} closed positions` },
              { label: 'Avg hold time', value: avgHold > 0 ? fmtAge(avgHold) : '—', color: 'var(--warn)', sub: 'per position' },
              { label: 'Risk / reward', value: riskReward ? riskReward + 'x' : '—', color: riskReward >= 2 ? 'var(--ok)' : riskReward >= 1.2 ? 'var(--warn)' : 'var(--danger)', sub: 'avg win ÷ avg loss' },
            ].map(c => (
              <div key={c.label} style={{ background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', padding: '12px 14px', border: '0.5px solid var(--color-border-tertiary)' }}>
                <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--mono)', marginBottom: 5 }}>{c.label}</div>
                <div style={{ fontSize: 18, fontWeight: 500, lineHeight: 1, color: c.color }}>{c.value}</div>
                <div style={{ fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 3 }}>{c.sub}</div>
              </div>
            ))}
          </div>

          {/* Secondary stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
            {[
              { label: 'Fees collected', value: totalFees > 0 ? '+' + totalFees.toFixed(4) + ' SOL' : '—', sub: 'closed positions' },
              { label: 'Live PnL', value: open.length ? fmtSol(openPnl, 4) + ' SOL' : '—', color: openPnl >= 0 ? 'var(--ok)' : 'var(--danger)', sub: `${open.length} open position${open.length !== 1 ? 's' : ''}` },
              { label: 'Capital deployed', value: openCapital > 0 ? openCapital.toFixed(3) + ' SOL' : '—', sub: 'in open positions' },
              { label: 'Top strategy', value: domStrat.replace('ImBalanced', 'ImBal'), sub: 'most used' },
            ].map(c => (
              <div key={c.label} style={{ background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', padding: '12px 14px', border: '0.5px solid var(--color-border-tertiary)' }}>
                <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--mono)', marginBottom: 5 }}>{c.label}</div>
                <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1, color: c.color || 'var(--color-text-primary)' }}>{c.value}</div>
                <div style={{ fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 3 }}>{c.sub}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {/* Cumulative PnL chart */}
            <div className="panel-box">
              <div className="panel-hdr"><span className="panel-title">Cumulative PnL (SOL)</span></div>
              <div style={{ padding: '12px 14px' }}>
                {cumPnl.length > 1 ? (
                  <div style={{ height: 120 }}>
                    <Line data={chartData} options={chartOptions} />
                  </div>
                ) : (
                  <div className="empty">Not enough data yet</div>
                )}
                {sparkVals.length > 0 && (
                  <>
                    <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--color-text-tertiary)', margin: '10px 0 4px' }}>Per-position PnL</div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 28 }}>
                      {sparkVals.map((v, i) => (
                        <div key={i} style={{
                          flex: 1, borderRadius: '2px 2px 0 0',
                          height: `${Math.max(Math.abs(v) / maxAbs * 100, 4)}%`,
                          background: v >= 0 ? 'var(--ok)' : 'var(--danger)', opacity: 0.8,
                        }} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Open positions */}
            <div className="panel-box">
              <div className="panel-hdr">
                <span className="panel-title">Open positions</span>
                {open.length > 0 && (
                  <span style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--color-text-tertiary)' }}>
                    {open.length} active
                  </span>
                )}
              </div>
              {open.length === 0 ? (
                <div className="empty" style={{ margin: 12 }}>No open positions</div>
              ) : (
                <table className="t">
                  <thead>
                    <tr>
                      <th></th>
                      <th>Pair</th>
                      <th>PnL</th>
                      <th>Age</th>
                      <th>Capital</th>
                    </tr>
                  </thead>
                  <tbody>
                    {open.map((p, i) => {
                      const win = (p.pnlNative || 0) >= 0;
                      return (
                        <tr key={i}>
                          <td>
                            <div style={{
                              width: 6, height: 6, borderRadius: '50%',
                              background: p.inRange ? 'var(--ok)' : 'var(--warn)',
                            }} title={p.inRange ? 'In range' : 'Out of range'} />
                          </td>
                          <td>
                            <div style={{ fontSize: 11, fontWeight: 500 }}>{p.pairName || '—'}</div>
                            <div style={{ fontSize: 9, color: 'var(--color-text-tertiary)', fontFamily: 'var(--mono)' }}>{(p.strategyType || '').replace('ImBalanced', 'ImBal')}</div>
                          </td>
                          <td>
                            <span className={`mono ${win ? 'pos' : 'neg'}`} style={{ fontSize: 11 }}>
                              {fmtSol(p.pnlNative, 4)}
                            </span>
                            <div style={{ fontSize: 9, color: 'var(--color-text-tertiary)', fontFamily: 'var(--mono)' }}>
                              {(p.pnl?.percentNative >= 0 ? '+' : '') + (p.pnl?.percentNative || 0).toFixed(1)}%
                            </div>
                          </td>
                          <td><span className="muted mono" style={{ fontSize: 10 }}>{fmtAge(p.ageHour || p.age)}</span></td>
                          <td><span className="muted mono" style={{ fontSize: 10 }}>{(p.inputNative || 0).toFixed(3)}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Closed positions */}
          <div className="panel-box">
            <div className="panel-hdr">
              <span className="panel-title">Closed positions</span>
              <span style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--color-text-tertiary)' }}>
                {closedTotal} total · page {closedPage} of {closedTotalPages}
              </span>
            </div>
            <table className="t">
              <thead>
                <tr>
                  <th style={{ width: 10 }}></th>
                  <th>Pair</th>
                  <th>Strategy</th>
                  <th>PnL (SOL)</th>
                  <th>ROI %</th>
                  <th>Hold</th>
                  <th>Fee (SOL)</th>
                  <th>Closed</th>
                </tr>
              </thead>
              <tbody>
                {closed.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: 12 }}>No closed positions</td></tr>
                ) : closed.map((p, i) => {
                  const win = p.pnlNative > 0;
                  const pct = p.pnl?.percentNative ?? 0;
                  return (
                    <tr key={i}>
                      <td><div style={{ width: 6, height: 6, borderRadius: '50%', background: win ? 'var(--ok)' : 'var(--danger)' }} /></td>
                      <td style={{ fontWeight: 500, fontSize: 11 }}>{p.pairName || '—'}</td>
                      <td><span style={{ fontSize: 9, fontFamily: 'var(--mono)', padding: '2px 6px', borderRadius: 20, border: '0.5px solid var(--color-border-tertiary)', color: 'var(--color-text-secondary)' }}>{(p.strategyType || '').replace('ImBalanced', 'ImBal')}</span></td>
                      <td><span className={`mono ${win ? 'pos' : 'neg'}`} style={{ fontSize: 11 }}>{fmtSol(p.pnlNative, 4)}</span></td>
                      <td><span className={`mono ${pct >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 10 }}>{pct >= 0 ? '+' : ''}{pct.toFixed(1)}%</span></td>
                      <td><span className="muted mono" style={{ fontSize: 10 }}>{fmtAge(p.ageHour)}</span></td>
                      <td><span className="muted mono" style={{ fontSize: 10 }}>{(p.collectedFeeNative || 0).toFixed(4)}</span></td>
                      <td style={{ fontSize: 10, color: 'var(--color-text-tertiary)' }}>{fmtDate(p.closeAt || p.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {closedTotalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', borderTop: '0.5px solid var(--color-border-tertiary)', fontSize: 11, color: 'var(--color-text-tertiary)', fontFamily: 'var(--mono)' }}>
                <span>{closedTotal} positions total</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="b sm" onClick={() => changePage(-1)} disabled={closedPage <= 1}>← Prev</button>
                  <button className="b sm" onClick={() => changePage(1)} disabled={closedPage >= closedTotalPages}>Next →</button>
                </div>
              </div>
            )}
          </div>

          {/* Self-assessment strip */}
          {closed.length >= 5 && (
            <div style={{
              padding: '12px 16px',
              background: 'color-mix(in srgb, var(--accent2) 6%, transparent)',
              border: '0.5px solid color-mix(in srgb, var(--accent2) 20%, transparent)',
              borderRadius: 'var(--border-radius-md)',
              fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.7,
            }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent2)', marginBottom: 8 }}>
                Performance read
              </div>
              {(() => {
                const parts = [];
                const wr = wins.length / closed.length;
                if (wr >= 0.7) parts.push(`Win rate of ${(wr * 100).toFixed(0)}% is strong — your entry selection is working.`);
                else if (wr >= 0.55) parts.push(`Win rate of ${(wr * 100).toFixed(0)}% is acceptable but has room to improve. Review your losing positions for a pattern.`);
                else parts.push(`Win rate of ${(wr * 100).toFixed(0)}% is below target. Pause and audit your last 5 entries before continuing.`);

                if (riskReward >= 2) parts.push(`R/R of ${riskReward}x is excellent — your winners significantly outpace your losers.`);
                else if (riskReward >= 1.2) parts.push(`R/R of ${riskReward}x is positive. Aim for 2x+ by cutting losses earlier.`);
                else if (riskReward) parts.push(`R/R of ${riskReward}x is below 1 — your losses are outweighing your wins in size. Tighten exits.`);

                if (avgHold < 3) parts.push(`Avg hold of ${fmtAge(avgHold)} is very short — you may be exiting too early or entering choppy pools.`);
                else if (avgHold > 24) parts.push(`Avg hold of ${fmtAge(avgHold)} is long — ensure you're not holding through regime changes.`);
                else parts.push(`Avg hold of ${fmtAge(avgHold)} is in a healthy range.`);

                return parts.join(' ');
              })()}
            </div>
          )}
        </>
      )}
    </div>
  );
}
