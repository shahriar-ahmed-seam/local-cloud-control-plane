/**
 * LCCP Control Plane Simulation Engine
 * ------------------------------------
 * A fully self-contained, real-time simulation of a GitOps-driven Kubernetes
 * control plane. It powers the dashboard when no live backend is reachable
 * (e.g. on a static Vercel deployment) and produces realistic, evolving data:
 * fluctuating pod metrics with history, a GitOps reconciliation timeline,
 * chaos experiments with measurable recovery, a streaming event log, an
 * autoscaler that reacts to load, and a cloud-cost savings model.
 *
 * The engine exposes a small pub/sub API. UI components subscribe and receive
 * immutable snapshots on every tick (default 2s).
 */

const TICK_MS = 2000;
const HISTORY_POINTS = 40;

const COMMIT_AUTHORS = [
  'shahriar.ahmed',
  'platform-bot',
  'ci-runner',
  'devops@lccp',
];

const COMMIT_MESSAGES = [
  'Scale demo-app to handle traffic spike',
  'Tune HPA target utilization to 60%',
  'Add readiness probe to demo-api',
  'Bump container image to v1.4.2',
  'Increase memory limits for cache tier',
  'Enable ingress rate limiting',
  'Roll out canary for checkout service',
  'Patch CVE in base image',
  'Add pod disruption budget',
  'Refine resource requests for cost savings',
];

const EVENT_TEMPLATES = [
  { type: 'Normal', reason: 'Scheduled', message: 'Successfully assigned pod to node lccp-node-1' },
  { type: 'Normal', reason: 'Pulled', message: 'Container image pulled successfully' },
  { type: 'Normal', reason: 'Started', message: 'Started container app' },
  { type: 'Normal', reason: 'ScalingReplicaSet', message: 'Scaled replica set to match desired state' },
  { type: 'Normal', reason: 'SuccessfulRescale', message: 'HPA adjusted replica count based on CPU' },
  { type: 'Warning', reason: 'Unhealthy', message: 'Readiness probe failed: connection refused' },
  { type: 'Warning', reason: 'BackOff', message: 'Back-off restarting failed container' },
];

function rand(min, max) {
  return Math.random() * (max - min) + min;
}
function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}
function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function shortHash() {
  return Math.random().toString(16).slice(2, 9);
}
function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

class ControlPlane {
  constructor() {
    this.subscribers = new Set();
    this.timer = null;
    this.started = false;
    this.tickCount = 0;
    this._init();
  }

  _init() {
    const now = Date.now();

    this.services = [
      { name: 'demo-app', tier: 'frontend', baseCpu: 38, baseMem: 52, replicas: 3, image: 'lccp/demo-app:v1.4.2' },
      { name: 'demo-api', tier: 'backend', baseCpu: 31, baseMem: 44, replicas: 2, image: 'lccp/demo-api:v2.1.0' },
      { name: 'cache', tier: 'data', baseCpu: 22, baseMem: 61, replicas: 2, image: 'lccp/redis:7.2' },
    ];

    this.pods = [];
    this.services.forEach((svc) => {
      for (let i = 0; i < svc.replicas; i++) this.pods.push(this._makePod(svc));
    });

    this.nodes = [
      { name: 'lccp-control-plane', role: 'control-plane', status: 'Ready', cpuUsage: 34, memoryUsage: 48, podCapacity: 110 },
      { name: 'lccp-node-1', role: 'worker', status: 'Ready', cpuUsage: 41, memoryUsage: 55, podCapacity: 110 },
      { name: 'lccp-node-2', role: 'worker', status: 'Ready', cpuUsage: 29, memoryUsage: 39, podCapacity: 110 },
    ];

    this.hpa = [
      { name: 'demo-app-hpa', target: 'demo-app', namespace: 'default', minReplicas: 2, maxReplicas: 10, currentReplicas: 3, desiredReplicas: 3, currentCPU: 45, targetCPU: 60 },
      { name: 'demo-api-hpa', target: 'demo-api', namespace: 'default', minReplicas: 1, maxReplicas: 6, currentReplicas: 2, desiredReplicas: 2, currentCPU: 38, targetCPU: 65 },
    ];

    this.commitHistory = [];
    this.deployments = [];
    // Seed an initial deployment timeline.
    const seedMsgs = [
      'Initial infrastructure bootstrap',
      'Add HorizontalPodAutoscaler for demo-app',
      'Configure ingress + TLS for demo-app',
    ];
    seedMsgs.forEach((m, idx) => {
      const ts = new Date(now - (seedMsgs.length - idx) * 6 * 60 * 1000).toISOString();
      this._recordDeployment({
        message: m,
        author: pick(COMMIT_AUTHORS),
        timestamp: ts,
        status: 'applied',
      });
    });

    this.currentCommit = this.deployments[0]?.commitHash || shortHash();

    this.experiments = [];
    this.events = [];
    this._seedEvents(now);

    this.metricsHistory = []; // [{ t, cpu, mem, rps, latency }]
    for (let i = HISTORY_POINTS; i > 0; i--) {
      this.metricsHistory.push({
        t: now - i * TICK_MS,
        cpu: randInt(30, 55),
        mem: randInt(40, 60),
        rps: randInt(800, 1400),
        latency: randInt(40, 90),
      });
    }

    this.traffic = { rps: 1100, latencyP95: 72, errorRate: 0.4 };
    this.drift = { hasDrift: false, count: 0, resources: [] };
    this.startedAt = now;
  }

