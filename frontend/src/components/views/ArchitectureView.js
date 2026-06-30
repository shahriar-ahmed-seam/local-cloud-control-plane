import React from 'react';
import './views.css';
import { Card, CardHeader, Badge, ProgressBar } from '../ui/UI';

const AWS_MAP = [
  { aws: 'EKS / Control Plane', k8s: 'kind / k3s API server', status: 'simulated' },
  { aws: 'EC2 Instances', k8s: 'Pods / Deployments', status: 'simulated' },
  { aws: 'Application Load Balancer', k8s: 'Ingress + Controller', status: 'simulated' },
  { aws: 'Auto Scaling Groups', k8s: 'HorizontalPodAutoscaler', status: 'simulated' },
  { aws: 'CloudWatch', k8s: 'Metrics Server + Events', status: 'simulated' },
  { aws: 'IAM Roles', k8s: 'ServiceAccount + RBAC', status: 'lite' },
  { aws: 'EBS Volumes', k8s: 'PersistentVolume (local)', status: 'lite' },
];

export default function ArchitectureView({ snapshot }) {
  const { pods, deploymentStatus, hpa, nodes, traffic } = snapshot;

  return (
    <div className="float-up">
      <Card className="view-section">
        <CardHeader title="Live Topology" subtitle="Real-time infrastructure graph · AWS-equivalent layers" icon="⬡"
          actions={
            <div className="arch-legend">
              <span><i className="dot ok" /> Running</span>
              <span><i className="dot warn" /> Updating</span>
              <span><i className="dot bad" /> Failed</span>
            </div>
          } />

        {/* Ingress layer */}
        <div className="arch-layer">
          <div className="arch-layer-tag"><span>Edge / Load Balancer</span><Badge variant="neutral">≈ AWS ALB</Badge></div>
          <div className="arch-ingress">
            <div className="arch-ingress-icon">🌐</div>
            <div>
              <div className="arch-ingress-name">demo-ingress</div>
              <div className="arch-ingress-meta">{traffic.rps.toLocaleString()} req/s · p95 {traffic.latencyP95}ms</div>
            </div>
            <Badge variant="success" dot>Active</Badge>
          </div>
        </div>

        <div className="arch-connector"><span /></div>

        {/* Workload layer */}
        <div className="arch-layer">
          <div className="arch-layer-tag"><span>Workloads</span><Badge variant="neutral">≈ AWS EC2 / ECS</Badge></div>
          <div className="view-grid cols-3">
            {deploymentStatus.map((d) => {
              const dPods = pods.filter((p) => p.service === d.name);
              return (
                <div key={d.name} className="arch-deploy">
                  <div className="arch-deploy-head">
                    <span className="arch-deploy-name">{d.name}</span>
                    <Badge variant={d.upToDate ? 'success' : 'warning'}>{d.upToDate ? 'Healthy' : 'Updating'}</Badge>
                  </div>
                  <div className="arch-deploy-img mono">{d.image}</div>
                  <div className="arch-deploy-replicas">
                    <span>{d.replicas.ready}/{d.replicas.desired} ready</span>
                  </div>
                  <ProgressBar value={d.replicas.ready} max={d.replicas.desired} variant={d.upToDate ? 'success' : 'warning'} />
                  <div className="arch-pods">
                    {dPods.map((p) => (
                      <div key={p.name} className={`arch-pod status-${p.status.toLowerCase()}`} title={p.name}>
                        <div className="arch-pod-bar"><span style={{ height: `${p.cpuUsage}%` }} /></div>
                        <div className="arch-pod-info">
                          <span className="arch-pod-id mono">{p.name.split('-').slice(-1)[0]}</span>
                          <span className="arch-pod-cpu">{p.cpuUsage}%</span>
                        </div>
                        {p.restarts > 0 && <span className="arch-pod-restart">↻{p.restarts}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="arch-connector"><span /></div>

        {/* Autoscaler layer */}
        <div className="arch-layer">
          <div className="arch-layer-tag"><span>Autoscaling</span><Badge variant="neutral">≈ AWS ASG</Badge></div>
          <div className="view-grid cols-2">
            {hpa.map((h) => (
              <div key={h.name} className="arch-hpa">
                <div className="arch-hpa-head">
                  <span className="arch-hpa-name">{h.name}</span>
                  <Badge variant={h.currentCPU > h.targetCPU ? 'warning' : 'info'}>{h.currentReplicas} replicas</Badge>
                </div>
                <div className="arch-hpa-grid">
                  <div><span className="lbl">Range</span><span className="val">{h.minReplicas}–{h.maxReplicas}</span></div>
                  <div><span className="lbl">Desired</span><span className="val">{h.desiredReplicas}</span></div>
                  <div><span className="lbl">CPU</span><span className={`val ${h.currentCPU > h.targetCPU ? 'hot' : ''}`}>{h.currentCPU}% / {h.targetCPU}%</span></div>
                </div>
                <ProgressBar value={h.currentCPU} max={100} variant={h.currentCPU > h.targetCPU ? 'warning' : 'accent'} />
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="view-grid cols-2">
        <Card>
          <CardHeader title="Nodes" subtitle="Compute fleet" icon="⬢" />
          <div className="arch-nodes">
            {nodes.map((n) => (
              <div key={n.name} className="arch-node">
                <div className="arch-node-head">
                  <span className="arch-node-name mono">{n.name}</span>
                  <Badge variant={n.status === 'Ready' ? 'success' : 'warning'}>{n.status}</Badge>
                </div>
                <div className="arch-node-metric"><span>CPU</span><ProgressBar value={n.cpuUsage} /><b>{n.cpuUsage}%</b></div>
                <div className="arch-node-metric"><span>MEM</span><ProgressBar value={n.memoryUsage} variant="accent" /><b>{n.memoryUsage}%</b></div>
                <div className="arch-node-role">{n.role}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Cloud Mapping Reference" subtitle="AWS service → Kubernetes primitive" icon="☁" />
          <div className="arch-map">
            {AWS_MAP.map((m) => (
              <div key={m.aws} className="arch-map-row">
                <span className="arch-map-aws">{m.aws}</span>
                <span className="arch-map-arrow">→</span>
                <span className="arch-map-k8s mono">{m.k8s}</span>
                <Badge variant={m.status === 'lite' ? 'info' : 'success'}>{m.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
