# Configuration & Environment Reference

This document details all configuration options, environment variables, and third-party platform integration credentials required by Pipeline One.

---

## 1. Environment Variables Overview

Environment variables are defined in the root `.env` file and loaded by the backend API process.

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port on which the Express API server listens |
| `NODE_ENV` | Yes | `development` | Environment mode (`development`, `production`, `test`) |
| `CLIENT_URL` | Yes | `http://localhost:5173` | Allowed CORS origin for frontend requests |
| `JWT_SECRET` | Yes | — | Cryptographic secret for signing JSON Web Tokens (min 32 chars) |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiry duration |
| `ENCRYPTION_KEY` | Yes | — | 32-byte (64 hex characters) key for AES-256-GCM credential encryption |
| `DATABASE_URL` | Yes | — | Full PostgreSQL connection string |
| `PGHOST` | No | `localhost` | PostgreSQL host |
| `PGPORT` | No | `5432` | PostgreSQL port |
| `PGUSER` | No | `postgres` | PostgreSQL username |
| `PGPASSWORD` | No | `postgres` | PostgreSQL password |
| `PGDATABASE` | No | `pipeline_one` | PostgreSQL database name |
| `MONGODB_URI` | No | — | Optional secondary MongoDB Atlas URI for flexible AST caching |
| `GITHUB_CLIENT_ID` | Optional | — | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | Optional | — | GitHub OAuth App Client Secret |
| `GITHUB_CALLBACK_URL` | Optional | `.../callback` | OAuth redirect URI registered in GitHub developer settings |
| `MAX_UPLOAD_SIZE_MB` | No | `50` | Maximum allowed ZIP archive size in megabytes |

---

## 2. Platform Integrations Configuration

Pipeline One supports four key external DevOps platforms. All integration credentials can be configured directly in the web UI under **Dashboard → Integrations**:

### A. GitHub Integration
- **OAuth Mode:** Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `.env` to enable one-click OAuth login.
- **Personal Access Token (PAT) Mode:** Users can supply classic (`ghp_...`) or fine-grained GitHub PATs directly through the UI. Scopes required: `repo`, `read:user`, `admin:repo_hook` (for automated webhook registration).
- **Security:** Tokens are encrypted in PostgreSQL using AES-256-GCM with initialization vectors and auth tags.

### B. Docker Hub Integration
- **Required Details:** Docker Hub Username and Personal Access Token.
- **Purpose:** Enables automated generation of minimal Nginx Alpine containers, image tag generation, and container publishing.

### C. Jenkins CI Integration
- **Required Details:** Jenkins Server URL, Jenkins Username, and API Token.
- **SSRF Defense:** Pipeline One strictly verifies that the Jenkins Server URL resolves to a public or explicitly authorized network address. Private loopback IPs (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`) are blocked by default.

### D. Vercel Integration
- **Required Details:** Vercel Personal Access Token.
- **Architecture:** Connects GitHub repository sources directly to Vercel's Build Engine (`gitSource`). Vercel compiles the real application source code and deploys to global edge CDN domains without placeholder HTML.
