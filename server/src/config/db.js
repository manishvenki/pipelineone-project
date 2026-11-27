import pg from 'pg';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import env from './env.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

let pgPool = null;
let isPostgresConnected = false;
let connectionError = null;

// Embedded fallback store for environments where PostgreSQL is temporarily stopped or unconfigured
const fallbackStore = {
  users: new Map(),
  connected_integrations: new Map(),
  projects: new Map(),
  project_repositories: new Map(),
  user_settings: new Map(),
  activity_records: new Map(),
  docker_builds: new Map(),
  docker_images: new Map(),
  integration_verification_events: new Map(),
  platform_connection_metadata: new Map(),
  pipeline_configurations: new Map(),
  pipeline_executions: new Map(),
  pipeline_events: new Map(),
  github_webhook_events: new Map(),
  pipeline_stage_events: new Map(),
  notifications: new Map(),
};

/**
 * Initialize PostgreSQL Pool
 */
const initPgPool = () => {
  const poolConfig = env.DATABASE_URL
    ? { connectionString: env.DATABASE_URL }
    : {
        host: env.PGHOST,
        port: env.PGPORT,
        user: env.PGUSER,
        password: env.PGPASSWORD,
        database: env.PGDATABASE,
      };

  poolConfig.connectionTimeoutMillis = 3000;
  poolConfig.idleTimeoutMillis = 10000;

  return new Pool(poolConfig);
};

/**
 * Initialize Database and run migrations
 */
export const initDatabase = async () => {
  try {
    pgPool = initPgPool();
    const client = await pgPool.connect();
    
    // Test query
    await client.query('SELECT 1');
    isPostgresConnected = true;
    connectionError = null;
    logger.info('Connected to PostgreSQL successfully');

    // Run schema migrations reliably
    const schemaPath = path.resolve(__dirname, '../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await client.query(schemaSql);
      logger.info('PostgreSQL schema migrations applied successfully');
    }
    client.release();
    return { success: true, mode: 'postgresql' };
  } catch (err) {
    isPostgresConnected = false;
    connectionError = err.message;
    logger.warn(`PostgreSQL connection failed (${err.message}). Using embedded resilient store for local execution.`);
    return { success: false, mode: 'embedded_fallback', error: err.message };
  }
};

/**
 * Universal Query Executor
 * Automatically routes to PostgreSQL when available, or to embedded engine if PostgreSQL is offline.
 */
export const query = async (text, params = []) => {
  if (isPostgresConnected && pgPool) {
    try {
      const res = await pgPool.query(text, params);
      return res;
    } catch (err) {
      logger.error('PostgreSQL query execution error:', { error: err.message, query: text });
      throw err;
    }
  }

  // Resilient Embedded Storage Handler
  return executeFallbackQuery(text, params);
};

/**
 * Resilient SQL query parser and executor for the embedded store
 */
