/* Procedural packaging. Same profiles as scripts/render.py, so real-time and photographed products match. No model files. */
import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { products } from '../data/products'

type P3 = [r: number, y: number, corner: number]

function profile(pts: P3[], n = 6) {
  const raw: THREE.Vector2[] = []
  pts.forEach(([x, y, c], i) => {
    const p = new THREE.Vector2(x, y)
    if (!c || !i || i === pts.length - 1) return raw.push(p)
    const a = new THREE.Vector2(pts[i - 1][0], pts[i - 1][1]).sub(p), b = new THREE.Vector2(pts[i + 1][0], pts[i + 1][1]).sub(p)
    const r = Math.min(c, a.length() * 0.49, b.length() * 0.49)
    const s = a.setLength(r).add(p), e = b.setLength(r).add(p)
    for (let k = 0; k <= n; k++) {
      const t = k / n
      raw.push(new THREE.Vector2(s.x * (1 - t) ** 2 + p.x * 2 * t * (1 - t) + e.x * t * t, s.y * (1 - t) ** 2 + p.y * 2 * t * (1 - t) + e.y * t * t))
    }
  })
  const out = [raw[0]]
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1], b = raw[i], d = a.distanceTo(b)
    if (d > 0.05) for (const t of [0.004 / d, 0.02 / d, 1 - 0.02 / d, 1 - 0.004 / d]) out.push(a.clone().lerp(b, t))
    out.push(b)
  }
  return out
}

function Lathe({ pts, seg = 96, children, ...p }: { pts: P3[]; seg?: number; children: React.ReactNode; position?: [number, number, number]; rotation?: [number, number, number] }) {
  const g = useMemo(() => new THREE.LatheGeometry(profile(pts), seg), [])
  useEffect(() => () => g.dispose(), [g])
  return <mesh geometry={g} {...p}>{children}</mesh>
}

function Ribbed({ r, y0, y1, n = 80, d = 0.016, children }: { r: number; y0: number; y1: number; n?: number; d?: number; children: React.ReactNode }) {
  const g = useMemo(() => {
    const s = new THREE.Shape(), k = n * 6
    for (let i = 0; i <= k; i++) { const a = (i / k) * Math.PI * 2, q = r - 0.03 + d * (0.5 + 0.5 * Math.cos(a * n)); i ? s.lineTo(q * Math.cos(a), q * Math.sin(a)) : s.moveTo(q * Math.cos(a), q * Math.sin(a)) }
    const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 1 })
    g.rotateX(-Math.PI / 2); g.translate(0, y0 + 0.03, 0); return g
  }, [])
  useEffect(() => () => g.dispose(), [g])
  return <mesh geometry={g}>{children}</mesh>
}

type LabelLine = { t: string; size: number; y: number; mono?: boolean; gap?: number }
const ARC = 1.9
/** Draws label ink on a transparent texture, in world units. */
function useLabel(lines: LabelLine[], w: number, h: number, color: string) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null)
  useEffect(() => {
    let live = true, t: THREE.CanvasTexture | undefined
    Promise.all([document.fonts.load('500 40px "Cormorant Garamond"'), document.fonts.load('40px "IBM Plex Mono"')]).finally(() => {
      if (!live) return
      const px = 560, c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px)
      const x = c.getContext('2d')!; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
      for (const l of lines) {
        x.font = l.mono ? `${l.size * px}px "IBM Plex Mono"` : `600 ${l.size * 1.4 * px}px "Cormorant Garamond"`
        x.letterSpacing = `${(l.gap ?? 0) * l.size * px}px`
        x.fillText(l.t, c.width / 2 + ((l.gap ?? 0) * l.size * px) / 2, c.height - l.y * px)
      }
      t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setTex(t)
    })
    return () => { live = false; t?.dispose() }
  }, [])
  return tex
}
function Label({ r, y, h, lines, color, back }: { r: number; y: number; h: number; lines: LabelLine[]; color: string; back?: boolean }) {
  const map = useLabel(lines, r * ARC, h, color)
  if (!map) return null
  return <mesh position={[0, y + h / 2, 0]} rotation={[0, back ? Math.PI : 0, 0]} renderOrder={6}><cylinderGeometry args={[r + 0.008, r + 0.008, h, 48, 1, true, -ARC / 2, ARC]} /><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} /></mesh>
}

const BACK: LabelLine[] = [{ t: 'Four drops, clean skin.', size: 0.1, y: 1.75 }, { t: 'Press in. Follow with', size: 0.1, y: 1.55 }, { t: 'moisturiser.', size: 0.1, y: 1.35 }, { t: 'Keep from light and heat', size: 0.06, y: 0.5, mono: true }, { t: 'Sample pack, not for sale', size: 0.06, y: 0.36, mono: true }]

const Champagne = () => <meshStandardMaterial color="#D9BC95" metalness={1} roughness={0.24} envMapIntensity={1.25} />
const Silver = () => <meshStandardMaterial color="#DAD9D6" metalness={1} roughness={0.2} envMapIntensity={1.2} />

