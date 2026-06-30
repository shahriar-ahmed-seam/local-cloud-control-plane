import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import './views.css';
import { Card, CardHeader, Badge, Button, Gauge, Stat, Sparkline } from '../ui/UI';
import { fmtNum, fmtUSD, timeAgo } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

const chartTooltip = {
  background: 'var(--surface-solid)',
  border: '1px solid var(--border-strong)',
  borderRadius: 10,
  fontSize: 12,
  color: 'var(--text)',
};

export default function OverviewView({ snapshot, actions, onNavigate }) {
  const { notify } = useToast();
  const { healthScore, traffic, clusterStatus, metricsHistory, cost, deployments, events, hpa } = snapshot;

  const history = metricsHistory.map((m) => ({
    time: new Date(m.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    CPU: m.cpu,
    Memory: m.mem,
    Latency: m.latency,
  }));

  const cpuSeries = metricsHistory.map((m) => m.cpu);
  const rpsSeries = metricsHistory.map((m) => m.rps);
  const latSeries = metricsHistory.map((m) => m.latency);

  const totalReplicas = hpa.reduce((s, h) => s + h.currentReplicas, 0);

  return (
    <div className="float-up">
      {/* Hero row */}
      <div className="view-grid cols-4 view-section">
        <Card className="ov-health" glow>
          <div className="ov-health-inner">
            <Gauge value={healthScore} label="Health" />
            <div className="ov-health-meta">
              <Badge variant={healthScore >= 80 ? 'success' : healthScore >= 55 ? 'warning' : 'danger'} dot>
                {healthScore >= 80 ? 'Nominal' : healthScore >= 55 ? 'Degraded' : 'Critical'}
              </Badge>
              <p className="ov-health-text">Composite SLO across availability, latency, errors & drift.</p>
            </div>
          </div>
        </Card>

        <Stat label="Requests / sec" value={fmtNum(traffic.rps)} icon="⇄"
          trend={Math.round((cpuSeries.at(-1) - cpuSeries.at(-2)) || 0)} accent="var(--accent-2)" />
        <Stat label="P95 Latency" value={traffic.latencyP95} unit="ms" icon="◷"
          accent={traffic.latencyP95 > 200 ? 'var(--warning)' : undefined} />
        <Stat label="Error Rate" value={traffic.errorRate} unit="%" icon="⚠"
          accent={traffic.errorRate > 2 ? 'var(--danger)' : 'var(--success)'} />
      </div>

      <div className="view-grid cols-4 view-section">
        <Stat label="Running Pods" value={`${clusterStatus.pods.running}/${clusterStatus.pods.total}`} icon="◳" />
        <Stat label="Nodes Ready" value={`${clusterStatus.nodes.ready}/${clusterStatus.nodes.total}`} icon="⬢" />
        <Stat label="Active Replicas" value={totalReplicas} icon="⧉" />
        <Stat label="Monthly Cloud Savings" value={fmtUSD(cost.savings)} icon="$" accent="var(--success)" />
      </div>

      {/* Charts + activity */}
      <div className="view-grid cols-2 view-section">
        <Card className="span-2-lg">
          <CardHeader title="Live Cluster Telemetry" subtitle="Aggregated CPU, memory & latency · updates every 2s"
            icon="◈" actions={<Badge variant="accent" pulse dot>Streaming</Badge>} />
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={history} margin={{ left: -18, right: 8, top: 4 }}>
              <defs>
                <linearGradient id="gCpu" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gMem" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-2)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--accent-2)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
              <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} minTickGap={40} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip contentStyle={chartTooltip} />
              <Area type="monotone" dataKey="CPU" stroke="var(--accent)" strokeWidth={2} fill="url(#gCpu)" />
              <Area type="monotone" dataKey="Memory" stroke="var(--accent-2)" strokeWidth={2} fill="url(#gMem)" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="ov-mini-row">
            <div className="ov-mini">
              <span className="ov-mini-label">Throughput</span>
              <Sparkline data={rpsSeries} color="var(--accent-2)" width={150} />
            </div>
            <div className="ov-mini">
              <span className="ov-mini-label">Latency</span>
              <Sparkline data={latSeries} color="var(--warning)" width={150} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Live Activity" subtitle="Cluster events, scaling & chaos" icon="≋" />
          <div className="ov-activity">
            {events.slice(0, 9).map((e) => (
              <div key={e.id} className="ov-activity-item">
                <span className={`ov-activity-dot ${e.type === 'Warning' ? 'warn' : 'ok'}`} />
                <div className="ov-activity-body">
                  <div className="ov-activity-msg">{e.message}</div>
                  <div className="ov-activity-meta">
                    <span className="mono">{e.reason}</span> · {timeAgo(e.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick actions + recent deploys */}
      <div className="view-grid cols-2">
        <Card>
          <CardHeader title="Quick Actions" subtitle="Operate the control plane" icon="⚙" />
          <div className="ov-actions">
            <Button variant="primary" icon="⟳" onClick={() => {
              const d = actions.syncNow();
              notify(`Reconciled ${d.commitHash.slice(0,7)}`, { type: 'success', title: 'Sync complete' });
            }}>Trigger Sync</Button>
            <Button variant="ghost" icon="⬡" onClick={() => onNavigate('architecture')}>View Architecture</Button>
            <Button variant="danger" icon="⚡" onClick={() => {
              actions.injectChaos('pod-kill', { count: 1 });
              notify('Pod terminated — observe self-healing', { type: 'warning', title: 'Chaos injected' });
              onNavigate('chaos');
            }}>Inject Chaos</Button>
            <Button variant="outline" icon="◰" onClick={() => {
              actions.simulateDrift();
              notify('Configuration drift simulated', { type: 'warning', title: 'Drift detected' });
              onNavigate('gitops');
            }}>Simulate Drift</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent Deployments" subtitle="GitOps reconciliation" icon="⟳"
            actions={<Button size="sm" variant="ghost" onClick={() => onNavigate('gitops')}>View all →</Button>} />
          <div className="ov-deploys">
            {deployments.slice(0, 4).map((d) => (
              <div key={d.commitHash} className="ov-deploy">
                <span className="ov-deploy-hash mono">{d.commitHash.slice(0, 7)}</span>
                <span className="ov-deploy-msg">{d.message}</span>
                <Badge variant={d.rollback ? 'warning' : 'success'}>{d.rollback ? 'rollback' : d.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
