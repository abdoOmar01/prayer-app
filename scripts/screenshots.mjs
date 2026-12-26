/**
 * Redraws the README pictures: docs/screenshots/*.png and docs/banner.png.
 *
 *   npm install --no-save playwright @fontsource/roboto
 *   npx playwright install chromium
 *   npx expo export -p web
 *   node scripts/screenshots.mjs [folder with the web build, default: dist]
 *
 * It opens the web build at phone size with sample data and a fixed clock, so
 * the pictures only change when the app does. The Qibla screen isn't included:
 * a browser has no compass, so that one has to come from a phone.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = resolve(process.argv[2] ?? join(ROOT, 'dist'));
const DOCS = join(ROOT, 'docs');
const OUT = join(DOCS, 'screenshots');

const TIME_ZONE = 'Asia/Riyadh';
const SCREEN = { width: 392, height: 808 };
const STATUS_BAR = 36;
const GESTURE_BAR = 20;

const DAY = '2026-10-20T13:24:00+03:00';
const NIGHT = '2026-10-20T19:36:00+03:00';
const RAMADAN = '2026-03-03T16:48:00+03:00';

/** Sample data: a public place, so no one's real location ends up in the README. */
const MAKKAH = { latitude: 21.42664, longitude: 39.82563, countryCode: 'SA', source: 'manual', updatedAt: 0 };
const EN = { onboarded: true, language: 'en', theme: 'light', location: { ...MAKKAH, name: 'Makkah, Saudi Arabia' } };
const AR = { ...EN, language: 'ar', arabicNumerals: true, location: { ...MAKKAH, name: 'مكة المكرمة، المملكة العربية السعودية' } };

const SHOTS = [
  { name: 'today', at: DAY, prayed: 2, path: '/', settings: EN },
  { name: 'today-dark', bannerOnly: true, at: NIGHT, prayed: 4, path: '/', settings: { ...EN, theme: 'dark' } },
  { name: 'today-arabic', at: DAY, prayed: 2, path: '/', settings: AR },
  { name: 'ramadan', at: RAMADAN, prayed: 3, path: '/', settings: EN },
  { name: 'tracker', at: NIGHT, prayed: 4, path: '/tracker', settings: EN },
  { name: 'adhkar', at: NIGHT, prayed: 4, path: '/adhkar/evening', settings: { ...EN, theme: 'dark' } },
  { name: 'timetable', at: DAY, prayed: 2, path: '/timetable', settings: EN },
];

/** 30 days of prayers, mostly on time, with a full streak for the last 12 days. `prayed` is how many so far today. */
function sampleTracker({ at, prayed }) {
  const days = {};
  for (let ago = 0; ago < 30; ago++) {
    const key = new Date(Date.parse(at) - ago * 86400_000).toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
    const log = { fajr: 'onTime', dhuhr: 'onTime', asr: 'onTime', maghrib: 'onTime', isha: 'onTime' };
    if (ago === 0) for (const later of Object.keys(log).slice(prayed)) delete log[later];
    if (ago % 5 === 3) log.asr = 'late';
    if (ago === 13 || ago === 21) log.fajr = 'missed';
    days[key] = log;
  }
  return { days, qada: { fajr: 2, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } };
}

/** What the app would have saved, keyed as in src/store/. */
const storageFor = ({ settings, at, prayed }) => ({
  settings: { state: settings, version: 2 },
  tracker: { state: sampleTracker({ at, prayed }), version: 2 },
  adhkar: { state: { day: at.slice(0, 10), counts: { 'evening-0': 1 } }, version: 1 },
});

const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const packageFile = (name, file) => join(dirname(require.resolve(`${name}/package.json`)), file);
const fontFace = (family, weight, url) =>
  `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(${url}); }`;

/** Android's system font, so English looks as it does on a phone. */
const ROBOTO = [400, 500, 600, 700]
  .map((w) => fontFace('Roboto', w, dataUrl(packageFile('@fontsource/roboto', `files/roboto-latin-${w}-normal.woff2`), 'font/woff2')))
  .join('\n');
