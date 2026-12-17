import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Routes, Route, useLocation, type Location } from 'react-router-dom'
import { gsap, ScrollTrigger, startScroll, scrollTo, reduced } from './lib/motion'
import { useStore } from './lib/store'
import { Cursor, Footer, Nav, Preloader, Progress } from './components/Chrome'
import Home from './pages/Home'

const Overlays = lazy(() => import('./components/Overlays'))
const Shop = lazy(() => import('./pages/Shop')), ProductPage = lazy(() => import('./pages/Product')), Science = lazy(() => import('./pages/Science'))
const Journal = lazy(() => import('./pages/Journal')), Article = lazy(() => import('./pages/Journal').then((m) => ({ default: m.Article })))
const Checkout = lazy(() => import('./pages/Checkout')), OrderPage = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.OrderPage })))
const Account = lazy(() => import('./pages/Account')), Wishlist = lazy(() => import('./pages/Account').then((m) => ({ default: m.Wishlist })))
const Compare = lazy(() => import('./pages/Compare')), NotFound = lazy(() => import('./pages/Account').then((m) => ({ default: m.NotFound })))

class Boundary extends Component<{ children: ReactNode; k: string }, { err: boolean }> {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }
  componentDidUpdate(p: { k: string }) { if (p.k !== this.props.k && this.state.err) this.setState({ err: false }) }
  render() {
    return this.state.err ? <div className="gutter grid min-h-dvh place-content-center gap-6"><h1 className="display d2">This page did not load.</h1><button className="btn justify-self-start" onClick={() => location.reload()}>Reload the page</button></div> : this.props.children
  }
}

const Loading = () => <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading page"><div className="phase" /></div>

/** Runs once the routed page is in the DOM: sets the light or dark world per section and lifts the curtain. */
function Ready({ onReady, path }: { onReady: () => void; path: string }) {
  const [n, again] = useState(0)
  useEffect(() => { const f = () => again((x) => x + 1); addEventListener('albedo:sections', f); return () => removeEventListener('albedo:sections', f) }, [])
  useLayoutEffect(() => { onReady() }, [path])
  useLayoutEffect(() => {
    const root = document.documentElement
    const secs = gsap.utils.toArray<HTMLElement>('[data-to]')
    if (!n) root.dataset.world = secs[0]?.dataset.to ?? 'light'
    const sts = secs.map((el, i) => ScrollTrigger.create({
      trigger: el, start: i ? 'top 55%' : 'top bottom', end: 'bottom 55%', refreshPriority: -1,
      onToggle: (s) => s.isActive && (root.dataset.world = el.dataset.to!),
    }))
    const id = setTimeout(() => ScrollTrigger.refresh(), 350)
    return () => { clearTimeout(id); sts.forEach((s) => s.kill()) }
  }, [path, n])
  return null
}

export default function App() {
  const loc = useLocation()
  const [shown, setShown] = useState<Location>(loc)
  const [go, setGo] = useState(false)
  const veil = useRef<HTMLDivElement>(null), busy = useRef(false)

  const ui = useStore((s) => s.cartOpen || s.searchOpen || s.menuOpen || !!s.quick || !!s.toast), [late, setLate] = useState(false), idle = late || ui
  useEffect(startScroll, [])
  useEffect(() => { const t = setTimeout(() => setLate(true), 4500); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (loc.pathname === shown.pathname) { if (loc !== shown) setShown(loc); return }
    if (reduced()) { setShown(loc); return }
    busy.current = true
    gsap.killTweensOf(veil.current)
    gsap.fromTo(veil.current, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.6, ease: 'expo.inOut', onComplete: () => setShown(loc) })
  }, [loc])

  const ready = () => {
    if (shown.hash) setTimeout(() => scrollTo(shown.hash), 450)
    else scrollTo(0, true)
    if (busy.current) {
      busy.current = false
      gsap.to(veil.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, delay: 0.08, ease: 'expo.inOut' })
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }
  const page = (el: ReactNode) => <>{el}<Ready onReady={ready} path={shown.pathname} /></>

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Preloader onDone={() => setGo(true)} />
      <Progress /><Nav /><Cursor />
      <main id="main" tabIndex={-1} className="outline-none">
        <Boundary k={shown.pathname}>
          <Suspense fallback={<Loading />} key={shown.pathname}>
            <Routes location={shown}>
              <Route path="/" element={page(<Home go={go} />)} />
              <Route path="/shop" element={page(<Shop />)} />
              <Route path="/product/:slug" element={page(<ProductPage />)} />
              <Route path="/science" element={page(<Science />)} />
              <Route path="/journal" element={page(<Journal />)} />
              <Route path="/journal/:slug" element={page(<Article />)} />
              <Route path="/checkout" element={page(<Checkout />)} />
              <Route path="/order/:id" element={page(<OrderPage />)} />
              <Route path="/account" element={page(<Account />)} />
              <Route path="/wishlist" element={page(<Wishlist />)} />
              <Route path="/compare" element={page(<Compare />)} />
              <Route path="*" element={page(<NotFound />)} />
            </Routes>
          </Suspense>
        </Boundary>
      </main>
      <Footer />
      {idle && <Suspense fallback={null}><Overlays /></Suspense>}
      <div ref={veil} aria-hidden className="pointer-events-none fixed inset-0 z-[120] grid place-items-center bg-champagne" style={{ clipPath: 'inset(100% 0 0 0)' }}><span className="font-serif text-[clamp(3rem,9vw,8rem)] tracking-[.2em] text-ink">ALBEDO</span></div>
    </>
  )
}
