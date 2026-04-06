import React, { useState } from 'react';
import { shortAddr, fmtSol, poolSignal } from '../lib/utils';
import SignalPill from './SignalPill';
import MetricCard from './MetricCard';

const SORT_OPTIONS = [
  { key: 'total_pnl_native', label: 'PnL' },
  { key: 'win_rate', label: 'Win %' },
  { key: 'roi', label: 'ROI' },
  { key: 'avg_age_hour', label: 'Hold' },
];

const RANK_STYLES = {
  1: { background: 'rgba(255,215,0,0.18)', color: '#9a720a' },
  2: { background: 'rgba(192,192,192,0.18)', color: '#666' },
  3: { background: 'rgba(205,127,50,0.18)', color: '#8a4e1a' },
};

export default function PoolPanel({ lpers, selectedWallet, onSelectWallet, loading }) {
  const [sortKey, setSortKey] = useState('total_pnl_native');

  const sorted = [...lpers].sort((a, b) => b[sortKey] - a[sortKey]);
  const signal = poolSignal(lpers);
  const avgWin = lpers.length ? (lpers.reduce((s, d) => s + d.win_rate, 0) / lpers.length * 100).toFixed(1) : '—';
  const avgHold = lpers.length ? (lpers.reduce((s, d) => s + d.avg_age_hour, 0) / lpers.length).toFixed(1) : '—';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {lpers.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
          <MetricCard label="Pool signal" value={<SignalPill signal={signal} />} sub={signal.type === 'enter' ? 'Strong' : signal.type === 'watch' ? 'Neutral' : 'Weak'} />
          <MetricCard label="Avg win rate" value={avgWin + '%'} sub="top performers" valueColor="var(--ok)" />
          <MetricCard label="Avg hold" value={avgHold + 'h'} sub="hours per position" valueColor="var(--warn)" />
        </div>
      )}

      <div className="panel-box">
        <div className="panel-hdr">
          <span className="panel-title">Top LPers</span>
          <div style={{ display: 'flex', gap: 5 }}>
            {SORT_OPTIONS.map(o => (
              <button
                key={o.key}
                className="b sm"
                onClick={() => setSortKey(o.key)}
                style={sortKey === o.key ? { borderColor: 'var(--accent)', color: 'var(--ok)' } : {}}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 24, textAlign: 'center', fontSize: 12, color: 'var(--color-text-tertiary)' }}>
            Loading…
          </div>
        ) : lpers.length === 0 ? (
          <div className="empty" style={{ margin: 12 }}>
            Analyze a pool to see top LPers<br />
            <span style={{ fontSize: 10 }}>Click a row to drill into their history</span>
          </div>
        ) : (
          <table className="t" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: 28 }}>#</th>
                <th>Wallet</th>
                <th>PnL (SOL)</th>
                <th>Win rate</th>
                <th>Avg hold</th>
                <th>ROI</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((d, i) => {
                const rank = i + 1;
                const rankStyle = RANK_STYLES[rank] || { background: 'var(--color-background-secondary)', color: 'var(--color-text-tertiary)' };
                const isSelected = selectedWallet === d.owner;
                const winPct = (d.win_rate * 100).toFixed(0);
                return (
                  <tr
                    key={d.owner}
                    className={`clickable${isSelected ? ' selected' : ''}`}
                    onClick={() => onSelectWallet(d)}
                  >
                    <td>
                      <span style={{
                        ...rankStyle,
                        fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 700,
                        width: 20, height: 20, borderRadius: 5,
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {rank}
                      </span>
                    </td>
                    <td><span className="addr">{shortAddr(d.owner)}</span></td>
                    <td>
                      <span className={`mono ${d.total_pnl_native >= 0 ? 'pos' : 'neg'}`} style={{ fontSize: 11 }}>
                        {fmtSol(d.total_pnl_native, 2)}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--color-text-secondary)' }}>{winPct}%</div>
                      <div style={{ width: 60, height: 3, background: 'var(--color-border-tertiary)', borderRadius: 2, overflow: 'hidden', marginTop: 3 }}>
                        <div style={{ width: `${winPct}%`, height: '100%', background: 'var(--accent)', borderRadius: 2 }} />
                      </div>
                    </td>
                    <td><span className="muted mono" style={{ fontSize: 10 }}>{d.avg_age_hour.toFixed(1)}h</span></td>
                    <td>
                      <span className={`mono ${d.roi >= 0.12 ? 'pos' : 'neg'}`} style={{ fontSize: 10 }}>
                        {d.roi >= 0 ? '+' : ''}{(d.roi * 100).toFixed(0)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
