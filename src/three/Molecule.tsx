/* Niacinamide (C6H6N2O) assembling from scattered particles above a field of moving amber liquid. */
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { isWide } from '../lib/motion'

type El = 'C' | 'N' | 'O' | 'H'
const ring = (deg: number, r: number) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)] as const
/* Ångström layout: pyridine ring, ring nitrogen meta to the carboxamide. */
const atoms: [El, number, number][] = [
  ['C', ...ring(0, 1.39)], ['C', ...ring(60, 1.39)], ['N', ...ring(120, 1.39)], ['C', ...ring(180, 1.39)], ['C', ...ring(240, 1.39)], ['C', ...ring(300, 1.39)],
  ['C', 2.89, 0], ['O', 3.5, 1.07], ['N', 3.56, -1.16],
  ['H', ...ring(60, 2.48)], ['H', ...ring(180, 2.48)], ['H', ...ring(240, 2.48)], ['H', ...ring(300, 2.48)], ['H', 4.57, -1.2], ['H', 3.06, -2.03],
]
const bonds: [number, number, 1 | 2][] = [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [0, 6, 1], [6, 7, 2], [6, 8, 1], [1, 9, 1], [3, 10, 1], [4, 11, 1], [5, 12, 1], [8, 13, 1], [8, 14, 1]]
const R: Record<El, number> = { C: 0.42, N: 0.42, O: 0.42, H: 0.24 }
const mats: Record<El, React.ReactNode> = {
  C: <meshPhysicalMaterial color="#1E1C1A" roughness={0.18} clearcoat={1} />, N: <meshStandardMaterial color="#D9BC95" metalness={1} roughness={0.18} />,
  O: <meshPhysicalMaterial color="#B9BCC0" metalness={0.55} roughness={0.22} clearcoat={1} />, H: <meshPhysicalMaterial color="#F4F0E9" roughness={0.25} clearcoat={0.6} />,
}
const ss = THREE.MathUtils.smoothstep, CX = 0.95

function Structure({ p }: { p: RefObject<number> }) {
  const g = useRef<THREE.Group>(null), as = useRef<(THREE.Mesh | null)[]>([]), bs = useRef<(THREE.Group | null)[]>([])
  const far = useMemo(() => atoms.map((_, i) => { const a = i * 2.4; return new THREE.Vector3(Math.cos(a) * (6 + (i % 4)), Math.sin(a) * (4 + (i % 3)), ((i * 37) % 9) - 5) }), [])
  const end = useMemo(() => atoms.map(([, x, y]) => new THREE.Vector3(x - CX, y, 0)), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, q = p.current!
    g.current!.rotation.set(Math.sin(t * 0.22) * 0.28 + 0.15, Math.sin(t * 0.16) * 0.5 - 0.35 + q * 1.1, 0.12)
    atoms.forEach((_, i) => { const k = ss(q, 0.05 + i * 0.016, 0.38 + i * 0.016); as.current[i]?.position.lerpVectors(far[i], end[i], 1 - (1 - k) ** 3) })
    bonds.forEach((_, i) => { const k = ss(q, 0.46 + i * 0.01, 0.56 + i * 0.01); const b = bs.current[i]; if (b) { b.scale.set(1, Math.max(k, 0.001), 1); b.visible = k > 0.01 } })
  })
  return (
    <group ref={g}>
      {atoms.map(([e], i) => <mesh key={i} ref={(m) => { as.current[i] = m }}><sphereGeometry args={[R[e], 40, 28]} />{mats[e]}</mesh>)}
      {bonds.map(([a, b, n], i) => {
        const d = end[b].clone().sub(end[a]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
        return <group key={i} ref={(m) => { bs.current[i] = m }} position={end[a].clone().lerp(end[b], 0.5)} quaternion={q}>{(n === 2 ? [-0.1, 0.1] : [0]).map((x) => <mesh key={x} position={[x, 0, 0]}><cylinderGeometry args={[n === 2 ? 0.05 : 0.075, n === 2 ? 0.05 : 0.075, d.length(), 16]} /><meshStandardMaterial color="#B9AC9A" metalness={1} roughness={0.3} /></mesh>)}</group>
      })}
    </group>
  )
}

