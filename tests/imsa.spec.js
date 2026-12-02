const {test, expect} = require('@playwright/test');
async function load(page){const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/imsa/');await page.waitForFunction(()=>window.calendarApp&&window.calendarV64);await expect(page.locator('#calendarOnly')).toBeVisible();return errors;}
test('full V64 IMSA grid has 12 months and 8 LMP2 work blocks plus Le Mans',async({page})=>{
 const errors=await load(page);
 await expect(page.locator('#calendarOnly .month')).toHaveCount(12);
 await expect(page.locator('#calendarOnly .laneCell[data-series="ELMS"]')).toHaveCount(0);
 await expect(page.locator('#calendarOnly .laneCell[data-series="WEC"]')).toHaveCount(0);
 const d=await page.evaluate(()=>calendarApp.runs());
 expect(d.filter(e=>e.s==='IMSA')).toHaveLength(8);
 expect(d.filter(e=>e.s==='OTHER')).toHaveLength(1);
 expect(d.some(e=>e.name.includes('Le Mans')&&e.a==='2027-05-30'&&e.b==='2027-06-15')).toBe(true);
 expect(errors).toEqual([]);
});
test('click cell, drag work segment, keep resize handles',async({page})=>{
 await page.setViewportSize({width:1550,height:950});await load(page);
 const cell=page.locator('#calendarOnly .laneCell[data-series="IMSA"][data-date="2027-04-03"]');await cell.click();await expect(cell).toHaveClass(/selected/);
 const before=await page.evaluate(()=>[...calendarApp.snapshot().selected.IMSA].sort());
 const bar=page.locator('#calendarOnly .bar.imsa.work').filter({hasText:'Sebring'}).first();await expect(bar).toBeVisible();
 const b=await bar.boundingBox();const x=b.x+Math.min(50,b.width/2),y=b.y+b.height/2;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+68,y,{steps:10});await page.mouse.up();
 const after=await page.evaluate(()=>[...calendarApp.snapshot().selected.IMSA].sort());expect(after).not.toEqual(before);
 expect(await page.locator('#calendarOnly .bar.imsa.travel[data-run-start]').count()).toBeGreaterThan(0);
});
test('horizontal scrolling works on iPhone width',async({page})=>{
 await page.setViewportSize({width:390,height:844});await load(page);
 const scroll=await page.evaluate(()=>{const el=document.getElementById('calendarOnly');el.scrollLeft=750;return el.scrollLeft;});
 expect(scroll).toBeGreaterThan(300);
});
test('previous standalone IMSA data migrates without removing backup',async({page})=>{
 const dates={roar:['2027-01-22','2027-01-24'],daytona:['2027-01-27','2027-01-31'],sebring:['2027-03-17','2027-03-21'],lemans:['2027-05-30','2027-06-15'],watkins:['2027-06-24','2027-06-27'],ctmp:['2027-07-08','2027-07-12'],roadamerica:['2027-08-05','2027-08-08'],indianapolis:['2027-09-17','2027-09-19'],petit:['2027-10-06','2027-10-09']};
 const old={version:1,assignments:Object.fromEntries(Object.entries(dates).map(([id,[start,end]])=>[id,{start,end,note:''}])),rates:{imsa:{work:330,travel:150,home:0,homeDays:0,coefficient:1},lemans:{work:440,travel:250,home:0,homeDays:0,coefficient:1}},invoices:Array(12).fill(0),limit:65000};old.invoices[0]=1234.56;
 await page.addInitScript(payload=>localStorage.setItem('loac13-imsa-lmp2-2027-v1',JSON.stringify(payload)),old);
 await load(page);
 const d=await page.evaluate(()=>({state:calendarApp.snapshot(),backup:localStorage.getItem('loac13-imsa-lmp2-2027-v1')}));
 expect(d.state.selected.IMSA).toContain('2027-07-08');
 expect(d.state.rates.IMSA.work).toBe('330');
 expect(d.state.rates.OTHER.work).toBe('440');
 expect(d.state.v64.invoices['2027'][0]).toBe(1234.56);
 expect(d.state.v64.annualLimit).toBe(65000);
 expect(d.backup).toContain('1234.56');
});
