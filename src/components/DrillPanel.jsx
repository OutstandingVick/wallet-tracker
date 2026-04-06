import React, { useState, useEffect, useCallback } from 'react';
import { shortAddr, fmtAge, fmtDate, fmtSol, getMostCommon, buildWalletInsight } from '../lib/utils';
import { fetchHistoricalPositions } from '../lib/api';

export default function DrillPanel({ lper, pool, apiKey, isDemo, demoData }) {
  const [scope, setScope] = useState('pool');
  const [positions, setPositions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (pg, sc) => {
    if (isDemo) {
      setPositions(demoData || []);
      setTotalPages(1);
      setTotalCount(demoData?.length || 0);
      return;
    }
    if (!lper || !apiKey) return;
    setLoading(true);
    setError('');
    try {
      const result = await fetchHistoricalPositions(lper.owner, apiKey, {
        page: pg,
        limit: 15,
        pool: sc === 'pool' ? pool : null,
      });
      setPositions(result.data);
      setPage(result.pagination.currentPage || pg);
      setTotalPages(result.pagination.totalPages || 1);
      setTotalCount(result.pagination.totalCount || result.data.length);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [lper, apiKey, pool, isDemo, demoData]);

  useEffect(() => {
    setScope('pool');
    setPage(1);
    load(1, 'pool');
  }, [lper]);

  const switchScope = (sc) => {
    setScope(sc);
    setPage(1);
    load(1, sc);
  };

  const changePage = (dir) => {
    const next = page + dir;
    if (next < 1 || next > totalPages) return;
    setPage(next);
    load(next, scope);
  };

  if (!lper) {
    return (
      <div className="panel-box">
        <div className="panel-hdr">
          <span className="panel-title">Wallet drill-down</span>
        </div>
        <div className="empty" style={{ margin: 16 }}>
          Click any wallet row on the left<br />
          <span style={{ fontSize: 10, marginTop: 4, display: 'block' }}>Their position history will appear here</span>
        </div>
      </div>
    );
  }

  const wins = positions.filter(p => p.pnlNative > 0);
  const winRate = positions.length ? (wins.length / positions.length * 100).toFixed(0) + '%' : '—';
  const totalPnl = positions.reduce((s, p) => s + (p.pnlNative || 0), 0);
  const avgHold = positions.length
    ? (positions.reduce((s, p) => s + parseFloat(p.ageHour || 0), 0) / positions.length).toFixed(1) + 'h'
    : '—';
  const domPair = positions.length ? getMostCommon(positions.map(p => p.pairName || '—')) : '—';
  const insight = buildWalletInsight(positions, lper);

  const sparkVals = positions.slice(0, 16).map(p => p.pnlNative || 0);
  const maxAbs = Math.max(...sparkVals.map(Math.abs), 0.001);

  return (
    <div className="panel-box" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="panel-hdr">
        <span className="panel-title">Wallet — {shortAddr(lper.owner)}</span>
      </div>

      <div style={{
        padding: '12px 14px',
        borderBottom: '0.5px solid var(--color-border-tertiary)',
        background: 'color-mix(in srgb, var(--accent2) 6%, transparent)',
      }}>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent2)', marginBottom: 6 }}>
          {shortAddr(lper.owner)}
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {[
            ['Win rate', winRate],
            ['Avg hold', avgHold],
            ['PnL', fmtSol(totalPnl, 3) + ' SOL'],
            ['Top pair', domPair],
          ].map(([label, val]) => (
            <span key={label} style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
              {label} <strong style={{ fontFamily: 'var(--mono)', color: 'var(--color-text-primary)', fontSize: 12 }}>{val}</strong>
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, padding: '8px 14px', borderBottom: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)' }}>
        <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', fontFamily: 'var(--mono)', marginRight: 4, alignSelf: 'center' }}>Scope:</span>
        {['pool', 'all'].map(sc => (
          <button
            key={sc}
            className={`scope-btn${scope === sc ? ' active' : ''}`}
            onClick={() => switchScope(sc)}
          >
            {sc === 'pool' ? 'This pool' : 'All pools'}
          </button>
        ))}
      </div>

      {sparkVals.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 32, padding: '8px 14px 0' }}>
            {sparkVals.map((v, i) => (
              <div
                key={i}
                style={{
                  flex: 1, borderRadius: '2px 2px 0 0',
                  height: `${Math.max(Math.abs(v) / maxAbs * 100, 4)}%`,
                  background: v >= 0 ? 'var(--ok)' : 'var(--danger)',
                  opacity: 0.8,
                  minHeight: 2,
                }}
              />
            ))}
          </div>
          <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--color-text-tertiary)', padding: '2px 14px 8px' }}>
            PnL per position (last {sparkVals.length})
          </div>
        </>
      )}

      {error && <div className="err" style={{ margin: '8px 14px' }}>{error}</div>}

      {loading ? (
        <div style={{ padding: 24, textAlign: 'center', fontSize: 12, color: 'var(--color-text-tertiary)' }}>Loading…</div>
      ) : (
        <table className="t" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 10 }}></th>
              <th>Pair</th>
              <th>PnL (SOL)</th>
              <th>Hold</th>
              <th>Closed</th>
            </tr>
          </thead>
          <tbody>
            {positions.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: 12 }}>No positions found</td></tr>
            ) : positions.map((p, i) => {
              const win = p.pnlNative > 0;
              return (
                <tr key={i}>
                  <td>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: win ? 'var(--ok)' : 'var(--danger)' }} />
                  </td>
                  <td>
                    <span style={{ fontSize: 11, fontWeight: 500 }}>{p.pairName || '—'}</span>
                    {p.followInfo && (
                      <span className="follow-tag" style={{ marginLeft: 5 }}>↪{p.followInfo.sourceLabel || 'copy'}</span>
                    )}
                  </td>
                  <td><span className={`mono ${win ? 'pos' : 'neg'}`} style={{ fontSize: 11 }}>{fmtSol(p.pnlNative, 3)}</span></td>
                  <td><span className="muted mono" style={{ fontSize: 10 }}>{fmtAge(p.ageHour)}</span></td>
                  <td style={{ fontSize: 10, color: 'var(--color-text-tertiary)' }}>{fmtDate(p.closeAt || p.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 14px', borderTop: '0.5px solid var(--color-border-tertiary)', fontSize: 11, color: 'var(--color-text-tertiary)', fontFamily: 'var(--mono)' }}>
          <span>{totalCount} positions total · page {page} of {totalPages}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="b sm" onClick={() => changePage(-1)} disabled={page <= 1}>← Prev</button>
            <button className="b sm" onClick={() => changePage(1)} disabled={page >= totalPages}>Next →</button>
          </div>
        </div>
      )}

      <div style={{
        padding: '10px 14px',
        borderTop: '0.5px solid var(--color-border-tertiary)',
        background: 'color-mix(in srgb, var(--accent2) 5%, transparent)',
        fontSize: 11, color: 'var(--color-text-secondary)', lineHeight: 1.6,
      }}>
        {insight}
      </div>
    </div>
  );
}
