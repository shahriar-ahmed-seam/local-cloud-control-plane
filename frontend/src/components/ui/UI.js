import React from 'react';
import './ui.css';

export function Card({ children, className = '', glow = false, style }) {
  return (
    <div className={`ui-card ${glow ? 'ui-card-glow' : ''} ${className}`} style={style}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, icon, actions }) {
  return (
    <div className="ui-card-header">
      <div className="ui-card-heading">
        {icon && <span className="ui-card-icon">{icon}</span>}
        <div>
          <h3 className="ui-card-title">{title}</h3>
          {subtitle && <p className="ui-card-subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="ui-card-actions">{actions}</div>}
    </div>
  );
}

export function Badge({ children, variant = 'info', dot = false, pulse = false }) {
  return (
    <span className={`ui-badge ui-badge-${variant} ${pulse ? 'pulse' : ''}`}>
      {dot && <span className="ui-badge-dot" />}
      {children}
    </span>
  );
}

export function Button({ children, variant = 'primary', size = 'md', icon, loading, ...rest }) {
  return (
    <button className={`ui-btn ui-btn-${variant} ui-btn-${size}`} disabled={loading || rest.disabled} {...rest}>
      {loading ? <span className="ui-spinner" /> : icon && <span className="ui-btn-icon">{icon}</span>}
      {children}
    </button>
  );
}

export function Stat({ label, value, unit, trend, icon, accent }) {
  return (
    <div className="ui-stat">
      <div className="ui-stat-top">
        {icon && <span className="ui-stat-icon">{icon}</span>}
        <span className="ui-stat-label">{label}</span>
      </div>
      <div className="ui-stat-value" style={accent ? { color: accent } : undefined}>
        {value}
        {unit && <span className="ui-stat-unit">{unit}</span>}
      </div>
      {trend != null && (
        <div className={`ui-stat-trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

/** Lightweight SVG sparkline */
export function Sparkline({ data = [], width = 120, height = 36, color = 'var(--accent)', fill = true }) {
  if (!data.length) return <svg width={width} height={height} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1 || 1);
  const pts = data.map((d, i) => [i * step, height - ((d - min) / range) * (height - 6) - 3]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = `spark-${color.replace(/[^a-z0-9]/gi, '')}`;
  return (
    <svg width={width} height={height} className="ui-sparkline" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={area} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Circular gauge for health score */
export function Gauge({ value = 0, size = 140, label }) {
  const radius = size / 2 - 12;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (value / 100) * circ;
  const color = value >= 80 ? 'var(--success)' : value >= 55 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div className="ui-gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--border)" strokeWidth="10" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.4s' }}
        />
      </svg>
      <div className="ui-gauge-center">
        <span className="ui-gauge-value" style={{ color }}>{value}</span>
        {label && <span className="ui-gauge-label">{label}</span>}
      </div>
    </div>
  );
}

export function ProgressBar({ value = 0, max = 100, variant = 'accent' }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="ui-progress">
      <div className={`ui-progress-fill ui-progress-${variant}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({ icon = '◌', title, hint }) {
  return (
    <div className="ui-empty">
      <div className="ui-empty-icon">{icon}</div>
      <p className="ui-empty-title">{title}</p>
      {hint && <p className="ui-empty-hint">{hint}</p>}
    </div>
  );
}
