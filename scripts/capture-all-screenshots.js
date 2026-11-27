import puppeteer from '../server/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const screenshotsDir = path.resolve(rootDir, 'docs/screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BACKEND_URL = 'http://localhost:5000';
const FRONTEND_URL = 'http://localhost:5173';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(url, timeoutMs = 35000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 404) {
        return true;
      }
    } catch {
      // Retry
    }
    await sleep(800);
  }
  throw new Error(`Timeout waiting for server at ${url}`);
}

async function main() {
  console.log('[1/5] Starting backend and frontend processes...');

  // Start backend
  const backendProc = spawn('node', ['src/server.js'], {
    cwd: path.resolve(rootDir, 'server'),
    stdio: 'inherit',
    env: { ...process.env, PORT: '5000' },
  });

  // Start client (vite dev)
  const clientProc = spawn('npx', ['vite', '--port', '5173'], {
    cwd: path.resolve(rootDir, 'client'),
    stdio: 'inherit',
    shell: true,
  });

  const cleanup = () => {
    console.log('Cleaning up processes...');
    try { backendProc.kill(); } catch {}
    try { clientProc.kill(); } catch {}
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  try {
    console.log('[2/5] Awaiting service health...');
    await waitForServer(`${BACKEND_URL}/api/health`, 35000);
    console.log('Backend healthy!');
    await waitForServer(FRONTEND_URL, 35000);
    console.log('Frontend healthy!');

    // [3/5] Ensure a test user and project data exist via API
    console.log('[3/5] Setting up verified application session data...');
    const userPayload = {
      name: 'Alexander Wright',
      email: 'alexander@pipelineone.io',
      password: 'EnterprisePassword2026!',
    };

    let token = null;
    let user = null;

    // Register or login
    try {
      const regRes = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userPayload),
      });
      const regData = await regRes.json();
      if (regData.token) {
        token = regData.token;
        user = regData.user;
      }
    } catch {}

    if (!token) {
      const loginRes = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userPayload.email, password: userPayload.password }),
      });
      const loginData = await loginRes.json();
      token = loginData.token;
      user = loginData.user;
    }

    console.log(`Authenticated as ${user?.email}`);

    // Create a project if none exists
    let projectId = null;
    const projRes = await fetch(`${BACKEND_URL}/api/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const projData = await projRes.json();
    if (projData.projects && projData.projects.length > 0) {
      projectId = projData.projects[0].id;
    } else {
      const createRes = await fetch(`${BACKEND_URL}/api/projects/select-repository`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          owner: 'pipeline-one',
          name: 'react-enterprise-portal',
          fullName: 'pipeline-one/react-enterprise-portal',
          defaultBranch: 'main',
          selectedBranch: 'main',
          framework: 'React + Vite',
          description: 'Production React application deployment pipeline with edge CDN delivery.',
        }),
      });
      const createData = await createRes.json();
      projectId = createData.project?.id;
    }

    // Ensure a pipeline execution exists
    let executionId = null;
    if (projectId) {
      const execRes = await fetch(`${BACKEND_URL}/api/pipelines/executions?projectId=${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const execData = await execRes.json();
      if (execData.executions && execData.executions.length > 0) {
        executionId = execData.executions[0].id;
      } else {
        const triggerRes = await fetch(`${BACKEND_URL}/api/pipelines/trigger`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            projectId,
            branch: 'main',
            commitMessage: 'feat(core): initial production delivery with live edge verification',
          }),
        });
        const triggerData = await triggerRes.json();
        executionId = triggerData.execution?.id;
      }
    }

    console.log(`Using project: ${projectId}, execution: ${executionId}`);

    // [4/5] Launch Headless Chrome
    console.log('[4/5] Launching Chrome via Puppeteer...');
    const browser = await puppeteer.launch({
      executablePath: CHROME_PATH,
      headless: 'new',
      defaultViewport: {
        width: 1440,
        height: 900,
        deviceScaleFactor: 2,
      },
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--font-render-hinting=max',
      ],
    });

    const page = await browser.newPage();

    // Helper to inject auth session
    const injectAuth = async () => {
      await page.evaluate(({ token, user }) => {
        localStorage.setItem('pipeline_token', token);
        localStorage.setItem('pipeline_user', JSON.stringify(user));
      }, { token, user });
    };

    console.log('Capturing screenshots into docs/screenshots/ ...');

    // 01. Landing Page
    console.log('Capturing 01-landing.png...');
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: 'networkidle0' });
    await sleep(2000);
    await page.screenshot({ path: path.join(screenshotsDir, '01-landing.png') });

    // 02. Login Page
    console.log('Capturing 02-login.png...');
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle0' });
    await sleep(800);
    await page.type('input[type="email"]', 'alexander@pipelineone.io');
    const passInput = await page.$('input[placeholder="••••••••"]');
    if (passInput) await passInput.type('EnterprisePassword2026!');
    const eyeBtn = await page.$('button[aria-label="Show password"]');
    if (eyeBtn) await eyeBtn.click();
    await sleep(600);
    await page.screenshot({ path: path.join(screenshotsDir, '02-login.png') });

    // 03. Registration Page
    console.log('Capturing 03-register.png...');
    await page.goto(`${FRONTEND_URL}/register`, { waitUntil: 'networkidle0' });
    await sleep(800);
    await page.type('input[placeholder="Jane Doe"]', 'Alexander Wright');
    await page.type('input[placeholder="name@company.com"]', 'alexander@pipelineone.io');
    const passInputs = await page.$$('input[placeholder="••••••••"]');
    if (passInputs.length >= 2) {
      await passInputs[0].type('EnterprisePassword2026!');
      await passInputs[1].type('EnterprisePassword2026!');
    }
    const showBtns = await page.$$('button[aria-label="Show password"], button[aria-label="Show confirm password"]');
    if (showBtns.length > 0) await showBtns[0].click();
    await sleep(600);
    await page.screenshot({ path: path.join(screenshotsDir, '03-register.png') });

    // Inject Auth for remaining dashboard pages
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: 'networkidle0' });
    await injectAuth();

    // 04. Dashboard Overview
    console.log('Capturing 04-dashboard.png...');
    await page.goto(`${FRONTEND_URL}/dashboard`, { waitUntil: 'networkidle0' });
    await sleep(2500);
    await page.screenshot({ path: path.join(screenshotsDir, '04-dashboard.png') });

    // 05. Projects Page
    console.log('Capturing 05-projects.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/projects`, { waitUntil: 'networkidle0' });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotsDir, '05-projects.png') });

    // 06. GitHub Integration
    console.log('Capturing 06-github-integration.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/projects`, { waitUntil: 'networkidle0' });
    await sleep(1200);
    const btns = await page.$$('button');
    for (const btn of btns) {
      const text = await page.evaluate(el => el.textContent, btn);
      if (text && text.includes('Import')) {
        await btn.click();
        await sleep(1000);
        break;
      }
    }
    await page.screenshot({ path: path.join(screenshotsDir, '06-github-integration.png') });

    // 07. Integrations Dashboard
    console.log('Capturing 07-integrations.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/integrations`, { waitUntil: 'networkidle0' });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotsDir, '07-integrations.png') });

    // 08. Pipeline Configuration
    console.log('Capturing 08-pipeline-configuration.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/projects`, { waitUntil: 'networkidle0' });
    await sleep(1200);
    const configBtn = await page.$('button[title="Configure CI/CD Pipeline"]');
    if (configBtn) {
      await configBtn.click();
      await sleep(1000);
    }
    await page.screenshot({ path: path.join(screenshotsDir, '08-pipeline-configuration.png') });

    // 09. Pipeline Execution
    console.log('Capturing 09-pipeline-execution.png...');
    if (executionId) {
      await page.goto(`${FRONTEND_URL}/dashboard/pipelines/${executionId}`, { waitUntil: 'networkidle0' });
    } else {
      await page.goto(`${FRONTEND_URL}/dashboard/deployments`, { waitUntil: 'networkidle0' });
    }
    await sleep(2500);
    await page.screenshot({ path: path.join(screenshotsDir, '09-pipeline-execution.png') });

    // 10. Build Logs
    console.log('Capturing 10-build-logs.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/builds`, { waitUntil: 'networkidle0' });
    await sleep(2000);
    await page.screenshot({ path: path.join(screenshotsDir, '10-build-logs.png') });

    // 11. Deployment History
    console.log('Capturing 11-deployment-history.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/deployments`, { waitUntil: 'networkidle0' });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotsDir, '11-deployment-history.png') });

    // 12. Analytics Dashboard
    console.log('Capturing 12-analytics.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/analytics`, { waitUntil: 'networkidle0' });
    await sleep(2000);
    await page.screenshot({ path: path.join(screenshotsDir, '12-analytics.png') });

    // 13. Settings
    console.log('Capturing 13-settings.png...');
    await page.goto(`${FRONTEND_URL}/dashboard/settings`, { waitUntil: 'networkidle0' });
    await sleep(1500);
    await page.screenshot({ path: path.join(screenshotsDir, '13-settings.png') });

    await browser.close();
    console.log('[5/5] All 13 genuine screenshots successfully captured!');

    cleanup();
    process.exit(0);
  } catch (err) {
    console.error('Error capturing screenshots:', err);
    cleanup();
    process.exit(1);
  }
}

main();
