import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './dashboard.css';
import useControlPlane from '../../lib/useControlPlane';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { fmtDuration } from '../../lib/format';
import CommandPalette from './CommandPalette';
import OverviewView from '../views/OverviewView';
import GitOpsView from '../views/GitOpsView';
import ArchitectureView from '../views/ArchitectureView';
import ChaosPanel from '../views/ChaosPanel';
import MetricsView from '../views/MetricsView';
import CostView from '../views/CostView';

const NAV = [
  { id: 'overview', label: 'Overview', icon: '◎', group: 'Operate' },
  { id: 'gitops', label: 'GitOps Timeline', icon: '⟳', group: 'Operate' },
  { id: 'architecture', label: 'Architecture', icon: '⬡', group: 'Operate' },
  { id: 'metrics', label: 'Metrics & Health', icon: '◈', group: 'Observe' },
  { id: 'chaos', label: 'Chaos Lab', icon: '⚡', group: 'Resilience' },
  { id: 'cost', label: 'Cost Insights', icon: '$', group: 'Observe' },
];

export default function Dashboard() {
  const [snapshot, actions] = useControlPlane();
  const [active, setActive] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();

  // Keyboard shortcut for command palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const runSync = useCallback(() => {
    const dep = actions.syncNow();
    notify(`Reconciled commit ${dep.commitHash.slice(0, 7)} — ${dep.resources.length} resources applied`, {
      type: 'success',
      title: 'GitOps Sync Complete',
    });
  }, [actions, notify]);

  const commands = [
    { id: 'go-overview', label: 'Go to Overview', hint: 'Navigation', action: () => setActive('overview') },
    { id: 'go-gitops', label: 'Go to GitOps Timeline', hint: 'Navigation', action: () => setActive('gitops') },
    { id: 'go-arch', label: 'Go to Architecture', hint: 'Navigation', action: () => setActive('architecture') },
    { id: 'go-metrics', label: 'Go to Metrics & Health', hint: 'Navigation', action: () => setActive('metrics') },
    { id: 'go-chaos', label: 'Go to Chaos Lab', hint: 'Navigation', action: () => setActive('chaos') },
    { id: 'go-cost', label: 'Go to Cost Insights', hint: 'Navigation', action: () => setActive('cost') },
    { id: 'sync', label: 'Trigger GitOps Sync', hint: 'Action', action: runSync },
    { id: 'drift', label: 'Simulate Configuration Drift', hint: 'Action', action: () => { actions.simulateDrift(); notify('Drift injected on a live deployment', { type: 'warning', title: 'Drift Simulated' }); } },
    { id: 'kill', label: 'Chaos: Kill a Pod', hint: 'Resilience', action: () => { actions.injectChaos('pod-kill', { count: 1 }); notify('Pod terminated — watch it self-heal', { type: 'warning', title: 'Chaos Injected' }); setActive('chaos'); } },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`, hint: 'Preference', action: toggle },
    { id: 'home', label: 'Back to Landing Page', hint: 'Navigation', action: () => navigate('/') },
  ];

  const status = snapshot.clusterStatus;
  const grouped = NAV.reduce((acc, n) => {
    (acc[n.group] = acc[n.group] || []).push(n);
    return acc;
  }, {});

  return (
    <div className={`dash ${collapsed ? 'dash-collapsed' : ''}`}>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />

      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-brand" onClick={() => navigate('/')}>
          <div className="dash-logo">L</div>
          {!collapsed && (
            <div className="dash-brand-text">
              <span className="dash-brand-name">LCCP</span>
              <span className="dash-brand-sub">Control Plane</span>
            </div>
          )}
        </div>

        <nav className="dash-nav">
          {Object.entries(grouped).map(([group, items]) => (
            <div key={group} className="dash-nav-group">
              {!collapsed && <div className="dash-nav-label">{group}</div>}
              {items.map((n) => (
                <button
                  key={n.id}
                  className={`dash-nav-item ${active === n.id ? 'active' : ''}`}
                  onClick={() => setActive(n.id)}
                  title={n.label}
                >
                  <span className="dash-nav-icon">{n.icon}</span>
                  {!collapsed && <span>{n.label}</span>}
                  {n.id === 'chaos' && status.activeChaos > 0 && <span className="dash-nav-pip pulse" />}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="dash-sidebar-footer">
          <button className="dash-collapse" onClick={() => setCollapsed((c) => !c)} title="Toggle sidebar">
            {collapsed ? '»' : '«'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <h1 className="dash-page-title">{NAV.find((n) => n.id === active)?.label}</h1>
            <span className={`dash-health-pill health-${status.health}`}>
              <span className="dash-health-dot pulse" /> {status.health}
            </span>
          </div>

          <div className="dash-topbar-right">
            <button className="dash-cmd-trigger" onClick={() => setPaletteOpen(true)}>
              <span>Search & commands</span>
              <kbd>⌘K</kbd>
            </button>
            <div className="dash-uptime mono" title="Session uptime">
              ◷ {fmtDuration(snapshot.uptimeMs)}
            </div>
            <button className="dash-icon-btn" onClick={runSync} title="Sync now">⟳</button>
            <button className="dash-icon-btn" onClick={toggle} title="Toggle theme">
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </header>

        <main className="dash-content">
          {active === 'overview' && <OverviewView snapshot={snapshot} actions={actions} onNavigate={setActive} />}
          {active === 'gitops' && <GitOpsView snapshot={snapshot} actions={actions} />}
          {active === 'architecture' && <ArchitectureView snapshot={snapshot} />}
          {active === 'metrics' && <MetricsView snapshot={snapshot} />}
          {active === 'chaos' && <ChaosPanel snapshot={snapshot} actions={actions} />}
          {active === 'cost' && <CostView snapshot={snapshot} />}
        </main>
      </div>
    </div>
  );
}
