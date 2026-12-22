import * as THREE from 'three'
import { STRATA, CORE_HEIGHT, decimalYear, heightAt, stratumBase } from './timescale'
import type { CoreEvent } from './types'

const R = 1.7
const CUT = Math.PI / 4
const CHALK = '#D9DED8'
const INK = '#14211F'
const PIGMENT: Record<string, string> = {
  policy: '#2447B8', safety: '#2447B8', society: '#2447B8',
  model: '#D6402B', product: '#D6402B', business: '#D9A21B', hardware: '#D9A21B',
  research: '#1F7A5C', science: '#1F7A5C', idea: '#D9DED8',
}

const vertexShader = `
varying vec3 vPos; varying vec3 vNormalW; varying float vDepth;
void main() {
  vPos = position; vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z; gl_Position = projectionMatrix * mv;
}`

// Sediment is drawn, not lit: wavering bands and grains stand in for shading and shadows.
const fragmentShader = `
uniform vec3 uColor; uniform vec3 uFog; uniform vec3 uInk; uniform float uGrain; uniform float uFace; uniform vec2 uFogRange;
varying vec3 vPos; varying vec3 vNormalW; varying float vDepth;
float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main() {
  float warp = noise(vPos * 1.6) * 0.5;
  float line = abs(fract((vPos.y + warp * 0.35) * uGrain * 0.5) - 0.5);
  float band = 1.0 - smoothstep(0.03, 0.03 + fwidth(line) * 1.5, line);
  float grain = step(0.80, noise(vPos * 26.0)) * 0.5;
  vec3 color = mix(uColor, uInk, band * 0.38 + grain * 0.28);
  color = mix(color, uFog, noise(vPos * 5.0) * 0.16);
  float facing = 0.76 + 0.24 * clamp(vNormalW.z * 0.7 + vNormalW.x * 0.5 + 0.2, 0.0, 1.0);
  color *= mix(facing, 1.06, uFace);
  gl_FragColor = vec4(mix(color, uFog, smoothstep(uFogRange.x, uFogRange.y, vDepth)), 1.0);
  #include <colorspace_fragment>
}`

export interface CoreScene {
  view: { y: number; distance: number; turn: number; shift: number }
  select(id: string | null): void
  onPick(handler: (id: string) => void): void
  onHover(handler: (id: string | null, x: number, y: number) => void): void
  render(): void
}