const AMIRI = fontFace(
  'Amiri',
  700,
  dataUrl(packageFile('@expo-google-fonts/amiri', '700Bold/Amiri_700Bold.ttf'), 'font/ttf'),
);

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg',
};

/**
 * The browser version differs from the Android app in four ways; this undoes
 * them by editing the page and its scripts on the way to the browser.
 * - It keeps no space for a status bar or gesture bar: Expo Router's insets are 0.
 * - Arabic keeps the left-to-right layout, because react-native-web's
 *   I18nManager can't be switched. Say right-to-left, as a phone set to it does.
 * - English uses the browser's own font. Android's is Roboto.
 * - Browsers shrink text that doesn't fit, which cuts off the tab labels.
 */
async function behaveLikeAndroid(context, rtl) {
  const edits = [
    ['Object.freeze({top:0,right:0,bottom:0,left:0})', `({top:${STATUS_BAR},right:0,bottom:${GESTURE_BAR},left:0})`],
    ['-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto', 'Roboto'],
    ['system-ui, "Segoe UI", Roboto', 'Roboto'],
  ];
  const I18N = 'allowRTL(){},forceRTL(){},getConstants(){return{isRTL:!1}}';
  if (rtl) edits.push([I18N, `isRTL:!0,${I18N.replace('!1', '!0')}`]);

  const missing = new Set(edits.map(([from]) => from));
  await context.route('**/*.js', async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    for (const [from, to] of edits) {
      if (body.includes(from)) missing.delete(from);
      body = body.replaceAll(from, to);
    }
    await route.fulfill({ response, body });
  });
  await context.route((url) => !extname(url.pathname), async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace('<html', rtl ? '<html dir="rtl"' : '<html')
      .replace('</head>', `<style>${ROBOTO} #root a > div { flex-shrink: 0; } ::-webkit-scrollbar { display: none; }</style></head>`);
    await route.fulfill({ response, body });
  });
  return () => {
    if (missing.size) throw new Error(`Not in the web build any more; update behaveLikeAndroid(): ${[...missing].join(' | ')}`);
  };
}

