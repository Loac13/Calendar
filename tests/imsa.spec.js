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
  await expect(page.locator('#tabs [data-tab="calendar"]')).toHaveAttribute('aria-selected','true');
  await expect(page.locator('.month')).toHaveCount(12);
  await expect(page.locator('.year-table-header')).toBeVisible();
  await expect(page.locator('#months .event-bar')).toHaveCount(10);
  await expect(page.locator('.month').first.locator('h3')).toHaveText('January');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('local editing, rates and invoicing survive reload', async ({page}) => {
  await page.goto('/imsa/');
  await page.locator('#tabs [data-tab="agenda"]').click();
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

test('original yearly grid remains usable on a narrow iPhone width', async ({page}) => {
  await page.setViewportSize({width:320,height:700});
  await page.goto('/imsa/');
  const state=await page.evaluate(() => {
    const outer=document.getElementById('months');
    outer.scrollLeft=650;
    const diff=Math.abs(outer.querySelector('.monthName').getBoundingClientRect().left-outer.getBoundingClientRect().left);
    return {months:document.querySelectorAll('#months .month').length,scrollWidth:document.documentElement.scrollWidth,innerWidth:innerWidth,scrollLeft:outer.scrollLeft,stickyDiff:diff};
  });
  expect(state.months).toBe(12);
  expect(state.scrollWidth).toBeLessThanOrEqual(state.innerWidth);
  expect(state.scrollLeft).toBeGreaterThan(500);
  expect(state.stickyDiff).toBeLessThan(4);
  await page.locator('#months .event-bar[data-edit="roar"]').click();
  await expect(page.locator('#editor')).toBeVisible();
});
