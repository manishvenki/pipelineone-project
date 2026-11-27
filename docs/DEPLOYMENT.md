# Production Deployment Architecture

This document describes how to deploy the Pipeline One platform into production environments.

---

## 1. Architecture Overview

Pipeline One is composed of:
1. **Frontend Client**: React single-page application compiled into static HTML/CSS/JS assets using Vite and served via an edge CDN or reverse proxy (Nginx, Cloudflare, AWS CloudFront).
2. **Backend Server**: Node.js/Express API service handling authentication, webhook ingestion, SSE real-time log streaming, and platform orchestration.
3. **Database Layer**: Managed PostgreSQL (Amazon RDS, Supabase, Neon) for all relational data and credential vaults.
4. **Target Static Deployments**: Deployed directly to Vercel's global edge network and Docker Hub registries.

---

## 2. Containerized Deployment (Docker)

Pipeline One includes production Docker configuration for containerized runtime:

### Build Backend Container:
```bash
docker build -t pipelineone/server:latest -f server/Dockerfile server/
```

### Run with Docker Compose:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: pipeline_one
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secure_production_password
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  server:
    image: pipelineone/server:latest
    environment:
      NODE_ENV: production
      PORT: 5000
      CLIENT_URL: https://app.pipelineone.io
      DATABASE_URL: postgresql://postgres:secure_production_password@postgres:5432/pipeline_one
      JWT_SECRET: ${PROD_JWT_SECRET}
      ENCRYPTION_KEY: ${PROD_ENCRYPTION_KEY}
    ports:
      - "5000:5000"
    depends_on:
      - postgres

volumes:
  pgdata:
```

---

## 3. Production Environment Checklist

Before making Pipeline One publicly accessible, verify:
- [ ] `NODE_ENV=production` is set on the backend.
- [ ] `JWT_SECRET` is generated with high entropy (min 32 bytes).
- [ ] `ENCRYPTION_KEY` is a distinct 32-byte hexadecimal string.
- [ ] HTTPS / TLS termination is active on reverse proxies.
- [ ] PostgreSQL connection uses SSL (`sslmode=require`).
- [ ] CORS is restricted strictly to the authorized `CLIENT_URL`.
- [ ] Reverse proxy sets `X-Forwarded-For` and `X-Forwarded-Proto` for Express rate limiting.
