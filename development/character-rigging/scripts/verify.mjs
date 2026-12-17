import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { checkMotion } from './poses.mjs'
const [file, output] = process.argv.slice(2)
if (!file || !output) throw Error('node verify.mjs offline-game.html new-output-directory')
await mkdir(output)
const browser = await chromium.launch({
  chromiumSandbox: true,
  executablePath: process.env.RIG_CHROMIUM || undefined,
})
try {
  for (const [width, height] of [
    [390, 844],
    [1080, 900],
  ]) {
    const touch = width === 390
    const page = await browser.newPage({
      viewport: { width, height },
      offline: true,
      hasTouch: touch,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
    await page.clock.pauseAt(new Date('2026-01-01T00:00:02Z'))
    await page.addInitScript(() => {
      window.RIG_TEST = true
    })
    await page.goto(pathToFileURL(file).href)
    await page.evaluate(async () => {
      if (!window.rigReady) throw Error('Expose rigReady in the offline test build')
      await window.rigReady
    })
    await page.clock.fastForward(32)
    const read = () => page.evaluate(() => window.readPose())
    const report = await page.evaluate(() => window.fighterReport)
    if (report)
      await writeFile(
        output + '/' + width + '-fighter.json',
        JSON.stringify(report, null, 2) + '\n',
      )
    const rest = await read()
    for (const kind of ['kick', 'flip', 'kick', 'flip']) {
      if (touch) {
        const rect = await page.locator('#' + kind).boundingBox()
        if (!rect) throw Error('Missing touch control ' + kind)
        await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2)
      } else await page.keyboard.press(kind === 'kick' ? 'a' : 'd')
      const frames = []
      let best = -Infinity,
        snapshot
      for (let i = 0; i < 36; i++) {
        await page.clock.fastForward(40)
        const pose = await read()
        frames.push(pose)
        const metric = kind === 'kick' ? pose.high - pose.low : pose.low - pose.head
        if (metric > best) {
          best = metric
          snapshot = await page.screenshot()
        }
      }
      const result = checkMotion(kind, rest, frames)
      await writeFile(output + '/' + width + '-' + kind + '.png', snapshot)
      process.stdout.write(JSON.stringify({ width, ...result }) + '\n')
    }
    if (errors.length) throw Error(errors.join('\n'))
    await page.close()
  }
} finally {
  await browser.close()
}
