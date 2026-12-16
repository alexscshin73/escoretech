/* Run with PLAYWRIGHT_MODULE and FIREFOX_EXECUTABLE pointing to installed browser tooling. */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { firefox } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await firefox.launch({ headless: true, ...(process.env.FIREFOX_EXECUTABLE ? { executablePath: process.env.FIREFOX_EXECUTABLE } : {}) });
  const base = process.argv[2] || 'http://127.0.0.1:3201';
  const labels = { ko: '한국어', en: 'English (United States)', es: 'Español (México)' };
  try {
    for (const width of [1440, 390]) {
      for (const locale of ['ko', 'en', 'es']) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await context.newPage();
        page.setDefaultTimeout(15000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const check = async (expected = locale) => {
          await page.waitForFunction(l => document.documentElement.lang === l, expected);
          await page.waitForTimeout(150);
          assert.equal(await page.locator('html').getAttribute('lang'), expected);
          assert.equal(await page.evaluate(() => localStorage.getItem('escoretech.locale')), expected);
        };
        const menu = async () => {
          if (width < 1024) {
            const toggle = page.locator('button[aria-controls="mobile-navigation"]');
            if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
          }
          return page.locator(width < 1024 ? '#mobile-navigation' : 'header nav');
        };
        await page.goto(base + '/');
        await page.getByRole('button', { name: labels[locale], exact: true }).filter({ visible: true }).click();
        await check();
        const documentId = await page.evaluate(() => {
          window.__languageNavigationDocument = crypto.randomUUID();
          window.__languageFrames = [];
          const sample = () => {
            const flags = [...document.querySelectorAll('header button[aria-pressed="true"]')].map(e => e.getAttribute('aria-label'));
            window.__languageFrames.push({lang:document.documentElement.lang, flags});
            window.__languageFrameId = requestAnimationFrame(sample);
          };
          window.__languageFrameId = requestAnimationFrame(sample);
          return window.__languageNavigationDocument;
        });
        const noFlash = async () => {
          const snapshot = await page.evaluate(() => ({id:window.__languageNavigationDocument, frames:window.__languageFrames}));
          assert.equal(snapshot.id, documentId, 'menu must preserve the current document');
          assert(snapshot.frames.length > 0);
          assert(snapshot.frames.every(frame => frame.lang === locale && frame.flags.every(label => label === labels[locale])), 'language changed during a rendered frame');
          await page.waitForFunction(() => window.scrollY < 90).catch(async error => { throw new Error(`Top reset failed: ${page.url()} scrollY=${await page.evaluate(() => window.scrollY)}: ${error.message}`); });
        };
        const hrefs = await (await menu()).locator('a').evaluateAll(ns => ns.map(n => n.getAttribute('href')));
        for (const href of hrefs) {
          await (await menu()).locator(`a[href="${href}"]`).first().click();
          await page.waitForURL(url => url.pathname.replace(/\/$/, '') === href.replace(/\/$/, ''));
          await check(); await noFlash();
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        }
        for (const section of ['insight-categories', 'about-pages']) {
          await (await menu()).locator(`button[aria-controls="${width < 1024 ? 'mobile-' : ''}${section}"]`).first().click();
          await page.waitForURL(url => section === 'about-pages' ? url.pathname === '/' : url.pathname.includes(`/insights/${locale}`));
          await check(); await noFlash();
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        }
        await (await menu()).locator(`button[aria-controls="${width < 1024 ? 'mobile-' : ''}about-pages"]`).first().click();
        await noFlash();
        await page.evaluate(() => cancelAnimationFrame(window.__languageFrameId));
        await page.reload(); await check();
        await page.goto(base + '/insights/');
        await page.waitForURL(`**/insights/${locale}/`); await check();
        await page.goto(base + '/insights/en/'); await check('en');
        await page.goto(base + '/solutions/'); await check('en');
        await page.goBack(); await check('en');
        await page.goto(base + '/');
        await page.evaluate(() => localStorage.setItem('escoretech.locale', 'invalid'));
        await page.reload();
        await page.waitForFunction(() => document.documentElement.lang === 'es');
        assert.deepEqual(errors, []);
        await context.close();
        console.log(`PASS ${width}px ${locale}: menu no-reload/no-language-flash frames and top reset, Insights/About buttons, reload, redirect, direct URL, back, invalid storage`);
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
