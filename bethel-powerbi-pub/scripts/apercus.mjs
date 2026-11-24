// Rend des images-clés de contrôle : node scripts/apercus.mjs <composition> <dossier> <frame> [frame…]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';

const [comp, dossier, ...frames] = process.argv.slice(2);
const exe = process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser});
for (const fr of frames) {
  await renderStill({composition, serveUrl, frame: Number(fr), output: path.join(dossier, `${comp}_${String(fr).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, puppeteerInstance: browser, browserExecutable: exe});
  console.log('ok', fr);
}
await browser.close({silent: true});
