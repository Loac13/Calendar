const {test, expect} = require('@playwright/test');

test('2027 IMSA LMP2-only schedule and Le Mans dates', async ({page}) => {
  await page.goto('/imsa/');
  await expect(page.locator('#countRaces')).toHaveText('7');
  await expect(page.locator('#countEndurance')).toHaveText('5');
  await expect(page.locator('#countSprint')).toHaveText('2');
  await expect(page.locator('#countDays')).toHaveText('48');
  await expect(page.locator('.event')).toHaveCount(9);
  await expect(page.locator('#agenda')).toContainText('Roar Before the Rolex 24');
  await expect(page.locator('#agenda')).toContainText('24 Hours of Le Mans — full assignment');
  const summary=await page.evaluate(() => {
    const ev=window.IMSA2027.events, s=window.IMSA2027.state();
    return {omitted:['Long Beach','Laguna Seca','Detroit','VIR'].every(x=>!ev.some(e=>e.name.includes(x))),roar:ev.find(e=>e.id==='roar'),lm:s.assignments.lemans,road:ev.find(e=>e.id==='roadamerica')};
  });
  expect(summary.omitted).toBe(true);
  expect(summary.roar.type).toBe('test');
  expect(summary.lm.start).toBe('2027-05-30');
  expect(summary.lm.end).toBe('2027-06-15');
  expect(summary.road.start).toBe('2027-08-05');
  expect(summary.road.end).toBe('2027-08-08');
  await page.locator('#tabs [data-tab="calendar"]').click();
  await expect(page.locator('.month')).toHaveCount(12);
  await expect(page.locator('.month').first.locator('h3')).toHaveText('January');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('local editing, rates and invoicing survive reload', async ({page}) => {
  await page.goto('/imsa/');
  await page.locator('#agenda [data-edit="ctmp"]').click();
  await page.locator('#workStart').fill('2027-07-08');
  await page.locator('#workEnd').fill('2027-07-12');
  await page.locator('#editNote').fill('Extra data engineering day');
  await page.getByRole('button',{name:'Save dates'}).click();
  await page.locator('#tabs [data-tab="tariffs"]').click();
  await page.locator('[data-rate="imsa"][data-kind="work"]').fill('300');
  await page.locator('[data-rate="imsa"][data-kind="travel"]').fill('150');
  await page.locator('#tabs [data-tab="invoices"]').click();
  await page.locator('[data-invoice="0"]').fill('1200.25');
  await page.reload();
  const state=await page.evaluate(() => window.IMSA2027.state());
  expect(state.assignments.ctmp.start).toBe('2027-07-08');
  expect(state.assignments.ctmp.end).toBe('2027-07-12');
  expect(state.rates.imsa.work).toBe(300);
  expect(state.invoices[0]).toBe(1200.25);
});
