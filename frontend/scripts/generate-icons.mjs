import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { chromium } from 'playwright'

const publicDir = resolve('public')
const outputDir = resolve(publicDir, 'icons')
const logo = await readFile(resolve(publicDir, 'favicon.svg'), 'utf8')

await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })

async function renderIcon(filename, size, purpose = 'any') {
  const fullBleed = purpose !== 'any'
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`
    <!doctype html>
    <style>
      * { box-sizing: border-box; }
      html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }
      svg { display: block; width: 100%; height: 100%; }
      ${fullBleed ? '#tile-shape { rx: 0; }' : ''}
      ${purpose === 'maskable' ? '#icon-mark { transform-origin: center; transform: scale(0.86); }' : ''}
    </style>
    ${logo}
  `)
  await page.screenshot({
    path: resolve(outputDir, filename),
    omitBackground: !fullBleed,
  })
}

await renderIcon('icon-192.png', 192)
await renderIcon('icon-512.png', 512)
await renderIcon('icon-maskable-192.png', 192, 'maskable')
await renderIcon('icon-maskable-512.png', 512, 'maskable')
await renderIcon('apple-touch-icon.png', 180, 'apple-touch')

await browser.close()
process.stdout.write('PWA icons generated from public/favicon.svg.\n')
