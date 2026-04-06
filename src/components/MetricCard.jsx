import React from 'react';

export default function MetricCard({ label, value, sub, valueColor }) {
  return (
    <div style={{
      background: 'var(--color-background-secondary)',
      borderRadius: 'var(--border-radius-md)',
      padding: '12px 14px',
      border: '0.5px solid var(--color-border-tertiary)',
    }}>
      <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--mono)', marginBottom: 5 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 500, lineHeight: 1, color: valueColor || 'var(--color-text-primary)' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 10, color: 'var(--color-text-tertiary)', marginTop: 3 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
