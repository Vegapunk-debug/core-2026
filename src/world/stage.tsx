import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useState } from 'react'
import { NeutralToneMapping, type PerspectiveCamera } from 'three'
import type { Tier } from './grid.ts'
import { Governor } from './quality.ts'
import type { World } from './world.ts'

function Engine({ world, governor }: { world: World; governor: Governor }) {
  const { gl, scene, setDpr } = useThree()
  useEffect(() => { world.prepare(gl, scene) }, [world, gl, scene])
  useFrame((state, delta) => {
    world.update(delta, state.camera as PerspectiveCamera, state.size.width, state.size.height)
    const ratio = governor.add(delta * 1000)
    if (ratio) setDpr(ratio)
  })
  return <primitive object={world.group} />
}

/** The only canvas on the page. It is driven by the same clock as the scrolling and the type. */
export default function Stage({ world, tier, onReady }: { world: World; tier: Tier; onReady: () => void }) {
  const [governor] = useState(() => new Governor(Math.min(devicePixelRatio, tier === 'low' ? 1.5 : 2)))
  const [stop, setStop] = useState<() => void>()
  useEffect(() => stop, [stop])
  return (
    <Canvas frameloop="never" shadows={tier !== 'low'} dpr={governor.ratio} gl={{ antialias: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance' }}
      onCreated={(state) => {
        const start = gsap.ticker.time
        const tick = (time: number) => { if (!document.hidden && !world.covered) state.advance(time - start) }
        gsap.ticker.add(tick)
        setStop(() => () => gsap.ticker.remove(tick))
        requestAnimationFrame(() => requestAnimationFrame(onReady))
      }}>
      <Engine world={world} governor={governor} />
    </Canvas>
  )
}
