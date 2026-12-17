import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
gsap.defaults({ ease: 'expo.out', duration: 1.2 })
ScrollTrigger.config({ ignoreMobileResize: true })

const mq = (q: string) => typeof matchMedia !== 'undefined' && matchMedia(q).matches
export const reduced = () => mq('(prefers-reduced-motion: reduce)')
export const finePointer = () => mq('(hover: hover) and (pointer: fine)')
export const isWide = () => mq('(min-width: 1000px)')
export const DESKTOP = '(min-width: 1000px) and (prefers-reduced-motion: no-preference)'
export const MOTION = '(prefers-reduced-motion: no-preference)'

let lenis: Lenis | null = null
export function startScroll() {
  // phones and tablets keep their own native scrolling
  if (reduced() || lenis || !finePointer()) return () => {}
  const l = (lenis = new Lenis({ lerp: 0.11 }))
  l.on('scroll', ScrollTrigger.update)
  const raf = (t: number) => l.raf(t * 1000)
  gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0)
  return () => { gsap.ticker.remove(raf); l.destroy(); lenis = null }
}
export const lockScroll = (on: boolean) => {
  if (on) lenis?.stop(); else lenis?.start()
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
export function scrollTo(target: string | number, immediate = false) {
  if (lenis) lenis.scrollTo(target, { immediate, force: true })
  else if (typeof target === 'number') scroll({ top: target, behavior: 'instant' })
  else document.querySelector(target)?.scrollIntoView()
}
/** Cheap support check, safe during render. Add ?no3d to any URL to see the fallbacks. */
export const hasWebGL = () => 'WebGL2RenderingContext' in window && !new URLSearchParams(location.search).has('no3d')
/** Creates a real context, so call it only when 3D is about to show. Software rendering counts as unsupported. */
let probed: boolean | undefined
export function probeWebGL() {
  if (probed === undefined) try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    probed = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch { probed = false }
  return probed && hasWebGL()
}
export { gsap, ScrollTrigger, SplitText, useGSAP }
