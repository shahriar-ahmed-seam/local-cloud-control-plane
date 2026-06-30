@echo off
REM LCCP Setup Script for Windows
REM Sets up the Local Cloud Control Plane development environment

echo ╔════════════════════════════════════════════════╗
echo ║  Local Cloud Control Plane - Setup Script     ║
echo ║  GitOps + Chaos + Cloud Simulation            ║
echo ╚════════════════════════════════════════════════╝
echo.

REM Check prerequisites
echo 📋 Checking prerequisites...

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)

where docker >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    exit /b 1
)

where kubectl >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  kubectl not found. Install it to connect to real Kubernetes clusters.
) else (
    echo ✓ kubectl found
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('docker --version') do set DOCKER_VERSION=%%i

echo ✓ Node.js found: %NODE_VERSION%
echo ✓ Docker found: %DOCKER_VERSION%
echo.

REM Initialize infra repo
echo 📦 Initializing infrastructure repository...
cd infra-repo-example
if not exist ".git" (
    git init
    git add .
    git commit -m "Initial infrastructure commit"
    echo ✓ Git repository initialized
) else (
    echo ✓ Git repository already exists
)
cd ..

REM Install dependencies
echo.
echo 📚 Installing dependencies...
echo → GitOps Engine...
cd gitops-engine
call npm install
cd ..

echo → Chaos Engine...
cd chaos-engine
call npm install
cd ..

echo → Metrics Service...
cd metrics
call npm install
cd ..

echo → Frontend...
cd frontend
call npm install
cd ..

echo.
echo ✅ Setup complete!
echo.
echo 🚀 Quick Start:
echo.
echo Option 1 - Run with Docker Compose (Recommended):
echo   docker-compose up
echo.
echo Option 2 - Run services individually:
echo   Terminal 1: cd gitops-engine ^&^& npm run dev
echo   Terminal 2: cd chaos-engine ^&^& npm run dev
echo   Terminal 3: cd metrics ^&^& npm run dev
echo   Terminal 4: cd frontend ^&^& npm start
echo.
echo 📊 Access Dashboard:
echo   http://localhost:3000
echo.
echo 🔗 API Endpoints:
echo   GitOps:  http://localhost:3001
echo   Chaos:   http://localhost:3002
echo   Metrics: http://localhost:3003
echo.
echo 📖 Read README.md for detailed documentation
echo.

pause
