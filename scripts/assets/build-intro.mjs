// Packs the opening: still pictures, how far away everything in them is, when each stroke is written, and two moving pictures.
//   node scripts/assets/build-intro.mjs <folder with the pictures of intro.py> <blender.exe>
import { execFileSync } from 'node:child_process'
import { mkdir, readdir, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

const FROM = resolve(process.argv[2]), BLENDER = process.argv[3], TO = resolve('src/widgets/intro/assets')
await mkdir(TO, { recursive: true })
const said = async (file) => console.log(file, `${Math.round((await stat(`${TO}/${file}`)).size / 1024)} KB`)
const picture = async (from, to) => { await sharp(`${FROM}/${from}.png`).removeAlpha().webp({ quality: 80, effort: 6 }).toFile(`${TO}/${to}.webp`); await said(`${to}.webp`) }

for (const shot of ['desk', 'case', 'book', 'pages', 'map']) {
  await picture(shot, shot)
  // Smooth steps between near and far, so that edges do not tear when the eye moves.
  await sharp(`${FROM}/${shot}-depth.png`).removeAlpha().greyscale().resize(640).median(5).blur(1.6).webp({ quality: 88, effort: 6 }).toFile(`${TO}/${shot}-depth.webp`)
}
for (const shot of ['pages', 'map']) {
  await picture(`${shot}-blank`, `${shot}-blank`)
  await sharp(`${FROM}/${shot}-order.png`).removeAlpha().greyscale().resize(1280).webp({ lossless: true, effort: 6 }).toFile(`${TO}/${shot}-order.webp`)
  await said(`${shot}-order.webp`)
}

// Blender brings its own ffmpeg.
const encode = (folder, count, out) => `
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
e = s.sequence_editor_create()
strip = e.strips.new_image('film', r'${folder}/0000.png', 1, 1)
for i in range(1, ${count}): strip.elements.append(f'{i:04d}.png')
strip.frame_final_duration = ${count}
s.frame_start, s.frame_end = 1, ${count}
r = s.render
r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = 1280, 720, 100, 24
s.view_settings.view_transform = 'Standard'
if hasattr(r.image_settings, 'media_type'): r.image_settings.media_type = 'VIDEO'
r.image_settings.file_format = 'FFMPEG'
f = r.ffmpeg
f.format, f.codec, f.constant_rate_factor, f.ffmpeg_preset, f.gopsize, f.audio_codec = 'MPEG4', 'H264', 'MEDIUM', 'BEST', 48, 'NONE'
r.filepath = r'${out}'
r.use_file_extension = False
bpy.ops.render.render(animation=True)
`
for (const film of ['walk', 'open']) {
  const frames = (await readdir(`${FROM}/${film}`)).filter((name) => name.endsWith('.png')).sort()
  await picture(`${film}/${frames.at(-1).slice(0, -4)}`, film)
  execFileSync(BLENDER, ['-b', '--factory-startup', '--python-expr', encode(`${FROM}/${film}`, frames.length, `${TO}/${film}.mp4`)], { stdio: ['ignore', 'ignore', 'inherit'] })
  await said(`${film}.mp4`)
}
