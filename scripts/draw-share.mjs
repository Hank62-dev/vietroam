// The picture that goes along with a link to the game: grandfather's page of Nha Trang, half in pencil and half in colour, and the name in front of it.
//   node scripts/draw-share.mjs
import sharp from 'sharp'

const W = 1200, H = 630, page = (style) => sharp(`public/covers/nha-trang-${style}.webp`).resize(W, H, { fit: 'cover' })
const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`)
const edge = svg('<filter id="b"><feGaussianBlur stdDeviation="7"/></filter><path filter="url(#b)" fill="#fff" d="M-40 -40H850L880 60L845 150L895 260L850 350L900 450L860 540L885 680H-40Z"/>')
const colours = await page('colour').ensureAlpha().composite([{ input: edge, blend: 'dest-in' }]).png().toBuffer()
const shade = svg('<linearGradient id="g"><stop stop-color="#06212a" stop-opacity=".72"/><stop offset=".62" stop-color="#06212a" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/>')
const emblem = await sharp('src/shared/ui/emblem.webp').resize(420).toBuffer(), name = await sharp('src/shared/ui/logo.svg', { density: 144 }).resize(520).toBuffer()
const { size } = await page('pencil').composite([{ input: colours }, { input: shade }, { input: emblem, left: 104, top: 26 }, { input: name, left: 54, top: 290 }]).jpeg({ quality: 84, mozjpeg: true }).toFile('public/share.jpg')
console.log(`share.jpg ${Math.round(size / 1024)} KB`)
