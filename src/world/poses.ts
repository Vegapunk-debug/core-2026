export interface Pose {
  eye: [number, number, number]
  look: [number, number, number]
  fov: number
  /** Width of the subject. On narrow screens the camera backs away until this fits. */
  span: number
  /** 0 is night and 1 is full daylight. */
  day: number
  /** How far up the screen the subject sits, to leave room for the title. */
  lift?: number
  /** Extra lift on upright screens, for scenes with tall controls. */
  tall?: number
  /** How much the floor moves by itself. */
  swell: number
}

const angled = (look: number, span: number): Pose => ({ eye: [-30, 36, 50], look: [0, look, 0], fov: 32, span, day: 1, swell: 0.3 })

export const POSES: Record<string, Pose> = {
  opening: { eye: [0, 52, 37], look: [0, 0, 0], fov: 34, span: 33, lift: 0.15, day: 0, swell: 1 },
  rules: { eye: [8, 48, 50], look: [0, 0, 0], fov: 32, span: 104, lift: 0.13, day: 0.03, swell: 0.2 },
  learning: { eye: [-30, 62, 68], look: [0, 9, 0], fov: 32, span: 104, lift: 0.2, day: 0.06, swell: 0 },
  network: { eye: [12, 27, 70], look: [3, 19, -5], fov: 34, span: 96, lift: 0.14, tall: 0.14, day: 0.08, swell: 0.4 },
  attention: { eye: [-36, 62, 60], look: [0, 6, 4], fov: 32, span: 74, lift: 0.17, day: 0.14, swell: 0.2 },
  generation: { eye: [0, 21, 92], look: [0, 21, -4], fov: 36, span: 48, lift: 0.13, day: 0.22, swell: 0.5 },
  agents: { eye: [18, 88, 70], look: [0, 0, 4], fov: 32, span: 62, lift: 0.15, day: 0.86, swell: 0 },
  year: { eye: [-14, 70, 62], look: [0, 0, 4], fov: 32, span: 146, lift: 0.14, day: 1, swell: 0 },
  futures: { eye: [0, 40, 74], look: [0, 8, -8], fov: 36, span: 100, lift: 0.17, day: 1, swell: 0.3 },
  atlas: { eye: [16, 58, 56], look: [0, 0, 0], fov: 32, span: 100, day: 1, swell: 0 },
  lab: angled(2, 66),
  study: angled(11, 66),
  founder: angled(4, 62),
  journey: angled(4, 86),
  evidence: { eye: [-14, 20, 62], look: [0, 19, -4], fov: 34, span: 70, day: 1, swell: 0.3 },
}

export const smooth = (t: number) => { const v = Math.min(1, Math.max(0, t)); return v * v * (3 - 2 * v) }

/** Keeps each scene still for half of its scroll distance, then moves to the next one. */
export function storyMix(progress: number, scenes: number): { from: number; to: number; mix: number } {
  const p = Math.min(scenes - 1, Math.max(0, progress)), from = Math.min(scenes - 2, Math.floor(p))
  return { from, to: from + 1, mix: Math.min(1, Math.max(0, (p - from - 0.25) / 0.5)) }
}

export function poseBetween(a: Pose, b: Pose, t: number): Pose {
  const k = smooth(t), m = (x: number, y: number) => x * (1 - k) + y * k
  const m3 = (x: Pose['eye'], y: Pose['eye']) => x.map((v, i) => m(v, y[i])) as Pose['eye']
  return { eye: m3(a.eye, b.eye), look: m3(a.look, b.look), fov: m(a.fov, b.fov), span: m(a.span, b.span), day: m(a.day, b.day), lift: m(a.lift ?? 0.09, b.lift ?? 0.09), tall: m(a.tall ?? 0, b.tall ?? 0), swell: m(a.swell, b.swell) }
}

/** How many times further away the camera must be for the subject to fit across the screen. */
export function backAway(pose: Pose, aspect: number): number {
  const far = Math.hypot(...pose.eye.map((v, i) => v - pose.look[i]))
  return Math.max(1, pose.span / (2 * far * Math.tan((pose.fov * Math.PI) / 360) * aspect))
}