  _makePod(svc) {
    return {
      name: `${svc.name}-${shortHash().slice(0, 9)}-${Math.random().toString(36).slice(2, 7)}`,
      service: svc.name,
      namespace: 'default',
      tier: svc.tier,
      status: 'Running',
      ready: true,
      restarts: 0,
      node: pick(['lccp-node-1', 'lccp-node-2']),
      cpuUsage: clamp(svc.baseCpu + rand(-8, 8), 5, 95),
      memoryUsage: clamp(svc.baseMem + rand(-8, 8), 10, 95),
      age: randInt(2, 360),
      createdAt: Date.now(),
    };
  }

  _seedEvents(now) {
    for (let i = 0; i < 8; i++) {
      const tmpl = EVENT_TEMPLATES[i % EVENT_TEMPLATES.length];
      this.events.push({
        id: uid('evt'),
        ...tmpl,
        object: `Pod/${pick(this.pods).name}`,
        timestamp: new Date(now - (8 - i) * 45000).toISOString(),
      });
    }
  }

  _recordDeployment({ message, author, timestamp, status }) {
    const commitHash = shortHash() + shortHash();
    const resources = [
      { kind: 'Deployment', name: 'demo-app', status: 'applied' },
      { kind: 'Service', name: 'demo-app-svc', status: 'applied' },
      { kind: 'Ingress', name: 'demo-ingress', status: 'applied' },
      { kind: 'HorizontalPodAutoscaler', name: 'demo-app-hpa', status: 'applied' },
    ];
    const deployment = {
      commitHash,
      message,
      author,
      timestamp,
      status,
      durationMs: randInt(1200, 4200),
      resources,
    };
    this.deployments.unshift(deployment);
    if (this.deployments.length > 30) this.deployments.pop();
    return deployment;
  }

  /* ----------------------------- Lifecycle ----------------------------- */

  start() {
    if (this.started) return;
    this.started = true;
    this.timer = setInterval(() => this._tick(), TICK_MS);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.started = false;
    this.timer = null;
  }

  subscribe(fn) {
    this.subscribers.add(fn);
    this.start();
    fn(this.snapshot());
    return () => {
      this.subscribers.delete(fn);
      if (this.subscribers.size === 0) this.stop();
    };
  }

  _emit() {
    const snap = this.snapshot();
    this.subscribers.forEach((fn) => fn(snap));
  }

  /* ------------------------------- Tick -------------------------------- */

