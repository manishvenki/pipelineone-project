# Pipeline One 🚀
### Modern DevOps Automation Platform for Static Website Projects

> **"From Repository to Deployment. Simplified."**

Pipeline One is a lightweight DevOps automation platform designed primarily for static website projects. It bridges the gap between source code repositories (GitHub, local archives) and cloud deployment pipelines through intelligent static project heuristics, AES-256-GCM encrypted credential vaults, programmatic Jenkins Declarative Pipeline orchestration, multi-stage Docker containerization, native Vercel Git edge delivery, and real-time Server-Sent Events (SSE) telemetry.

---

## 📌 Development Status: Complete (All 5 Phases Production-Ready)

- [x] **Phase 1: Foundation, Application Architecture & GitHub Integration** *(Completed & Verified)*
- [x] **Phase 2: Real Platform Integrations (Docker Hub, Jenkins, Vercel) & Containerization Engine** *(Completed & Verified)*
- [x] **Phase 3: Automated CI/CD Pipeline Orchestration Engine** *(Completed & Verified)*
- [x] **Phase 4: Real-Time Pipeline Visualization, Monitoring & Deployment Analytics** *(Completed & Verified)*
- [x] **Phase 5: Production Hardening, Multi-Target Routing & Enterprise Release** *(Completed & Verified)*
- [x] **Design Standard: Arctic Professional Design System** *(Standardized across all pages & modals)*
- [x] **Vercel Deployment: Direct Git Integration Architecture** *(Zero placeholder fallbacks; authentic source builds)*

---

## 1. Overview
Pipeline One eliminates manual deployment complexity for frontend engineers and small DevOps teams. By analyzing static web repositories, Pipeline One automatically generates declarative CI/CD pipelines, provisions multi-stage Docker container environments, verifies build artifacts, and coordinates real-time deployments to modern edge platforms without requiring engineers to manually author Jenkinsfiles or configure webhooks from scratch.

## 2. Problem Statement
Deploying static web applications often presents fragmented hurdles:
1. **Toolchain Disconnection:** Developers switch between GitHub, Jenkins, Docker Hub, and Vercel consoles just to observe a single commit's deployment.
2. **Boilerplate Fatigue:** Writing repetitive Jenkinsfiles, Dockerfiles, and Nginx configurations for every single static project.
3. **Secret Exposure Risk:** Pipeline logs frequently leak Personal Access Tokens, API keys, and deployment passwords.
4. **Visibility Gaps:** Lack of real-time build streaming and granular stage timing makes pinpointing deployment failures tedious.
5. **Placeholder Deployment Regressions:** Many CI orchestrators report deployment success without actually deploying genuine user source code.

Pipeline One solves this by acting as a single, secure control plane that unifies source code, containerization, CI execution, and authentic edge hosting into an observable 10-stage visual workflow.

## 3. Official Design System: Arctic Professional
Pipeline One adopts the **Arctic Professional** enterprise design system across every layout, page, table, and modal:
- **Primary Background:** `#F8FAFC` (`bg-slate-50`)
- **Main Surfaces & Cards:** `#FFFFFF` (`bg-white`)
- **Secondary Surfaces:** `#F1F5F9` (`bg-slate-100`)
- **Borders & Dividers:** `#E2E8F0` (`border-slate-200`)
- **Primary Corporate Blue:** `#2563EB` (`bg-blue-600`, hover `#1D4ED8`)
- **Primary Text:** `#0F172A` (`text-slate-900`)
- **Secondary Text:** `#64748B` (`text-slate-500` / `text-slate-600`)
- **Status Accents:** Success `#16A34A` (Emerald), Warning `#D97706` (Amber), Error `#DC2626` (Red).

