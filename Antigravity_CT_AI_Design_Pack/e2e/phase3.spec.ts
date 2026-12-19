import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 3 Grades 3–4 Engine & Coverage E2E', () => {
  test('verifies tree, blocks, traffic conflict/fix, binary 10101=21, chart, rule-vs-example, media-check, sort/ipo/privacy/classifier-demo with zero external requests', async ({
    page,
  }, testInfo) => {
    const externalRequests: string[] = [];
    const consoleErrors: string[] = [];

    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(ALLOWED_ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const slug = testInfo.project.name;

    // 1. Tree engine (G3-U2-M3)
    await page.goto('/#/mission/G3-U2-M3');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.locator('#tree-root-q2').selectOption('q-feathers');
    await page.locator('#tree-yes-q2').selectOption('bird');
    await page.locator('#tree-noq-q2').selectOption('q-sixlegs');
    await page.locator('#tree-noyes-q2').selectOption('insect');
    await page.locator('#tree-nono-q2').selectOption('mammal');
    await page.getByRole('button', { name: /Test & Check Tree/i }).click();
    await expect(page.locator('.banner', { hasText: /4\/4 unseen test cards/i })).toBeVisible();

    // 2. Blocks engine (G4-U1-M1 Repeat 4)
    await page.goto('/#/mission/G4-U1-M1');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.locator('#blk-rep-q2').fill('4');
    await page.getByRole('button', { name: '+ Clap', exact: true }).click();
    await page.getByRole('button', { name: /Run & Check Blocks/i }).click();
    await expect(page.locator('.banner', { hasText: /exact expected trace/i })).toBeVisible();

    // 3. Traffic FSM engine (G4-U1-M4): conflict first, then safe crossing
    await page.goto('/#/mission/G4-U1-M4');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('button', { name: /Test Pedestrian Request/i }).click();
    await expect(page.locator('.banner', { hasText: /Safety conflict at Phase 2/i })).toBeVisible();

    await page.locator('#traffic-v-q2-1').selectOption('amber');
    await page.locator('#traffic-p-q2-1').selectOption('wait');
    await page.locator('#traffic-v-q2-2').selectOption('red');
    await page.locator('#traffic-p-q2-2').selectOption('walk');
    await page.locator('#traffic-v-q2-3').selectOption('red');
    await page.locator('#traffic-p-q2-3').selectOption('wait');
    await page.getByRole('button', { name: /Test Pedestrian Request/i }).click();
    await expect(page.locator('.banner', { hasText: /All crossing safety tests passed/i })).toBeVisible();

    const trafficAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(trafficAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase3-${slug}-traffic.png`,
      fullPage: true,
    });

    // 4. Binary 5-bit engine (G4-U2-M1: 10101 = 21 via keyboard Space + click)
    await page.goto('/#/mission/G4-U2-M1');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    const card16 = page.getByRole('button', { name: /Place 16/i });
    await card16.focus();
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: /Place 4/i }).click();
    await page.getByRole('button', { name: /Place 1 /i }).click();
    await page.getByRole('button', { name: /Check Binary/i }).click();
    await expect(page.locator('.banner', { hasText: /Binary 10101 equals decimal 21/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase3-${slug}-binary.png`,
      fullPage: true,
    });

    // 5. Rule-vs-Example engine (G4-U3-M1: Can fly fails on Penguin/Bat -> Has feathers passes)
    await page.goto('/#/mission/G4-U3-M1');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('radio', { name: /Rule A: IF Can Fly/i }).click();
    await page.getByRole('button', { name: /Check Experiment/i }).click();
    await expect(page.locator('.banner', { hasText: /Penguin/i })).toBeVisible();

    await page.getByRole('radio', { name: /Rule C: IF Has Feathers/i }).click();
    await page.getByRole('button', { name: /Check Experiment/i }).click();
    await expect(page.locator('.banner', { hasText: /classified 6\/6 animals/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase3-${slug}-rule-vs-example.png`,
      fullPage: true,
    });

    // 6. Media-Check Stop-Look-Ask (G4-U4-M2)
    await page.goto('/#/mission/G4-U4-M2');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('button', { name: /URGENT! Forward right now/i }).click();
    await page.getByLabel(/1\. STOP before forwarding/i).check();
    await page.getByLabel(/2\. LOOK at the source/i).check();
    await page.getByLabel(/3\. ASK a teacher/i).check();
    await page.getByRole('radio', { name: /Insufficient evidence.*Stop/i }).click();
    await page.getByRole('button', { name: /Check Verification/i }).click();
    await expect(page.locator('.banner', { hasText: /Great verification habits/i })).toBeVisible();

    const mediaAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(mediaAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase3-${slug}-media-check.png`,
      fullPage: true,
    });

    // 7. Quick live render check across remaining Band-1 engine routes (sort-pattern, ipo, privacy, chart, classifier-demo, project)
    for (const missionId of ['G3-U2-M1', 'G3-U3-M1', 'G3-U4-M1', 'G4-U2-M3', 'G4-U3-M3', 'G4-U4-M4']) {
      await page.goto(`/#/mission/${missionId}`);
      await page.getByRole('button', { name: 'Practise', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
