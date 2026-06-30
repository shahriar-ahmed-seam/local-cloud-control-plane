import React from 'react';
import './views.css';
import { Card, CardHeader, Badge, Button, EmptyState } from '../ui/UI';
import { useToast } from '../../context/ToastContext';
import { timeAgo } from '../../lib/format';

const EXPERIMENTS = [
  { type: 'pod-kill', icon: '💀', title: 'Pod Kill', desc: 'Terminate pods and measure self-healing recovery time.',
    buttons: [{ label: 'Kill 1 Pod', params: { count: 1 } }, { label: 'Kill 2 Pods', params: { count: 2 } }] },
  { type: 'cpu-stress', icon: '🔥', title: 'CPU Stress', desc: 'Saturate CPU to validate throttling and HPA scale-out.',
    buttons: [{ label: 'Stress 60s', params: { duration: 60 } }, { label: 'Stress 120s', params: { duration: 120 } }] },
  { type: 'memory-stress', icon: '📈', title: 'Memory Pressure', desc: 'Drive memory toward limits to test OOM handling.',
    buttons: [{ label: 'Stress 60s', params: { duration: 60 } }, { label: 'Stress 120s', params: { duration: 120 } }] },
  { type: 'network-delay', icon: '🐌', title: 'Network Delay', desc: 'Inject latency to verify timeouts and retries.',
    buttons: [{ label: '+100ms', params: { delay: 100, duration: 45 } }, { label: '+500ms', params: { delay: 500, duration: 45 } }] },
  { type: 'node-drain', icon: '⚠️', title: 'Node Drain', desc: 'Cordon a node and force pods to reschedule.',
    buttons: [{ label: 'Drain Worker', params: {} }] },
];

const ICONS = { 'pod-kill': '💀', 'cpu-stress': '🔥', 'memory-stress': '📈', 'network-delay': '🐌', 'node-drain': '⚠️' };

export default function ChaosPanel({ snapshot, actions }) {
  const { notify } = useToast();
  const { experiments } = snapshot;
  const running = experiments.filter((e) => e.status === 'running');
  const past = experiments.filter((e) => e.status !== 'running');

  const totalRuns = experiments.length;
  const recoveries = experiments.filter((e) => e.metrics?.timeToRecovery).map((e) => e.metrics.timeToRecovery);
  const avgRecovery = recoveries.length ? Math.round(recoveries.reduce((a, b) => a + b, 0) / recoveries.length) : 0;

  const inject = (type, params, label) => {
    actions.injectChaos(type, params);
    notify(`${label} — observe the blast radius and recovery`, { type: 'warning', title: 'Chaos injected' });
  };

  return (
    <div className="float-up">
      <div className="view-grid cols-3 view-section">
        <Card><div className="git-state"><span className="git-state-label">System Status</span>
          <span className="git-state-value">{running.length > 0 ? <Badge variant="warning" pulse dot>{running.length} active</Badge> : <Badge variant="success" dot>Stable</Badge>}</span></div></Card>
        <Card><div className="git-state"><span className="git-state-label">Experiments Run</span><span className="git-state-value">{totalRuns}</span></div></Card>
        <Card><div className="git-state"><span className="git-state-label">Avg Recovery</span><span className="git-state-value">{avgRecovery}s</span></div></Card>
      </div>

      <Card className="view-section">
        <CardHeader title="Chaos Engineering Lab" subtitle="Inject controlled failures — every experiment is reversible & measured" icon="⚡" />
        <div className="view-grid cols-3">
          {EXPERIMENTS.map((ex) => (
            <div key={ex.type} className="chaos-card">
              <div className="chaos-card-icon">{ex.icon}</div>
              <h4 className="chaos-card-title">{ex.title}</h4>
              <p className="chaos-card-desc">{ex.desc}</p>
              <div className="chaos-card-actions">
                {ex.buttons.map((b) => (
                  <Button key={b.label} size="sm" variant="danger" onClick={() => inject(ex.type, b.params, `${ex.title}: ${b.label}`)}>
                    {b.label}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {running.length > 0 && (
        <Card className="view-section">
          <CardHeader title="Active Experiments" subtitle="In-flight chaos" icon="◉" actions={<Badge variant="warning" pulse dot>Live</Badge>} />
          <div className="chaos-list">
            {running.map((e) => (
              <div key={e.id} className="chaos-exp active">
                <div className="chaos-exp-head">
                  <span className="chaos-exp-type">{ICONS[e.type]} {e.type.replace('-', ' ').toUpperCase()}</span>
                  <div className="chaos-exp-actions">
                    <Badge variant="warning" pulse>running</Badge>
                    <button className="git-rollback-btn" onClick={() => { actions.abortChaos(e.id); notify('Experiment aborted', { type: 'info' }); }}>Abort</button>
                  </div>
                </div>
                <div className="chaos-exp-meta">
                  <span>Started {timeAgo(e.startTime)}</span>
                  <span>Blast radius: {e.metrics.blastRadius}</span>
                </div>
                {e.affectedResources?.length > 0 && (
                  <div className="chaos-resources">
                    {e.affectedResources.map((r, i) => <span key={i} className="git-resource-tag mono">{r.kind}/{r.name}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <CardHeader title="Experiment History" subtitle={`${past.length} completed`} icon="≣" />
        <div className="chaos-list">
          {past.length === 0 ? (
            <EmptyState icon="⚡" title="No experiments yet" hint="Launch one above to test resilience" />
          ) : (
            past.slice(0, 12).map((e) => (
              <div key={e.id} className="chaos-exp">
                <div className="chaos-exp-head">
                  <span className="chaos-exp-type">{ICONS[e.type]} {e.type.replace('-', ' ').toUpperCase()}</span>
                  <Badge variant={e.status === 'aborted' ? 'info' : 'success'}>{e.status}</Badge>
                </div>
                <div className="chaos-exp-metrics">
                  {e.metrics.timeToFailure > 0 && <div><span>Time to failure</span><b>{e.metrics.timeToFailure}s</b></div>}
                  {e.metrics.timeToRecovery && <div><span>Recovery</span><b>{e.metrics.timeToRecovery}s</b></div>}
                  {e.metrics.restartCount > 0 && <div><span>Restarts</span><b>{e.metrics.restartCount}</b></div>}
                  <div><span>Blast radius</span><b>{e.metrics.blastRadius}</b></div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
