import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip } from 'chart.js';
import { simulateCompound } from '../lib/utils';

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip);

const MILESTONES = [1, 2, 5, 10, 20, 50, 100];

export default function Compounder() {
  const [startRaw, setStartRaw] = useState(5);
  const [target, setTarget] = useState(100);
  const [roiPct, setRoiPct] = useState(15);
  const [wrPct, setWrPct] = useState(70);
  const [result, setResult] = useState(null);

  const start = startRaw / 10;
  const roi = roiPct / 100;
  const winRate = wrPct / 100;

  useEffect(() => {
    const r = simulateCompound({ start, target, roi, winRate });
    setResult(r);
  }, [start, target, roi, winRate]);

  if (!result) return null;

  const step = Math.max(1, Math.floor(result.path.length / 80));
  const chartData = result.path.filter((_, i) => i % step === 0);

  const data = {
    labels: chartData.map((_, i) => i * step),
    datasets: [{
      data: chartData,
      borderColor: '#9945FF',
      borderWidth: 1.5,
      pointRadius: 0,
      fill: true,
      backgroundColor: 'rgba(153,69,255,0.07)',
      tension: 0.3,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ctx.parsed.y.toFixed(3) + ' SOL' } },
    },
    scales: {
      x: { display: false },
      y: {
        grid: { color: 'rgba(128,128,128,0.08)' },
        ticks: { color: 'rgba(128,128,128,0.5)', font: { size: 10 }, callback: v => v + ' SOL' },
      },
    },
  };

  const reached = (m) => result.path.some(v => v >= m);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        {[
          { label: 'Starting capital (SOL)', id: 'start', min: 1, max: 50, value: startRaw, setter: setStartRaw, display: start.toFixed(1) },
          { label: 'Target (SOL)', id: 'target', min: 10, max: 500, step: 5, value: target, setter: setTarget, display: target },
          { label: 'ROI per position (%)', id: 'roi', min: 5, max: 30, value: roiPct, setter: setRoiPct, display: roiPct + '%' },
          { label: 'Win rate (%)', id: 'wr', min: 40, max: 90, step: 5, value: wrPct, setter: setWrPct, display: wrPct + '%' },
        ].map(c => (
          <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--color-text-secondary)' }}>
              <span>{c.label}</span>
              <span style={{ fontFamily: 'var(--mono)', fontWeight: 500, color: 'var(--color-text-primary)' }}>{c.display}</span>
            </div>
            <input type="range" min={c.min} max={c.max} step={c.step || 1} value={c.value} onChange={e => c.setter(Number(e.target.value))} />
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 10 }}>
        {[
          { label: 'Net wins needed', value: result.netWins, sub: 'profitable positions' },
          { label: 'Total attempts', value: result.totalAttempts, sub: 'at your win rate' },
          { label: 'Max drawdown', value: result.maxDrawdown.toFixed(0) + '%', sub: '3 losses in a row', color: 'var(--danger)' },
          { label: 'Blowup risk', value: (result.streakLossProb * 100).toFixed(1) + '%', sub: '3 consecutive losses', color: result.streakLossProb > 0.1 ? 'var(--danger)' : result.streakLossProb > 0.05 ? 'var(--warn)' : 'var(--ok)' },
        ].map(c => (
          <div key={c.label} style={{ background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', padding: '12px 14px', border: '0.5px solid var(--color-border-tertiary)' }}>
            <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--mono)', marginBottom: 5 }}>{c.label}</div>
            <div style={{ fontSize: 18, fontWeight: 500, lineHeight: 1, color: c.color || 'var(--color-text-primary)' }}>{c.value}</div>
            <div style={{ fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 3 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', border: '0.5px solid var(--color-border-tertiary)' }}>
        {MILESTONES.filter(m => m <= target).map(m => (
          <div key={m} style={{
            flex: 1, textAlign: 'center', padding: '8px 4px',
            borderRight: '0.5px solid var(--color-border-tertiary)',
            background: reached(m) ? 'color-mix(in srgb, var(--ok) 10%, transparent)' : 'transparent',
          }}>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, color: reached(m) ? 'var(--ok)' : 'var(--color-text-secondary)' }}>{m}</div>
            <div style={{ fontSize: 10, color: 'var(--color-text-tertiary)' }}>SOL</div>
          </div>
        ))}
      </div>

      <div style={{ height: 160, border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', overflow: 'hidden', padding: 8 }}>
        <Line data={data} options={options} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--color-text-tertiary)' }}>
        <span>{start.toFixed(2)} SOL start</span>
        <span>{result.attempts} positions simulated</span>
        <span>{result.path[result.path.length - 1]?.toFixed(2)} SOL end</span>
      </div>
    </div>
  );
}
