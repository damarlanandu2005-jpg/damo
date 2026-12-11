// node view.mjs out.jpg name 'cam x,y,z' 'look x,y,z' [fov] [t]   (uses the bundle built by check.mjs)
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {execSync} from 'node:child_process';
execSync('npx esbuild check.js --bundle --format=iife --loader:.woff2=dataurl --alias:three=./node_modules/three --alias:@fontsource=./node_modules/@fontsource --outfile=bundle.js --log-level=warning', {stdio: 'inherit'});
const [out, name, cam, look, fov = 30, t = 0] = process.argv.slice(2), v = (s) => s.split(',').map(Number);
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files']});
const page = await browser.newPage(); page.on('pageerror', (e) => console.error('PAGE', e.message));
await page.goto(`file://${process.cwd()}/page.html`); await page.waitForFunction('window.ready', null, {timeout: 120000});
const u = await page.evaluate((a) => window.view(...a), [name, v(cam), v(look), +fov, +t]); writeFileSync(out, Buffer.from(u.split(',')[1], 'base64'));
await browser.close();
