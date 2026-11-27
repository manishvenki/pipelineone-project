# Pipeline One — Security Architecture & Guidelines

Pipeline One is architected with defense-in-depth security principles across all layers of its application stack.

---

## 1. Cryptographic Token Vault (AES-256-GCM)
- **Algorithm**: AES-256-GCM authenticated encryption with associated data.
- **Key Derivation**: 256-bit hexadecimal key loaded from `ENCRYPTION_KEY`.
- **IV & Auth Tag**: 16-byte cryptographically random IV generated per encryption; 16-byte authentication tag guarantees ciphertext integrity against tampering.
- **Format**: `iv_hex:auth_tag_hex:ciphertext_hex` stored in `user_credentials`. Decryption is performed strictly in ephemeral backend memory; unencrypted provider tokens are never transmitted to the browser.

---

## 2. Server-Side Secret Redaction
- All log lines, terminal outputs, build errors, and webhook payloads pass through an automated regex secret scrubbing pipeline before persistence or SSE streaming.
- **Tokens Redacted**:
  - GitHub Classic PATs (`ghp_[a-zA-Z0-9]{36}`)
  - GitHub Fine-Grained PATs (`github_pat_[a-zA-Z0-9_]{82}`)
  - Vercel Access Tokens (`[a-zA-Z0-9]{24}`)
  - Docker Hub and Jenkins password command-line arguments (`--password`, `--password-stdin`, `apiToken`)
  - Generic Bearer authorization headers and private keys

---

## 3. Webhook Integrity & Replay Defense
- **HMAC-SHA256 Verification**: Every incoming GitHub webhook delivery is authenticated against the project's cryptographic webhook secret. Altered or forged payloads are rejected with `401 Unauthorized`.
- **Idempotency Guard**: Webhook delivery IDs are recorded in `webhook_deliveries`. Duplicate delivery attempts are rejected to prevent replay attacks and duplicate pipeline runs.

---

## 4. Server-Side Request Forgery (SSRF) Defense
- When connecting external CI servers (such as Jenkins), Pipeline One validates the hostname:
  - Non-HTTP(S) protocols (`file://`, `gopher://`, `ftp://`) are rejected.
  - Private, loopback, and cloud metadata IP ranges (`127.0.0.1`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254`) are blocked.
  - Inline credentials in URLs (`http://user:pass@host`) are rejected.

---

## 5. Multi-User Tenant Isolation
- Every database query strictly scopes queries by `WHERE user_id = $1`.
- Projects, pipeline configurations, executions, and logs cannot be viewed or manipulated by other users.
- Automated tests (`tests/multiUserIsolation.test.js`) enforce zero cross-tenant data leakage.

---

## 6. Archive Upload Protection (Anti-ZipSlip)
- **Zip Slip Mitigation**: Validates that all extracted paths resolve strictly within the designated sandbox destination directory (`resolvedPath.startsWith(destination + path.sep)`). Rejects relative traversal markers (`..`).
- **Zip Bomb Mitigation**: Caps decompressed size at 150MB and entry count at 3,000 files.
- **Static Inspection Only**: Uploaded archives are inspected via static AST parsing without executing arbitrary npm scripts (`preinstall`, `postinstall`).

---

## 7. Authentication & Session Security
- **Password Hashing**: Bcrypt with 12 salt rounds. Minimum 8 characters enforced.
- **Session Tokens**: Cryptographically signed JSON Web Tokens (JWT) with HMAC-SHA256.
- **Transport**: Stored in `HttpOnly`, `SameSite=Lax`, and `Secure` cookies with Authorization Bearer header support.
- **Rate Limiting**:
  - Global API: 120 requests/min.
  - Auth endpoints: 20 requests/15 mins.
  - Upload endpoints: 15 uploads/10 mins.