## 4. Key Platform Features
- 🐙 **GitHub Integration & Repository Explorer:** Full OAuth 2.0 flow with signed HMAC states, personal access token connection, live repository browsing, branch selection, and directory inspection.
- 📦 **Direct ZIP Archive Upload:** Drag-and-drop static project archive upload with strict Zip-Slip path traversal defense.
- 🔍 **Static Project Heuristics Engine:** Automatic framework detection for Pure HTML/CSS/JS, Vite + React, Astro, and Create React App with automatic build command and output directory inference.
- 🐳 **Docker Hub & Multi-Stage Container Engine:** Generates production-ready `nginx:alpine-slim` containers (reducing image size from >600MB to ~25MB) with automated Docker Hub registry pushing.
- 🏗️ **Jenkins Pipeline Automation:** Programmatic Declarative Jenkinsfile generation, CSRF crumb tracking, queue item allocation, and console streaming.
- ▲ **Vercel Git Integration Deployment:** Automatically links GitHub repositories to Vercel projects and triggers native Vercel build engines from the genuine repository source (`gitSource`). Fallback uploads verified static workspace assets directly (zero placeholder HTML).
- 🎨 **10-Stage Pipeline Visualizer:** Interactive connected node visualizer (`github_source` → `jenkins_queue` → `source_checkout` → `dependencies` → `build` → `validation` → `docker_build` → `docker_publish` → `vercel_deploy` → `verification`) with live duration tooltips and stage filter clicks.
- 🔒 **Server-Side Secret Redaction:** Strict regex masking prevents GitHub PATs, Vercel tokens, JWTs, Bearer headers, passwords, and Jenkins tokens from ever being persisted or broadcasted over SSE.
- 💻 **Live Terminal Console:** Developer log console with timestamps, stage tags, search filter, log level toggles (`INFO`, `WARN`, `ERROR`, `SUCCESS`), pause/resume streaming, auto-scroll lock, copy to clipboard, and `.txt` file export.
- 📊 **Deployment Analytics & Telemetry:** Stacked daily frequency charts, SVG reliability gauges, build latency benchmarks (fastest, average, slowest), and project volume breakdowns.
- 🔔 **In-App Notification Center:** Navbar bell with unread badge counter, stage event alerts (start, build pass/fail, docker publish, vercel live, cancel), and direct navigation to pipeline executions.
- 🛡️ **Multi-Tenant Authorization Isolation:** Complete data and execution isolation between users verified across all 16 database entities.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18 (Code-split with `React.lazy`), Vite 6, Tailwind CSS (Arctic Professional), React Router v6, Lucide React |
| **Backend** | Node.js (v20+), Express.js, REST APIs, Server-Sent Events (SSE) |
| **Databases** | PostgreSQL (Primary Relational with 16 tables), MongoDB Atlas (Secondary Diagnostics) |
| **Containerization** | Docker Engine CLI, Multi-stage Nginx Alpine & Node Alpine images |
| **Security** | AES-256-GCM Vault, SSRF DNS Validator, Bcrypt, JWT, Helmet, Express Rate Limit |
| **Reverse Proxy** | Nginx Alpine (SPA rewrite, Gzip compression, SSE proxying) |
| **Testing** | Node.js Native Test Runner (`node --test`), 16 Test Suites, 59 Passing Tests |

## 6. System Architecture
```
                                  PIPELINE ONE
                          SYSTEM ARCHITECTURE OVERVIEW

+-----------------------------------------------------------------------------------+
|                              Client Web Application                                |
|    (React 18, Vite, Tailwind CSS, Lucide Icons, EventSource Real-Time Client)     |
+-----------------------------------------------------------------------------------+
           |                                                      ^
    HTTPS REST APIs                                        SSE Stream (/stream)
           |                                                      |
           v                                                      |
+-----------------------------------------------------------------------------------+
|                         Pipeline One Node.js / Express                             |
|  - Auth & JWT Service (Bcrypt, Cookie Session, HttpOnly)                          |
|  - AES-256-GCM Credential Vault (GitHub, Docker Hub, Jenkins, Vercel)            |
|  - Static Project Heuristics Engine (HTML/CSS, React+Vite, Astro, CRA)            |
|  - Zip-Slip Protected Extraction Engine (Adm-Zip)                                 |
|  - Pipeline Orchestrator & State Machine (10 Canonical Stages)                    |
|  - Jenkins Job & Declarative Jenkinsfile Generator                                |
|  - Docker Engine Subprocess Controller & Multi-Stage Generator                    |
|  - Vercel Deployment Client (Git Integration & SHA-1 hashing upload fallback)     |
|  - Server-Side Secret Redaction (Regex Masking)                                    |
|  - In-App Notification Center & Analytics Telemetry Engine                         |
+-----------------------------------------------------------------------------------+
       |                    |                    |                   |
       v                    v                    v                   v
+--------------+    +----------------+   +---------------+   +------------------+
|  PostgreSQL  |    | MongoDB Atlas  |   |    Jenkins    |   |   Docker Engine  |
|  16 Tables   |    | (Diagnostics)  |   | Orchestration |   |    & Registry    |
+--------------+    +----------------+   +---------------+   +------------------+
                                                                      |
                                                                      v
                                                              +------------------+
                                                              |   Vercel Edge    |
                                                              |    Deployment    |
                                                              +------------------+
```

