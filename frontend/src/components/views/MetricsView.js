import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import './views.css';
import { Card, CardHeader, Badge, Stat } from '../ui/UI';
import { timeAgo } from '../../lib/format';

const tip = { background: 'var(--surface-solid)', border: '1px solid var(--border-strong)', borderRadius: 10, fontSize: 12 };

export default function MetricsView({ snapshot }) {
  const { pods, clusterStatus, events, deploymentStatus, hpa, metricsHistory, traffic } = snapshot;

  const podData = pods.map((p) => ({ name: p.name.split('-').slice(-1)[0], CPU: p.cpuUsage, Memory: p.memoryUsage }));
  const trend = metricsHistory.map((m) => ({
    time: new Date(m.t).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' }),
    RPS: m.rps, Latency: m.latency,
  }));

  return (
    <div className="float-up">
      <div className="view-grid cols-4 view-section">
        <Stat label="Pods Running" value={`${clusterStatus.pods.running}/${clusterStatus.pods.total}`} icon="◳" />
        <Stat label="Nodes Ready" value={`${clusterStatus.nodes.ready}/${clusterStatus.nodes.total}`} icon="⬢" />
        <Stat label="Deployments" value={deploymentStatus.length} icon="🚀" />
        <Stat label="Autoscalers" value={hpa.length} icon="📈" />
      </div>

      <div className="view-grid cols-2 view-section">
        <Card>
          <CardHeader title="CPU Usage by Pod" subtitle="Per-pod utilisation" icon="◧" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={podData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip contentStyle={tip} cursor={{ fill: 'var(--grid-line)' }} />
              <Bar dataKey="CPU" fill="var(--accent)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeader title="Memory Usage by Pod" subtitle="Per-pod utilisation" icon="◨" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={podData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={11} />
              <Tooltip contentStyle={tip} cursor={{ fill: 'var(--grid-line)' }} />
              <Bar dataKey="Memory" fill="var(--accent-2)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="view-section">
        <CardHeader title="Traffic & Latency" subtitle="Request throughput vs p95 latency" icon="◈"
          actions={<><Badge variant="info">{traffic.rps.toLocaleString()} rps</Badge><Badge variant="warning">{traffic.latencyP95}ms p95</Badge></>} />
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trend} margin={{ left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
            <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} minTickGap={40} />
            <YAxis yAxisId="l" stroke="var(--text-muted)" fontSize={11} />
            <YAxis yAxisId="r" orientation="right" stroke="var(--text-muted)" fontSize={11} />
            <Tooltip contentStyle={tip} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line yAxisId="l" type="monotone" dataKey="RPS" stroke="var(--accent-2)" strokeWidth={2} dot={false} />
            <Line yAxisId="r" type="monotone" dataKey="Latency" stroke="var(--warning)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="view-grid cols-2">
        <Card>
          <CardHeader title="Pod Inventory" subtitle={`${pods.length} pods`} icon="◳" />
          <div className="metrics-table">
            <div className="metrics-thead">
              <span>Pod</span><span>Status</span><span>Restarts</span><span>CPU</span><span>MEM</span>
            </div>
            <div className="metrics-tbody">
              {pods.map((p) => (
                <div key={p.name} className="metrics-trow">
                  <span className="mono metrics-podname">{p.name}</span>
                  <span><Badge variant={p.status === 'Running' ? 'success' : 'warning'}>{p.status}</Badge></span>
                  <span className={p.restarts > 0 ? 'metrics-warn' : ''}>{p.restarts}</span>
                  <span>{p.cpuUsage}%</span>
                  <span>{p.memoryUsage}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Event Stream" subtitle={`${events.length} events`} icon="≋" actions={<Badge variant="accent" pulse dot>Live</Badge>} />
          <div className="metrics-events">
            {events.slice(0, 18).map((e) => (
              <div key={e.id} className={`metrics-event ${e.type === 'Warning' ? 'warn' : ''}`}>
                <div className="metrics-event-top">
                  <span className={`metrics-event-tag ${e.type === 'Warning' ? 'warn' : 'ok'}`}>{e.type === 'Warning' ? '⚠' : '✓'} {e.reason}</span>
                  <span className="metrics-event-time">{timeAgo(e.timestamp)}</span>
                </div>
                <div className="metrics-event-msg">{e.message}</div>
                <div className="metrics-event-obj mono">{e.object}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
