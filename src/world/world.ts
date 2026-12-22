import { Color, DirectionalLight, Fog, Group, HemisphereLight, InstancedBufferAttribute, Mesh, MeshBasicMaterial, PlaneGeometry, Plane, PMREMGenerator, Raycaster, Scene, Vector2, Vector3, type PerspectiveCamera, type WebGLRenderer } from 'three'
import { digitOf, strengths, type Shape } from './draft.ts'
import { homeX, homeZ, makeGrid, type Grid, type Tier } from './grid.ts'
import { POSES, backAway, poseBetween, storyMix, type Pose } from './poses.ts'
import { tileGeometry } from './tile-geometry.ts'
import { SPOKES, digitStrip, tileMaterials, type TileUniforms } from './tile-material.ts'

const NIGHT = new Color('#0E0D0B'), DAY = new Color('#F2EEE6')
const REST = -40

export type Maker = (grid: Grid, strength: Float32Array) => Shape
export interface Live { heat: Float32Array; press: Float32Array; shape: Shape; grid: Grid }

/** Owns every tile, the lights and the camera. React decides what to show, and this decides how it moves. */
export class World {
  readonly group = new Group()
  readonly grid: Grid
  readonly strength: Float32Array
  readonly look = new Vector3()
  still = false
  onDay: (day: number) => void = () => {}
  private makers: Record<string, Maker> = {}
  private shapes = new Map<string, Shape>()
  private live = new Map<string, (live: Live) => void>()
  private uniforms: TileUniforms
  private attributes: Record<string, InstancedBufferAttribute> = {}
  private key = new DirectionalLight('#FFFFFF', 3)
  private sky = new HemisphereLight('#FFFFFF', '#8A8782', 0.3)
  private ground = new Mesh(new PlaneGeometry(900, 900), new MeshBasicMaterial())
  private scene: Scene | null = null
  private camera: PerspectiveCamera | null = null
  private heatTo: Float32Array
  private pressTo: Float32Array
  private pair = ['', '']
  private story: string[] = []
  private progress = 0
  private solo: { name: string; from: Pose; mix: number; speed: number; home: boolean } | null = null
  private pose: Pose = { ...POSES.opening, eye: [0, 76, 60] }
  private lit = ''
  private day = -1
  private pointer = new Vector2()
  private drift = new Vector2()
  private spot: Vector3 | null = null
  private closer = 0
  private framed = false
  /** True while text covers the whole scene, so there is nothing to draw. */
  covered = false
  private frame = 0

  constructor(numbers: Float32Array, tier: Tier) {
    const grid = makeGrid(tier), { count } = grid
    this.grid = grid
    this.strength = strengths(numbers, count)
    this.heatTo = new Float32Array(count)
    this.pressTo = new Float32Array(count)
    this.uniforms = { uMix: { value: 0 }, uTime: { value: 0 }, uSwell: { value: 1 }, uWave: { value: REST }, uSpokes: { value: new Float32Array(SPOKES) }, uSignal: { value: new Color('#FF4B1F') }, uDigits: { value: digitStrip() } }
    const geometry = tileGeometry(count)
    const add = (name: string, size: number) => {
      const a = new InstancedBufferAttribute(new Float32Array(count * size), size)
      geometry.setAttribute(name, a)
      return (this.attributes[name] = a)
    }
    for (const name of ['aPlaceA', 'aPaintA', 'aPlaceB', 'aPaintB', 'aTurn']) add(name, 4)
    add('aLive', 2)
    const meta = add('aMeta', 3).array, reach = Math.hypot(grid.cols, grid.rows) / 2
    for (let i = 0; i < count; i++) {
      meta[i * 3] = digitOf(this.strength[i])
      meta[i * 3 + 1] = Math.min(1, (Math.hypot(homeX(grid, i), homeZ(grid, i)) / reach) * 0.8 + ((i * 7919) % 97) / 485)
      meta[i * 3 + 2] = ((i * 104729) % 1009) / 1009
    }
    const { face, depth } = tileMaterials(this.uniforms), tiles = new Mesh(geometry, face), shaded = tier !== 'low'
    tiles.customDepthMaterial = depth
    tiles.frustumCulled = false
    tiles.castShadow = tiles.receiveShadow = shaded
    this.key.position.set(-34, 60, 44)
    this.key.castShadow = shaded
    this.key.shadow.mapSize.setScalar(tier === 'high' ? 3072 : 2048)
    Object.assign(this.key.shadow.camera, { left: -74, right: 74, top: 62, bottom: -62, near: 1, far: 170 })
    this.key.shadow.normalBias = 0.12
    this.ground.rotation.x = -Math.PI / 2
    this.ground.position.y = -1.5
    this.group.add(tiles, this.ground, this.key, this.key.target, this.sky)
  }

