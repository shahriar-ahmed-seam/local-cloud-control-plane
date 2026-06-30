#!/bin/bash

# LCCP Setup Script
# Sets up the Local Cloud Control Plane development environment

set -e

echo "╔════════════════════════════════════════════════╗"
echo "║  Local Cloud Control Plane - Setup Script     ║"
echo "║  GitOps + Chaos + Cloud Simulation            ║"
echo "╚════════════════════════════════════════════════╝"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v kubectl &> /dev/null; then
    echo "⚠️  kubectl not found. Install it to connect to real Kubernetes clusters."
else
    echo "✓ kubectl found"
fi

echo "✓ Node.js found: $(node --version)"
echo "✓ Docker found: $(docker --version)"
echo ""

# Initialize infra repo
echo "📦 Initializing infrastructure repository..."
cd infra-repo-example
if [ ! -d ".git" ]; then
    git init
    git add .
    git commit -m "Initial infrastructure commit"
    echo "✓ Git repository initialized"
else
    echo "✓ Git repository already exists"
fi
cd ..

# Install dependencies
echo ""
echo "📚 Installing dependencies..."
echo "→ GitOps Engine..."
cd gitops-engine && npm install && cd ..
echo "→ Chaos Engine..."
cd chaos-engine && npm install && cd ..
echo "→ Metrics Service..."
cd metrics && npm install && cd ..
echo "→ Frontend..."
cd frontend && npm install && cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 Quick Start:"
echo ""
echo "Option 1 - Run with Docker Compose (Recommended):"
echo "  docker-compose up"
echo ""
echo "Option 2 - Run services individually:"
echo "  Terminal 1: cd gitops-engine && npm run dev"
echo "  Terminal 2: cd chaos-engine && npm run dev"
echo "  Terminal 3: cd metrics && npm run dev"
echo "  Terminal 4: cd frontend && npm start"
echo ""
echo "📊 Access Dashboard:"
echo "  http://localhost:3000"
echo ""
echo "🔗 API Endpoints:"
echo "  GitOps:  http://localhost:3001"
echo "  Chaos:   http://localhost:3002"
echo "  Metrics: http://localhost:3003"
echo ""
echo "📖 Read README.md for detailed documentation"
echo ""
