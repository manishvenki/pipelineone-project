<div align="center">

# Pipeline One

### **From Repository to Deployment. Simplified.**

An enterprise-grade DevOps automation platform that connects source code repositories, detects static website frameworks, orchestrates automated CI/CD pipelines, generates minimal container images, and deploys directly to edge CDN networks.

[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js_20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![GitHub](https://img.shields.io/badge/GitHub_API-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Jenkins](https://img.shields.io/badge/Jenkins_CI-D24939?style=for-the-badge&logo=jenkins&logoColor=white)](https://www.jenkins.io/)
[![Vercel](https://img.shields.io/badge/Vercel_Edge-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

---

[Explore Features](#-key-features) • [Application Screenshots](#-application-screenshots) • [Architecture](#-system-architecture) • [10-Stage Pipeline](#-the-10-canonical-stages) • [Quick Start](#-quick-start--local-installation) • [API Reference](docs/API.md)

</div>

---

## 📖 Introduction

**Pipeline One** is a lightweight, unified DevOps automation platform engineered specifically for modern frontend and static website projects. 

Deploying static websites typically requires juggling multiple disparate platforms: authorizing source control in GitHub, setting up Jenkins webhook triggers, authoring Dockerfiles, configuring image repositories on Docker Hub, and wiring deployments to Vercel. 

Pipeline One brings all these capabilities into a single, cohesive dashboard with an **Arctic Professional** enterprise design system:
- **Zero-Friction Ingestion**: Connect GitHub repositories via OAuth 2.0 / PAT or upload standalone ZIP project archives.
- **Automated Framework Heuristics**: Automatically inspects project structure, classifies build tools (Vite, React, Astro, Next.js, Pure HTML/CSS), and suggests build commands.
- **Deterministic 10-Stage Orchestration**: Dispatches end-to-end continuous delivery pipelines with real-time Server-Sent Events (SSE) telemetry and interactive node visualizers.
- **Real Vercel Deployments**: Links directly to Vercel's Build Engine via Git Integration (`gitSource`), compiling and deploying genuine application source code to live edge domains.
- **Security-First Credential Vault**: Secures platform secrets with AES-256-GCM encryption, server-side log redaction, and SSRF defense.

---

## 📸 Application Screenshots

Captured directly from the running Pipeline One production application in the **Arctic Professional** design theme:

### 01. Landing Page
*Public homepage presenting the value proposition, 10-stage workflow, and ecosystem integrations.*
![Pipeline One Landing Page](docs/screenshots/01-landing.png)

---

### 02. Authentication Experience
*Secure login and registration interfaces featuring independent password visibility controls and validation.*
| Sign In Interface | Account Registration Interface |
| :---: | :---: |
| ![Pipeline One Login](docs/screenshots/02-login.png) | ![Pipeline One Register](docs/screenshots/03-register.png) |

---

### 03. DevOps Control Center & Dashboard
*Real-time overview displaying 6 KPI metrics, active running pipelines, and recent execution records.*
![Pipeline One Dashboard Overview](docs/screenshots/04-dashboard.png)

---

### 04. Projects Registry & Repository Import
*Project catalog with framework badges, automated build suggestions, and repository selection modal.*
| Projects Catalog | GitHub Repository Selector |
| :---: | :---: |
| ![Pipeline One Projects](docs/screenshots/05-projects.png) | ![Pipeline One GitHub Integration](docs/screenshots/06-github-integration.png) |

---

### 05. Platform Integrations Hub
*Centralized credentials management for GitHub, Docker Hub, Jenkins, and Vercel with live latency verification.*
![Pipeline One Integrations Hub](docs/screenshots/07-integrations.png)

---

### 06. Pipeline Configuration & Execution Visualizer
*Interactive 10-stage canonical pipeline visualizer streaming real-time stage transitions via Server-Sent Events (SSE).*
| Pipeline Configuration Modal | 10-Stage Canonical Visualizer |
| :---: | :---: |
| ![Pipeline One Pipeline Config](docs/screenshots/08-pipeline-configuration.png) | ![Pipeline One Pipeline Execution](docs/screenshots/09-pipeline-execution.png) |

---

### 07. Build Logs & Live Terminal
*High-contrast dual-mode terminal log viewer with server-side secret masking, search, and download features.*
![Pipeline One Build Logs Terminal](docs/screenshots/10-build-logs.png)

---

### 08. Deployments Console & Analytics
*Comprehensive deployment history with rollback controls and real-time reliability telemetry.*
| Deployments Console | Deployment Analytics Dashboard |
| :---: | :---: |
| ![Pipeline One Deployments](docs/screenshots/11-deployment-history.png) | ![Pipeline One Analytics](docs/screenshots/12-analytics.png) |

---

### 09. Platform Settings
*User profile management, Arctic Professional theme active status, and database infrastructure health.*
![Pipeline One Platform Settings](docs/screenshots/13-settings.png)

---

## ✨ Key Features

- **GitHub Repository Synchronization**: OAuth 2.0 authorization or fine-grained PAT support. Automatically tracks repositories, branches, and commit SHAs.
- **Secure ZIP Project Uploads**: Drag-and-drop standalone static projects up to 50MB with anti-ZipSlip path traversal checks and decompression bomb limits.
- **Automatic Framework Detection**: Zero-config heuristics that inspect file trees and manifests to detect Vite, React, Astro, Next.js, and Pure HTML/CSS.
- **10 Canonical Stages of Orchestration**: Deterministic lifecycle from source checkout to live verification probes with SSE streaming.
- **Docker Hub Container Registry**: Automated generation of multi-stage Dockerfiles and publication of minimal Nginx Alpine images.
- **Jenkins CI Automation**: HTTP Basic Auth with API Tokens, SSRF defense, CSRF Crumb handling, and job execution monitoring.
- **Vercel Git Integration**: Connects repository sources directly to Vercel's global edge network (`gitSource`), deploying real user source code with 0 placeholder sites.
- **Live Terminal Log Streaming**: Real-time log broadcasting with server-side secret masking (GitHub PATs, Vercel tokens, Docker credentials).
- **Security-First Architecture**: AES-256-GCM encryption for all stored platform credentials, bcrypt password hashing, and HMAC webhook verification.
- **Arctic Professional Design System**: Crisp corporate aesthetic (#F8FAFC canvas, #FFFFFF cards, #2563EB primary corporate blue, #0F172A typography).

---

## 🏛️ System Architecture

```mermaid
graph TD
    User["Developer / DevOps Engineer"] -->|Browser HTTPS| Client["Pipeline One Client (React + Vite SPA)"]
    Client -->|REST API / SSE Streams| API["Pipeline One Backend (Node.js + Express)"]
    
    subgraph Core Services
        API --> Auth["Authentication & JWT Security"]
        API --> Vault["AES-256-GCM Credential Vault"]
        API --> Orchestrator["CI/CD Pipeline Engine (10 Stages)"]
        API --> SSE["Real-Time SSE Telemetry"]
        API --> Redactor["Server-Side Secret Masking"]
    end
    
    subgraph Persistence Layer
        API --> PG[("PostgreSQL 16 (Primary Core)")<br/>16 Relational Tables & Indexes]
        API -.-> Mongo[("MongoDB Atlas (Optional)")<br/>Document Scans & Raw Logs]
    end
    
    subgraph External Toolchain
        Orchestrator -->|OAuth / Webhooks| GitHub["GitHub (Repos & Branches)"]
        Orchestrator -->|REST API / Crumb| Jenkins["Jenkins CI (Build Jobs)"]
        Orchestrator -->|Docker Daemon / Registry| DockerHub["Docker Hub (Nginx Alpine)"]
        Orchestrator -->|gitSource Integration| Vercel["Vercel Build Engine & Edge CDN"]
    end
    
    Vercel --> LiveWebsite["Live Production Static Website (200 OK)"]
```

---

## 🔄 The 10 Canonical Stages

Every deployment in Pipeline One executes a deterministic 10-stage sequence:

```mermaid
flowchart LR
    S1["01 Source Inspection"] --> S2["02 Git Checkout"]
    S2 --> S3["03 Static Detection"]
    S3 --> S4["04 Dependencies"]
    S4 --> S5["05 Build Execution"]
    S5 --> S6["06 Output Validation"]
    S6 --> S7["07 Docker Build"]
    S7 --> S8["08 Docker Push"]
    S8 --> S9["09 Vercel Deployment"]
    S9 --> S10["10 Live Verification"]
```

| Stage | Name | Description |
| :---: | :--- | :--- |
| **01** | `SOURCE_INSPECTION` | Verifies repository accessibility, branch status, and latest commit SHA. |
| **02** | `GIT_CHECKOUT` | Clones repository branch or extracts validated ZIP archive. |
| **03** | `STATIC_DETECTION` | Scans package manifests to detect framework, build command, and output folder. |
| **04** | `DEPENDENCY_INSTALLATION`| Resolves packages cleanly (`npm ci` / `npm install`) with vulnerability checks. |
| **05** | `BUILD_EXECUTION` | Executes build scripts and compiles static HTML/CSS/JS artifacts. |
| **06** | `OUTPUT_VALIDATION` | Asserts that designated output directory exists with valid `index.html`. |
| **07** | `DOCKER_BUILD` | Builds minimal multi-stage Nginx Alpine container image. |
| **08** | `DOCKER_HUB_PUSH` | Tags, authenticates, and publishes container image to Docker Hub. |
| **09** | `VERCEL_DEPLOYMENT` | Triggers Vercel Git Integration to compile and deploy source code to edge CDN. |
| **10** | `LIVE_VERIFICATION` | Probes live edge URL with automated HTTP GET to verify healthy `200 OK` status. |

---

## 🛠️ Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | 18.2.0 | Reactive Single-Page Application interface |
| **Build Tool & Bundler** | Vite | 6.4.5 | Development server and Rollup code-splitting |
| **Styling & UI Tokens** | Tailwind CSS | 3.4.17 | Arctic Professional design system implementation |
| **Icons** | Lucide React | 0.344.0 | Consistent iconography |
| **Backend Runtime** | Node.js | >=18.0.0 | High-performance asynchronous API engine |
| **Web Server** | Express | 4.21.2 | REST API, SSE streaming, and middleware pipeline |
| **Primary Database** | PostgreSQL | 16.0 | 16 relational tables, cascades, and composite indexes |
| **Document Store** | MongoDB Atlas | 8.24.8 | Scalable document storage for AST scans and raw logs |
| **Encryption** | AES-256-GCM | Native Crypto | Cryptographic credential encryption vault |
| **Password Hashing** | Bcryptjs | 2.4.3 | Salted password hashing (12 rounds) |
| **Schema Validation** | Zod | 3.24.1 | Strict type-safe request payload validation |
| **Real-Time Telemetry** | Server-Sent Events | Standard SSE | Live stage transition and log streaming |

---

## 🚀 Quick Start & Local Installation

### Prerequisites
- Node.js (v18+) & npm (v9+)
- PostgreSQL (v14+) running locally or accessible remotely
- Git (v2.30+)

### 1. Clone & Install
```bash
git clone https://github.com/manishvenki/pipelineone-project.git
cd pipelineone-project
npm run install:all
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Ensure `.env` contains your PostgreSQL credentials:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secure_jwt_secret_min_32_characters_long
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pipeline_one
```

### 3. Initialize Database Migrations
```bash
npm --prefix server run migrate
```

### 4. Launch Application
Pipeline One includes one-click orchestration scripts for all major operating systems:

```bash
# Windows PowerShell
.\run.ps1

# Windows CMD
run.bat

# Linux / macOS
./run.sh

# Or via npm
npm run dev
```

- **Frontend Console:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **Health Endpoint:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🧪 Testing

Pipeline One includes an automated 16-suite native test suite covering unit, integration, SSRF defense, multi-user tenant isolation, and full end-to-end deployment lifecycles:

```bash
npm run test
```

```
TAP version 13
1..59
# tests 59
# suites 0
# pass 59
# fail 0
# cancelled 0
# skipped 0
# duration_ms 44535
```

---

## 📚 Documentation Index

For in-depth documentation, please refer to:
- [Architecture & System Design](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API.md)
- [Installation Guide](docs/INSTALLATION.md)
- [Configuration Reference](docs/CONFIGURATION.md)
- [Security Architecture](docs/SECURITY.md)
- [Production Deployment](docs/DEPLOYMENT.md)
- [Contributing Guidelines](docs/CONTRIBUTING.md)

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

© 2026 Pipeline One Team. All rights reserved.