  _tick() {
    this.tickCount++;
    const now = Date.now();
    const activeChaos = this.experiments.filter((e) => e.status === 'running');
    const chaosLoad = activeChaos.length;

    // Evolve pod metrics
    this.pods.forEach((pod) => {
      const svc = this.services.find((s) => s.name === pod.service);
      const base = svc ? svc.baseCpu : 35;
      let cpuTarget = base + rand(-10, 10);
      let memBase = svc ? svc.baseMem : 50;
      let memTarget = memBase + rand(-8, 8);

      activeChaos.forEach((exp) => {
        if (exp.affectedPods?.includes(pod.name)) {
          if (exp.type === 'cpu-stress') cpuTarget = rand(85, 99);
          if (exp.type === 'memory-stress') memTarget = rand(85, 99);
          if (exp.type === 'network-delay') pod.status = 'Running';
        }
      });

      pod.cpuUsage = clamp(pod.cpuUsage + (cpuTarget - pod.cpuUsage) * 0.4, 3, 99);
      pod.memoryUsage = clamp(pod.memoryUsage + (memTarget - pod.memoryUsage) * 0.4, 8, 99);
      pod.age += TICK_MS / 1000;
    });

    // Aggregate cluster metrics
    const avgCpu = this._avg(this.pods.map((p) => p.cpuUsage));
    const avgMem = this._avg(this.pods.map((p) => p.memoryUsage));

    // Traffic wanders + reacts to chaos
    this.traffic.rps = clamp(this.traffic.rps + rand(-120, 130) + chaosLoad * 40, 400, 3200);
    this.traffic.latencyP95 = clamp(
      this.traffic.latencyP95 + rand(-8, 8) + chaosLoad * 18,
      35,
      900
    );
    this.traffic.errorRate = clamp(
      this.traffic.errorRate + rand(-0.2, 0.2) + chaosLoad * 0.6,
      0,
      18
    );

    // HPA reacts to CPU
    this.hpa.forEach((h) => {
      const svcPods = this.pods.filter((p) => p.service === h.target);
      const cpu = Math.round(this._avg(svcPods.map((p) => p.cpuUsage)) || h.currentCPU);
      h.currentCPU = cpu;
      let desired = h.currentReplicas;
      if (cpu > h.targetCPU + 15 && h.currentReplicas < h.maxReplicas) desired = h.currentReplicas + 1;
      else if (cpu < h.targetCPU - 25 && h.currentReplicas > h.minReplicas) desired = h.currentReplicas - 1;
      h.desiredReplicas = desired;
      if (desired > h.currentReplicas) {
        h.currentReplicas = desired;
        const svc = this.services.find((s) => s.name === h.target);
        if (svc) this.pods.push(this._makePod(svc));
        this._addEvent('Normal', 'SuccessfulRescale', `Scaled ${h.target} up to ${desired} replicas (CPU ${cpu}%)`, `HorizontalPodAutoscaler/${h.name}`);
      } else if (desired < h.currentReplicas) {
        h.currentReplicas = desired;
        const idx = this.pods.findIndex((p) => p.service === h.target);
        if (idx !== -1 && this.pods.filter((p) => p.service === h.target).length > h.minReplicas) {
          this.pods.splice(idx, 1);
        }
        this._addEvent('Normal', 'SuccessfulRescale', `Scaled ${h.target} down to ${desired} replicas (CPU ${cpu}%)`, `HorizontalPodAutoscaler/${h.name}`);
      }
    });

    // Nodes drift gently
    this.nodes.forEach((n) => {
      n.cpuUsage = clamp(n.cpuUsage + rand(-4, 4) + chaosLoad * 3, 10, 96);
      n.memoryUsage = clamp(n.memoryUsage + rand(-3, 3) + chaosLoad * 2, 15, 96);
    });

    // Progress chaos experiments
    this.experiments.forEach((exp) => {
      if (exp.status !== 'running') return;
      const elapsed = (now - new Date(exp.startTime).getTime()) / 1000;
      if (elapsed >= exp.plannedDuration) {
        exp.status = 'completed';
        exp.endTime = new Date().toISOString();
        exp.metrics.timeToRecovery = Math.round(rand(6, 22));
        // recovery event
        (exp.affectedPods || []).forEach((name) => {
          const p = this.pods.find((x) => x.name === name);
          if (p) { p.status = 'Running'; p.ready = true; }
        });
        this._addEvent('Normal', 'Recovered', `Chaos experiment ${exp.type} resolved; system self-healed`, `Experiment/${exp.id.slice(0, 12)}`);
      }
    });

    // Occasional ambient event
    if (this.tickCount % 4 === 0) {
      const tmpl = pick(EVENT_TEMPLATES);
      this._addEvent(tmpl.type, tmpl.reason, tmpl.message, `Pod/${pick(this.pods).name}`);
    }

    // Record history point
    this.metricsHistory.push({
      t: now,
      cpu: Math.round(avgCpu),
      mem: Math.round(avgMem),
      rps: Math.round(this.traffic.rps),
      latency: Math.round(this.traffic.latencyP95),
    });
    if (this.metricsHistory.length > HISTORY_POINTS) this.metricsHistory.shift();

    this._emit();
  }

