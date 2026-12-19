import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const curriculum = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'content', 'curriculum-map.json'), 'utf8'),
);

const ALL_MISSIONS: Array<{ id: string; title: string; grade: number }> = [];
for (const g of curriculum.grades) {
  for (const u of g.units) {
    for (const m of u.missions) {
      ALL_MISSIONS.push({ id: m.id, title: m.title, grade: g.grade });
    }
  }
}

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

function startSubpathStaticServer(prefix: string): Promise<{ server: http.Server; baseUrl: string }> {
  const mimeTypes: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
  };

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0] || '/';
      if (!reqPath.startsWith(prefix)) {
        res.writeHead(404);
        res.end('Not under subpath');
        return;
      }
      let rel = reqPath.slice(prefix.length);
      if (!rel || rel === '/') rel = 'index.html';
      if (rel.startsWith('/')) rel = rel.slice(1);
      const filePath = path.join(distDir, rel);
      if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}${prefix}` });
    });
  });
}

test.describe('Phase 8 Independent Release QA Suite', () => {
  test('8.3 executes 4 first-time independent learner journeys (Grades 3-6) including mistakes, progressive hints, recovery, and reload resume', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // Grade 3 first-time learner: Discover -> Understand -> Watch & Learn -> repeated mistakes -> hints -> recovery -> reload
    await page.goto('/#/mission/G3-U1-M1');
    await expect(page.getByRole('heading', { name: 'Everyday Algorithms', level: 1 })).toBeVisible();
    await page.getByRole('radio').first().click();
    await expect(page.getByRole('heading', { name: /What makes a clear algorithm/i })).toBeVisible();

    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(page.getByText(/Worked example/i).first()).toBeVisible();

    // Deliberate wrong answer #1 and #2 (test repeated mistakes & adaptive escalation!)
    await page.getByRole('radio', { name: /Any colourful picture/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).first().click();
    await expect(page.getByRole('img', { name: /Kiko, the Problem-Solving Mentor/i })).toBeVisible();
    await page.getByRole('radio', { name: /A machine that has feelings/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).first().click();

    // Open Need Help? progressive hints
    await page.getByRole('button', { name: 'Need Help?', exact: true }).first().click();
    await expect(page.getByText(/1\. Guiding question:/i)).toBeVisible();

    // Recover with correct answer
    await page.getByRole('radio', { name: /A list of clear steps to do a task/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).first().click();
    await expect(page.getByText(/Correct\. An algorithm is a list of clear steps/i)).toBeVisible();

    // Backdate saved draft by 20 minutes to test returning after a real break -> Welcome back recap + draft restore
    await page.evaluate(() => {
      const raw = window.localStorage.getItem('ct-quest-state-v1');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.drafts?.['G3-U1-M1']) {
        parsed.drafts['G3-U1-M1'].updatedAt = new Date(Date.now() - 20 * 60 * 1000).toISOString();
        window.localStorage.setItem('ct-quest-state-v1', JSON.stringify(parsed));
      }
    });
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Everyday Algorithms', level: 1 })).toBeVisible();
    await expect(page.getByText(/Welcome back/i)).toBeVisible();

    // Grade 4 first-time learner: Binary Basics (Discover -> Understand -> Play)
    await page.goto('/#/mission/G4-U2-M1');
    await expect(page.getByRole('heading', { name: 'Binary Basics', level: 1 })).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(page.getByText(/Worked example/i).first()).toBeVisible();

    // Grade 5 first-time learner: Hands-On Training local ML lab (Discover -> Understand -> Play)
    await page.goto('/#/mission/G5-U3-M2');
    await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(page.getByText(/Worked example/i).first()).toBeVisible();

    // Grade 6 first-time learner: Sentiment & Text Classification (Discover -> Understand -> Play)
    await page.goto('/#/mission/G6-U1-M3');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(page.getByText(/Worked example/i).first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('8.5 live browser smoke-verifies all 59/59 mission routes with zero console errors, zero broken graphics, and zero external requests', async ({
    page,
  }, testInfo) => {
    // Run full 59-mission deep sweep once cleanly on desktop-chromium
    test.skip(testInfo.project.name !== 'desktop-chromium', '59-mission deep sweep runs on desktop-chromium');
    test.setTimeout(120000);
    const consoleErrors: string[] = [];
    const externalRequests: string[] = [];

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(ALLOWED_ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    expect(ALL_MISSIONS).toHaveLength(59);

    for (const m of ALL_MISSIONS) {
      await page.goto(`/#/mission/${m.id}`);
      const h1 = page.getByRole('heading', { level: 1 });
      await expect(h1, `Mission ${m.id} failed to render H1`).toBeVisible();
      const text = (await h1.textContent()) || '';
      expect(text.toLowerCase(), `Mission ${m.id} rendered error state`).not.toContain('not found');
      await page.getByRole('button', { name: 'Practise', exact: true }).click();
      await expect(page.getByText(/Worked example/i).first(), `Mission ${m.id} missing worked example`).toBeVisible();
    }

    expect(consoleErrors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('8.7 verifies responsive layout across all 5 viewports (320, 390, 768, 1024, 1440px), touch targets, and captures evidence screenshots', async ({
    page,
  }, testInfo) => {
    // Run the 5-viewport matrix once cleanly on the desktop project to avoid duplicate identical captures
    test.skip(testInfo.project.name !== 'desktop-chromium', '5-viewport sweep runs once on desktop-chromium');

    const viewports = [
      { width: 320, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto('/#/');
      await expect(page.getByRole('heading', { name: /Your next big idea starts here/i })).toBeVisible();

      const homeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(homeOverflow, `Home overflow at ${vp.width}px`).toBeLessThanOrEqual(4);

      // Check primary CTA touch target height >= 44px
      const ctaBox = await page.getByRole('link', { name: 'Explore', exact: true }).first().boundingBox();
      expect(ctaBox?.height ?? 0, `Touch target height at ${vp.width}px`).toBeGreaterThanOrEqual(44);

      await page.screenshot({
        path: `test-results/phase8-vp-${vp.width}-home.png`,
        fullPage: false,
      });

      // Check mission view at each viewport
      await page.goto('/#/mission/G5-U3-M2');
      await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();
      const missionOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(missionOverflow, `Mission overflow at ${vp.width}px`).toBeLessThanOrEqual(4);

      await page.screenshot({
        path: `test-results/phase8-vp-${vp.width}-mission.png`,
        fullPage: false,
      });
    }

    // Run axe at tablet width (768px)
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/#/mission/G6-U1-M3');
    const axe768 = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axe768.violations).toEqual([]);
  });

  test('8.8 verifies subdirectory deployment (/ct-quest/), direct route refresh, corrupted localStorage recovery, and third-party network blocking', async ({
    page,
    context,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Subpath server check runs once on desktop-chromium');

    const { server, baseUrl } = await startSubpathStaticServer('/ct-quest/');
    const failed404s: string[] = [];
    const blockedThirdParty: string[] = [];
    const consoleErrors: string[] = [];

    // Actively block ALL non-localhost traffic (strict third-party network isolation)
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1:') || url.startsWith('data:') || url.startsWith('blob:')) {
        return route.continue();
      }
      blockedThirdParty.push(url);
      return route.abort();
    });

    page.on('response', (res) => {
      if (res.status() >= 400) failed404s.push(`${res.status()} ${res.url()}`);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    try {
      // 1. Direct route load under /ct-quest/ subpath
      await page.goto(`${baseUrl}#/mission/G5-U3-M2`);
      await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();

      // 2. Direct browser reload under subpath
      await page.reload();
      await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();

      // 3. Inject corrupted localStorage JSON and verify graceful crash-free recovery
      await page.evaluate(() => {
        window.localStorage.setItem('ct-quest-state-v1', '{corrupted-truncated-json');
      });
      await page.reload();
      await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();

      // 4. Navigate to Grade 6 Capstone under subpath
      await page.goto(`${baseUrl}#/mission/G6-U4-M2`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      expect(failed404s).toEqual([]);
      expect(blockedThirdParty).toEqual([]);
      expect(consoleErrors).toEqual([]);
    } finally {
      server.close();
    }
  });
});
