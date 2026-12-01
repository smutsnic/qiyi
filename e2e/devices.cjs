// Runs the full Qi Yi journey on 25 device profiles and reports layout,
// tap-target, timing and console problems. Needs `npm run preview` running.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL = process.env.URL || 'http://localhost:4173/';
const OUT = process.env.OUT || 'e2e/out/devices';
const DEVICES = [
  'iPhone SE', 'iPhone 12 Mini', 'iPhone 13', 'iPhone 14 Pro Max', 'iPhone 15', 'iPhone 16 Pro', 'iPhone 17 Pro Max', 'iPhone 16e', 'iPhone Air',
  'Pixel 5', 'Pixel 7', 'Pixel 8a', 'Pixel 9 Pro XL', 'Pixel 10', 'Moto G4', 'Galaxy S8', 'Galaxy S24', 'Galaxy A55',
  'Galaxy Z Fold 7', 'Galaxy Z Flip 7 Cover', 'iPhone 15 landscape', 'iPad Mini', 'iPad Pro 11', 'Galaxy Tab S9', 'Desktop Chrome',
];
const SEED = { v: 1, onboarded: true, name: 'Nic', goals: ['hold', 'flow', 'screen'], when: ['morning', 'surf'], settings: { cues: true, bed: true, voice: false, haptics: true }, sessions: [], pbs: [{ date: '2026-11-20', secs: 150, contraction: 70 }], tables: [{ date: '2026-11-28', table: 'co2', pb: 150, completed: true, early: 1 }], snippets: [], intentions: {}, flow: [], safetyAck: '2026-11-20' };