/** Clear wall: adds only reflections, plus a light tint. */
function Glass({ pts, tint, opacity }: { pts: P3[]; tint: string; opacity: number }) {
  return (<>
    <Lathe pts={pts}><meshBasicMaterial color={tint} transparent opacity={opacity} depthWrite={false} toneMapped={false} /></Lathe>
    <Lathe pts={pts}><meshPhysicalMaterial color="#000" roughness={0.03} envMapIntensity={0.6} clearcoat={0.5} transparent blending={THREE.CustomBlending} blendSrc={THREE.OneFactor} blendDst={THREE.OneFactor} blendSrcAlpha={THREE.ZeroFactor} blendDstAlpha={THREE.OneFactor} depthWrite={false} /></Lathe>
  </>)
}

function Dropper({ amber, hq, lift, label }: { amber: boolean; hq: boolean; lift?: React.Ref<THREE.Group>; label: LabelLine[] }) {
  const wall: P3[] = [[0, 0, 0], [0.86, 0, 0.1], [0.9, 0.1, 0.1], [0.9, 2.95, 0.28], [0.42, 3.12, 0.12], [0.42, 3.45, 0]]
  const liquid: P3[] = [[0, 0.2, 0], [0.8, 0.25, 0.18], [0.8, 2.35, 0.02], [0, 2.35, 0]]
  return (
    <group>
      <Glass pts={wall} tint={amber ? '#D98A2B' : '#EDEDEA'} opacity={amber ? 0.42 : 0.26} />
      <Lathe pts={liquid}>
        {amber
          ? hq ? <meshPhysicalMaterial color="#F7BE62" transmission={1} thickness={1.2} ior={1.36} roughness={0.02} attenuationColor="#E08A1C" attenuationDistance={1.1} />
            : <meshStandardMaterial color="#CC7A22" transparent opacity={0.93} roughness={0.1} />
          : <meshPhysicalMaterial color="#D9D5CE" roughness={0.5} envMapIntensity={0.8} />}
      </Lathe>
      <group ref={lift}>
        <Lathe pts={[[0, 0.55, 0], [0.05, 0.55, 0.02], [0.09, 0.8, 0.05], [0.09, 3.3, 0]]} seg={24}><meshStandardMaterial color={amber ? '#F4D9AE' : '#FFFFFF'} roughness={0.08} transparent opacity={0.75} /></Lathe>
        <Ribbed r={0.52} y0={3.2} y1={3.92}>{amber ? <Champagne /> : <Silver />}</Ribbed>
        <Lathe pts={[[0.5, 3.13, 0], [0.545, 3.13, 0.02], [0.545, 3.2, 0.02], [0.5, 3.2, 0]]}>{amber ? <Champagne /> : <Silver />}</Lathe>
        <Lathe pts={[[0.36, 3.9, 0], [0.36, 4.0, 0.04], [0.27, 4.06, 0.06], [0.25, 4.55, 0.1], [0.2, 4.72, 0.12], [0, 4.75, 0]]}><meshPhysicalMaterial color={amber ? '#1B1917' : '#EDEAE4'} roughness={0.45} clearcoat={0.25} /></Lathe>
      </group>
      <Label r={0.9} y={0.4} h={2.1} lines={label} color={amber ? '#FFF6E6' : '#262522'} />
      <Label back r={0.9} y={0.4} h={2.1} lines={BACK} color={amber ? '#FFF6E6' : '#262522'} />
    </group>
  )
}

function Tube({ label }: { label: LabelLine[] }) {
  const pt = (a: number, t: number, o = 0) => {
    const e = t ** 1.5, rx = t ? 0.74 + 0.26 * Math.min(1, t * 1.6) ** 0.6 + 0.06 * t : 0.66
    const rz = t ? (0.74 + 0.1 * Math.sin(Math.min(1, t * 2) * Math.PI)) * (1 - e) + 0.035 * e : 0.66
    return [(rx + o) * Math.sin(a), 0.72 + t * 3.5, (rz + o) * Math.cos(a)] as const
  }
  const make = (a0: number, a1: number, t0: number, t1: number, o: number, S: number, R: number) => {
    const g = new THREE.PlaneGeometry(1, 1, S, R), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5; p.setXYZ(i, ...pt(a0 + (a1 - a0) * u, t0 + (t1 - t0) * v, o)) }
    g.computeVertexNormals(); return g
  }
  const [body, lab] = useMemo(() => [make(-Math.PI, Math.PI, 0, 1, 0, 96, 48), make(-0.95, 0.95, 0.08, 0.86, 0.008, 40, 30)], [])
  useEffect(() => () => { body.dispose(); lab.dispose() }, [body, lab])
  const map = useLabel(label, 1.65, 2.73, '#3A2E18')
  return (
    <group>
      <Ribbed r={0.72} y0={0} y1={0.72} n={90}><Champagne /></Ribbed>
      <mesh geometry={body}><meshPhysicalMaterial color="#F1E0C0" roughness={0.4} clearcoat={0.15} side={THREE.DoubleSide} /></mesh>
      {map && <mesh geometry={lab} renderOrder={5}><meshStandardMaterial map={map} transparent depthWrite={false} roughness={0.5} polygonOffset polygonOffsetFactor={-2} /></mesh>}
    </group>
  )
}

