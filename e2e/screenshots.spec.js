const { test, expect } = require('@playwright/test');
const { party, start, play } = require('./helpers.js');

// Refreshes the pictures in docs/. Run with: npm run screenshots
test.skip(!process.env.SCREENSHOTS, 'Only runs for npm run screenshots');

const shot = (page, name) => page.screenshot({ path: `docs/${name}.jpg`, type: 'jpeg', quality: 88 });

test('screenshots', async ({ browser }) => {
  const { tv, join, close } = await party(browser);
  const phones = [];
  for (const name of ['Ana', 'Leo', 'Priya', 'Omar']) phones.push(await join(name));
  const [ana, leo, priya] = phones;
  await shot(ana, 'phone-lobby');
  await leo.evaluate(() => {
    ed = 0;
    key = '';
    st.n = null;
    M.replaceChildren(...form());
  });
  await shot(leo, 'phone-join');
  for (const b of ['sleepy', 'clever', 'beast']) await tv.locator(`[data-bot=${b}]`).click();
  await expect(tv.locator('#tot .av[src^="data:image/jpeg"]')).toHaveCount(4);
  await tv.waitForTimeout(600);
  await shot(tv, 'tv-games');
  await tv.getByRole('button', { name: 'Teams: off' }).click();
  await ana.getByRole('button', { name: 'Throw 🔥' }).click();
  await priya.getByRole('button', { name: 'Throw 😂' }).click();
  await tv.waitForTimeout(900);
  await shot(tv, 'tv-teams');

  await start(tv, 'scramble', 'hard');
  await expect(leo.locator('#slots')).toBeVisible();
  await shot(leo, 'phone-scramble');
  await start(tv, 'sudoku', 'easy');
  await expect(priya.locator('#bd')).toBeVisible();
  await priya.locator('#bd button').nth(40).dispatchEvent('pointerdown');
  await shot(priya, 'phone-sudoku');

  const round = await start(tv, 'hunt', 'medium');
  const racing = play(ana, round);
  await tv.waitForTimeout(13_000);
  await shot(tv, 'tv-race');
  await racing;
  await play(leo, round);
  await tv.evaluate(() => finish());
  await expect(tv.getByText('Final result')).toBeVisible();
  await priya.getByRole('button', { name: 'Throw 👏' }).click();
  await tv.waitForTimeout(1300);
  await shot(tv, 'tv-results');
  await tv.getByRole('button', { name: 'Leaderboard' }).click();
  await tv.waitForTimeout(1300);
  await shot(tv, 'tv-podium');
  await close();
});
