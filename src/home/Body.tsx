import { useEffect, useState } from 'react'
import { hasWebGL } from '../lib/motion'
import { Collection, Concerns, Laboratory, ObjectStudy, Philosophy } from './Light'
import { Campaign, Finale, Formulation, JournalTeaser, Voices } from './Dark'

const sections = [Philosophy, ObjectStudy, Laboratory, Collection, Formulation, Concerns, Campaign, Voices, JournalTeaser, Finale]
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 250 }) : setTimeout(f, 30))

/** After the first screen is up, quietly fetch what comes next: images top to bottom, then 3D, then the other pages. */
async function warm() {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (net?.saveData) return
  const imgs = [...document.querySelectorAll<HTMLImageElement>('main img[loading=lazy]')]
  for (let i = 0; i < imgs.length; i += 3) await Promise.race([Promise.all(imgs.slice(i, i + 3).map((m) => { m.loading = 'eager'; return m.decode().catch(() => {}) })), new Promise((r) => setTimeout(r, 2500))])
  // code last, one file per quiet moment, so a slow phone is never busy while someone is reading
  const rest = [...(hasWebGL() ? [() => import('../three/Viewer'), () => import('../three/Molecule')] : []), () => import('../pages/Shop'), () => import('../pages/Product'), () => import('../pages/Science'), () => import('../pages/Journal'), () => import('../pages/Checkout')]
  await new Promise((r) => setTimeout(r, 2500))
  for (const get of rest) { await new Promise<void>((r) => idle(r)); await get().catch(() => {}) }
}

/** Everything below the hero, mounted one section per idle slot and in page order, then registered with the app. */
export default function Body() {
  const [n, setN] = useState(1)
  useEffect(() => {
    if (n < sections.length) idle(() => setN(n + 1))
    else {
      dispatchEvent(new Event('albedo:sections'))
      idle(warm)
    }
  }, [n])
  return <>{sections.slice(0, n).map((S, i) => <S key={i} />)}{n < sections.length && <div className="min-h-[200vh]" />}</>
}