function Dust({ p, n }: { p: RefObject<number>; n: number }) {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n)
    for (let i = 0; i < n; i++) { const r = 3 + Math.random() * 7, t = Math.random() * 6.283; a.set([Math.cos(t) * r * 1.3, Math.sin(t) * r * 0.8, (Math.random() - 0.5) * 8], i * 3); s[i] = Math.random() }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); return g
  }, [n])
  const u = useMemo(() => ({ t: { value: 0 }, p: { value: 0 } }), [])
  useFrame(({ clock }) => { u.t.value = clock.elapsedTime; u.p.value = p.current! })
  return <points ref={ref} geometry={geo}><shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={u}
    vertexShader={`attribute float s;uniform float t,p;varying float a;void main(){vec3 q=position;float k=smoothstep(.0,.6,p);q*=mix(1.15,.62+.2*s,k);float w=t*.06*(.4+s)+k*1.6*(1.-s*.5);q.xy=mat2(cos(w),sin(w),-sin(w),cos(w))*q.xy;q.y+=sin(t*.4+s*40.)*.12;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=(1.5+s*s*7.)*(12./-m.z);a=.2+.8*s*s;}`}
    fragmentShader={`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.9,.74,.54)*smoothstep(.5,.0,d)*a*.7,1.);}`} /></points>
}

/** Full-screen liquid: domain-warped noise shaded as if lit from one side. */
function Liquid({ p, oct }: { p: RefObject<number>; oct: number }) {
  const u = useMemo(() => ({ t: { value: 0 }, p: { value: 0 }, r: { value: 1 } }), [])
  useFrame(({ clock, size }) => { u.t.value = clock.elapsedTime; u.p.value = p.current!; u.r.value = size.width / size.height })
  return <mesh renderOrder={-10} frustumCulled={false}><planeGeometry args={[2, 2]} /><shaderMaterial depthTest={false} depthWrite={false} uniforms={u}
    vertexShader="varying vec2 v;void main(){v=uv*2.-1.;gl_Position=vec4(position.xy,.999,1.);}"
    fragmentShader={`varying vec2 v;uniform float t,p,r;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${oct};i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.42;}return s;}
      float H(vec2 q){float w=fb(q+t*.03);return fb(q*.9+vec2(w*2.2,-w*1.7)+t*.02);}
      void main(){vec2 q=v*vec2(r,1.)*1.1+vec2(0.,p*1.4);float e=.03,c=H(q);vec3 N=normalize(vec3(c-H(q+vec2(e,0.)),c-H(q+vec2(0.,e)),e*.9));
      float s=pow(max(dot(N,normalize(vec3(-.55,.6,.5))),0.),14.),f=pow(1.-N.z,2.2);
      vec3 k=vec3(.022,.019,.017)+vec3(.36,.2,.085)*f*.55+vec3(.9,.72,.5)*s*.34;
      float m=smoothstep(.25,1.25,length(v*vec2(.8,1.)));k*=mix(.28,1.,m);k+=(h(v*900.+t)-.5)*.012;
      gl_FragColor=vec4(pow(max(k,0.),vec3(.72)),1.);}`} /></mesh>
}

function Ready({ go }: { go: () => void }) {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) go() })
  return null
}

export default function Molecule({ progress }: { progress: RefObject<number> }) {
  const [drawn, setDrawn] = useState(false)
  const wrap = useRef<HTMLDivElement>(null), [on, setOn] = useState(true), wide = isWide()
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting)); io.observe(wrap.current!); return () => io.disconnect() }, [])
  return (
    <div ref={wrap} className={`absolute inset-0 transition-opacity duration-700 ${drawn ? '' : 'opacity-0'}`} aria-hidden>
      <Canvas dpr={[1, wide ? 1.5 : 1.25]} frameloop={on ? 'always' : 'never'} camera={{ fov: 30, position: [0, 0, wide ? 15 : 23] }} gl={{ antialias: true, powerPreference: 'high-performance' }}>
        <Ready go={() => setDrawn(true)} /><Liquid p={progress} oct={wide ? 4 : 3} /><Structure p={progress} /><Dust p={progress} n={wide ? 900 : 350} />
        <Environment resolution={128} frames={1}>
          <color attach="background" args={['#0d0c0b']} />
          <Lightformer intensity={6} position={[-5, 4, 4]} scale={[2, 7, 1]} target={[0, 0, 0]} color="#FFE9CC" />
          <Lightformer intensity={5} position={[6, -1, 2]} scale={[1, 7, 1]} target={[0, 0, 0]} color="#E9EEF4" />
          <Lightformer intensity={3} position={[0, 7, 0]} scale={[8, 2, 1]} target={[0, 0, 0]} />
        </Environment>
      </Canvas>
    </div>
  )
}
