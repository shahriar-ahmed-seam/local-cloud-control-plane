# 🚀 Quick Start Guide

Get LCCP running in 5 minutes!

## Step 1: Setup

**Windows:**
```bash
setup.bat
```

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

## Step 2: Initialize Infrastructure Repo

```bash
cd infra-repo-example
git init
git add .
git commit -m "Initial infrastructure"
cd ..
```

## Step 3: Start Services

### Option A: Docker Compose (Easiest)
```bash
docker-compose up
```

### Option B: Development Mode (4 terminals)

**Terminal 1 - GitOps:**
```bash
cd gitops-engine
npm run dev
```

**Terminal 2 - Chaos:**
```bash
cd chaos-engine
npm run dev
```

**Terminal 3 - Metrics:**
```bash
cd metrics
npm run dev
```

**Terminal 4 - Frontend:**
```bash
cd frontend
npm start
```

## Step 4: Open Dashboard

Navigate to: **http://localhost:3000**

## Step 5: Try It Out!

### Test GitOps
1. Edit `infra-repo-example/infra/app.yaml`
2. Change `replicas: 2` to `replicas: 3`
3. Commit: `git commit -am "Scale to 3"`
4. Watch dashboard update automatically

### Test Chaos
1. Go to "Chaos Lab" tab
2. Click "Kill 1 Pod"
3. Observe recovery in real-time

### View Metrics
1. Go to "Metrics & Health" tab
2. See CPU/Memory usage
3. Check event logs

## Ports

- 🎨 Dashboard: http://localhost:3000
- ⚡ GitOps API: http://localhost:3001
- 💥 Chaos API: http://localhost:3002
- 📊 Metrics API: http://localhost:3003

## Troubleshooting

**Port already in use?**
- Edit `.env` files in each service directory
- Or kill processes using those ports

**Can't connect to Kubernetes?**
- No problem! System runs in demo mode
- Generates realistic simulated data

**Frontend won't build?**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

## Next Steps

- Read full [README.md](README.md)
- Explore API endpoints
- Add your own chaos experiments
- Customize the dashboard

---

**Need help?** Check the README.md for detailed documentation.
