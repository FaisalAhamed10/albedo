/* Site chrome: preloader, progress, cursor, navigation, footer. */
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, Search, ShoppingBag, User, Menu, X, Columns3 } from 'lucide-react'
import { gsap, ScrollTrigger, finePointer, reduced, lockScroll } from '../lib/motion'
import { count, set, toast, useStore } from '../lib/store'
import { products } from '../data/products'
import { Img, Magnetic } from './ui'

export const Logo = ({ className = '' }: { className?: string }) => <span className={`font-serif text-[1.7rem] leading-none tracking-[.2em] ${className}`}>ALBEDO</span>

/** Opening film: a drop of serum falls, the surface ripples, the name surfaces out of the light, and an iris opens on the hero.
    Plays when the visit starts on the homepage. Any key, click or tap skips ahead. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null), { pathname } = useLocation()
  const [gone, setGone] = useState(() => reduced() || pathname !== '/')
  useEffect(() => {
    if (gone) { onDone(); return }
    lockScroll(true)
    const q = gsap.utils.selector(ref), el = ref.current!, hole = { r: 0 }
    const tl = gsap.timeline({ onComplete: () => setGone(true) }).timeScale(1.35)
    tl.fromTo(q('[data-drop]'), { y: '-58vh', scaleY: 1.5, scaleX: 0.8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.in' })
      .to(q('[data-drop]'), { scaleY: 0.08, scaleX: 2.6, opacity: 0, duration: 0.16, ease: 'power2.out', transformOrigin: '50% 100%' })
      .fromTo(q('[data-ring]'), { scale: 0, opacity: 0.95 }, { scale: 1, opacity: 0, duration: 1.9, stagger: 0.17, ease: 'power1.out' }, '<')
      .fromTo(q('[data-bead]'), { x: 0, y: 0, opacity: 1, immediateRender: false }, { x: (i: number) => (i - 2.5) * 34, y: (i: number) => -52 - (i % 3) * 26, duration: 0.42, ease: 'power2.out' }, '<')
      .to(q('[data-bead]'), { y: 6, opacity: 0, duration: 0.42, ease: 'power2.in' }, 1.17)
      .fromTo(q('[data-glow]'), { scale: 0.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: 'power2.out' }, 0.8)
      .fromTo(q('[data-ch]'), { yPercent: 115 }, { yPercent: 0, duration: 1, stagger: { each: 0.06, from: 'center' }, ease: 'expo.out' }, 0.95)
      .fromTo(q('[data-ch]'), { color: '#8A5A22' }, { keyframes: { color: ['#8A5A22', '#E3A04E', '#FFFFFF', '#F4F0E9'] }, duration: 1, stagger: 0.09, ease: 'none' }, 1)
      .fromTo(q('[data-tag]'), { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 1.45)
      .add(() => { lockScroll(false); onDone() }, 2.3)
      .to(q('[data-glow],[data-ring]'), { opacity: 0, duration: 0.3 }, 2.25)
      .to(q('[data-mark]'), { scale: 1.12, opacity: 0, duration: 0.5, ease: 'power2.in' }, 2.3)
      .to(hole, { r: 75, duration: 1.15, ease: 'power3.inOut', onUpdate: () => { const w = innerWidth, h = innerHeight, r = (hole.r * Math.max(w, h)) / 100, y = h * 0.52; el.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0ZM${w / 2 - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")` } }, 2.4)
    const skip = () => { if (tl.time() < 2.3) tl.timeScale(6) }
    addEventListener('keydown', skip); addEventListener('pointerdown', skip)
    return () => { tl.kill(); lockScroll(false); removeEventListener('keydown', skip); removeEventListener('pointerdown', skip) }
  }, [])
  if (gone) return null
  return (
    <div ref={ref} className="fixed inset-0 z-[150] overflow-hidden bg-ink text-ivory" role="status" aria-label="Loading ALBEDO">
      <div aria-hidden className="absolute left-1/2 top-[52%]">
        <div data-glow className="will-change-transform absolute -left-[45vmax] -top-[17vmax] h-[34vmax] w-[90vmax] opacity-0" style={{ background: 'radial-gradient(closest-side,rgba(217,146,62,.42),rgba(196,169,137,.12) 48%,transparent)' }} />
        {[0, 1, 2, 3].map((i) => <div key={i} data-ring className="will-change-transform absolute rounded-[50%] border-2 border-[#E0B77F] opacity-0" style={{ width: `${46 + i * 16}vmax`, height: `${11 + i * 3.8}vmax`, left: `${-(23 + i * 8)}vmax`, top: `${-(5.5 + i * 1.9)}vmax` }} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} data-bead className="absolute -left-[3px] -top-1.5 h-1.5 w-1.5 rounded-full bg-[#E3A04E] opacity-0" />)}
        <svg data-drop viewBox="0 0 40 60" className="will-change-transform absolute -left-5 -top-[58px] w-10 opacity-0"><defs><radialGradient id="dr" cx=".36" cy=".66" r=".62"><stop offset="0" stopColor="#FFE9BF" /><stop offset=".35" stopColor="#EFAE55" /><stop offset="1" stopColor="#A45A12" /></radialGradient></defs><path d="M20 1C24 17 38 28 38 41A18 18 0 0 1 2 41C2 28 16 17 20 1Z" fill="url(#dr)" /><ellipse cx="12.5" cy="41" rx="3" ry="7" fill="#fff" opacity=".7" transform="rotate(14 12 41)" /></svg>
      </div>
      <div data-mark aria-hidden className="absolute inset-x-0 top-[52%] -translate-y-1/2 text-center">
        <p className="inline-flex pl-[.16em] font-serif text-[clamp(3.6rem,13vw,12rem)] leading-none">
          {[...'ALBEDO'].map((c, i) => <span key={i} className="overflow-hidden pr-[.16em]"><span data-ch className="inline-block will-change-transform">{c}</span></span>)}
        </p>
        <p data-tag className="mt-3 font-serif text-[clamp(1.1rem,1.7vw,1.6rem)] text-champagne opacity-0">The light your skin gives back</p>
      </div>
    </div>
  )
}

export function Progress() {
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => ref.current && (ref.current.style.transform = `scaleX(${s.progress})`) })
    return () => st.kill()
  }, [pathname])
  return <div ref={ref} aria-hidden className="fixed inset-x-0 top-0 z-[95] h-[2px] origin-left scale-x-0 bg-champagne" />
}

/** A soft ring that trails the pointer and names the action under it. The system cursor stays visible. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!finePointer() || reduced()) return
    const el = ref.current!, lab = el.firstElementChild as HTMLElement
    gsap.set(el, { xPercent: -50, yPercent: -50 })
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
    let cur = ''
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY); el.style.opacity = '1'
      const t = e.target as Element
      const l = t.closest('button,a:not(.card-img),input,select,[data-nocursor]') ? '' : (t.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '')
      if (l === cur) return
      cur = l; if (l) lab.textContent = l
      gsap.to(el, { width: l ? 84 : 30, height: l ? 84 : 30, backgroundColor: l ? '#F4F0E9' : 'rgba(244,240,233,0)', borderColor: l ? '#F4F0E9' : '#C4A989', duration: 0.5 })
      gsap.to(lab, { opacity: l ? 1 : 0, duration: 0.3 })
    }
    const out = () => { el.style.opacity = '0' }
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', out)
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [])
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[140] grid h-[30px] w-[30px] place-items-center rounded-full border-2 border-[#E0B77F] opacity-0 transition-opacity duration-300"><span className="modern text-[.85rem] text-ink opacity-0" /></div>
}

const links = [['/shop', 'Collection'], ['/science', 'Science'], ['/journal', 'Journal']] as const

export function Nav() {
  const bag = useStore((s) => count(s.cart)), wish = useStore((s) => s.wish.length), cmp = useStore((s) => s.compare.length), open = useStore((s) => s.menuOpen)
  const ref = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    // hide on the way down, return on the way up
    let last = scrollY
    const f = () => {
      const y = scrollY, el = ref.current!
      el.dataset.solid = String(y > 40)
      if (Math.abs(y - last) > 6) { el.dataset.hide = String(y > last && y > 300); last = y }
    }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [pathname])
  return (
    <header ref={ref} className="group/nav fixed inset-x-0 top-0 z-[90] text-fg transition-[translate,color] duration-700 ease-lux focus-within:translate-y-0! data-[hide=true]:-translate-y-full">
      <div className="absolute inset-0 -z-10 bg-bg opacity-0 transition-[opacity,background-color] duration-700 group-data-[solid=true]/nav:opacity-95" />
      <div className="gutter grid h-[4.75rem] grid-cols-[1fr_auto_1fr] items-center">
        <nav aria-label="Main" className="modern -ml-3 hidden gap-1 text-[.95rem] lg:flex">
          {links.map(([to, l]) => <NavLink key={to} to={to} className={({ isActive }) => `px-3 py-3 ${isActive ? 'underline decoration-champagne decoration-2 underline-offset-8' : ''}`}><span className="link [background-size:0_1px] hover:[background-size:100%_1px]">{l}</span></NavLink>)}
        </nav>
        <button className="icon -ml-3 lg:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => set({ menuOpen: true })}><Menu size={22} strokeWidth={1.4} /></button>
        <Link to="/" aria-label="ALBEDO, home" className="pl-[.2em] max-lg:col-start-2"><Logo /></Link>
        <div className="-mr-3 flex justify-end">
          <button className="icon" aria-label="Search" onClick={() => set({ searchOpen: true })}><Search size={20} strokeWidth={1.4} /></button>
          {cmp > 0 && <Link to="/compare" className="icon max-lg:hidden" aria-label={`Compare, ${cmp} products`}><Columns3 size={19} strokeWidth={1.4} /></Link>}
          <Link to="/wishlist" className="icon max-lg:hidden" aria-label={`Wishlist, ${wish} items`}><Heart size={20} strokeWidth={1.4} fill={wish ? 'currentColor' : 'none'} /></Link>
          <Link to="/account" className="icon max-lg:hidden" aria-label="Account"><User size={20} strokeWidth={1.4} /></Link>
          <button className="icon relative" aria-label={`Cart, ${bag} items`} onClick={() => set({ cartOpen: true })}>
            <ShoppingBag size={20} strokeWidth={1.4} />
            {bag > 0 && <span key={bag} className="absolute right-0.5 top-0.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-champagne px-1 text-[.7rem] font-semibold leading-none text-ink">{bag}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}

/** Mobile navigation: thumb-reach layout, large type, product shortcuts. */
export function MobileMenu({ close }: { close: () => void }) {
  const all = [...links, ['/compare', 'Compare'], ['/wishlist', 'Wishlist'], ['/account', 'Account']] as const
  return (
    <div className="w-dark flex h-full flex-col overflow-y-auto">
      <div className="gutter flex h-[4.75rem] shrink-0 items-center justify-between"><Logo /><button className="icon -mr-3" aria-label="Close menu" onClick={close}><X size={22} strokeWidth={1.4} /></button></div>
      <nav aria-label="Mobile" className="gutter mt-auto flex flex-col py-8">
        {all.map(([to, l], i) => <Link key={to} to={to} onClick={close} className={`display py-1.5 ${i < 3 ? 'text-[3.4rem]' : 'text-[1.7rem] text-mute'}`}>{l}</Link>)}
      </nav>
      <div className="snap-row gutter gap-3 pb-8">
        {products.map((p) => <Link key={p.slug} to={`/product/${p.slug}`} onClick={close} className="w-28"><Img src={`still-${p.slug}`} alt="" sizes="112px" /><span className="mt-2 block text-[.85rem]">{p.short}</span></Link>)}
      </div>
    </div>
  )
}

