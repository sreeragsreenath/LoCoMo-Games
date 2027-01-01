const { test, expect } = require('@playwright/test');
const { GAMES } = require('../web/logic.js');
const { party, start, play } = require('./helpers.js');

// One test per level, so they can all run side by side.
for (const [game, { name, levels }] of Object.entries(GAMES))
  for (const level of Object.keys(levels))
    test(`${name}, ${level}: a player can finish it`, async ({ browser }) => {
      const { tv, join, errors, close } = await party(browser);
      const phone = await join('Sam');
      await tv.locator('[data-bot=sleepy]').click();
      await play(phone, await start(tv, game, level));
      await expect(tv.getByText('Final result')).toBeVisible();
      await expect(phone.getByText('You won! 🏆')).toBeVisible();
      const sam = await tv.evaluate(() => ranking(S.r).find((e) => !isBot(e.pid)));
      expect(sam.miss, 'the one deliberate mistake').toBe(1);
      expect(await phone.evaluate(() => M.scrollHeight - M.clientHeight)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
      await close();
    });

test('bots: add, change level, remove, and race alone', async ({ browser }) => {
  const { tv, errors, close } = await party(browser);
  await expect(tv.locator('[data-pick]')).toHaveCount(8);
  for (let i = 0; i < 6; i++) await tv.locator('[data-bot=beast]').click();
  await expect(tv.locator('[data-bot=beast]')).toBeDisabled();
  await tv.locator('.lv').first().click();
  await expect(tv.locator('.lv').first()).toHaveText('Sleepy');
  await tv.locator('.lv').first().click();
  await tv.locator('.lv').first().click();
  await expect(tv.locator('.lv').first()).toHaveText('Beast');
  for (let i = 0; i < 3; i++) await tv.locator('[data-kick]').last().click();
  await expect(tv.locator('.lv')).toHaveCount(3);
  await start(tv, 'hunt', 'easy');
  await expect(tv.getByText('Final result')).toBeVisible({ timeout: 90_000 });
  expect(await tv.evaluate(() => ranking(S.r).every((e) => e.fin))).toBe(true);
  expect(errors).toEqual([]);
  await close();
});

test('teams: shuffle, switch sides and score', async ({ browser }) => {
  const { tv, join, errors, close } = await party(browser);
  const phone = await join('Sam');
  const late = await join('Sam'); // the same name gets a number
  await expect(late.locator('#h1')).toHaveText('Sam 2');
  for (let i = 0; i < 4; i++) await tv.locator('[data-bot=clever]').click();
  await tv.getByRole('button', { name: 'Teams: off' }).click();
  await expect(tv.locator('.t0 .ps > span')).toHaveCount(3);
  await expect(tv.locator('.t1 .ps > span')).toHaveCount(3);
  // Everything fits on a laptop-sized screen without scrolling.
  expect(await tv.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(810);
  const shuffles = new Set();
  for (let i = 0; i < 12; i++) {
    await tv.getByRole('button', { name: 'Shuffle teams' }).click();
    shuffles.add(
      await tv.evaluate(() =>
        Object.values(S.pl)
          .map((p) => p.team)
          .join(''),
      ),
    );
  }
  expect(shuffles.size).toBeGreaterThan(1);
  await tv.locator('.t0 [data-sw]').first().click();
  await expect(tv.locator('.t1 .ps > span')).toHaveCount(4);
  await expect(phone.locator('#h1')).toHaveText(/^Sam · Team (Blue|Red)$/);
  const round = await start(tv, 'math', 'easy');
  await Promise.all([play(phone, round), play(late, round)]);
  await expect(tv.getByText('Final result')).toBeVisible();
  const [total, points] = await tv.evaluate(() => [S.ts, S.r.tp]);
  expect(total).toEqual(points);
  await expect(phone.getByText(/Your team|The teams tied/)).toBeVisible();
  expect(errors).toEqual([]);
  await close();
});

test('a race survives refreshing the TV and the phone', async ({ browser }) => {
  const { tv, join, errors, close } = await party(browser);
  const phone = await join('Sam');
  const round = await start(tv, 'sudoku', 'mini');
  await expect(phone.locator('#bd')).toBeVisible();
  await tv.waitForTimeout(1200);
  await tv.reload();
  await phone.reload();
  await expect(phone.locator('#bd')).toBeVisible();
  await play(phone, round);
  await expect(phone.getByText('You won! 🏆')).toBeVisible();
  expect(errors).toEqual([]);
  await close();
});

test('phones can throw emoji, and names are never run as code', async ({ browser }) => {
  const { tv, join, errors, close } = await party(browser);
  const phone = await join('<img src=x>');
  await phone.getByRole('button', { name: 'Throw 🔥' }).click();
  await expect(tv.locator('#rx')).toContainText('🔥<img src=x>');
  expect(await tv.locator('img[src=x]').count()).toBe(0);
  expect(errors).toEqual([]);
  await close();
});

test('leaderboard: congratulates the winner, and can be closed', async ({ browser }) => {
  const { tv, join, errors, close } = await party(browser);
  await tv.getByRole('button', { name: 'Leaderboard' }).click();
  await expect(tv.getByText('The podium is empty!')).toBeVisible();
  await tv.keyboard.press('Escape');
  await expect(tv.locator('#pod')).toBeHidden();

  for (const name of ['Ana', '<b>Leo</b>', 'Priya', 'Omar']) await join(name);
  const points = (list) => tv.evaluate((l) => Object.values(S.pl).forEach((p, i) => (p.pts = l[i])), list);
  await points([10, 30, 20, 5]);
  await tv.getByRole('button', { name: 'Leaderboard' }).click();
  await expect(tv.locator('#ph')).toHaveText('Congrats, <b>Leo</b>!');
  await expect(tv.locator('#ps .s0')).toContainText('30 points');
  await expect(tv.locator('#pl')).toHaveText(/4\.\s*Omar 5/);
  expect(await tv.evaluate(() => $('pod').scrollHeight <= innerHeight)).toBe(true);
  await tv.getByRole('button', { name: 'Back to the party' }).click();

  await points([30, 30, 20, 5]);
  await tv.getByRole('button', { name: 'Leaderboard' }).click();
  await expect(tv.locator('#ph')).toHaveText('Congrats, Ana and <b>Leo</b>!');
  expect(errors).toEqual([]);
  await close();
});

test('music: starts on the first click, follows the game, and has its own mute button', async ({ browser }) => {
  const { tv, errors, close } = await party(browser);
  // Listens to the music for a moment and returns how loud it got.
  const loudness = () =>
    tv.evaluate(async () => {
      if (!Music.bus) return 0;
      const a = ac.createAnalyser();
      const d = new Float32Array(a.fftSize);
      Music.bus.connect(a);
      await new Promise((r) => setTimeout(r, 400));
      let max = 0;
      for (let i = 0; i < 40; i++) {
        a.getFloatTimeDomainData(d);
        max = Math.max(max, ...d.map(Math.abs));
        await new Promise((r) => setTimeout(r, 20));
      }
      Music.bus.disconnect(a);
      return max;
    });
  const music = tv.getByRole('button', { name: /Music:/ });
  const sound = tv.getByRole('button', { name: /Sounds:/ });
  await music.click(); // the first click starts the music instead of turning it off
  await expect(music).toHaveText('🎵 Music: on');
  await expect(tv.locator('#ah')).toBeHidden();
  expect(await loudness()).toBeGreaterThan(0.01);
  // Each button leaves the other alone.
  await sound.click();
  await expect(sound).toHaveText('🔊 Sounds: off');
  await expect(music).toHaveText('🎵 Music: on');
  expect(await loudness()).toBeGreaterThan(0.01);
  await music.click();
  await sound.click();
  await expect(music).toHaveText('🎵 Music: off');
  await expect(sound).toHaveText('🔊 Sounds: on');
  expect(await loudness()).toBeLessThan(0.001);
  await music.click();

  expect(await tv.evaluate(() => mood())).toBe('lobby');
  await tv.locator('[data-bot=beast]').click();
  await start(tv, 'hunt', 'easy');
  expect(await tv.evaluate(() => mood())).toBe('race');
  await tv.evaluate(() => (S.r.start = Date.now() - S.r.limit + 20_000));
  expect(await tv.evaluate(() => mood())).toBe('rush');
  await tv.evaluate(() => finish());
  expect(await tv.evaluate(() => mood())).toBe('party');
  await tv.reload();
  await expect(music).toHaveText('🎵 Music: on');
  expect(errors).toEqual([]);
  await close();
});
