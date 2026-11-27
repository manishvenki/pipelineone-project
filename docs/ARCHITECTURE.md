# Pipeline One — Architecture & System Design

Pipeline One is a streamlined DevOps automation platform designed for static websites. The system follows a decoupled client-server architecture with an Arctic Professional design system, dual-database persistence, and native integrations with GitHub, Docker Hub, Jenkins, and Vercel.

---

## 1. High-Level Architecture Diagram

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

## 2. The 10 Canonical Pipeline Stages

Every deployment in Pipeline One executes a deterministic 10-stage lifecycle with real-time SSE streaming:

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

1. **`SOURCE_INSPECTION`**: Validates project existence, repository access, branch tracking, and commit SHA.
2. **`GIT_CHECKOUT`**: Securely clones the branch or unpacks the validated ZIP project archive.
3. **`STATIC_DETECTION`**: Inspects package manifests, configuration files, and file trees to classify frameworks (Vite, React, Astro, Next.js, Pure HTML/CSS).
4. **`DEPENDENCY_INSTALLATION`**: Executes deterministic package resolution (`npm ci` or `npm install`) with vulnerability and engine checks.
5. **`BUILD_EXECUTION`**: Compiles static production assets using detected or user-configured build commands.
6. **`OUTPUT_VALIDATION`**: Verifies that the designated output directory (`dist/`, `build/`, `.`) contains valid entry points (`index.html`) and asset bundles.
7. **`DOCKER_BUILD`**: Deterministically generates a multi-stage Dockerfile serving compiled assets via an unprivileged Nginx Alpine image.
8. **`DOCKER_HUB_PUSH`**: Tags, authenticates, and publishes the container image to Docker Hub with digest tracking.
9. **`VERCEL_DEPLOYMENT`**: Triggers Vercel Git Integration (`gitSource`), linking repository source commits directly to Vercel's global edge network.
10. **`LIVE_VERIFICATION`**: Performs automated HTTP GET probes against the live edge URL to ensure a healthy `200 OK` status and valid content delivery.

---

## 3. Database Schema Design (16 Relational Tables)

Pipeline One relies on PostgreSQL as its primary relational engine with strict foreign key constraints, cascading deletes, and composite performance indexes:

1. **`users`**: Identity, email, salted bcrypt password hash, timestamps.
2. **`user_settings`**: Preferred theme (`'arctic'`), email notification flags, in-app notification flags.
3. **`user_credentials`**: Encrypted external tokens (GitHub, Docker Hub, Jenkins, Vercel) using AES-256-GCM.
4. **`projects`**: Project metadata, source type (`github` vs `zip`), detected framework, build commands, output directories.
5. **`pipeline_configs`**: Per-project triggers (auto-deploy on push, Docker publishing flags, Jenkins jobs).
6. **`pipeline_executions`**: Master execution log with execution numbers, git branches, commit SHAs, status, duration.
7. **`pipeline_stages`**: Individual stage execution records, start/end timestamps, duration, error messages.
8. **`build_logs`**: Chronological build output lines with server-side secret redaction and log levels.
9. **`deployments`**: Live deployment records, target providers, URLs, rollback markers.
10. **`integrations`**: Platform connection statuses, provider account usernames, response latencies.
11. **`webhook_deliveries`**: Ingested webhook delivery IDs, HMAC signature verification records, replay defense guards.
12. **`audit_logs`**: Immutable security audit trail of all administrative actions.
13. **`notifications`**: User-facing notification queue with read/unread statuses.
14. **`analytics_snapshots`**: Aggregated daily deployment metrics, success rates, average build durations.
15. **`docker_build_jobs`**: Standalone Docker containerization requests and registry push digests.
16. **`vercel_deployments`**: Vercel-specific deployment IDs, edge domain mappings, verification states.

---

## 4. Security & Isolation Architecture

- **Multi-User Isolation**: Every database query scopes access strictly by `user_id`. Tenant data is completely isolated.
- **AES-256-GCM Encryption**: Platform credentials (PATs, API keys) are encrypted before writing to PostgreSQL and decrypted only in ephemeral backend memory.
- **HMAC-SHA256 Webhooks**: Incoming GitHub webhooks are verified using cryptographic HMAC signatures. Duplicate delivery IDs are rejected via database-enforced idempotency.
- **Server-Side Secret Redaction**: All streamed logs and terminal outputs pass through a regex redaction pipeline that masks GitHub PATs, Vercel tokens, Docker credentials, and Jenkins passwords before reaching the client or database.
- **SSRF Defense**: External server URLs (such as Jenkins) are validated to ensure they do not target private, local, or loopback IP ranges (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, `169.254.169.254`).
- **Zip-Slip Mitigation**: Uploaded archives are sanitized to reject relative path traversal (`../`) and decompression bomb limits (150MB cap, 3,000 files maximum).
