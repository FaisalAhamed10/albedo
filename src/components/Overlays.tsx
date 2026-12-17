/* Dialogs: cart drawer, search, quick view, mobile menu, toast. Motion handles enter/exit only. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Minus, Plus, X } from 'lucide-react'
import { lockScroll } from '../lib/motion'
import { add, count, FREE_SHIPPING, lineTotal, set, setQty, subtotal, useStore, type Line } from '../lib/store'
import { bySlug, money, products } from '../data/products'
import { articles, ingredients } from '../data/content'
import { MobileMenu } from './Chrome'
import { Img, Stars, WishButton } from './ui'

const ease = [0.16, 1, 0.3, 1] as const

function Dialog({ label, close, children, from, className }: { label: string; close: () => void; children: ReactNode; from: 'right' | 'top' | 'left' | 'rise'; className: string }) {
  const ref = useRef<HTMLDivElement>(null), still = useReducedMotion()
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    lockScroll(true)
    const el = ref.current!
    const items = () => [...el.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input,select')].filter((x) => x.offsetParent)
    ;(el.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0])?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key !== 'Tab') return
      const f = items(); if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); lockScroll(false); prev?.focus?.({ preventScroll: true }) }
  }, [])
  const off = still ? { opacity: 0 } : { right: { x: '100%' }, left: { x: '-100%' }, top: { y: '-100%' }, rise: { y: 60, opacity: 0 } }[from]
  return (
    <div className="fixed inset-0 z-[100]" data-lenis-prevent>
      <m.div className="absolute inset-0 bg-ink/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} onClick={close} />
      <m.div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`absolute ${className}`} initial={off} animate={{ x: 0, y: 0, opacity: 1 }} exit={off} transition={{ duration: 0.75, ease }}>{children}</m.div>
    </div>
  )
}

export function Qty({ value, onChange, name }: { value: number; onChange: (n: number) => void; name: string }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line">
      <button type="button" className="icon" aria-label={`Fewer ${name}`} onClick={() => onChange(value - 1)}><Minus size={16} strokeWidth={1.5} /></button>
      <span className="w-6 text-center tabular-nums" aria-live="polite" aria-label={`Quantity ${value}`}>{value}</span>
      <button type="button" className="icon" aria-label={`More ${name}`} disabled={value >= 10} onClick={() => onChange(value + 1)}><Plus size={16} strokeWidth={1.5} /></button>
    </div>
  )
}

export function LineRow({ l, children }: { l: Line; children?: ReactNode }) {
  const p = bySlug(l.slug)!
  return (
    <div className="flex gap-4 py-5">
      <Link to={`/product/${p.slug}`} className="w-[5.5rem] shrink-0" onClick={() => set({ cartOpen: false })}><Img src={`still-${p.slug}`} alt="" sizes="90px" /></Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex justify-between gap-4"><div><p className="modern">{p.name}</p><p className="text-[.95rem] text-mute">{p.variants[l.variant].label}</p></div><p className="tabular-nums">{money(lineTotal(l))}</p></div>
        {children}
      </div>
    </div>
  )
}

function Cart({ close }: { close: () => void }) {
  const cart = useStore((s) => s.cart), nav = useNavigate()
  const sub = subtotal(cart), left = Math.max(0, FREE_SHIPPING - sub)
  const suggest = useMemo(() => {
    const inCart = cart.map((l) => l.slug)
    const pool = [...inCart.flatMap((s) => bySlug(s)!.pairs), ...products.map((p) => p.slug)]
    return bySlug(pool.find((s) => !inCart.includes(s)))
  }, [cart])
  return (
    <div className="w-light flex h-full flex-col">
      <div className="flex items-center justify-between px-6 pb-2 pt-5 sm:px-8"><h2 className="display text-[2.2rem]">Your cart</h2><button className="icon -mr-3" aria-label="Close cart" onClick={close}><X size={21} strokeWidth={1.4} /></button></div>
      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-start justify-center gap-6 px-6 sm:px-8"><p className="lead max-w-xs">Nothing here yet. A cleanser and a sunscreen are a sensible place to begin.</p><Link to="/shop" className="btn" onClick={close}>Browse the collection</Link></div>
      ) : (<>
        <div className="px-6 pb-4 sm:px-8">
          <p className="text-[.95rem]">{left ? `${money(left)} away from free delivery` : 'Delivery is on us'}</p>
          <div className="mt-2 h-[3px] bg-beige"><div className="h-full origin-left bg-champagne transition-transform duration-700 ease-lux" style={{ transform: `scaleX(${Math.min(1, sub / FREE_SHIPPING)})` }} /></div>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8">
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {cart.map((l, i) => (
                <m.li key={l.slug + l.variant} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.35 }}>
                  <LineRow l={l}><div className="flex items-center justify-between"><Qty value={l.qty} onChange={(n) => setQty(i, n)} name={bySlug(l.slug)!.name} /><button className="link text-[.95rem]" onClick={() => setQty(i, 0)}>Remove</button></div></LineRow>
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
          {suggest && (
            <div className="mb-6 mt-2 flex items-center gap-4 bg-beige p-4">
              <Img src={`still-${suggest.slug}`} alt="" sizes="64px" className="w-16" />
              <div className="flex-1"><p className="text-[.9rem] text-mute">Pairs well</p><p className="modern">{suggest.name}</p></div>
              <button className="icon border border-line" aria-label={`Add ${suggest.name} to cart`} onClick={() => add(suggest.slug)}><Plus size={18} strokeWidth={1.4} /></button>
            </div>
          )}
        </div>
        <div className="border-t border-line px-6 pb-7 pt-5 sm:px-8">
          <p className="flex justify-between text-[1.1rem]"><span>Subtotal</span><span className="tabular-nums">{money(sub)}</span></p>
          <button className="btn mt-4 w-full" onClick={() => { close(); nav('/checkout') }}>Go to checkout</button>
        </div>
      </>)}
    </div>
  )
}

function SearchPanel({ close }: { close: () => void }) {
  const [q, setQ] = useState('')
  const s = q.trim().toLowerCase()
  const hit = (...t: string[]) => t.join(' ').toLowerCase().includes(s)
  const ps = s ? products.filter((p) => hit(p.name, p.category, p.description, ...p.key.map((k) => k.name))) : products.slice(1, 5)
  const as = s ? articles.filter((a) => hit(a.title, a.dek, a.topic)) : []
  const is = s ? ingredients.filter((i) => hit(i.name, i.inci, i.body)) : []
  const none = s && !ps.length && !as.length && !is.length
  return (
    <div className="w-light gutter max-h-[92dvh] overflow-y-auto pb-14 pt-6">
      <div className="flex items-center gap-4 border-b border-line">
        <input data-autofocus type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products, ingredients and articles" placeholder="Search ceramides, sunscreen, dry skin" className="display w-full bg-transparent py-5 text-[clamp(1.5rem,4vw,3.4rem)] outline-none placeholder:text-mute" />
        <button className="icon -mr-3" aria-label="Close search" onClick={close}><X size={22} strokeWidth={1.4} /></button>
      </div>
      <p className="sr" role="status">{s ? `${ps.length + as.length + is.length} results` : ''}</p>
      {none && <p className="lead mt-10">No match for “{q}”. Try an ingredient, such as niacinamide, or a step, such as cleanse.</p>}
      <div className="mt-8 grid gap-12 lg:grid-cols-[2fr_1fr]">
        {ps.length > 0 && <div><h2 className="modern text-mute">{s ? 'Products' : 'Popular searches lead here'}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-5 md:grid-cols-4">{ps.map((p) => <li key={p.slug}><Link to={`/product/${p.slug}`} onClick={close} className="card block"><div className="card-img aspect-[4/5]" style={{ background: p.tone }}><Img src={`still-${p.slug}`} alt="" sizes="220px" /></div><p className="modern mt-3">{p.name}</p><p className="text-mute">{money(p.variants[0].price)}</p></Link></li>)}</ul></div>}
        {(as.length > 0 || is.length > 0) && <div className="space-y-8">
          {is.length > 0 && <div><h2 className="modern text-mute">Ingredients</h2><ul className="mt-3">{is.map((i) => <li key={i.id}><Link className="display d3 block py-1" to={`/science#${i.id}`} onClick={close}>{i.name}</Link></li>)}</ul></div>}
          {as.length > 0 && <div><h2 className="modern text-mute">Journal</h2><ul className="mt-3 space-y-3">{as.map((a) => <li key={a.slug}><Link to={`/journal/${a.slug}`} onClick={close} className="font-serif text-[1.4rem] leading-tight">{a.title}</Link></li>)}</ul></div>}
        </div>}
      </div>
    </div>
  )
}

function Quick({ slug, close }: { slug: string; close: () => void }) {
  const p = bySlug(slug)!, [v, setV] = useState(0)
  return (
    <div className="w-light grid max-h-[92dvh] overflow-y-auto md:grid-cols-2">
      <div className="frame aspect-[4/5] max-md:aspect-square"><Img src={`still-${p.slug}`} alt={p.name} sizes="(min-width:768px) 480px, 100vw" eager /></div>
      <div className="flex flex-col p-7 sm:p-10">
        <button className="icon absolute right-3 top-3" aria-label="Close quick view" onClick={close}><X size={21} strokeWidth={1.4} /></button>
        <h2 className="display d3 max-w-[85%]">{p.name}</h2>
        <p className="mt-3 flex items-center gap-2 text-[.95rem]"><Stars n={p.rating} /> {p.rating} <span className="text-mute">sample rating</span></p>
        <p className="mt-5">{p.description}</p>
        <Variants slug={slug} v={v} setV={setV} />
        <div className="mt-auto flex items-center gap-2 pt-7"><button className="btn flex-1" onClick={() => add(slug, v)}>Add to cart, {money(p.variants[v].price)}</button><WishButton slug={slug} name={p.name} /></div>
        <Link to={`/product/${slug}`} onClick={close} className="mt-5 self-start"><span className="link">Full product details</span></Link>
      </div>
    </div>
  )
}

export function Variants({ slug, v, setV }: { slug: string; v: number; setV: (n: number) => void }) {
  return (
    <fieldset className="mt-6"><legend className="modern mb-3">Size</legend>
      <div className="flex flex-wrap gap-2">{bySlug(slug)!.variants.map((x, i) => (
        <label key={x.label} className="has-checked:border-fg has-checked:bg-fg has-checked:text-bg has-focus-visible:outline-2 outline-offset-4 outline-fg rounded-full border border-line px-5 py-2.5 transition-colors duration-300">
          <input type="radio" name={`size-${slug}`} className="sr" checked={v === i} onChange={() => setV(i)} />{x.label}
        </label>))}</div>
    </fieldset>
  )
}

export default function Overlays() {
  const { cartOpen, searchOpen, menuOpen, quick, toast } = { cartOpen: useStore((s) => s.cartOpen), searchOpen: useStore((s) => s.searchOpen), menuOpen: useStore((s) => s.menuOpen), quick: useStore((s) => s.quick), toast: useStore((s) => s.toast) }
  const n = useStore((s) => count(s.cart))
  const c = () => set({ cartOpen: false }), s = () => set({ searchOpen: false }), q = () => set({ quick: null }), mm = () => set({ menuOpen: false })
  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence>
        {cartOpen && <Dialog key="cart" label="Cart" close={c} from="right" className="right-0 top-0 h-dvh w-full max-w-[30rem]"><Cart close={c} /></Dialog>}
        {searchOpen && <Dialog key="search" label="Search" close={s} from="top" className="inset-x-0 top-0"><SearchPanel close={s} /></Dialog>}
        {menuOpen && <Dialog key="menu" label="Menu" close={mm} from="left" className="inset-0"><MobileMenu close={mm} /></Dialog>}
        {quick && <Dialog key="quick" label="Quick view" close={q} from="rise" className="inset-x-4 top-[4dvh] mx-auto max-w-5xl"><Quick slug={quick} close={q} /></Dialog>}
      </AnimatePresence>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[130] flex justify-center px-4">
        <AnimatePresence>{toast && <m.p key={toast} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="modern rounded-full bg-ivory px-6 py-3 text-ink ring-1 ring-ink/15">{toast}</m.p>}</AnimatePresence>
      </div>
      <span className="sr" aria-live="polite">{n} items in cart</span>
    </LazyMotion>
  )
}
