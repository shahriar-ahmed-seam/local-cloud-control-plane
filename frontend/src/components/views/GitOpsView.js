import React, { useState } from 'react';
import './views.css';
import { Card, CardHeader, Badge, Button, EmptyState } from '../ui/UI';
import { useToast } from '../../context/ToastContext';
import { timeAgo, shortHash } from '../../lib/format';

const PIPELINE = [
  { icon: '⎇', label: 'Git Repo', sub: 'Source of truth' },
  { icon: '◎', label: 'Detect', sub: 'Poll every 30s' },
  { icon: '⚙', label: 'Reconcile', sub: 'Apply manifests' },
  { icon: '☸', label: 'Kubernetes', sub: 'Live cluster' },
];

export default function GitOpsView({ snapshot, actions }) {
  const { notify } = useToast();
  const [syncing, setSyncing] = useState(false);
  const { deployments, drift, currentCommit } = snapshot;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      const d = actions.syncNow();
      notify(`Reconciled commit ${d.commitHash.slice(0, 7)}`, { type: 'success', title: 'Sync complete' });
      setSyncing(false);
    }, 700);
  };

  const handleRollback = (hash) => {
    const d = actions.rollback(hash);
    if (d) notify(`Rolled back to ${hash.slice(0, 7)}`, { type: 'warning', title: 'Rollback applied' });
  };

  return (
    <div className="float-up">
      <div className="view-grid cols-3 view-section">
        <Card>
          <div className="git-state">
            <span className="git-state-label">Current Commit</span>
            <span className="git-state-value mono">{shortHash(currentCommit)}</span>
          </div>
        </Card>
        <Card>
          <div className="git-state">
            <span className="git-state-label">Sync Status</span>
            <span className="git-state-value">
              {drift.hasDrift ? <Badge variant="warning" dot>Out of sync</Badge> : <Badge variant="success" dot>In sync</Badge>}
            </span>
          </div>
        </Card>
        <Card>
          <div className="git-state">
            <span className="git-state-label">Drift</span>
            <span className="git-state-value">{drift.hasDrift ? `${drift.count} resource(s)` : 'None detected'}</span>
          </div>
        </Card>
      </div>

      <Card className="view-section">
        <CardHeader title="Git → Kubernetes Pipeline" subtitle="Continuous reconciliation loop" icon="⟳"
          actions={
            <>
              <Button size="sm" variant="outline" onClick={() => { actions.simulateDrift(); notify('Drift injected', { type: 'warning' }); }}>Simulate Drift</Button>
              <Button size="sm" variant="primary" loading={syncing} onClick={handleSync} icon="⟳">Sync Now</Button>
            </>
          } />
        <div className="git-pipeline">
          {PIPELINE.map((p, i) => (
            <React.Fragment key={p.label}>
              <div className="git-step">
                <div className="git-step-icon">{p.icon}</div>
                <div className="git-step-label">{p.label}</div>
                <div className="git-step-sub">{p.sub}</div>
              </div>
              {i < PIPELINE.length - 1 && <div className="git-arrow"><span className="git-arrow-pulse" /></div>}
            </React.Fragment>
          ))}
        </div>
      </Card>

      {drift.hasDrift && (
        <Card className="view-section git-drift-card">
          <CardHeader title="⚠ Drift Detected" subtitle="Live cluster state diverged from Git" icon="◰"
            actions={<Button size="sm" variant="primary" onClick={handleSync}>Resync to Git</Button>} />
          {drift.resources.map((r, i) => (
            <div key={i} className="git-drift-row">
              <span className="mono">{r.kind}/{r.name}</span>
              <span className="git-drift-detail">{r.drift}</span>
            </div>
          ))}
        </Card>
      )}

      <Card>
        <CardHeader title="Deployment History" subtitle={`${deployments.length} reconciliations`} icon="≣" />
        <div className="git-timeline">
          {deployments.length === 0 ? (
            <EmptyState title="No deployments yet" hint="Trigger a sync to populate the timeline" />
          ) : (
            deployments.map((d, idx) => (
              <div key={d.commitHash} className="git-commit">
                <div className="git-commit-rail">
                  <span className={`git-commit-node ${d.rollback ? 'rollback' : ''}`} />
                  {idx < deployments.length - 1 && <span className="git-commit-line" />}
                </div>
                <div className="git-commit-body">
                  <div className="git-commit-head">
                    <span className="git-commit-hash mono">{d.commitHash.slice(0, 7)}</span>
                    <Badge variant={d.status === 'failed' ? 'danger' : d.rollback ? 'warning' : 'success'}>
                      {d.rollback ? 'rolled back' : d.status}
                    </Badge>
                    {idx === 0 && <Badge variant="accent">HEAD</Badge>}
                    {idx !== 0 && d.status === 'applied' && (
                      <button className="git-rollback-btn" onClick={() => handleRollback(d.commitHash)}>⟲ Rollback</button>
                    )}
                  </div>
                  <p className="git-commit-msg">{d.message}</p>
                  <div className="git-commit-meta">
                    <span>◔ {d.author}</span>
                    <span>{timeAgo(d.timestamp)}</span>
                    <span>{(d.durationMs / 1000).toFixed(1)}s</span>
                  </div>
                  <div className="git-resources">
                    {d.resources.map((r, i) => (
                      <span key={i} className="git-resource-tag mono">{r.kind}/{r.name}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