  /** Large soft panels around the scene, seen only as reflections in the enamel. */
  prepare(renderer: WebGLRenderer, scene: Scene): void {
    const studio = new Scene()
    studio.background = new Color('#0B0A08')
    const panel = (at: [number, number, number], w: number, h: number, light: number, tint: string) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(light) }))
      m.position.set(...at)
      m.lookAt(0, 0, 0)
      studio.add(m)
    }
    panel([-14, 12, -6], 12, 7, 9, '#FFFFFF')
    panel([3, 16, -13], 20, 3, 6, '#FFFFFF')
    panel([17, 7, 5], 4, 12, 2.5, '#FFFFFF')
    const generator = new PMREMGenerator(renderer)
    scene.environment = generator.fromScene(studio, 0.03).texture
    generator.dispose()
    scene.background = NIGHT.clone()
    scene.fog = new Fog(NIGHT.clone(), 60, 170)
    this.scene = scene
  }

  define(name: string, maker: Maker): void {
    this.makers[name] = maker
    this.shapes.delete(name)
    if (this.pair[0] === name) this.load(name, 'A')
    if (this.pair[1] === name) this.load(name, 'B')
    this.refresh()
  }

  /** Sets how tiles light up and sink while a shape is on screen. */
  onLive(name: string, write: (live: Live) => void): void { this.live.set(name, write); this.refresh() }
  /** Asks the shape on screen to light its tiles again. */
  refresh(): void { this.lit = '' }

  setStory(names: string[]): void { this.story = names }
  setProgress(p: number): void { this.progress = p }
  setPointer(x: number, y: number): void { this.pointer.set(x, y) }

  /** Leaves the story for one shape. Whatever is on screen becomes the starting point. */
  show(name: string, seconds = 1.5): void {
    if (this.solo?.name === name) { this.solo.home = false; return }
    if (this.pair[0]) this.freeze()
    else this.load(this.story[0] ?? name, 'A')
    this.pair = ['*', name]
    this.load(name, 'B')
    this.spot = null
    this.solo = { name, from: this.pose, mix: this.still ? 1 : 0, speed: 1 / seconds, home: false }
  }

  /** Makes room for a text sheet that covers the lower part of the screen. */
  setFramed(on: boolean): void { this.framed = on }

  /** Goes back to following the scroll position. */
  release(seconds = 1.2): void {
    if (!this.solo) return
    this.show(this.story[Math.round(this.progress)], seconds)
    this.solo.home = true
  }

  /** Moves closer to one group of tiles, or back out when no group is given. */
  focusOn(group: string | null): void {
    this.spot = null
    if (!this.solo || !group) return
    const { groups, place } = this.shape(this.solo.name), tiles = groups[group]
    if (!tiles) return
    const i = tiles[Math.floor(tiles.length / 2)] * 4
    this.spot = new Vector3(place[i], place[i + 1], place[i + 2])
  }

  /** Sends one ring outwards. Each of its 64 directions is as tall as one neuron was active. */
  ripple(values: Float32Array): void {
    if (this.still) return
    const top = Math.max(...values, 1e-6)
    this.uniforms.uSpokes.value.set(values.map((v) => v / top))
    this.uniforms.uWave.value = 12
  }

  /** The drawing cell under a point on the screen, given from -1 to 1. */
  padCell(x: number, y: number): [number, number] | null {
    if (!this.camera) return null
    const ray = new Raycaster()
    ray.setFromCamera(new Vector2(x, y), this.camera)
    const hit = ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -0.75), new Vector3())
    const first = this.grid.pad[0]
    return hit && [hit.x - homeX(this.grid, first) + 0.5, hit.z - homeZ(this.grid, first) + 0.5]
  }

  /** The group nearest to a point on the screen, for choosing towers and blocks directly. */
  groupAt(x: number, y: number, prefix: string): string | null {
    if (!this.camera || !this.solo) return null
    const { groups, place } = this.shape(this.solo.name), p = new Vector3()
    let best: string | null = null, near = 0.06
    for (const [name, tiles] of Object.entries(groups)) {
      if (!name.startsWith(prefix)) continue
      const i = tiles[Math.floor(tiles.length / 2)] * 4
      p.set(place[i], place[i + 1], place[i + 2]).project(this.camera)
      const far = Math.hypot((p.x - x) * this.camera.aspect, p.y - y)
      if (far < near) { near = far; best = name }
    }
    return best
  }

  private shape(name: string): Shape {
    let s = this.shapes.get(name)
    if (!s) this.shapes.set(name, (s = this.makers[name](this.grid, this.strength)))
    return s
  }

  private load(name: string, slot: 'A' | 'B'): void {
    const s = this.shape(name), turn = this.attributes.aTurn, shift = slot === 'A' ? 0 : 2
    this.attributes[`aPlace${slot}`].array.set(s.place)
    this.attributes[`aPaint${slot}`].array.set(s.paint)
    for (let i = 0; i < this.grid.count; i++) {
      turn.array[i * 4 + shift] = s.turn[i * 2]
      turn.array[i * 4 + shift + 1] = s.turn[i * 2 + 1]
    }
    for (const key of [`aPlace${slot}`, `aPaint${slot}`, 'aTurn']) this.attributes[key].needsUpdate = true
  }

  /** Copies the current in-between position of every tile into slot A. */
  private freeze(): void {
    const { aPlaceA, aPlaceB, aPaintA, aPaintB, aTurn, aMeta } = this.attributes, mix = this.uniforms.uMix.value
    for (let i = 0; i < this.grid.count; i++) {
      const v = Math.min(1, Math.max(0, (mix - aMeta.array[i * 3 + 1] * 0.45) / 0.55)), t = v * v * (3 - 2 * v)
      for (let k = i * 4; k < i * 4 + 4; k++) {
        aPlaceA.array[k] += (aPlaceB.array[k] - aPlaceA.array[k]) * t
        aPaintA.array[k] += (aPaintB.array[k] - aPaintA.array[k]) * t
      }
      for (let k = i * 4; k < i * 4 + 2; k++) aTurn.array[k] += (aTurn.array[k + 2] - aTurn.array[k]) * t
    }
    for (const a of [aPlaceA, aPaintA, aTurn]) a.needsUpdate = true
    this.uniforms.uMix.value = 0
  }

  update(seconds: number, camera: PerspectiveCamera, width: number, height: number): void {
    const dt = Math.min(0.05, seconds), u = this.uniforms
    this.camera = camera
    const { name, pose } = this.solo ? this.fly(this.solo, dt) : this.follow()
    if (this.lit !== name) {
      this.lit = name
      this.heatTo.fill(0)
      this.pressTo.fill(0)
      this.live.get(name)?.({ heat: this.heatTo, press: this.pressTo, shape: this.shape(name), grid: this.grid })
    }
    this.warm(dt)
    this.pose = pose
    if (!this.still) u.uTime.value += dt
    u.uSwell.value = this.still ? 0 : pose.swell
    if (u.uWave.value > REST) u.uWave.value = u.uWave.value > 170 ? REST : u.uWave.value + dt * 46
    this.aim(dt, camera, width, height)
    this.shine(pose.day)
  }

  private fly(solo: NonNullable<World['solo']>, dt: number) {
    solo.mix = Math.min(1, solo.mix + dt * solo.speed)
    this.uniforms.uMix.value = solo.mix
    if (solo.home && solo.mix === 1) { this.solo = null; this.pair = ['', ''] }
    return { name: solo.name, pose: poseBetween(solo.from, POSES[solo.name], solo.mix) }
  }

  private follow() {
    const now = storyMix(this.still ? Math.round(this.progress) : this.progress, this.story.length)
    const a = this.story[now.from], b = this.story[now.to]
    if (this.pair[0] !== a) this.load(a, 'A')
    if (this.pair[1] !== b) this.load(b, 'B')
    this.pair = [a, b]
    this.uniforms.uMix.value = now.mix
    return { name: now.mix < 0.5 ? a : b, pose: poseBetween(POSES[a], POSES[b], now.mix) }
  }

  private warm(dt: number): void {
    const live = this.attributes.aLive, data = live.array, k = this.still ? 1 : 1 - Math.exp(-dt * 11)
    let moved = false
    for (let i = 0; i < this.grid.count; i++) {
      const p = this.pressTo[i] - data[i * 2], h = this.heatTo[i] - data[i * 2 + 1]
      if (Math.abs(p) + Math.abs(h) < 0.002) continue
      data[i * 2] += p * k
      data[i * 2 + 1] += h * k
      moved = true
    }
    if (moved) live.needsUpdate = true
  }

  private aim(dt: number, camera: PerspectiveCamera, width: number, height: number): void {
    const { pose } = this, ease = this.still ? 1 : 1 - Math.exp(-dt * 5)
    this.drift.lerp(this.pointer, ease * 0.5)
    this.closer += ((this.spot ? 1 : 0) - this.closer) * ease * 0.6
    const middle = new Vector3(...pose.look), look = this.spot ? middle.clone().lerp(this.spot, 0.8) : middle
    this.look.lerp(look, this.still ? 1 : Math.min(1, ease * 2))
    this.frame += ((this.framed ? 1 : 0) - this.frame) * ease * 0.6
    const wide = width > height, away = backAway(pose, width / height) * (1 - 0.42 * this.closer) * (1 + (wide ? 0 : 0.08) * this.frame)
    const eye = new Vector3(...pose.eye).sub(middle).multiplyScalar(away).add(this.look)
    if (!this.still) { eye.x += this.drift.x * 3; eye.y += this.drift.y * 1.6 }
    camera.position.copy(eye)
    camera.lookAt(this.look)
    Object.assign(camera, { fov: pose.fov, near: 1, far: 700 })
    camera.setViewOffset(width, height, 0, height * (((pose.lift ?? 0.09) + (wide ? 0 : pose.tall ?? 0)) * (1 - this.frame) + (wide ? pose.lift ?? 0.155 : 0.225) * this.frame), width, height)
    if (this.scene?.fog instanceof Fog) {
      const far = eye.distanceTo(this.look)
      this.scene.fog.near = far * 1.02
      this.scene.fog.far = far + this.grid.rows * 0.45
    }
  }

  private shine(day: number): void {
    if (Math.abs(day - this.day) < 0.0005) return
    this.day = day
    const tone = NIGHT.clone().lerp(DAY, day ** 2.4)
    ;(this.ground.material as MeshBasicMaterial).color.copy(tone)
    if (this.scene) {
      ;(this.scene.background as Color).copy(tone)
      this.scene.fog?.color.copy(tone)
      this.scene.environmentIntensity = 0.35 + day * 0.35
    }
    this.key.intensity = 2.1 + day * 0.3
    this.sky.intensity = 0.9 + day * 0.7
    this.onDay(day)
  }
}