export function Newsletter() {
  const done = useStore((s) => s.subscribed)
  const [err, setErr] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = String(new FormData(e.currentTarget).get('email')).trim()
    if (!/^\S+@\S+\.\S+$/.test(v)) return setErr('Enter an email address like name@example.com.')
    setErr(''); set({ subscribed: true }); toast('Subscribed')
  }
  if (done) return <p className="lead" role="status">You are subscribed on this device. This is a demo, so no email will be sent.</p>
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl" className="modern">Email address</label>
      <div className="mt-2 flex items-end gap-4">
        <input id="nl" name="email" type="email" autoComplete="email" placeholder="name@example.com" className="field" aria-invalid={!!err} aria-describedby={err ? 'nl-e' : undefined} />
        <button className="btn shrink-0">Subscribe</button>
      </div>
      {err && <p id="nl-e" role="alert" className="mt-3 text-[.95rem]">{err}</p>}
    </form>
  )
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ['Shop', [['/shop', 'All products'], ['/shop?category=Cleanse', 'Cleanse'], ['/shop?category=Treat', 'Treat'], ['/shop?category=Moisturise', 'Moisturise'], ['/shop?category=Protect', 'Protect']]],
    ['Learn', [['/science', 'Our science'], ['/journal', 'Journal'], ['/journal/reading-an-ingredient-list', 'Reading a label'], ['/compare', 'Compare products']]],
    ['Yours', [['/account', 'Account'], ['/wishlist', 'Wishlist'], ['/checkout', 'Checkout']]],
  ]
  return (
    <footer className="w-dark relative z-10">
      <div className="gutter grid gap-16 border-t border-line pb-16 pt-20 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="display d3 max-w-md">One letter a month. Ingredients, explained plainly.</h2>
          <div className="mt-8 max-w-lg"><Newsletter /></div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
          {cols.map(([h, ls]) => <div key={h}><h3 className="modern text-mute">{h}</h3><ul className="mt-4">{ls.map(([to, l]) => <li key={to}><Link to={to} className="inline-block py-1.5"><span className="link [background-size:0_1px] hover:[background-size:100%_1px]">{l}</span></Link></li>)}</ul></div>)}
        </nav>
      </div>
      <div className="gutter flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-t border-line py-8 text-[.9rem] text-mute">
        <div className="max-w-3xl"><p className="text-fg">© {new Date().getFullYear()} ALBEDO. All rights reserved.</p><p className="mt-2">Demonstration store: products, prices, ratings and stories are samples. Nothing here is medical advice.</p></div>
        <Magnetic><button className="link" onClick={() => scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })}>Back to top</button></Magnetic>
      </div>
    </footer>
  )
}
