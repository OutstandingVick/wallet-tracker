import React from 'react';

const STYLES = {
  enter: { background: 'var(--sig-enter-bg)', color: 'var(--sig-enter-text)', border: '0.5px solid var(--sig-enter-border)' },
  watch:  { background: 'var(--sig-watch-bg)',  color: 'var(--sig-watch-text)',  border: '0.5px solid var(--sig-watch-border)' },
  avoid:  { background: 'var(--sig-avoid-bg)',  color: 'var(--sig-avoid-text)',  border: '0.5px solid var(--sig-avoid-border)' },
  neutral:{ background: 'var(--color-background-secondary)', color: 'var(--color-text-tertiary)', border: '0.5px solid var(--color-border-tertiary)' },
};

export default function SignalPill({ signal }) {
  const style = STYLES[signal?.type] || STYLES.neutral;
  return (
    <span style={{
      ...style,
      display: 'inline-flex', alignItems: 'center',
      fontSize: 10, fontFamily: 'var(--mono)',
      padding: '2px 8px', borderRadius: 20,
    }}>
      {signal?.label || '—'}
    </span>
  );
}
