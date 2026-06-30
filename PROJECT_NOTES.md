# Local Cloud Control Plane (LCCP)
# Main project documentation

## Project Overview
GitOps + Chaos Engineering + Cloud Simulation on Kubernetes

## Created Components

### Backend Services (Node.js)
1. GitOps Engine (Port 3001)
   - Git polling and reconciliation
   - Kubernetes manifest application
   - Drift detection
   - Rollback functionality

2. Chaos Engine (Port 3002)
   - Failure injection (pod kill, CPU stress, memory, network, node drain)
   - Experiment tracking
   - Recovery metrics

3. Metrics Service (Port 3003)
   - Kubernetes metrics collection
   - Pod/Node monitoring
   - Event aggregation
   - Cluster health status

### Frontend (React)
- Cyberpunk-styled dashboard
- 4 main views: GitOps Timeline, Architecture, Chaos Lab, Metrics
- Real-time data visualization
- Charts with Recharts library

### Infrastructure
- Example Kubernetes manifests (Deployment, Service, Ingress, HPA)
- Docker Compose orchestration
- Individual Dockerfiles for each service
- Setup scripts (Windows + Unix)

### Documentation
- Comprehensive README.md
- Quick Start Guide
- API documentation
- Usage examples

## Technology Stack
- Backend: Node.js, Express
- Frontend: React, Recharts
- Containerization: Docker, Docker Compose
- Kubernetes: @kubernetes/client-node
- GitOps: simple-git
- Styling: Custom CSS (Cyberpunk theme)

## Key Features
✅ GitOps reconciliation loop
✅ Chaos engineering experiments
✅ Cloud service simulation (AWS → K8s mapping)
✅ Real-time metrics and monitoring
✅ Drift detection
✅ One-click rollback
✅ Live dashboard visualization
✅ Demo mode (works without real K8s cluster)

## Project Structure
```
local-cloud-control-plane/
├── gitops-engine/       # GitOps reconciliation
├── chaos-engine/        # Chaos experiments
├── metrics/             # Metrics collection
├── frontend/            # React dashboard
├── infra-repo-example/  # Example K8s manifests
├── docker-compose.yml   # Orchestration
├── setup.sh/bat         # Setup scripts
├── README.md            # Full documentation
├── QUICKSTART.md        # Quick start guide
└── LICENSE              # MIT License
```

## Running the Project

### Quick Start:
```bash
# Windows
setup.bat

# Linux/Mac
chmod +x setup.sh
./setup.sh
```

### With Docker:
```bash
docker-compose up
```

### Development Mode:
Run each service in separate terminal:
```bash
cd gitops-engine && npm run dev
cd chaos-engine && npm run dev
cd metrics && npm run dev
cd frontend && npm start
```

### Access:
- Dashboard: http://localhost:3000
- GitOps API: http://localhost:3001
- Chaos API: http://localhost:3002
- Metrics API: http://localhost:3003

## Demo Mode
The system works in demo mode when Kubernetes is not available:
- Generates realistic simulated data
- Perfect for development/presentation
- No K8s cluster required

## DevOps Concepts Demonstrated
- GitOps workflows
- Chaos engineering
- Self-healing systems
- Infrastructure as Code
- Observability
- Cloud abstraction
- Continuous reconciliation
- Drift detection

## Educational Value
Perfect for:
- DevOps portfolios
- Learning Kubernetes patterns
- Understanding GitOps
- Practicing chaos engineering
- System design interviews

---
Built as a complete, professional DevOps system demonstrating systems thinking
and engineering maturity beyond basic tutorials.