async function checks(p, where, issues) {
  const r = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const over = document.documentElement.scrollWidth > vw + 1;
    const small = [...document.querySelectorAll('button, a, input, [role=button]')].filter((e) => {
      const b = e.getBoundingClientRect();
      const st = getComputedStyle(e);
      return b.width > 0 && b.height > 0 && st.visibility !== 'hidden' && (b.height < 40 || b.width < 40) && !e.closest('.days') && e.type !== 'checkbox';
    }).map((e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30));
    const clipped = [...document.querySelectorAll('h1,h2,h3,.phase,.btn,.chip,.meta')].filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible').map((e) => e.textContent.trim().slice(0, 30));
    return { over, small: [...new Set(small)], clipped };
  });
  if (r.over) issues.push(`${where}: page scrolls sideways`);
  if (r.small.length) issues.push(`${where}: small tap targets: ${r.small.join(', ')}`);
  if (r.clipped.length) issues.push(`${where}: clipped text: ${r.clipped.join(', ')}`);
}
async function inView(p, loc, name, where, issues) {
  const b = await loc.boundingBox();
  const vp = p.viewportSize();
  if (!b) return issues.push(`${where}: ${name} not visible`);
  if (b.y < 0 || b.y + b.height > vp.height + 1 || b.x < 0 || b.x + b.width > vp.width + 1) issues.push(`${where}: ${name} is off screen`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const results = [];
  for (const name of DEVICES) {
    const dev = devices[name];
    const issues = [];
    const errors = [];
    const t0 = Date.now();
    const ctx = await b.newContext({ ...dev, defaultBrowserType: undefined });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const slug = name.replace(/\W+/g, '-');
    try {
      // 1. onboarding
      await p.goto(URL);
      await checks(p, 'onboarding', issues);
      await p.getByLabel('Your first name').fill('Nic');
      await p.getByRole('button', { name: /^Begin/ }).click();
      await checks(p, 'goals', issues);
      await p.getByRole('button', { name: 'Continue' }).click();
      await p.getByRole('button', { name: 'Start practising' }).click();
      await p.getByRole('heading', { name: /Nic/ }).waitFor({ timeout: 3000 });
      await checks(p, 'today', issues);
      await p.screenshot({ path: `${OUT}/${slug}-today.png` });
      // intention
      await p.getByLabel("Today's intention").fill('Stay loose');
      await p.getByRole('button', { name: 'Set', exact: true }).click();
      await p.getByText('Stay loose').waitFor({ timeout: 2000 });
      // 2. breathe session
      await p.getByRole('button', { name: 'Breathe', exact: true }).click();
      await checks(p, 'breathe', issues);
      await p.locator('.tile').nth(1).click();
      await p.waitForTimeout(450);
      await p.screenshot({ path: `${OUT}/${slug}-sheet.png` });
      await checks(p, 'breathe sheet', issues);
      await inView(p, p.locator('.sheet').getByRole('button', { name: /^Begin/ }), 'Begin button', 'breathe sheet', issues);
      const tr = Date.now();
      await p.locator('.sheet').getByRole('button', { name: /^Begin/ }).click();
      await p.getByRole('button', { name: 'Play' }).waitFor({ state: 'visible' });
      await p.waitForFunction(() => !document.querySelector('.play')?.disabled, null, { timeout: 8000 });
      const renderMs = Date.now() - tr;
      if (renderMs > 2500) issues.push(`player: audio took ${renderMs} ms to prepare`);
      await p.getByRole('button', { name: 'Play' }).click();
      await p.waitForTimeout(2300);
      const ph1 = await p.locator('.phase').textContent();
      await p.waitForTimeout(1200);
      const ph2 = await p.locator('.phase').textContent();
      if (!/Breathe|Sip|Hold/.test(ph1) || ph1 === ph2) issues.push(`player: phase did not advance (${ph1} → ${ph2})`);
      await inView(p, p.getByRole('button', { name: 'Pause' }), 'pause button', 'player', issues);
      await inView(p, p.locator('.orb-wrap'), 'orb', 'player', issues);
      await checks(p, 'player', issues);
      await p.screenshot({ path: `${OUT}/${slug}-player.png` });
      await p.getByRole('button', { name: 'Pause' }).click();
      await p.getByRole('button', { name: 'End session' }).click();
      // 2b. move: five exercises with recorded voice
      await p.getByRole('button', { name: 'Move', exact: true }).click();
      await checks(p, 'move', issues);
      await p.locator('.tile').first().click();
      await p.waitForFunction(() => !document.querySelector('.play')?.disabled, null, { timeout: 15000 });
      const mv = Number(await p.locator('.player').getAttribute('data-voice'));
      if (mv < 15) issues.push(`move: only ${mv} voice lines loaded`);
      await p.getByRole('button', { name: 'Play' }).click();
      await p.waitForTimeout(1200);
      if (!(await p.getByText('Shake it out').first().isVisible())) issues.push('move: first exercise not shown');
      await inView(p, p.getByRole('button', { name: 'Pause' }), 'pause button', 'move player', issues);
      await checks(p, 'move player', issues);
      await p.screenshot({ path: `${OUT}/${slug}-move.png` });
      await p.getByRole('button', { name: 'End session' }).click();
      // 3. sit
      await p.getByRole('button', { name: 'Sit', exact: true }).click();
      await checks(p, 'sit', issues);
      await p.locator('.tile').first().click();
      await p.locator('.sheet').getByRole('button', { name: /^Begin/ }).click();
      await p.waitForFunction(() => !document.querySelector('.play')?.disabled, null, { timeout: 8000 });
      const sv = Number(await p.locator('.player').getAttribute('data-voice'));
      if (sv < 5) issues.push(`sit: only ${sv} voice lines loaded`);
      await p.getByRole('button', { name: 'Play' }).click();
      await p.waitForTimeout(1500);
      const prompt = await p.locator('.prompt').textContent();
      if (!prompt || prompt.length < 5) issues.push('sit: no guidance prompt shown');
      await inView(p, p.locator('.prompt'), 'prompt', 'sit player', issues);
      await p.getByRole('button', { name: 'End session' }).click();
      // 4. hold: safety gate
      await p.getByRole('button', { name: 'Hold', exact: true }).click();
      if (!(await p.getByRole('button', { name: /Tick all/ }).isDisabled())) issues.push('hold: safety button enabled before ticking');
      for (const c of await p.locator('.check input').all()) await c.check();
      await p.getByRole('button', { name: /I understand/ }).click();
      await checks(p, 'hold', issues);
      // 5. library snippet
      await p.getByRole('button', { name: 'Library', exact: true }).click();
      await checks(p, 'library', issues);
      await p.getByRole('button', { name: /My snippets/ }).click();
      await p.getByLabel('What was said').fill('Look for what you notice but no one else sees.');
      await p.getByLabel('Who said it').fill('Rick Rubin');
      await p.getByLabel('Timestamp').fill('1:02:03');
      await p.getByLabel('YouTube link').fill('https://www.youtube.com/watch?v=GpgqXCkRO-w');
      await p.getByRole('button', { name: 'Save snippet' }).click();
      const href = await p.getByRole('link', { name: 'Open at this moment' }).getAttribute('href');
      if (!href.includes('t=3723s')) issues.push(`library: timestamp link wrong (${href})`);
      // 6. me
      await p.goto(URL + '#me');
      await checks(p, 'me', issues);
      // 7. seeded user: table session
      await p.evaluate((s) => localStorage.setItem('qiyi:v1', JSON.stringify(s)), SEED);
      await p.goto(URL + '#hold');
      await p.reload();
      await p.getByText('2:30').first().waitFor({ timeout: 3000 });
      await p.locator('.tile').nth(1).click();
      const rows = await p.locator('table.rounds tbody tr').count();
      if (rows !== 8) issues.push(`hold: O2 table has ${rows} rounds`);
      await p.locator('.sheet').getByRole('button', { name: /Begin/ }).click();
      if (!(await p.locator('.sheet').getByRole('button', { name: /^Begin/ }).isDisabled())) issues.push('hold: precheck not enforced');
      for (const c of await p.locator('.sheet .check input').all()) await c.check();
      await p.locator('.sheet').getByRole('button', { name: /^Begin/ }).click();
      await p.waitForFunction(() => !document.querySelector('.play')?.disabled, null, { timeout: 15000 });
      await p.getByRole('button', { name: 'Play' }).click();
      await p.waitForTimeout(800);
      await checks(p, 'table player', issues);
      await p.screenshot({ path: `${OUT}/${slug}-table.png` });
      await p.getByRole('button', { name: 'End session' }).click();
    } catch (e) {
      issues.push('FLOW BROKE: ' + e.message.split('\n')[0]);
      await p.screenshot({ path: `${OUT}/${slug}-FAIL.png` }).catch(() => {});
    }
    const vp = dev.viewport;
    results.push({ device: name, viewport: `${vp.width}x${vp.height}`, secs: ((Date.now() - t0) / 1000).toFixed(1), issues, errors: [...new Set(errors)] });
    console.log(`${issues.length || errors.length ? '✗' : '✓'} ${name} (${vp.width}x${vp.height}) ${issues.length} issues, ${errors.length} errors`);
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(results, null, 2));
  const bad = results.filter((r) => r.issues.length || r.errors.length);
  console.log(`\n${results.length - bad.length}/${results.length} devices clean`);
  for (const r of bad) console.log(`\n${r.device}:\n  - ` + [...r.issues, ...r.errors.map((e) => 'console: ' + e)].join('\n  - '));
})();
