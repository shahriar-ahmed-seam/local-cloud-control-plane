<div align="center">

<img src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80" alt="LCCP — Local Cloud Control Plane" width="100%" style="border-radius:16px" />

# Local Cloud Control Plane

### GitOps · Chaos Engineering · Cloud Simulation — collapsed into one control plane.

A production-grade command center that unifies **continuous GitOps delivery**, **chaos engineering**, and **AWS-style cloud simulation** on Kubernetes — running entirely on your machine, at **zero cloud cost**.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Launch_Console-6366f1?style=for-the-badge&logo=vercel&logoColor=white)](https://lccp-control-plane.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-06b6d4?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-18-22d3ee?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-ready-326ce5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://kubernetes.io)

</div>

---

## ✨ Overview

Most teams stitch together **ArgoCD** (GitOps), **Chaos Mesh** (resilience), and a **cloud dashboard** (observability) as three separate tools. **LCCP** collapses all three into a single, elegant, real-time control plane you can run locally — no cloud account, no SDKs, no bill.

The web console is **fully interactive on its own**: it ships with a built-in real-time simulation engine, so you can explore every feature instantly in the browser. Point it at the included Node.js backend services (or a real cluster) for live operation.

> **Simulate. Break. Observe. Recover.**

---

## 🚀 Key Features

| | Feature | What it does |
|---|---|---|
| ⟳ | **GitOps Engine** | Git is the source of truth. Continuous reconciliation, drift detection, full deployment timeline, and one-click rollback. |
| ⚡ | **Chaos Lab** | Pod kill, CPU/memory pressure, network latency, node drain. Every experiment is reversible and reports blast radius + time-to-recovery. |
| ⬡ | **Live Architecture** | Real-time topology graph of ingress → workloads → autoscalers, with the AWS-equivalent layer for every primitive. |
| ◈ | **Metrics & Health** | Streaming telemetry, per-pod CPU/memory, traffic & latency charts, and a live Kubernetes event stream. |
| ◎ | **SLO Health Score** | A composite score across availability, latency, error rate, and drift — at a glance. |
| 💲 | **Cloud Cost Insights** | Models the equivalent AWS monthly bill from live resource usage and shows your savings running local. |
| ⌘ | **Command Palette** | `⌘K` / `Ctrl+K` to navigate and run actions instantly. |
| 🎨 | **Themes** | Polished dark & light modes with switchable accent palettes. |

---

## ☁️ Cloud Simulation Mapping

LCCP demonstrates real cloud architecture using native Kubernetes primitives:

| AWS Service | Kubernetes Primitive | Status |
|---|---|---|
| EKS / Control Plane | kind / k3s API server | ✅ Simulated |
| EC2 Instances | Pods / Deployments | ✅ Simulated |
| Application Load Balancer | Ingress + Controller | ✅ Simulated |
| Auto Scaling Groups | HorizontalPodAutoscaler | ✅ Simulated |
| CloudWatch | Metrics Server + Events | ✅ Simulated |
| IAM Roles | ServiceAccount + RBAC | ⚡ Lite |
| EBS Volumes | PersistentVolume (local) | ⚡ Lite |

---

## 🏗️ Architecture

```
                ┌──────────────┐
                │   Git Repo   │  Source of truth
                └──────┬───────┘
                       │ poll / reconcile
                       ▼
   ┌──────────────────────────────────────────────┐
   │              LCCP Control Plane               │
   │  ┌───────────┐ ┌───────────┐ ┌─────────────┐  │
   │  │  GitOps   │ │   Chaos   │ │   Metrics   │  │
   │  │  Engine   │ │  Engine   │ │  Collector  │  │
   │  │  :3001    │ │  :3002    │ │   :3003     │  │
   │  └─────┬─────┘ └─────┬─────┘ └──────┬──────┘  │
   └────────┼─────────────┼──────────────┼─────────┘
            ▼             ▼              ▼
        ┌──────────────────────────────────┐
        │     Kubernetes (kind / k3s)       │
        │  Pods · Deployments · Ingress     │
        │  HPA · Services · Events          │
        └──────────────────────────────────┘
                       ▲
                       │ real-time
              ┌────────┴─────────┐
              │  React Console   │  ← deployed on Vercel
              │ (simulation mode │
              │  when standalone)│
              └──────────────────┘
```

---

## 🧰 Tech Stack

- **Frontend:** React 18, React Router, Recharts, a custom design system (glassmorphism, CSS variables, dark/light theming) — no UI framework.
- **Backends:** Node.js + Express (GitOps, Chaos, Metrics microservices).
- **Kubernetes:** `@kubernetes/client-node`, `simple-git`, `js-yaml`.
- **Delivery:** Docker Compose for local, Vercel for the static console.

---

## ⚡ Quick Start

### Option A — Web console only (instant)

```bash
cd frontend
npm install
npm start          # opens http://localhost:3000
```

The console runs in **simulation mode** out of the box — fully interactive, no backend required.

### Option B — Full stack with Docker

```bash
docker-compose up
```

| Service | URL |
|---|---|
| 🎨 Console | http://localhost:3000 |
| ⟳ GitOps API | http://localhost:3001 |
| ⚡ Chaos API | http://localhost:3002 |
| ◈ Metrics API | http://localhost:3003 |

### Option C — Automated setup

```bash
# Windows
setup.bat
# Linux / macOS
chmod +x setup.sh && ./setup.sh
```

---

## ☁️ Deploy to Vercel

The console is a static SPA and deploys to Vercel with zero config (a `vercel.json` is included for SPA routing).

> 🌐 **Live:** https://lccp-control-plane.vercel.app

```bash
vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard — every push auto-deploys.

**Environment variables (optional):**

```env
# Force the standalone simulation engine (default for Vercel)
REACT_APP_USE_MOCKS=true

# Unsplash imagery refresh (build-time only — never exposed to the browser)
UNSPLASH_ACCESS_KEY=<your access key>
```

---

## 🎮 Try These

1. **GitOps Timeline →** hit **Sync Now**, then **Rollback** an older commit.
2. **GitOps →** click **Simulate Drift** and watch the resync flow.
3. **Chaos Lab →** **Kill a Pod** and watch it self-heal with a measured recovery time.
4. **Chaos →** apply **CPU Stress** and watch the **HPA scale out** in Architecture.
5. **Cost Insights →** see the equivalent AWS bill vs. your `$0` local spend.
6. Press **`⌘K`** anywhere to open the command palette.

---

## 📁 Project Structure

```
local-cloud-control-plane/
├── frontend/                 # React console (Vercel-deployable)
│   ├── src/
│   │   ├── lib/              # simulation engine, hooks, images, formatters
│   │   ├── context/          # theme + toast providers
│   │   ├── components/
│   │   │   ├── landing/      # cinematic marketing page
│   │   │   ├── dashboard/    # shell, sidebar, command palette
│   │   │   ├── views/        # Overview, GitOps, Architecture, Chaos, Metrics, Cost
│   │   │   └── ui/           # design-system primitives
│   │   └── App.js
│   └── scripts/fetch-images.js
├── gitops-engine/            # GitOps reconciliation service
├── chaos-engine/             # Failure injection service
├── metrics/                  # Metrics collection service
├── infra-repo-example/       # Example GitOps manifests
├── docker-compose.yml
└── vercel.json
```

---

## 🔐 Security Notes

The bundled backend services are intended for **local development and demos**. Before any real-world exposure, add authentication/authorization, TLS, input validation, and rate limiting. The web console talks only to your own services (or runs fully client-side in simulation mode) and never transmits data to third parties.

---

## 🤝 Contributing

Issues and pull requests are welcome. Fork it, add a chaos experiment, a cloud mapping, or a new dashboard view, and open a PR.

---

## 📝 License

[MIT](LICENSE) © Shahriar Ahmed

<div align="center">

Imagery courtesy of [Unsplash](https://unsplash.com). Built with React.

**Simulate · Break · Observe · Recover**

</div>
