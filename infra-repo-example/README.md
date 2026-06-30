# Example Infra Repository

This repository contains the declarative infrastructure-as-code for the Local Cloud Control Plane demo.

## Directory Structure

```
infra/
├── app.yaml       # Application deployment
├── service.yaml   # Service definition
├── ingress.yaml   # Ingress (load balancer)
└── hpa.yaml       # Horizontal Pod Autoscaler
```

## GitOps Workflow

1. Make changes to YAML files in the `infra/` directory
2. Commit and push changes
3. GitOps engine will automatically detect and apply changes
4. View deployment status in the LCCP dashboard

## Example Changes

### Scale up the application:
Edit `app.yaml` and change `replicas: 2` to `replicas: 3`

### Adjust autoscaling:
Edit `hpa.yaml` and modify `minReplicas` or `maxReplicas`

### Add new service:
Create a new YAML file in `infra/` directory with your Kubernetes manifest

## Chaos Testing

The system can inject failures via:
- Pod kills
- CPU stress
- Memory pressure
- Network delays
- Node drains

View chaos experiments in the dashboard's Chaos Lab tab.

## Notes

- All changes are tracked via Git commits
- Drift detection alerts when cluster state diverges from Git
- Rollback to any previous commit via the dashboard