  _avg(arr) {
    if (!arr.length) return 0;
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  _addEvent(type, reason, message, object) {
    this.events.unshift({
      id: uid('evt'),
      type,
      reason,
      message,
      object,
      timestamp: new Date().toISOString(),
    });
    if (this.events.length > 60) this.events.pop();
  }

  /* ------------------------------ Actions ------------------------------ */

  syncNow() {
    const dep = this._recordDeployment({
      message: pick(COMMIT_MESSAGES),
      author: pick(COMMIT_AUTHORS),
      timestamp: new Date().toISOString(),
      status: 'applied',
    });
    this.currentCommit = dep.commitHash;
    this._addEvent('Normal', 'Synced', `GitOps reconciled commit ${dep.commitHash.slice(0, 7)}`, `Application/lccp`);
    this.drift = { hasDrift: false, count: 0, resources: [] };
    this._emit();
    return dep;
  }

  rollback(commitHash) {
    const target = this.deployments.find((d) => d.commitHash === commitHash);
    if (!target) return null;
    const dep = this._recordDeployment({
      message: `Rollback to ${commitHash.slice(0, 7)}: ${target.message}`,
      author: 'platform-bot',
      timestamp: new Date().toISOString(),
      status: 'applied',
    });
    dep.rollback = true;
    this.currentCommit = dep.commitHash;
    this._addEvent('Warning', 'RolledBack', `Reverted cluster to commit ${commitHash.slice(0, 7)}`, `Application/lccp`);
    this._emit();
    return dep;
  }

  simulateDrift() {
    const victim = pick(this.pods);
    this.drift = {
      hasDrift: true,
      count: 1,
      resources: [
        {
          kind: 'Deployment',
          name: victim.service,
          drift: 'replicas: live=5, git=3 (manual kubectl scale detected)',
        },
      ],
    };
    this._addEvent('Warning', 'OutOfSync', `Drift detected on Deployment/${victim.service} — live state diverged from Git`, `Deployment/${victim.service}`);
    this._emit();
  }

  injectChaos(type, params = {}) {
    const durationByType = {
      'pod-kill': 14,
      'cpu-stress': params.duration || 60,
      'memory-stress': params.duration || 60,
      'network-delay': params.duration || 45,
      'node-drain': 20,
    };
    const count = params.count || 1;
    const targetPods = this.pods.filter((p) => p.service === 'demo-app').slice(0, count);

    const experiment = {
      id: uid('chaos'),
      type,
      status: 'running',
      startTime: new Date().toISOString(),
      endTime: null,
      plannedDuration: durationByType[type] || 30,
      params,
      affectedPods: targetPods.map((p) => p.name),
      affectedResources: [],
      metrics: { timeToFailure: randInt(1, 5), timeToRecovery: null, restartCount: 0, blastRadius: count },
    };

    if (type === 'pod-kill') {
      targetPods.forEach((p) => {
        p.restarts += 1;
        p.status = 'Terminating';
        p.ready = false;
        experiment.affectedResources.push({ kind: 'Pod', name: p.name, namespace: 'default' });
        this._addEvent('Warning', 'Killing', `Pod ${p.name} terminated by chaos experiment`, `Pod/${p.name}`);
        // Schedule replacement
        setTimeout(() => {
          const idx = this.pods.findIndex((x) => x.name === p.name);
          const svc = this.services.find((s) => s.name === p.service);
          if (idx !== -1 && svc) {
            const fresh = this._makePod(svc);
            fresh.restarts = p.restarts;
            this.pods[idx] = fresh;
            this._addEvent('Normal', 'Started', `Replacement pod ${fresh.name} scheduled and ready`, `Pod/${fresh.name}`);
            this._emit();
          }
        }, 4000);
      });
      experiment.metrics.restartCount = count;
    } else if (type === 'node-drain') {
      const node = this.nodes.find((n) => n.role === 'worker');
      if (node) {
        node.status = 'SchedulingDisabled';
        experiment.affectedResources.push({ kind: 'Node', name: node.name });
        this._addEvent('Warning', 'NodeDrain', `Node ${node.name} cordoned; pods rescheduling`, `Node/${node.name}`);
        setTimeout(() => { node.status = 'Ready'; this._emit(); }, durationByType[type] * 1000);
      }
    } else {
      targetPods.forEach((p) =>
        experiment.affectedResources.push({ kind: 'Pod', name: p.name, namespace: 'default' })
      );
      this._addEvent('Warning', type, `Injected ${type.replace('-', ' ')} into ${count} pod(s)`, `Pod/${targetPods[0]?.name || 'demo-app'}`);
    }

    this.experiments.unshift(experiment);
    if (this.experiments.length > 40) this.experiments.pop();
    this._emit();
    return experiment;
  }

  abortChaos(id) {
    const exp = this.experiments.find((e) => e.id === id);
    if (exp && exp.status === 'running') {
      exp.status = 'aborted';
      exp.endTime = new Date().toISOString();
      this._addEvent('Normal', 'Aborted', `Chaos experiment ${exp.type} aborted by operator`, `Experiment/${exp.id.slice(0, 12)}`);
      this._emit();
    }
  }

  /* --------------------------- Derived views --------------------------- */

  getClusterStatus() {
    const total = this.pods.length;
    const running = this.pods.filter((p) => p.status === 'Running').length;
    const readyNodes = this.nodes.filter((n) => n.status === 'Ready').length;
    const activeChaos = this.experiments.filter((e) => e.status === 'running').length;
    const health = running === total && readyNodes === this.nodes.length && activeChaos === 0 ? 'healthy' : activeChaos > 0 || running < total ? 'degraded' : 'healthy';
    return {
      pods: { total, running, failed: total - running },
      nodes: { total: this.nodes.length, ready: readyNodes },
      health,
      activeChaos,
    };
  }

  getDeploymentStatus() {
    return this.services.map((svc) => {
      const pods = this.pods.filter((p) => p.service === svc.name);
      const ready = pods.filter((p) => p.ready).length;
      return {
        name: svc.name,
        namespace: 'default',
        tier: svc.tier,
        image: svc.image,
        replicas: { desired: pods.length, current: pods.length, ready, available: ready },
        upToDate: ready === pods.length,
      };
    });
  }

  getHealthScore() {
    const status = this.getClusterStatus();
    let score = 100;
    score -= (status.pods.failed) * 8;
    score -= status.activeChaos * 12;
    score -= clamp((this.traffic.errorRate - 1) * 4, 0, 30);
    score -= clamp((this.traffic.latencyP95 - 120) / 10, 0, 25);
    if (this.drift.hasDrift) score -= 10;
    return clamp(Math.round(score), 0, 100);
  }

  getCostModel() {
    // Map running resources to an approximate AWS monthly bill, contrasted with $0 local.
    const pods = this.pods.length;
    const nodes = this.nodes.length;
    const ec2 = nodes * 0.0416 * 730; // ~m5.large on-demand
    const alb = 16.43 + this.traffic.rps * 0.0000008 * 730;
    const eks = 0.10 * 730; // control plane
    const cw = 3.5 + pods * 0.30;
    const ebs = nodes * 30 * 0.08;
    const dataXfer = (this.traffic.rps / 1000) * 9 * 2;
    const items = [
      { service: 'EKS Control Plane', monthly: eks, mapped: 'kind / k3s control plane' },
      { service: 'EC2 (worker nodes)', monthly: ec2, mapped: `${nodes} local nodes` },
      { service: 'Application Load Balancer', monthly: alb, mapped: 'Ingress controller' },
      { service: 'CloudWatch', monthly: cw, mapped: 'Metrics + events' },
      { service: 'EBS volumes', monthly: ebs, mapped: 'hostPath / local-pv' },
      { service: 'Data transfer', monthly: dataXfer, mapped: 'cluster networking' },
    ];
    const total = items.reduce((s, i) => s + i.monthly, 0);
    return { items, total, local: 0, savings: total };
  }

  snapshot() {
    return {
      pods: this.pods.map((p) => ({
        name: p.name,
        namespace: p.namespace,
        service: p.service,
        tier: p.tier,
        status: p.status,
        ready: p.ready,
        restarts: p.restarts,
        node: p.node,
        cpuUsage: Math.round(p.cpuUsage),
        memoryUsage: Math.round(p.memoryUsage),
        age: Math.round(p.age),
      })),
      nodes: this.nodes.map((n) => ({ ...n, cpuUsage: Math.round(n.cpuUsage), memoryUsage: Math.round(n.memoryUsage) })),
      hpa: this.hpa.map((h) => ({ ...h })),
      deployments: this.deployments.map((d) => ({ ...d })),
      deploymentStatus: this.getDeploymentStatus(),
      experiments: this.experiments.map((e) => ({ ...e })),
      events: this.events.map((e) => ({ ...e })),
      clusterStatus: this.getClusterStatus(),
      metricsHistory: this.metricsHistory.map((m) => ({ ...m })),
      traffic: { ...this.traffic, errorRate: +this.traffic.errorRate.toFixed(2), latencyP95: Math.round(this.traffic.latencyP95), rps: Math.round(this.traffic.rps) },
      drift: { ...this.drift },
      currentCommit: this.currentCommit,
      healthScore: this.getHealthScore(),
      cost: this.getCostModel(),
      uptimeMs: Date.now() - this.startedAt,
      mode: 'simulation',
    };
  }
}

let instance = null;
export function getControlPlane() {
  if (!instance) instance = new ControlPlane();
  return instance;
}

export default getControlPlane;
