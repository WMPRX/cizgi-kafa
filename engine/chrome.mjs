// chrome.mjs — finds a Chrome / Chromium for puppeteer-core. Set CHROME_PATH to use a different browser.
import fs from 'node:fs';
import path from 'node:path';

// a Chromium that Playwright installed (~/.cache/ms-playwright or PLAYWRIGHT_BROWSERS_PATH)
function playwright() {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', process.env.HOME && path.join(process.env.HOME, '.cache/ms-playwright')].filter(Boolean);
  const out = [];
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).filter(d => /^chromium-\d+$/.test(d)).sort().reverse())
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-win/chrome.exe']) out.push(path.join(r, d, sub));
  }
  return out;
}
export function findChrome() {
  if (process.env.CHROME_PATH && !fs.existsSync(process.env.CHROME_PATH)) {
    console.error(`CHROME_PATH bulunamadı / not found: ${process.env.CHROME_PATH}`);
    process.exit(1);
  }
  const local = process.env.LOCALAPPDATA;
  const list = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
    ...playwright(),
  ].filter(Boolean);
  const hit = list.find(p => fs.existsSync(p));
  if (!hit) {
    console.error('Chrome bulunamadı / Chrome not found. Kurun ya da yolunu verin / install it or set CHROME_PATH, e.g.\n' +
      '  CHROME_PATH="/path/to/chrome" node render.mjs <story>');
    process.exit(1);
  }
  return hit;
}
