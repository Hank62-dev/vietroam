// What is written and drawn in grandfather's notebook, as pictures for intro.py: its cover, one open spread, and the old paper map.
//   node scripts/assets/intro-prints.mjs <out>
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import { DESTINATIONS } from '../../src/shared/config/destinations.ts'
import { HEIGHT, project, through, WIDTH } from '../../src/widgets/vietnam-map/outline.ts'

const out = resolve(process.argv[2]), points = JSON.parse(readFileSync(new URL('map-points.json', import.meta.url), 'utf8'))
const font = (path) => pathToFileURL(resolve('node_modules', path)).href
const line = (list, close = '') => through(list.map(project)) + close
const at = (id) => project(DESTINATIONS.find((place) => place.id === id).at)

// The country in ink. Labels go to the side where there is room, and some a little away from their dot.
const SHIFT = { 'ha-long': [6, 6], 'da-nang': [3, -3], 'hoi-an': [3, 9], 'nha-trang': [15, 0], 'phu-quoc': [2, -9], 'cai-rang': [0, 7], 'ho-chi-minh': [0, -3] }
const LEFT = new Set(['sa-pa', 'ha-noi', 'trang-an', 'hue', 'pleiku', 'buon-ma-thuot', 'ho-chi-minh', 'cai-rang', 'phu-quoc', 'da-lat'])
const country = (ink, wash, size) => {
  return `
    <path d="${line([...points.coast, ...points.border.slice(1)], 'Z')}" fill="${wash}" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>
    ${[0, 1, 2].map((i) => `<path d="${line(points.coast)}" fill="none" stroke="${ink}" stroke-width="0.6" opacity="${0.34 - i * 0.09}" transform="translate(${3 + i * 3.4} ${i * 0.8})"/>`).join('')}
    ${points.rivers.map(({ line: river }) => `<path d="${line(river)}" fill="none" stroke="${ink}" stroke-width="0.7" opacity=".45"/>`).join('')}
    ${points.islands.map((island) => `<path d="${line(island, 'Z')}" fill="${wash}" stroke="${ink}" stroke-width="1"/>`).join('')}
    ${points.atolls.map(([east, north, wide]) => { const [x, y] = project([east, north]); return `<circle cx="${x}" cy="${y}" r="${wide}" fill="${wash}" stroke="${ink}" stroke-width=".7"/>` }).join('')}
    ${DESTINATIONS.map(({ id, name }) => { const [x, y] = at(id), left = LEFT.has(id), [dx, dy] = SHIFT[id] ?? [0, 0]; return `<circle cx="${x}" cy="${y}" r="2.3" fill="${ink}"/><text x="${x + dx + (left ? -6 : 6)}" y="${y + dy + size * 0.35}" text-anchor="${left ? 'end' : 'start'}" font-size="${size}">${name}</text>` }).join('')}
    <text x="${project([112, 16.2])[0]}" y="${project([112, 15.4])[1]}" text-anchor="middle" font-size="${size}">Hoàng Sa</text>
    <text x="${project([114, 9])[0]}" y="${project([114, 7.4])[1]}" text-anchor="middle" font-size="${size}">Trường Sa</text>`
}
// What he drew in red: steps from the words up to the first place, and a circle around it.
const [CX, CY] = at('nha-trang')
const STEPS = Array.from({ length: 13 }, (_, i) => { const t = i / 12, along = 1 - t, x = along * along * 236 + 2 * along * t * 420 + t * t * (CX + 26), y = along * along * 602 + 2 * along * t * 560 + t * t * (CY + 24), dx = 2 * along * (420 - 236) + 2 * t * (CX + 26 - 420), dy = 2 * along * (560 - 602) + 2 * t * (CY + 24 - 560); return { x, y, turn: (Math.atan2(dy, dx) * 180) / Math.PI, side: i % 2 ? 1 : -1 } })
const red = `
    ${STEPS.map(({ x, y, turn, side }) => `<g transform="translate(${x} ${y}) rotate(${turn}) translate(0 ${side * 4.6})" fill="#b3201a"><ellipse cx="2.6" rx="4.4" ry="2.5"/><ellipse cx="-5" rx="2.3" ry="1.9"/></g>`).join('')}
    <path d="M${CX - 19} ${CY + 3}c-1 -13 14 -19 27 -14s15 22 3 27s-29 2 -31 -11c-1 -6 3 -12 9 -14" fill="none" stroke="#b3201a" stroke-width="2.3" stroke-linecap="round"/>`

