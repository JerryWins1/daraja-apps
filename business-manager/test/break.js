/* Business Manager break tests (docs/app-design.md §7): do what a careless person does, and check nothing bad is saved.
   Run from the repo root with a local server:  python3 -m http.server 8765 &  then  node business-manager/test/break.js
   Uses the pre-installed Playwright; pdf.js and SheetJS come from business-manager/lib/. Prints PASS/FAIL per check. */
const { chromium, devices } = require('playwright');
const BASE = process.env.BM_URL || 'http://localhost:8765/business-manager/?mode=full', path = require('path');
const R = []; const ok = (name, cond, extra) => { R.push(!!cond); console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  (' + extra + ')' : '')); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 13'] }); await c.addInitScript(() => { new MutationObserver(() => { const s = document.querySelector('#djRead [data-skip]'); if(s) s.click(); }).observe(document, { childList:true, subtree:true }); });   /* v3.7: a first visit now opens the spoken welcome; these checks are about what comes after it, so they skip it */
  await c.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#djTour,#djHello,#djGuide,#djSetup,#djMenu{display:none!important;pointer-events:none!important}'; document.head.appendChild(st); }); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss());
  await p.goto(BASE); await p.evaluate(() => BM.keepDemo()); await p.waitForTimeout(600);
  const n = k => p.evaluate(k => (JSON.parse(localStorage.bizmgr_v1)[k] || []).length, k);
  // 1. Save an expense with nothing filled in
  let e0 = await n('expenses'); await p.evaluate(() => BM.addExpense()); await p.waitForTimeout(300);
  await p.click('.sheet button:has-text("Save")'); await p.waitForTimeout(300); ok('empty expense is not saved', await n('expenses') === e0);
  // 2. Letters, a minus sign, an absurd number in the amount
  const amt = await p.$('.sheet input[inputmode=decimal]');
  for (const v of ['abc', '-20', '9999999']) { await amt.fill(v); await p.fill('#eV', 'Break test'); await p.click('.sheet button:has-text("Save")'); await p.waitForTimeout(250);
    ok('amount "' + v + '" is refused, box red', await n('expenses') === e0 && await amt.evaluate(i => i.classList.contains('badnum'))); }
  await amt.fill('$1,250.50'); await p.click('.sheet button:has-text("Save")'); await p.waitForTimeout(400);
  ok('"$1,250.50" saves as 1250.5', await n('expenses') === e0 + 1 && await p.evaluate(() => JSON.parse(localStorage.bizmgr_v1).expenses.slice(-1)[0].amount) === 1250.5);
  // 3. Talk box: Save with nothing, then a double tap on Save saves once
  let r0 = await n('receipts'); await p.evaluate(() => BM.go('home')); await p.waitForTimeout(300); await p.click('#tdTalk'); await p.waitForTimeout(400);
  await p.$eval('#tkGo', x => x.click()); await p.waitForTimeout(200); ok('talk box: Save with nothing saves nothing', await n('receipts') === r0);
  await p.keyboard.type('Receipt 45 dollars Menards'); await p.waitForTimeout(300);
  await p.$eval('#tkGo', x => { x.click(); x.click(); }); await p.waitForTimeout(500); ok('talk box: double tap saves once', await n('receipts') === r0 + 1);
  // 4. A number that could be $32.95 or $3,295 waits for a tap
  r0 = await n('receipts'); await p.click('#tdTalk'); await p.waitForTimeout(400); await p.keyboard.type('Receipt 3295 Menards'); await p.waitForTimeout(300);
  await p.$eval('#tkGo', x => x.click()); await p.waitForTimeout(300); ok('3295 is not saved until $32.95 or $3,295 is tapped', await n('receipts') === r0);
  await p.keyboard.press('Escape'); await p.evaluate(() => { try{ BM.closeSheet && BM.closeSheet(); }catch(e){} });
  // 5. The wrong file: a picture given as a statement, an empty CSV
  await p.goto(BASE + '#import'); await p.waitForTimeout(500);
  await p.setInputFiles('input[type=file][accept*=".pdf"]', { name: 'photo.csv', mimeType: 'text/csv', buffer: Buffer.from('hello,world\n') }); await p.waitForTimeout(800);
  ok('a CSV with no money in it does not crash or save', errs.length === 0 && !/charges found/.test(await p.evaluate(() => document.body.innerText)));
  // 6. The same statement twice: second time, nothing new
  const sample = path.join(__dirname, '..', 'sample', 'checking-oct.pdf');
  await p.goto(BASE + '#import'); await p.waitForTimeout(500); await p.setInputFiles('input[type=file][accept*=".pdf"]', sample); await p.waitForTimeout(3000);
  ok('sample PDF reads 7 charges', /7 charges found/.test(await p.evaluate(() => document.body.innerText)));
  await p.evaluate(() => BM.saveImport()); await p.waitForTimeout(400);
  await p.goto(BASE + '#import'); await p.waitForTimeout(500); await p.setInputFiles('input[type=file][accept*=".pdf"]', sample); await p.waitForTimeout(3000);
  ok('the same PDF again adds nothing', !/charges found/.test(await p.evaluate(() => document.body.innerText)));
  ok('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); console.log(R.filter(Boolean).length + ' of ' + R.length + ' passed'); process.exit(R.every(Boolean) ? 0 : 1);
})();