const executeFallbackQuery = async (text, params) => {
  const normalized = text.trim().replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  // 1. SELECT queries
  if (lower.startsWith('select')) {
    if (lower.includes('from users')) {
      let users = Array.from(fallbackStore.users.values()).map(u => ({ ...u }));
      if (lower.includes('where id = $1')) {
        users = users.filter((u) => u.id === params[0]);
      } else if (lower.includes('where email = $1')) {
        users = users.filter((u) => u.email.toLowerCase() === (params[0] || '').toLowerCase());
      }
      return { rows: users, rowCount: users.length };
    }

    if (lower.includes('from connected_integrations')) {
      let items = Array.from(fallbackStore.connected_integrations.values());
      if (lower.includes('where user_id = $1 and provider = $2')) {
        items = items.filter((i) => i.user_id === params[0] && i.provider === params[1]);
      } else if (lower.includes('where user_id = $1')) {
        items = items.filter((i) => i.user_id === params[0]);
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from projects')) {
      let items = Array.from(fallbackStore.projects.values());
      if (lower.includes('where id = $1 and user_id = $2')) {
        items = items.filter((p) => p.id === params[0] && p.user_id === params[1]);
      } else if (lower.includes('where id = $1')) {
        items = items.filter((p) => p.id === params[0]);
      } else if (lower.includes('where user_id = $1')) {
        items = items.filter((p) => p.user_id === params[0]);
      }
      items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from project_repositories')) {
      let items = Array.from(fallbackStore.project_repositories.values());
      if (lower.includes('where project_id = $1')) {
        items = items.filter((r) => r.project_id === params[0]);
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from user_settings')) {
      let items = Array.from(fallbackStore.user_settings.values());
      if (lower.includes('where user_id = $1')) {
        items = items.filter((s) => s.user_id === params[0]);
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from activity_records')) {
      let items = Array.from(fallbackStore.activity_records.values());
      if (lower.includes('where user_id = $1')) {
        items = items.filter((a) => a.user_id === params[0]);
      }
      items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      const limitMatch = lower.match(/limit\s+(\d+)/);
      if (limitMatch) {
        items = items.slice(0, parseInt(limitMatch[1], 10));
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from docker_builds')) {
      let items = Array.from(fallbackStore.docker_builds.values()).map(b => ({ ...b }));
      if (lower.includes('where id = $1 and user_id = $2')) {
        items = items.filter((b) => b.id === params[0] && b.user_id === params[1]);
      } else if (lower.includes('where id = $1')) {
        items = items.filter((b) => b.id === params[0]);
      } else if (lower.includes('where user_id = $1')) {
        items = items.filter((b) => b.user_id === params[0]);
      }
      items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from docker_images')) {
      let items = Array.from(fallbackStore.docker_images.values()).map(img => ({ ...img }));
      if (lower.includes('where user_id = $1')) {
        items = items.filter((img) => img.user_id === params[0]);
      } else if (lower.includes('where docker_build_id = $1')) {
        items = items.filter((img) => img.docker_build_id === params[0]);
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from platform_connection_metadata')) {
      let items = Array.from(fallbackStore.platform_connection_metadata.values()).map(m => ({ ...m }));
      if (lower.includes('where user_id = $1 and provider = $2')) {
        items = items.filter((m) => m.user_id === params[0] && m.provider === params[1]);
      }
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from integration_verification_events')) {
      let items = Array.from(fallbackStore.integration_verification_events.values()).map(e => ({ ...e }));
      if (lower.includes('where user_id = $1 and provider = $2')) {
        items = items.filter((e) => e.user_id === params[0] && e.provider === params[1]);
      } else if (lower.includes('where user_id = $1')) {
        items = items.filter((e) => e.user_id === params[0]);
      }
      items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from pipeline_stage_events')) {
      let items = Array.from(fallbackStore.pipeline_stage_events.values()).map(e => ({ ...e }));
      if (lower.includes('where execution_id = $1')) {
        items = items.filter((e) => e.execution_id === params[0]);
      }
      items.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return { rows: items, rowCount: items.length };
    }

    if (lower.includes('from notifications')) {
      let items = Array.from(fallbackStore.notifications.values()).map(n => ({ ...n }));
      if (lower.includes('where user_id = $1 and is_read = false')) {
        items = items.filter((n) => n.user_id === params[0] && !n.is_read);
      } else if (lower.includes('where user_id = $1')) {
        items = items.filter((n) => n.user_id === params[0]);
      }
      items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: items, rowCount: items.length };
    }

    return { rows: [{ '1': 1 }], rowCount: 1 };
  }

  // 2. INSERT queries
  if (lower.startsWith('insert into users')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const user = {
      id,
      email: params[0],
      password_hash: params[1],
      name: params[2],
      avatar_url: params[3] || null,
      created_at: now,
      updated_at: now,
    };
    fallbackStore.users.set(id, user);
    return { rows: [{ ...user }], rowCount: 1 };
  }

  if (lower.startsWith('insert into connected_integrations')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const item = {
      id,
      user_id: params[0],
      provider: params[1],
      provider_user_id: params[2],
      provider_username: params[3],
      access_token_enc: params[4],
      refresh_token_enc: params[5],
      scopes: params[6] || [],
      metadata: params[7] || {},
      connected_at: now,
      updated_at: now,
    };
    // Upsert behavior
    for (const [key, existing] of fallbackStore.connected_integrations.entries()) {
      if (existing.user_id === item.user_id && existing.provider === item.provider) {
        fallbackStore.connected_integrations.delete(key);
      }
    }
    fallbackStore.connected_integrations.set(id, item);
    return { rows: [item], rowCount: 1 };
  }

  if (lower.startsWith('insert into projects')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const project = {
      id,
      user_id: params[0],
      name: params[1],
      slug: params[2],
      description: params[3] || '',
      source_type: params[4],
      project_type: params[5],
      framework: params[6] || null,
      build_command: params[7] || null,
      output_directory: params[8] || 'dist',
      storage_path: params[9] || null,
      status: params[10] || 'ready',
      metadata: params[11] || {},
      created_at: now,
      updated_at: now,
    };
    fallbackStore.projects.set(id, project);
    return { rows: [project], rowCount: 1 };
  }

  if (lower.startsWith('insert into project_repositories')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const repo = {
      id,
      project_id: params[0],
      repo_id: params[1],
      owner: params[2],
      name: params[3],
      full_name: params[4],
      default_branch: params[5] || 'main',
      selected_branch: params[6] || 'main',
      clone_url: params[7] || null,
      is_private: params[8] || false,
      last_commit_sha: params[9] || null,
      last_commit_message: params[10] || null,
      created_at: now,
      updated_at: now,
    };
    fallbackStore.project_repositories.set(id, repo);
    return { rows: [repo], rowCount: 1 };
  }

  if (lower.startsWith('insert into user_settings')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const settings = {
      id,
      user_id: params[0],
      theme: params[1] || 'arctic',
      notifications_enabled: params[2] !== undefined ? params[2] : true,
      auto_deploy_enabled: params[3] !== undefined ? params[3] : false,
      created_at: now,
      updated_at: now,
    };
    fallbackStore.user_settings.set(id, settings);
    return { rows: [settings], rowCount: 1 };
  }

  if (lower.startsWith('insert into docker_builds')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const build = {
      id,
      user_id: params[0],
      project_id: params[1],
      status: params[2] || 'queued',
      image_name: params[3],
      image_tag: params[4] || 'latest',
      dockerfile_content: params[5] || null,
      build_args: params[6] || {},
      started_at: params[7] || now,
      completed_at: params[8] || null,
      duration_ms: params[9] || null,
      exit_code: params[10] || null,
      error_summary: params[11] || null,
      log_file_path: params[12] || null,
      created_at: now,
      updated_at: now,
    };
    fallbackStore.docker_builds.set(id, build);
    return { rows: [{ ...build }], rowCount: 1 };
  }

  if (lower.startsWith('insert into docker_images')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const image = {
      id,
      docker_build_id: params[0] || null,
      user_id: params[1],
      registry: params[2] || 'docker.io',
      repository: params[3],
      tag: params[4],
      digest: params[5] || null,
      size_bytes: params[6] || null,
      pushed_at: params[7] || now,
      created_at: now,
    };
    fallbackStore.docker_images.set(id, image);
    return { rows: [{ ...image }], rowCount: 1 };
  }

  if (lower.startsWith('insert into integration_verification_events')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const event = {
      id,
      user_id: params[0],
      provider: params[1],
      status: params[2],
      message: params[3],
      response_time_ms: params[4] || 0,
      metadata: params[5] || {},
      created_at: now,
    };
    fallbackStore.integration_verification_events.set(id, event);
    return { rows: [{ ...event }], rowCount: 1 };
  }

  if (lower.startsWith('insert into platform_connection_metadata')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const meta = {
      id,
      user_id: params[0],
      provider: params[1],
      config: params[2] || {},
      created_at: now,
      updated_at: now,
    };
    for (const [key, existing] of fallbackStore.platform_connection_metadata.entries()) {
      if (existing.user_id === meta.user_id && existing.provider === meta.provider) {
        fallbackStore.platform_connection_metadata.delete(key);
      }
    }
    fallbackStore.platform_connection_metadata.set(id, meta);
    return { rows: [{ ...meta }], rowCount: 1 };
  }

  if (lower.startsWith('insert into activity_records')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const record = {
      id,
      user_id: params[0],
      project_id: params[1] || null,
      event_type: params[2],
      description: params[3],
      metadata: params[4] || {},
      created_at: now,
    };
    fallbackStore.activity_records.set(id, record);
    return { rows: [record], rowCount: 1 };
  }

  if (lower.startsWith('insert into pipeline_stage_events')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const event = {
      id,
      execution_id: params[0],
      stage_name: params[1],
      stage_status: params[2] || 'waiting',
      started_at: params[3] || now,
      completed_at: params[4] || null,
      duration_ms: params[5] || 0,
      error_message: params[6] || null,
      details: params[7] || {},
      created_at: now,
    };
    fallbackStore.pipeline_stage_events.set(id, event);
    return { rows: [{ ...event }], rowCount: 1 };
  }

  if (lower.startsWith('insert into notifications')) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const notification = {
      id,
      user_id: params[0],
      execution_id: params[1] || null,
      type: params[2],
      title: params[3],
      message: params[4],
      is_read: false,
      metadata: params[5] || {},
      created_at: now,
    };
    fallbackStore.notifications.set(id, notification);
    return { rows: [{ ...notification }], rowCount: 1 };
  }

  // 3. DELETE queries
  if (lower.startsWith('delete from connected_integrations')) {
    let deleted = 0;
    for (const [id, item] of fallbackStore.connected_integrations.entries()) {
      if (item.user_id === params[0] && item.provider === params[1]) {
        fallbackStore.connected_integrations.delete(id);
        deleted++;
      }
    }
    return { rowCount: deleted };
  }

  if (lower.startsWith('delete from projects')) {
    let deleted = 0;
    for (const [id, item] of fallbackStore.projects.entries()) {
      if (item.id === params[0] && item.user_id === params[1]) {
        fallbackStore.projects.delete(id);
        // Also cascade delete repo
        for (const [rId, repo] of fallbackStore.project_repositories.entries()) {
          if (repo.project_id === id) fallbackStore.project_repositories.delete(rId);
        }
        deleted++;
      }
    }
    return { rowCount: deleted };
  }

  // 4. UPDATE queries
  if (lower.startsWith('update docker_builds')) {
    // Dynamic or specific update
    let updated = null;
    const buildId = params[params.length - 1];
    const build = fallbackStore.docker_builds.get(buildId);
    if (build) {
      if (lower.includes('status = $1') && lower.includes('completed_at = $2')) {
        build.status = params[0];
        build.completed_at = params[1];
        build.duration_ms = params[2];
        build.exit_code = params[3];
        build.error_summary = params[4];
        build.updated_at = new Date().toISOString();
        updated = build;
      } else if (lower.includes('status = $1')) {
        build.status = params[0];
        build.updated_at = new Date().toISOString();
        updated = build;
      }
    }
    return { rows: updated ? [{ ...updated }] : [], rowCount: updated ? 1 : 0 };
  }

  if (lower.startsWith('update user_settings')) {
    let updated = null;
    for (const [id, s] of fallbackStore.user_settings.entries()) {
      if (s.user_id === params[3]) {
        s.theme = params[0] !== undefined ? params[0] : s.theme;
        s.notifications_enabled = params[1] !== undefined ? params[1] : s.notifications_enabled;
        s.auto_deploy_enabled = params[2] !== undefined ? params[2] : s.auto_deploy_enabled;
        s.updated_at = new Date().toISOString();
        updated = s;
      }
    }
    return { rows: updated ? [updated] : [], rowCount: updated ? 1 : 0 };
  }

  if (lower.startsWith('update notifications')) {
    let updatedRows = [];
    if (lower.includes('set is_read = true where user_id = $1')) {
      for (const [id, n] of fallbackStore.notifications.entries()) {
        if (n.user_id === params[0]) {
          n.is_read = true;
          updatedRows.push({ ...n });
        }
      }
    } else if (lower.includes('where id = $1 and user_id = $2')) {
      const n = fallbackStore.notifications.get(params[0]);
      if (n && n.user_id === params[1]) {
        n.is_read = true;
        updatedRows.push({ ...n });
      }
    }
    return { rows: updatedRows, rowCount: updatedRows.length };
  }

  if (lower.startsWith('update pipeline_stage_events')) {
    let updatedRows = [];
    // e.g. update status, completed_at, duration_ms
    const eventId = params[params.length - 1];
    const event = fallbackStore.pipeline_stage_events.get(eventId);
    if (event) {
      if (lower.includes('stage_status = $1')) event.stage_status = params[0];
      if (lower.includes('completed_at = $2')) event.completed_at = params[1];
      if (lower.includes('duration_ms = $3')) event.duration_ms = params[2];
      if (lower.includes('error_message = $4')) event.error_message = params[3];
      updatedRows.push({ ...event });
    }
    return { rows: updatedRows, rowCount: updatedRows.length };
  }

  return { rows: [], rowCount: 0 };
};

/**
 * Get database connectivity status
 */
export const getDatabaseStatus = () => {
  return {
    engine: 'postgresql',
    status: isPostgresConnected ? 'connected' : 'fallback_mode',
    isPostgresConnected,
    mode: isPostgresConnected ? 'postgresql' : 'embedded_resilient_store',
    error: connectionError,
  };
};

export default {
  initDatabase,
  query,
  getDatabaseStatus,
};