export function createCoreScene(canvas: HTMLCanvasElement, events: CoreEvent[]): CoreScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(CHALK)
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120)
  const core = new THREE.Group()
  scene.add(core)

  const fogRange = { value: new THREE.Vector2(20, 60) }
  const edge = new THREE.LineBasicMaterial({ color: INK })

  const addRock = (geometry: THREE.BufferGeometry, color: string, grain: number, face: number) => {
    const material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(color) }, uFog: { value: new THREE.Color(CHALK) }, uInk: { value: new THREE.Color(INK) },
        uGrain: { value: grain }, uFace: { value: face }, uFogRange: fogRange,
      },
    })
    core.add(new THREE.Mesh(geometry, material))
  }

  const addSlab = (y0: number, y1: number, color: string, grain: number) => {
    const h = y1 - y0
    addRock(new THREE.CylinderGeometry(R, R, h, 96, 1, true, CUT, Math.PI * 1.5).translate(0, y0 + h / 2, 0), color, grain, 0)
    for (const angle of [CUT, -CUT]) {
      addRock(new THREE.PlaneGeometry(R, h).translate(R / 2, 0, 0).rotateY(angle - Math.PI / 2).translate(0, y0 + h / 2, 0), color, grain, 1)
    }
    for (const y of [y0, y1]) {
      addRock(new THREE.CircleGeometry(R, 96, -CUT, Math.PI * 1.5).rotateX(-Math.PI / 2).translate(0, y, 0), color, grain, 0.5)
      outline(y, edge)
    }
  }

  // Open path: axis, along one cut face, round the rim, back along the other face.
  const outline = (y: number, material: THREE.LineBasicMaterial) => {
    const points = [new THREE.Vector3(0, y, 0)]
    for (let i = 0; i <= 72; i++) {
      const a = CUT + (i / 72) * Math.PI * 1.5
      points.push(new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R))
    }
    points.push(new THREE.Vector3(0, y, 0))
    core.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material))
  }

  const GAP = 0.05
  for (const s of STRATA) {
    const base = stratumBase(s.id)
    if (s.id !== 'year-2026') { addSlab(base, base + s.height - GAP, s.color, s.grain); continue }
    const month = s.height / 12
    for (let m = 0; m < 12; m++) addSlab(base + m * month, base + (m + 1) * month - GAP / 2, m % 2 ? '#BDB28F' : '#D3CAAB', 14 + (m % 3) * 6)
  }

  // 2027 is outline only: nothing has been drilled there.
  const undrilled = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.35 })
  for (let i = 1; i <= 8; i++) outline(CORE_HEIGHT + i * 0.4, undrilled)
  for (const a of [CUT, -CUT, Math.PI * 0.6, -Math.PI * 0.6]) {
    core.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.sin(a) * R, CORE_HEIGHT, Math.cos(a) * R), new THREE.Vector3(Math.sin(a) * R, CORE_HEIGHT + 3.2, Math.cos(a) * R),
    ]), undrilled))
  }

  const crystals = new Map<string, THREE.Mesh>()
  events.forEach((event, i) => {
    const size = 0.115
    const geometry = event.category === 'policy' || event.category === 'safety'
      ? new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5)
      : event.category === 'research' || event.category === 'science' || event.category === 'idea'
        ? new THREE.IcosahedronGeometry(size * 1.1, 0) : new THREE.OctahedronGeometry(size * 1.25, 0)
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: PIGMENT[event.category] ?? INK }))
    const angle = i % 2 ? CUT : -CUT
    const r = R * (0.3 + ((i * 0.618034) % 1) * 0.58)
    mesh.position.set(Math.sin(angle) * r, heightAt(decimalYear(event.date)), Math.cos(angle) * r)
    mesh.rotation.set(i, i * 0.7, 0)
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edge))
    mesh.userData.id = event.id
    crystals.set(event.id, mesh)
    core.add(mesh)
  })

  const view = { y: CORE_HEIGHT / 2, distance: 46, turn: -0.35, shift: 0 }
  let selected: string | null = null
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const hit = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1)
    ray.setFromCamera(pointer, camera)
    const first = ray.intersectObjects(core.children, false).find((h) => (h.object as THREE.Mesh).isMesh)
    return (first?.object.userData.id as string | undefined) ?? null
  }

  const render = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const size = renderer.getSize(new THREE.Vector2())
    if (size.x !== w || size.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h }
    camera.position.set(0, view.y + view.distance * 0.1, view.distance)
    camera.lookAt(0, view.y, 0)
    // Slides the core sideways so text never covers it.
    if (view.shift) camera.setViewOffset(w, h, -view.shift * w, 0, w, h)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    core.rotation.y = view.turn
    fogRange.value.set(view.distance * 1.02, view.distance * 1.02 + 12)
    renderer.render(scene, camera)
  }

  return {
    view, render,
    select(id) {
      if (selected) crystals.get(selected)?.scale.setScalar(1)
      selected = id
      if (id) crystals.get(id)?.scale.setScalar(1.8)
    },
    onPick(handler) {
      let downX = 0, downY = 0
      canvas.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY })
      canvas.addEventListener('pointerup', (e) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
        const id = hit(e)
        if (id) handler(id)
      })
    },
    onHover(handler) {
      canvas.addEventListener('pointermove', (e) => { if (e.buttons === 0) handler(hit(e), e.clientX, e.clientY) })
      canvas.addEventListener('pointerleave', () => handler(null, 0, 0))
    },
  }
}
