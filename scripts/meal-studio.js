/* global window, document */
// The page side of photograph-meals.mjs: one dish at a time on a wooden table, in the light of a window.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { SURFACE } from '/src/shared/lib/mesh-kit.ts'
import { meal } from '/src/shared/nature/models/meal.ts'

const W = 640, H = 427
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, W / H, 0.05, 20)
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42
const sun = new THREE.DirectionalLight('#ffe6bd', 3.1); sun.position.set(0.7, 1.5, -1.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5
Object.assign(sun.shadow.camera, { left: -0.7, right: 0.7, top: 0.7, bottom: -0.7, near: 0.2, far: 4 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.002; scene.add(sun)

/** Boards with grain, drawn rather than photographed. */
function boards() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1024
  const g = canvas.getContext('2d')
  for (let b = 0; b < 6; b++) {
    g.fillStyle = ['#7a5233', '#855a39', '#74492c', '#80563a', '#6f4a2f', '#7d5636'][b]; g.fillRect(0, b * 171, 1024, 171)
    for (let i = 0; i < 90; i++) { const y = b * 171 + ((i * 53.7) % 168); g.strokeStyle = `rgba(${i % 3 ? '45,25,12' : '190,140,95'},${0.05 + ((i * 7) % 10) / 90})`; g.lineWidth = 0.6 + (i % 4) * 0.5; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.006 + i + b * 2) * (2 + (i % 5))); g.stroke() }
    g.fillStyle = 'rgba(25,14,7,.85)'; g.fillRect(0, b * 171 - 1.5, 1024, 3)
  }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  return map
}
const table = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: boards(), roughness: 0.62 }))
table.rotation.set(-Math.PI / 2, 0, 0.5); table.receiveShadow = true; scene.add(table)

const material = (kind) => new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: kind === 'broth' ? 0.12 : kind === 'steel' ? 0.3 : kind === 'glass' ? 0.08 : 0.5, metalness: kind === 'steel' ? 0.75 : 0, clearcoat: kind === 'broth' ? 0.6 : 0.12, clearcoatRoughness: 0.35 })
const names = Object.fromEntries(Object.entries(SURFACE).map(([name, n]) => [n, name]))
window.photograph = (id) => {
  const pieces = meal(id), groups = new Map()
  for (const piece of pieces) { const kind = names[Math.round(piece.getAttribute('surface').getX(0))]; const list = groups.get(kind) ?? []; list.push(piece); groups.set(kind, list) }
  const dish = new THREE.Group()
  for (const [kind, list] of groups) { const mesh = new THREE.Mesh(mergeGeometries(list), material(kind)); mesh.castShadow = mesh.receiveShadow = true; dish.add(mesh) }
  scene.add(dish)
  const box = new THREE.Box3().setFromObject(dish), middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3())
  table.position.y = Math.min(box.min.y, 0) - 0.001
  // From the seat of the guest, who looks towards +x
  const far = Math.max(size.z / camera.aspect, size.x * 0.9, size.y * 1.5) * 1.17 / (2 * Math.tan((camera.fov * Math.PI) / 360)) + 0.1
  camera.position.set(middle.x - far * 0.62, middle.y + far * 0.74, middle.z + far * 0.24); camera.lookAt(middle.x, middle.y, middle.z); sun.target.position.copy(middle); sun.position.set(middle.x + 0.7, 1.5, middle.z - 1.1); scene.add(sun.target)
  renderer.render(scene, camera); scene.remove(dish)
  return renderer.domElement.toDataURL('image/png')
}