const L = (name: string[], vol: string, y: number, s = 1): LabelLine[] => [
  { t: 'ALBEDO', size: 0.2 * s, y, gap: 0.22 }, ...name.map((t, i) => ({ t, size: 0.11 * s, y: y - 0.52 * s - i * 0.2 * s })), { t: vol, size: 0.075 * s, y: 0.12, mono: true },
]

export function Package({ slug, hq, lift }: { slug: string; hq: boolean; lift?: React.Ref<THREE.Group> }) {
  switch (slug) {
    case 'vitamin-c-brightening-serum': return <Dropper amber hq={hq} lift={lift} label={L(['Vitamin C', 'Brightening Serum'], '30 ml', 1.62)} />
    case 'niacinamide-repair-serum': return <Dropper amber={false} hq={hq} lift={lift} label={L(['Niacinamide', 'Repair Serum'], '30 ml', 1.62)} />
    case 'daily-sunscreen-spf-50': return <Tube label={L(['Daily Sunscreen', 'SPF 50'], '50 ml', 1.95)} />
    case 'gentle-hydrating-cleanser': return (
      <group>
        <Lathe pts={[[0, 0, 0], [0.92, 0, 0.08], [0.96, 0.06, 0.06], [0.96, 3.2, 0.16], [0.5, 3.3, 0.06], [0.5, 3.4, 0], [0, 3.4, 0]]}><meshPhysicalMaterial color="#F0ECE3" roughness={0.36} clearcoat={0.2} /></Lathe>
        <Lathe pts={[[0.5, 3.3, 0], [0.5, 3.72, 0.04], [0.2, 3.76, 0.03], [0.2, 4.1, 0], [0, 4.1, 0]]}><Champagne /></Lathe>
        <Lathe pts={[[0, 4.02, 0], [0.34, 4.02, 0.04], [0.34, 4.3, 0.06], [0, 4.32, 0]]}><Champagne /></Lathe>
        <group position={[0, 4.19, 0]} rotation={[0, -0.6, -1.65]}><Lathe seg={32} pts={[[0, 0, 0], [0.095, 0, 0.01], [0.075, 0.86, 0.03], [0, 0.86, 0]]}><Champagne /></Lathe></group>
        <Label r={0.96} y={0.35} h={2.5} lines={L(['Gentle Hydrating', 'Cleanser'], '150 ml', 1.95, 1.08)} color="#262522" />
      </group>)
    case 'barrier-repair-moisturizer': return (
      <group>
        <Lathe pts={[[0, 0.35, 0], [1.285, 0.395, 0.14], [1.285, 1.1, 0.1], [1, 1.2, 0]]}><meshPhysicalMaterial color="#E6D3BC" roughness={0.6} envMapIntensity={0.7} /></Lathe>
        <Glass tint="#FFF9EF" opacity={0.16} pts={[[0, 0, 0], [1.28, 0, 0.14], [1.36, 0.12, 0.14], [1.36, 1.18, 0.16], [1.12, 1.24, 0.04], [1.12, 1.3, 0]]} />
        <Lathe pts={[[1.24, 1.27, 0], [1.3, 1.27, 0.03], [1.3, 1.86, 0.07], [0, 1.88, 0]]}><Champagne /></Lathe>
        <Label r={1.36} y={0.36} h={0.82} lines={[{ t: 'ALBEDO', size: 0.17, y: 0.48, gap: 0.22 }, { t: 'Barrier Repair Moisturizer', size: 0.088, y: 0.26 }, { t: '50 ml', size: 0.055, y: 0.1, mono: true }]} color="#262522" />
      </group>)
    default: return (
      <group>
        <Lathe pts={[[0, 0, 0], [1.2, 0, 0.3], [1.4, 0.4, 0.5], [1.36, 1.2, 0.3], [1.1, 1.34, 0.05], [0, 1.34, 0]]}><meshPhysicalMaterial color="#161412" roughness={0.3} clearcoat={1} clearcoatRoughness={0.05} /></Lathe>
        <Ribbed r={1.26} y0={1.36} y1={1.98} n={130}><Silver /></Ribbed>
        <Label r={1.385} y={0.3} h={0.8} lines={[{ t: 'ALBEDO', size: 0.17, y: 0.5, gap: 0.22 }, { t: 'Overnight', size: 0.088, y: 0.3 }, { t: 'Renewal Cream', size: 0.088, y: 0.14 }]} color="#EBD3AE" />
      </group>)
  }
}
export const heightOf = (slug: string) => ({ pump: 4.4, dropper: 4.75, tube: 4.25, jar: 1.95 })[products.find((p) => p.slug === slug)!.kind]