const paper = (tone) => `background:
  radial-gradient(120% 90% at 50% 45%, transparent 55%, rgb(96 58 20 / .42)), radial-gradient(30% 20% at 84% 88%, rgb(120 74 28 / .28), transparent), radial-gradient(18% 14% at 12% 20%, rgb(130 84 34 / .2), transparent), ${tone};`
const shell = (width, height, css, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Hand; src: url(${font('@fontsource-variable/playwrite-vn/files/playwrite-vn-fallback-wght-normal.woff2')}); font-weight: 100 400 }
  * { box-sizing: border-box; margin: 0 } body { width: ${width}px; height: ${height}px; overflow: hidden; font-family: Hand; ${css} }
  svg text { font-family: Hand; fill: var(--ink) } .grain { position: absolute; inset: 0; width: 100%; height: 100%; mix-blend-mode: multiply; opacity: .5 }
</style>${body}<svg class="grain"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".05 .07" numOctaves="7" seed="4"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .4  0 0 0 0 .22  .9 0 0 0 -.28"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`

const PENCIL = '<filter id="pencil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" result="d"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3 0 0 2.4" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>'
const hatch = (x, y, wide, count, slope, gap) => Array.from({ length: count }, (_, i) => `M${x + i * gap} ${y + Math.sin(i * 1.7) * 5}l${-slope * 0.5} ${wide * (0.7 + 0.3 * Math.abs(Math.sin(i * 2.3)))}`).join('')

