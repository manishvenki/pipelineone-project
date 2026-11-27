# Pipeline One — REST API Reference

Base URL: `http://localhost:5000/api`

---

## 1. System & Health

### `GET /api/health`
Returns runtime status, database connectivity, environment mode, and configured integration flags.

**Response (200 OK):**
```json
{
  "success": true,
  "status": "operational",
  "service": "Pipeline One DevOps Platform",
  "version": "1.0.0",
  "environment": "production",
  "databases": {
    "postgresql": { "status": "connected", "mode": "postgresql" },
    "mongodb_atlas": { "status": "connected", "configured": true }
  },
  "integrations": {
    "github_oauth_configured": true,
    "pat_supported": true,
    "docker_engine_available": true
  }
}
```

---

## 2. Authentication & User Management

### `POST /api/auth/register`
Registers a new user account. Enforces min. 8 character password.
- **Body**: `{ "name": "string", "email": "string", "password": "string (min 8)" }`

### `POST /api/auth/login`
Authenticates a user and returns a signed JWT token.
- **Body**: `{ "email": "string", "password": "string" }`

### `POST /api/auth/logout`
Terminates the session and clears cookies.

### `GET /api/auth/me`
*(Bearer Token Required)*  
Returns the authenticated user profile, theme preference, and integration statuses.

### `PUT /api/auth/settings`
*(Bearer Token Required)*  
Updates user preferences:
- **Body**: `{ "theme": "arctic", "notifications_enabled": true, "auto_deploy_enabled": false }`

### `GET /api/auth/activity`
*(Bearer Token Required)*  
Returns the immutable audit log for the authenticated user.

---

## 3. Project Management

### `GET /api/projects`
Lists all configured projects for the authenticated user.

### `POST /api/projects/select-repository`
Creates a project connected to an authorized GitHub repository.
- **Body**:
  ```json
  {
    "owner": "username",
    "name": "my-static-site",
    "fullName": "username/my-static-site",
    "defaultBranch": "main",
    "framework": "React + Vite",
    "description": "Marketing website"
  }
  ```

### `POST /api/projects/upload-zip`
Uploads and validates a ZIP archive (max 50MB, Anti-ZipSlip verified).
- **Multipart Form**: `file` (ZIP archive), `name` (string).

### `GET /api/projects/:id`
Retrieves project details, detected framework, build commands, and output directories.

### `DELETE /api/projects/:id`
Deletes a project and cascades deletion to all associated executions and logs.

---

## 4. Platform Integrations

### `GET /api/integrations/status`
Returns connection status and latency for GitHub, Docker Hub, Jenkins, and Vercel.

### `POST /api/integrations/github/pat`
Connects GitHub using a Personal Access Token (`ghp_...`).

### `DELETE /api/integrations/github`
Disconnects GitHub and removes encrypted tokens.

### `POST /api/integrations/dockerhub/connect`
Connects Docker Hub using username and token.

### `POST /api/integrations/jenkins/connect`
Connects Jenkins CI. Validates Server URL against SSRF attacks.

### `POST /api/integrations/vercel/connect`
Connects Vercel using access token.

---

## 5. Pipeline Orchestration & Execution

### `POST /api/pipelines/config`
Saves CI/CD configuration (trigger on push, Docker publishing, build commands).

### `POST /api/pipelines/trigger`
Triggers an automated 10-stage execution run for a project.
- **Body**: `{ "projectId": "uuid", "branch": "main", "commitMessage": "Deploy update" }`

### `GET /api/pipelines/executions`
Returns execution history with filtering by `projectId` and `status`.

### `GET /api/pipelines/executions/:id`
Returns detailed status, duration, and commit information for a specific run.

### `POST /api/pipelines/executions/:id/cancel`
Cancels an active execution in progress.

### `POST /api/pipelines/executions/:id/retry`
Re-runs a failed or cancelled execution.

---

## 6. Real-Time Monitoring & Telemetry

### `GET /api/monitoring/overview`
Returns high-level KPI metrics (total runs, success rate, active pipelines, failures).

### `GET /api/monitoring/active`
Returns real-time list of currently running pipeline executions.

### `GET /api/monitoring/recent`
Returns recent execution runs with duration and live URLs.

### `GET /api/monitoring/pipelines/:id/stages`
Returns all 10 canonical stage statuses, duration, and error details.

### `GET /api/monitoring/pipelines/:id/logs`
Returns chronologically indexed terminal logs with server-side secret redaction.

### `GET /api/monitoring/pipelines/:id/stream`
**Server-Sent Events (SSE)** endpoint streaming live stage transitions and terminal log output directly to the browser.

---

## 7. Analytics & Notifications

### `GET /api/analytics/overview?range=30d`
Returns aggregated deployment metrics: daily trend bar charts, build latency averages, and stage failure distributions.

### `GET /api/notifications`
Returns in-app notification queue.

### `PUT /api/notifications/:id/read`
Marks a notification as read.

### `PUT /api/notifications/read-all`
Marks all user notifications as read.

---

## 8. Webhooks

### `POST /api/webhooks/github`
Ingests GitHub push and ping events with HMAC-SHA256 signature verification and duplicate replay defense guards.
