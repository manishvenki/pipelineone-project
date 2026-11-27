# Installation & Local Setup Guide

This guide provides step-by-step instructions for running Pipeline One locally in a development or staging environment.

---

## 1. Prerequisites

Before installing Pipeline One, ensure the following tools are installed on your workstation:

- **Node.js**: v18.0.0 or higher (LTS v20+ recommended)
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher running on `localhost:5432`
- **Git**: v2.30 or higher
- **Docker Engine** *(optional)*: For local container builds and Docker Hub publishing
- **Jenkins Server** *(optional)*: For external CI execution and pipeline orchestration

---

## 2. Repository Cloning

Clone the repository to your local directory:

```bash
git clone https://github.com/manishvenki/pipelineone-project.git
cd pipelineone-project
```

---

## 3. Dependency Installation

Install dependencies across the root workspace, backend server, and frontend client:

```bash
# Option A: One-line install via root helper
npm run install:all

# Option B: Manual component installation
npm install
npm --prefix server install
npm --prefix client install
```

---

## 4. Environment Configuration

Copy the example environment file and configure your credentials:

```bash
cp .env.example .env
```

Ensure your `.env` contains valid connection strings for your local PostgreSQL instance:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Security & Secrets
JWT_SECRET=your_jwt_signing_key_at_least_32_characters_long
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

# PostgreSQL Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pipeline_one
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=pipeline_one
```

---

## 5. Database Schema Initialization

Run the automated database schema migrations:

```bash
npm --prefix server run migrate
```

This will automatically create all 16 relational PostgreSQL tables, cascade constraints, and composite performance indexes:
- `users` & `user_settings`
- `user_credentials` (AES-256-GCM encrypted)
- `projects` & `pipeline_configs`
- `pipeline_executions` & `pipeline_stages`
- `build_logs`, `deployments`, `integrations`, `webhook_deliveries`
- `audit_logs`, `notifications`, `analytics_snapshots`, `docker_build_jobs`, `vercel_deployments`

---

## 6. Running the Application

Pipeline One includes preconfigured orchestration scripts for Windows PowerShell, Windows Command Prompt, and Unix/Linux shells:

### Using the Automated Runner Scripts:
- **Windows PowerShell:**
  ```powershell
  .\run.ps1
  ```
- **Windows Command Prompt:**
  ```cmd
  run.bat
  ```
- **Linux / macOS:**
  ```bash
  chmod +x run.sh
  ./run.sh
  ```

### Using npm directly:
```bash
# Starts both frontend and backend concurrently
npm run dev
```

Once started:
- **Frontend Console:** [http://localhost:5173](http://localhost:5173)
- **Backend API Server:** [http://localhost:5000](http://localhost:5000)
- **API Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 7. Running Automated Tests

Execute the comprehensive 16-suite automated test runner:

```bash
npm run test
```

Expected result:
```
1..59
# tests 59
# pass 59
# fail 0
```