const sheets = {
  cover: [1080, 1440, `background: radial-gradient(90% 70% at 50% 42%, #6b4022, #3b2010); --ink: #d8b06a;`, `
    <div style="position:absolute;inset:64px 60px 64px 110px;border:4px solid #b98d4a;border-radius:18px;opacity:.75"></div>
    <div style="position:absolute;inset:82px 78px 82px 128px;border:1.5px solid #b98d4a;border-radius:10px;opacity:.6"></div>
    <div style="position:absolute;left:0;top:0;bottom:0;width:74px;background:linear-gradient(90deg,#1c0e06,#4a2a14 60%,#2a160a)"></div>
    <div style="position:absolute;left:128px;right:78px;top:360px;text-align:center;color:#dcb671;font-size:104px;line-height:1.95">Sổ Tay<br>Di Sản</div>
    <svg style="position:absolute;left:463px;top:880px" width="280" height="280" viewBox="-140 -140 280 280" fill="none" stroke="#c99f58" stroke-width="3.5"><circle r="122"/><circle r="104" stroke-width="1.5"/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -${i % 2 ? 62 : 96}L${i % 2 ? 9 : 14} -16L0 0L-${i % 2 ? 9 : 14} -16Z" ${i % 2 ? '' : 'fill="#c99f58"'}/>`).join('')}</svg>`],
  left: [1080, 1440, `${paper('#e6d3a6')} --ink: #2c2a35; color: #2c2a35;`, `
    <svg style="position:absolute;left:90px;top:80px" width="900" height="600" viewBox="0 0 900 600" fill="none" stroke="#4a443d" stroke-linecap="round" stroke-width="2.6">${PENCIL}<g filter="url(#pencil)">
      <path d="M10 10H890V590H10Z" stroke-width="1.6"/><circle cx="640" cy="190" r="42"/><path d="${hatch(560, 120, 40, 8, 10, 6)}" stroke-width="1.2" opacity=".6"/>
      <path d="M10 330C90 300 150 250 230 246C300 242 330 286 400 300C470 312 520 324 600 326M560 326C640 300 700 262 760 268C820 274 850 300 890 306" stroke-width="3"/><path d="M10 332H890"/>
      <path d="${hatch(90, 290, 38, 44, 16, 8)}${hatch(690, 288, 34, 24, 14, 8)}" stroke-width="1.6" opacity=".75"/>
      <path d="M250 430C300 470 420 474 500 424C470 430 440 432 410 432L402 330M402 336C440 350 456 384 460 420L404 424M396 352C356 372 336 396 326 424L396 424M250 430C300 436 340 436 380 434" stroke-width="3.4"/><path d="${hatch(290, 436, 26, 22, 8, 8)}" stroke-width="1.7"/>
      <path d="M40 390C90 384 130 396 180 390M560 400C620 392 690 408 760 398M90 470C140 462 170 474 220 468M540 480C620 470 700 490 800 476M60 540C200 524 300 552 460 536S760 528 860 546M300 505C360 498 400 512 450 503M620 440C660 434 700 444 740 438" stroke-width="2"/>
      <path d="M700 120c10 -10 18 -10 24 0c6 -10 14 -10 24 0M780 160c7 -7 13 -7 18 0c5 -7 11 -7 18 0M520 110c7 -7 13 -7 18 0c5 -7 11 -7 18 0" stroke-width="2.6"/></g></svg>
    <p data-ink="0,.8" style="position:absolute;left:100px;right:80px;top:730px;font-size:45px;line-height:2.15">Có những nơi không nằm trên trang sách, phải tự đôi chân mình bước tới mới nghe thấy tiếng gió của nó.</p>
    <p data-ink=".84,1" style="position:absolute;left:100px;right:80px;top:1190px;font-size:34px;line-height:2;opacity:.72">Tôi chưa đi hết. Mấy trang sau để trống.</p>`],
  right: [1080, 1440, `${paper('#e9d7ac')} --ink: #33303a;`, `
    <svg style="position:absolute;left:40px;top:56px" width="1000" height="1163" viewBox="0 0 ${WIDTH} ${HEIGHT}">${country('#3a3640', 'rgb(196 158 92 / .34)', 12.5)}<g data-ink>${red}</g></svg>
    <p data-ink="0,.34" style="position:absolute;left:120px;right:70px;top:1214px;font-size:40px;line-height:2;color:#a3201a;text-align:center">Điểm hẹn đầu tiên, nơi biển xanh<br>gặp bầu trời.</p>`],
  map: [1500, 1744, `${paper('#dcc594')} --ink: #4a3a28;`, `
    <svg style="position:absolute;inset:0" width="1500" height="1744" viewBox="0 0 ${WIDTH} ${HEIGHT}"><rect x="9" y="9" width="${WIDTH - 18}" height="${HEIGHT - 18}" fill="none" stroke="#6b4a26" stroke-width="2.4"/><rect x="14" y="14" width="${WIDTH - 28}" height="${HEIGHT - 28}" fill="none" stroke="#6b4a26" stroke-width=".7"/>${country('#5a4024', 'rgb(168 128 62 / .5)', 11)}<text x="420" y="60" text-anchor="middle" font-size="30">Việt Nam</text></svg>
    ${[25, 50, 75].map((share) => `<div style="position:absolute;top:0;bottom:0;left:${share}%;width:26px;margin-left:-13px;background:linear-gradient(90deg,transparent,rgb(70 44 16 / .4) 46%,rgb(255 246 214 / .75) 54%,transparent)"></div>`).join('')}
    ${[33.3, 66.6].map((share) => `<div style="position:absolute;left:0;right:0;top:${share}%;height:26px;margin-top:-13px;background:linear-gradient(transparent,rgb(70 44 16 / .4) 46%,rgb(255 246 214 / .75) 54%,transparent)"></div>`).join('')}`],
}

// Pages in between, that fly past while the book opens.
for (const [i, [id, name]] of [['ha-long', 'Hạ Long'], ['ha-giang', 'Mã Pí Lèng'], ['ha-noi', 'Hà Nội'], ['sa-pa', 'Sa Pa'], ['trang-an', 'Tràng An']].entries()) {
  const drawing = `data:image/webp;base64,${readFileSync(`public/covers/${id}-pencil.webp`).toString('base64')}`
  sheets[`page${i}`] = [1080, 1440, `${paper('#e7d5aa')} --ink: #33303a; color: #2c2a35;`, `
    <img src="${drawing}" style="position:absolute;left:80px;top:${i % 2 ? 560 : 90}px;width:920px;height:620px;object-fit:cover;mix-blend-mode:multiply;border:3px solid #4a443d88">
    <p style="position:absolute;left:100px;top:${i % 2 ? 250 : 800}px;font-size:84px">${name}</p>`]
}

/** When each stroke is written, from black to white: bands that run along the lines of the words, the steps one by one, and once around the circle. */
const ORDER = `(() => {
  const bands = [], grey = (t) => { const v = Math.round(t * 250); return 'rgb(' + v + ' ' + v + ' ' + v + ')' }
  for (const p of document.querySelectorAll('p[data-ink]')) {
    const [t0, t1] = p.dataset.ink.split(',').map(Number), range = document.createRange(), lines = []
    range.selectNodeContents(p)
    for (const { left, right, top, bottom } of range.getClientRects()) { const line = lines.find((one) => Math.abs(one.top - top) < 20); if (line) { line.left = Math.min(line.left, left); line.right = Math.max(line.right, right) } else lines.push({ left, right, top, bottom }) }
    const long = lines.reduce((sum, { left, right }) => sum + right - left, 0), high = parseFloat(getComputedStyle(p).lineHeight)
    let gone = 0
    for (const { left, right, top, bottom } of lines) { const middle = (top + bottom) / 2, from = t0 + ((t1 - t0) * gone) / long; gone += right - left; const to = t0 + ((t1 - t0) * gone) / long; bands.push('<div style="position:absolute;left:' + (left - 14) + 'px;width:' + (right - left + 28) + 'px;top:' + (middle - high / 2) + 'px;height:' + high + 'px;background:linear-gradient(90deg,' + grey(from) + ',' + grey(to) + ')"></div>') }
  }
  const spots = [...document.querySelectorAll('g[data-ink] > g')], ring = document.querySelector('g[data-ink] > path')
  spots.forEach((spot, i) => { const { left, top, width, height } = spot.getBoundingClientRect(); bands.push('<div style="position:absolute;left:' + (left - 5) + 'px;top:' + (top - 5) + 'px;width:' + (width + 10) + 'px;height:' + (height + 10) + 'px;background:' + grey(0.38 + (0.36 * i) / spots.length) + '"></div>') })
  if (ring) { const { left, top, width, height } = ring.getBoundingClientRect(), g = 34; bands.push('<div style="position:absolute;left:' + (left - g) + 'px;top:' + (top - g) + 'px;width:' + (width + 2 * g) + 'px;height:' + (height + 2 * g) + 'px;border-radius:50%;background:conic-gradient(from 270deg,' + grey(0.78) + ',' + grey(1) + ')"></div>') }
  document.body.innerHTML = bands.join('')
  document.body.style.background = '#fff'
})()`

const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] }), page = await browser.newPage()
await page.goto(pathToFileURL(resolve('scripts/assets/map-points.json')).href)   // so that the page may read the fonts next to it
for (const [name, [width, height, css, body]] of Object.entries(sheets)) {
  await page.setViewportSize({ width, height })
  await page.setContent(shell(width, height, css, body))
  await page.evaluate("document.fonts.ready")
  await page.screenshot({ path: `${out}/${name}.png` })
  if (!(await page.locator('[data-ink]').count())) continue
  await page.addStyleTag({ content: '[data-ink] { visibility: hidden }' })
  await page.screenshot({ path: `${out}/${name}-blank.png` })
  await page.evaluate(ORDER)
  await page.screenshot({ path: `${out}/${name}-order.png` })
}
await browser.close()
