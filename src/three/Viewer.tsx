/* Interactive product stage: drag, arrow keys, pointer tilt and scroll all feed one rotation. */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { heightOf, Package } from './Package'
import { finePointer, isWide, reduced } from '../lib/motion'

export type Anchor = { pos: [number, number, number]; el: RefObject<HTMLElement | null> }
type Props = { slug: string; progress?: RefObject<number>; anchors?: Anchor[]; spin?: boolean; shift?: boolean; className?: string; onReady?: () => void }

function Rig({ slug, progress, anchors, spin, shift, drag, onReady }: Props & { drag: RefObject<{ v: number; p: number; tx: number; ty: number }> }) {
  const g = useRef<THREE.Group>(null), lift = useRef<THREE.Group>(null), v = useRef(new THREE.Vector3())
  const { camera, size } = useThree()
  const h = heightOf(slug), t = useRef(0), ready = useRef(0)
  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05), o = g.current!, d = drag.current!, p = progress?.current ?? 0
    if (spin && !reduced()) t.current += dt * 0.25
    d.p += d.v; d.v *= 0.93
    const k = 1 - Math.exp(-dt * 6)
    const goal = -0.45 + p * Math.PI * 2 + t.current + d.p + d.tx * 0.35
    o.rotation.y += (goal - o.rotation.y) * k
    o.rotation.x += (d.ty * 0.07 - o.rotation.x) * k
    if (lift.current) lift.current.position.y += (Math.sin(THREE.MathUtils.clamp((p - 0.1) / 0.28, 0, 1) * Math.PI) * 1.15 - lift.current.position.y) * k
    // fit by height, and by width on narrow screens
    const cam = camera as THREE.PerspectiveCamera, narrow = size.width < 760
    const fit = Math.max(h * (narrow && shift ? 2.5 : 1.5), (2.9 * (narrow ? 1.25 : 1)) / (size.width / size.height))
    const z = fit / 2 / Math.tan((cam.fov * Math.PI) / 360)
    const cy = h * (narrow && shift ? 0.43 : 0.5); cam.position.set(0, cy + h * 0.16, z); cam.lookAt(0, cy, 0)
    if (anchors) {
      cam.updateMatrixWorld()
      for (const a of anchors) {
        if (!a.el.current) continue
        v.current.set(...a.pos).project(cam)
        a.el.current.style.transform = `translate3d(${(v.current.x * 0.5 + 0.5) * size.width}px,${(-v.current.y * 0.5 + 0.5) * size.height}px,0)`
      }
    }
    if (ready.current < 4 && ++ready.current === 4) onReady?.()
  })
  return <group ref={g}><Package slug={slug} hq={isWide()} lift={lift} /></group>
}

export default function Viewer(props: Props) {
  const wrap = useRef<HTMLDivElement>(null), [on, setOn] = useState(true), [lost, setLost] = useState(false)
  const drag = useRef({ v: 0, p: 0, tx: 0, ty: 0 })
  const wide = isWide()
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: '10%' })
    io.observe(wrap.current!)
    const el = wrap.current!
    let down = false, last = 0
    const pd = (e: PointerEvent) => { if ((e.target as Element).closest('button')) return; down = true; last = e.clientX; el.setPointerCapture(e.pointerId) }
    const pm = (e: PointerEvent) => {
      if (finePointer()) { drag.current.tx = (e.clientX / innerWidth) * 2 - 1; drag.current.ty = (e.clientY / innerHeight) * 2 - 1 }
      if (down) { drag.current.v = (e.clientX - last) * 0.0035; drag.current.p += (e.clientX - last) * 0.005; last = e.clientX }
    }
    const pu = () => { down = false }
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); drag.current.v += e.key === 'ArrowLeft' ? -0.04 : 0.04 } }
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('pointercancel', pu); el.addEventListener('keydown', key)
    return () => { io.disconnect(); el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('pointercancel', pu); el.removeEventListener('keydown', key) }
  }, [])
  const h = heightOf(props.slug)
  return (
    <div ref={wrap} tabIndex={0} role="group" aria-label="3D product view. Drag, or use the left and right arrow keys, to rotate." data-cursor="Drag" className={`touch-pan-y select-none ${props.className ?? ''}`}>
      {!lost && <Canvas dpr={[1, wide ? 1.75 : 1.5]} frameloop={on ? 'always' : 'never'} camera={{ fov: 24, near: 1, far: 60, position: [0, 3, 16] }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.domElement.addEventListener('webglcontextlost', () => setLost(true)) }}>
        <Rig {...props} drag={drag} />
        <directionalLight position={[-4, 7, 6]} intensity={1.3} color="#FFF1DD" />
        <Environment resolution={wide ? 256 : 128} frames={1} environmentIntensity={0.82}>
          <color attach="background" args={['#CFC5B7']} />
          <Lightformer form="rect" intensity={5} position={[-5, 2, 2]} scale={[1, 9, 1]} target={[0, 2, 0]} />
          <Lightformer form="rect" intensity={4} position={[5, 2, 1]} scale={[0.7, 9, 1]} target={[0, 2, 0]} color="#F3F5F8" />
          <Lightformer form="rect" intensity={2} position={[0, 8, 2]} scale={[7, 4, 1]} target={[0, 0, 0]} color="#FFF4E4" />
          <Lightformer form="rect" intensity={2.2} position={[0, 2, -7]} scale={[8, 8, 1]} target={[0, 2, 0]} color="#FFEBCF" />
          <Lightformer form="rect" intensity={0.12} position={[-2, 1, 7]} scale={[3, 10, 1]} target={[0, 2, 0]} color="#3A3027" />
          <Lightformer form="rect" intensity={0.12} position={[3.4, 1, 6]} scale={[2, 10, 1]} target={[0, 2, 0]} color="#3A3027" />
        </Environment>
        <ContactShadows position={[0, -0.01, 0]} scale={h > 3 ? 7 : 8} blur={2.2} opacity={0.5} far={2.4} resolution={wide ? 512 : 256} frames={2} color="#4A3826" />
      </Canvas>}
    </div>
  )
}