## 7. CI/CD Workflow (10 Canonical Stages)
Each deployment execution progresses through 10 ordered milestones:
1. `github_source`: GitHub webhook payload parsed or manual run dispatched.
2. `jenkins_queue`: Jenkins build job queued and node worker allocated.
3. `source_checkout`: Git repository cloned and target commit SHA checked out.
4. `installing_dependencies`: Package resolution (`npm ci` / `yarn install`).
5. `build`: Static framework compilation (`npm run build`).
6. `static_output_validation`: Artifact check verifying non-empty output folder and `index.html`.
7. `docker_build` *(optional)*: Multi-stage Nginx container image built.
8. `docker_hub_publish` *(optional)*: Container image tagged and pushed to Docker Hub.
9. `vercel_deployment`: Vercel Git integration build triggered (or verified static assets uploaded).
10. `deployment_verification`: Live site HTTP status 200 health check and content verification probe.

## 8. Database Design (16 Relational Tables)
PostgreSQL relational schema with full foreign-key constraints, cascading deletes, and optimized B-tree composite indexes:
- `users`: User identity and bcrypt password hashes.
- `connected_integrations`: Encrypted credential vault (`access_token_enc`, `refresh_token_enc`).
- `projects`: Static site metadata, source type, detected framework, output dir.
- `project_repositories`: GitHub repository details, default/selected branch.
- `user_settings`: User preferences and theme selections (`theme` default: `'arctic'`).
- `activity_records`: Audit log of user actions.
- `docker_builds`: Container build records, tags, status, log paths.
- `docker_images`: Published container image tags, digests.
- `pipeline_configurations`: Build commands, output dir, per-project webhook secrets.
- `pipeline_executions`: Run history, commit SHAs, status, live URLs.
- `pipeline_events`: Line-by-line build logs and event records.
- `github_webhook_events`: Idempotency tracking (`delivery_id`) and duplicate rejection.
- `integration_verification_events`: Connectivity verification audit log.
- `platform_connection_metadata`: External provider API limits and metadata.
- `pipeline_stage_events`: Granular 10-stage execution telemetry with millisecond durations.
- `notifications`: In-app notification center records with read state and deep links.

## 9. Security Architecture
- **Multi-Tenant Isolation:** Complete cross-user access protection. All queries enforce `WHERE user_id = $1`.
- **AES-256-GCM Vault:** All integration credentials encrypted at rest with 16-byte random IVs and authentication tags.
- **SSRF Validator (`ssrfValidator.js`):** Asynchronous DNS resolution blocking private subnets (`10.x`, `172.16.x`, `192.168.x`), loopback, and cloud metadata (`169.254.169.254`).
- **Zip-Slip Defense (`zipService.js`):** Canonical path validation preventing malicious path traversal sequences in uploaded archives.
- **Webhook Security (`webhookService.js`):** Constant-time HMAC-SHA256 signature verification (`crypto.timingSafeEqual`) and delivery ID idempotency deduplication.
- **Server-Side Secret Redaction (`logStreamingService.js`):** Regex masking sanitizing all logs before persistence or streaming.
- **HTTP Security Headers:** Helmet CSP, X-Frame-Options, X-Content-Type-Options: nosniff.

## 10. Installation & Run
```bash
# Clone the repository
git clone https://github.com/manishvenki/pipelineone-project.git
cd pipelineone-project

# Install dependencies
npm install
npm --prefix server install
npm --prefix client install

# Start both backend and frontend concurrently
npm run dev

# Or start services individually:
npm --prefix server run dev   # Backend on http://localhost:5000
npm --prefix client run dev   # Frontend on http://localhost:5173
```

## 11. Testing & Quality Gates
Execute the comprehensive automated test suite (59 tests across 16 suites):
```bash
npm --prefix server test
```
Build the frontend for production with code-splitting:
```bash
npm --prefix client run build
```

---

## 📄 License
This project is licensed under the MIT License.