/** Serves the web build; any path that isn't a file gets index.html, like the real router needs. */
function serve() {
  const server = createServer(async (req, res) => {
    const file = normalize(join(WEB, decodeURIComponent(new URL(req.url, 'http://localhost').pathname)));
    const send = (body, type) => res.writeHead(200, { 'content-type': type }).end(body);
    if (file.startsWith(WEB + sep) && extname(file)) {
      try {
        return send(await readFile(file), TYPES[extname(file)] ?? 'application/octet-stream');
      } catch {
        return res.writeHead(404).end();
      }
    }
    return send(await readFile(join(WEB, 'index.html')), 'text/html');
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

/** Opens one screen of the app and returns a picture of it. */
async function capture(browser, origin, shot) {
  const context = await browser.newContext({
    viewport: SCREEN,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    timezoneId: TIME_ZONE,
    locale: 'en-GB',
    reducedMotion: 'reduce',
  });
  const rtl = shot.settings.language === 'ar';
  const checkPatched = await behaveLikeAndroid(context, rtl);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date(shot.at));
  await page.addInitScript((storage) => {
    for (const [key, value] of Object.entries(storage)) localStorage.setItem(key, JSON.stringify(value));
  }, storageFor(shot));
  await page.goto(origin + shot.path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  if (rtl) {
    // React Native swaps left and right for right-to-left text; browsers take them literally.
    await page.evaluate(() => {
      const swap = { left: 'right', right: 'left' };
      for (const el of document.querySelectorAll('#root *')) {
        const to = swap[getComputedStyle(el).textAlign];
        if (to) el.dataset.align = to;
      }
      for (const el of document.querySelectorAll('[data-align]')) el.style.textAlign = el.dataset.align;
    });
  }
  checkPatched();
  if (errors.length) throw new Error(`${shot.name}: ${errors.join('; ')}`);
  const png = (await page.screenshot()).toString('base64');
  await context.close();
  return png;
}

/** Draws the phone around a picture, with a plain status bar and gesture bar. */
function phone(png, { at, settings }) {
  const ink = settings.theme === 'dark' ? '#ECF1EE' : '#13221E'; // `text` in src/theme.ts
  const time = new Date(at).toLocaleTimeString('en-GB', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' });
  return `<div class="phone"><div class="screen" style="color:${ink}">
    <img src="data:image/png;base64,${png}">
    <div class="status"><span>${time}</span><i></i>
      <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="18" height="10" rx="3" fill="none" stroke="${ink}"/><rect x="2" y="2" width="12" height="7" rx="1.5" fill="${ink}"/><rect x="20" y="3.5" width="1.6" height="4" rx=".8" fill="${ink}"/></svg>
    </div>
    <div class="gesture"></div>
  </div></div>`;
}

const PHONE_CSS = `
  ${ROBOTO}
  * { box-sizing: border-box; margin: 0; }
  .phone { width: ${SCREEN.width + 20}px; padding: 10px; border-radius: 52px; background: #17201d; box-shadow: inset 0 0 0 2px #46534e; }
  .screen { border-radius: 42px; overflow: hidden; position: relative; }
  .screen img { display: block; width: 100%; }
  .status { position: absolute; inset: 0 0 auto; height: ${STATUS_BAR}px; padding: 4px 26px 0; display: flex; align-items: center; justify-content: space-between; font: 500 14px Roboto; }
  .status i { position: absolute; left: 50%; top: 11px; width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: #0b0f0e; }
  .gesture { position: absolute; left: 50%; bottom: 8px; width: 120px; height: 4px; margin-left: -60px; border-radius: 2px; background: currentColor; opacity: .55; }
`;

const BANNER_CSS = `
  ${AMIRI}
  body { width: 1280px; height: 640px; overflow: hidden; position: relative; background: linear-gradient(#15705E, #0A4438); color: #F7F3E8; font-family: Roboto; }
  .words { position: absolute; left: 72px; top: 0; height: 640px; width: 540px; display: flex; flex-direction: column; justify-content: center; }
  .words svg { width: 132px; height: 132px; margin-left: -18px; }
  h1 { font: 700 84px/1.25 Roboto; letter-spacing: -1.5px; display: flex; align-items: baseline; gap: 26px; }
  h1 span { font: 700 84px/1.25 Amiri; letter-spacing: 0; color: #E8C35A; }
  p { font-size: 29px; line-height: 1.4; margin-top: 10px; opacity: .92; }
  .phone { position: absolute; zoom: .74; }
  .phone.front { left: ${622 / 0.74}px; top: ${64 / 0.74}px; }
  .phone.back { left: ${938 / 0.74}px; top: ${132 / 0.74}px; }
`;

async function draw(page, css, body, file, target) {
  await page.setContent(`<style>${css}</style>${body}`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  await page.locator(target).screenshot({ path: file, omitBackground: true });
  console.log(file);
}

mkdirSync(OUT, { recursive: true });
const server = await serve();
const browser = await chromium.launch();
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const images = await Promise.all(SHOTS.map((shot) => capture(browser, origin, shot)));
  const phones = Object.fromEntries(SHOTS.map((shot, i) => [shot.name, phone(images[i], shot)]));

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  for (const { name, bannerOnly } of SHOTS) {
    if (!bannerOnly) await draw(page, PHONE_CSS, phones[name], join(OUT, `${name}.png`), '.phone');
  }

  const icon = readFileSync(join(ROOT, 'assets/icon.svg'), 'utf8').replace('<rect width="1024" height="1024" fill="url(#g)"/>', '');
  await draw(
    page,
    PHONE_CSS + BANNER_CSS,
    `<div class="words">${icon}<h1>Qurrah <span lang="ar" dir="rtl">قُرَّة</span></h1><p>Prayer times, Azan, Qibla and adhkar, calculated on your phone</p></div>
     ${phones['today-dark'].replace('"phone"', '"phone back"')}${phones.today.replace('"phone"', '"phone front"')}`,
    join(DOCS, 'banner.png'),
    'body',
  );
} finally {
  await browser.close();
  server.close();
}
