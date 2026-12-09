/* ============================================================
   تست خوانایی — انبار امین
   قاعده: کارت «اتصال آنلاین» در هر دو تم زمینهٔ تیره دارد، پس متنش
   باید روشن باشد (نسبت کنتراست ≥ 4.5). در نسخه‌ی قبل در تم روز،
   عنوان کارت و نوار وضعیت با رنگ تیره روی زمینه‌ی تیره دیده نمی‌شدند.
   اجرا: node --test e2e/theme.dom.test.js
   ============================================================ */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./harness');

const css = () => fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

function relLum(hex) {
  const h = hex.replace('#', '');
  const ch = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
function ratio(a, b) {
  const l1 = relLum(a), l2 = relLum(b);
  return +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

test('کارت اتصال آنلاین در تم روز متن روشن دارد (عنوان و نوار وضعیت)', () => {
  const s = css();
  const block = s.match(/\/\* v5\.9\.0[^]*$/);
  assert.ok(block, 'بلوک اصلاح v5.9.0 در styles.css نیست');
  assert.ok(/#cloudPanel #cloudStatus[^{]*\{[^}]*color:\s*#f3ecdb\s*!important/.test(block[0]),
    'رنگ نوار وضعیت روشن نشده');
  assert.ok(/#cloudPanel \.cloud-login-brand strong[^{]*\{[^}]*color:\s*#f3ecdb\s*!important/.test(block[0]),
    'رنگ عنوان کارت روشن نشده');
});

test('زمینهٔ کارت تیره است، پس متن روشن کنتراست کافی دارد', () => {
  const s = css();
  const m = s.match(/#cloudPanel\s*\{[^}]*background:\s*(#[0-9a-fA-F]{6})/);
  assert.ok(m, 'رنگ زمینهٔ کارت پیدا نشد');
  const panelBg = m[1];
  const r = ratio('#f3ecdb', panelBg);
  assert.ok(r >= 4.5, 'کنتراست متن روی کارت ' + r + ' است (کمتر از 4.5)');
});

test('تم شب هم دست‌نخورده مانده (متن روشن روی کارت)', () => {
  const s = css();
  const m = s.match(/body\.theme-dark #cloudPanel #cloudStatus\s*\{[^}]*color:\s*(#[0-9a-fA-F]{6})\s*!important/);
  assert.ok(m, 'قاعده‌ی شب برای نوار وضعیت پیدا نشد');
  const panelBgMatch = s.match(/#cloudPanel\s*\{[^}]*background:\s*(#[0-9a-fA-F]{6})/);
  assert.ok(ratio(m[1], panelBgMatch[1]) >= 4.5, 'کنتراست شب کم است');
});

test('پنجره‌ی بررسی سلامت در هر دو تم رنگ ثابت و خوانا دارد', () => {
  const s = css();
  const block = s.match(/\/\* v5\.9\.1[^]*$/);
  assert.ok(block, 'بلوک v5.9.1 در styles.css نیست');
  const b = block[0];
  assert.ok(/\.hc-panel\s*\{[^}]*background:\s*#ffffff\s*!important/.test(b), 'زمینه‌ی روز تعیین نشده');
  assert.ok(/\.hc-title\s*\{[^}]*color:\s*#8f1d2c\s*!important/.test(b), 'رنگ عنوان روز تعیین نشده');
  assert.ok(/body\.theme-dark \.hc-panel\s*\{[^}]*background:\s*#1c1c1f\s*!important/.test(b), 'زمینه‌ی شب تعیین نشده');
  assert.ok(/body\.theme-dark \.hc-title\s*\{[^}]*color:\s*#f2a9b3\s*!important/.test(b), 'رنگ عنوان شب تعیین نشده');
  assert.ok(ratio('#8f1d2c', '#ffffff') >= 4.5, 'کنتراست عنوان در روز کم است');
  assert.ok(ratio('#f2a9b3', '#1c1c1f') >= 4.5, 'کنتراست عنوان در شب کم است');
});

test('پنجره‌ی سلامت از کلاس استفاده می‌کند، نه رنگ تابع تم', () => {
  const js = fs.readFileSync(path.join(ROOT, 'addons.js'), 'utf8');
  assert.ok(/class="hc-panel"/.test(js), 'پنل کلاس hc-panel ندارد');
  assert.ok(/class="hc-title"/.test(js), 'عنوان کلاس hc-title ندارد');
  assert.ok(!/background:#fff;color:#1d1d1f;border-radius:18px 18px 0 0/.test(js), 'رنگ ثابت قدیمی هنوز داخل تابع است');
});

test('Signature r2 disables legacy automatic theme switching and hides its control', () => {
  const js = fs.readFileSync(path.join(ROOT, 'signature.js'), 'utf8');
  const styles = fs.readFileSync(path.join(ROOT, 'signature.css'), 'utf8');
  assert.ok(/localStorage\.setItem\(['"]themeAuto['"],['"]0['"]\)/.test(js),
    'legacy auto-theme preference must be disabled in Signature r2');
  assert.ok(/[^{}]*#autoThemeBtn[^{}]*\{[^}]*display:none!important/.test(styles),
    'legacy automatic theme control must be hidden');
});

test('Signature r2 themes legacy JS overlays inside the visual layer only', () => {
  const js = fs.readFileSync(path.join(ROOT, 'signature.js'), 'utf8');
  const styles = fs.readFileSync(path.join(ROOT, 'signature.css'), 'utf8');
  assert.ok(/function themeLegacySheet\(/.test(js), 'runtime tagging of legacy sheets is missing');
  assert.ok(/themeLegacySheet\(n\)/.test(js), 'the body observer does not tag newly added overlays');
  assert.ok(/body\.signature-ui \.signature-legacy-sheet\{[^}]*var\(--sig-card\)/.test(styles),
    'legacy sheet background is not tied to the active theme');
  assert.ok(/\[style\*="#1d1d1f"\]/.test(styles), 'hardcoded dark text is not overridden');
  assert.ok(/\.amin-document/.test(js), 'print documents must keep their own white stylesheet');
  for (const f of ['app.js', 'addons.js']) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(!/signature-legacy-sheet/.test(src), 'operational code must not depend on the visual layer');
  }
});

test('native print keeps a light page background in the night theme', () => {
  const styles = fs.readFileSync(path.join(ROOT, 'signature.css'), 'utf8');
  const decl = styles.indexOf('html body.signature-ui.signature-ui.signature-ui.theme-dark{background:#fff!important');
  assert.ok(decl > -1, 'print override for the themed body is missing');
  const block = styles.lastIndexOf('@media print{', decl);
  assert.ok(block > -1 && block < decl, 'the override must live inside @media print');
  assert.ok(/color-scheme:light!important/.test(styles.slice(decl, decl + 220)),
    'print must switch form controls to light');
  assert.ok(/#receipt\{background:#fff!important/.test(styles.slice(decl, decl + 400)),
    'the receipt container must stay white too');
});

test('readability fixes stay in the visual layer and never leak into print', () => {
  const styles = fs.readFileSync(path.join(ROOT, 'signature.css'), 'utf8');
  const must = [
    [/:is\(\.btn-danger[^{]*\{[^}]*background-color:#b91c1c/, 'danger button keeps a solid red background'],
    [/\.load-bar-meta|--load-tx:var\(--sig-muted\)/, 'loading labels are no longer forced white'],
    [/tr\.dsize td/, 'size-band rows get readable ink'],
    [/\.item-row :is\(label/, 'legacy light item rows get dark ink'],
    [/\.dband\{filter:brightness/, 'daily report band is dimmed for white labels'],
    [/theme-dark :is\(#dailyTableWrap,#tab-daily\) tbody td/, 'plain report rows are themed in the night mode'],
    [/theme-dark :is\(#tab-daily, \.daily-table-wrap, \.table-wrap\) tr\.dsize/, 'daily size rows are themed'],
  ];
  for (const [re, why] of must) assert.ok(re.test(styles), why + ' (missing rule)');
  const printBlock = styles.slice(styles.lastIndexOf('@media print{'));
  assert.ok(!/dband\{filter/.test(printBlock), 'report band styling must not be injected into print');
  assert.ok(/#fff!important/.test(printBlock), 'print must stay white');
});

test('runtime tagging targets legacy bottom sheets but not white document hosts', async () => {
  const { seed, bootPage } = require('./harness');
  const { window } = await bootPage(seed());
  const doc = window.document;
  const mk = (bg) => {
    const ov = doc.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;background:' + bg + ';z-index:100005;display:flex';
    const sheet = doc.createElement('div');
    sheet.setAttribute('style', 'background:#fff;border-radius:18px 18px 0 0;padding:14px');
    ov.appendChild(sheet);
    doc.body.appendChild(ov);
    return sheet;
  };
  const legacy = mk('rgba(0,0,0,.45)');
  const documentHost = mk('#ffffff');
  await new Promise(r => setTimeout(r, 0)); // let the MutationObserver flush
  assert.ok(legacy.classList.contains('signature-legacy-sheet'), 'legacy overlay was not tagged');
  // jsdom does not fully resolve var() + !important in getComputedStyle, so we
  // verify the CSS selector actually matches instead of asserting a colour value.
  assert.ok(legacy.matches('body.signature-ui .signature-legacy-sheet'),
    'the theme rule selector does not match the tagged sheet');
  assert.ok(!documentHost.classList.contains('signature-legacy-sheet'),
    'white document/print host must stay light');
  window.close();
});

test.after(() => setTimeout(() => process.exit(0), 50));
