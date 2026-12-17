import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Box, Plus } from 'lucide-react'
import { gsap, hasWebGL, probeWebGL, MOTION, reduced, useGSAP } from '../lib/motion'
import { add, FREE_SHIPPING, toast, useStore, visit } from '../lib/store'
import { bySlug, money, products } from '../data/products'
import { reviews } from '../data/content'
import { CompareButton, Img, ProductCard, SampleTag, Seo, Split, Stars, WishButton } from '../components/ui'
import { Qty, Variants } from '../components/Overlays'
import { NotFound } from './Account'

const Viewer = lazy(() => import('../three/Viewer'))

export default function ProductPage() {
  const p = bySlug(useParams().slug), root = useRef<HTMLDivElement>(null)
  const [v, setV] = useState(0), [qty, setQty] = useState(1), [view, setView] = useState(0), [past, setPast] = useState(false), buy = useRef<HTMLDivElement>(null)
  const recent = useStore((s) => s.recent)
  useEffect(() => { if (p) visit(p.slug) }, [p])
  useEffect(() => {
    if (!buy.current) return
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0)); io.observe(buy.current); return () => io.disconnect()
  }, [])
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      if (root.current) gsap.fromTo('[data-wide] img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '[data-wide]', start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }, { scope: root })
  useGSAP(() => { if (!reduced()) gsap.fromTo('[data-view]', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1, clearProps: 'clipPath' }) }, { scope: root, dependencies: [view] })
  if (!p) return <NotFound />
  const shots = [`still-${p.slug}`, `detail-${p.slug}`, `dark-${p.slug}`], is3d = view === 3
  const alts = [`${p.name} on a stone plinth in warm daylight`, `${p.name}, close view of the cap and label`, `${p.name} on a black plinth in studio light`]
  const price = p.variants[v].price, rv = reviews.filter((r) => r.product === p.slug), others = recent.filter((s) => s !== p.slug && !p.pairs.includes(s)).slice(0, 3)
  const rows: [string, React.ReactNode][] = [
    ['How to use it', <><p>{p.use}</p><p className="mt-2 text-mute">{p.when}</p></>],
    ['Full ingredients', <><p>{p.inci}</p><p className="mt-2 text-mute">Sample formula. Always check the label on your own pack.</p></>],
    ['Delivery and returns', <p>Free delivery over {money(FREE_SHIPPING)}. Unopened products can be returned within 30 days. This is a demo store, so nothing ships.</p>],
  ]
  return (
    <div ref={root} data-to="light">
      <Seo title={p.name} desc={p.description} />
      <div className="gutter grid gap-10 pt-24 lg:grid-cols-12 lg:gap-14 lg:pt-28">
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[calc(100svh-13.5rem)]" style={{ background: p.tone }}>
              {is3d
                ? <Suspense fallback={<div className="grid h-full place-items-center" role="status" aria-label="Loading 3D"><div className="phase" /></div>}><Viewer slug={p.slug} spin className="absolute inset-0" /></Suspense>
                : <div data-view key={view} className="absolute inset-0"><Img src={shots[view]} alt={alts[view]} eager className="h-full w-full object-cover" sizes="(min-width:1000px) 58vw, 100vw" /></div>}
            </div>
            <div className="mt-3 flex gap-3" role="group" aria-label="Gallery">
              {shots.map((s, i) => <button key={s} aria-pressed={view === i} aria-label={`Image ${i + 1}`} onClick={() => setView(i)} className="h-20 w-16 overflow-hidden opacity-65 outline-offset-2 transition-opacity aria-pressed:opacity-100 aria-pressed:outline-1 aria-pressed:outline-fg"><Img src={s} alt="" sizes="64px" className="h-full w-full object-cover" /></button>)}
              {hasWebGL() && <button aria-pressed={is3d} onClick={() => (probeWebGL() ? setView(3) : toast('3D needs hardware graphics, which this browser has turned off.'))} className="modern grid h-20 w-16 place-content-center justify-items-center gap-1 bg-panel text-[.85rem] outline-offset-2 aria-pressed:outline-1 aria-pressed:outline-fg"><Box size={19} strokeWidth={1.3} aria-hidden />3D</button>}
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 lg:py-10">
          <p className="text-mute"><Link to={`/shop?category=${p.category}`} className="link">{p.category}</Link></p>
          <Split as="h1" now delay={0.35} className="display d2 mt-3">{p.name}</Split>
          <p className="mt-4 font-serif text-[1.6rem] leading-tight text-mute">{p.line}</p>
          <p className="mt-5 flex flex-wrap items-center gap-2"><Stars n={p.rating} /> {p.rating} <span className="text-mute">from {p.reviews} sample ratings</span></p>
          <p className="lead mt-6">{p.description}</p>
          <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-line py-5">{[['Feel', p.feel], ['pH', p.ph], ['When', p.when]].map(([a, b]) => <div key={a}><dt className="text-[.9rem] text-mute">{a}</dt><dd className="mt-1 leading-snug">{b}</dd></div>)}</dl>
          <Variants slug={p.slug} v={v} setV={setV} />
          <div ref={buy} className="mt-7 flex flex-wrap items-center gap-3">
            <Qty value={qty} onChange={(n) => setQty(Math.max(1, n))} name={p.name} />
            <button className="btn flex-1 whitespace-nowrap max-sm:order-last max-sm:basis-full" onClick={() => add(p.slug, v, qty)}>Add to cart, {money(price * qty)}</button>
            <WishButton slug={p.slug} name={p.name} /><CompareButton slug={p.slug} name={p.name} />
          </div>
          <h2 className="display d3 mt-14">What is doing the work</h2>
          <ul className="mt-4 divide-y divide-line">{p.key.map((k) => <li key={k.name} className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[10rem_1fr] gap-4 py-4"><span className="modern">{k.name}</span><span className="text-mute">{k.note}</span></li>)}</ul>
          <div className="mt-8 border-t border-line">{rows.map(([h, b]) => <details key={h} className="group border-b border-line"><summary className="modern flex list-none items-center justify-between py-5">{h}<Plus size={18} strokeWidth={1.4} aria-hidden className="transition-transform duration-500 group-open:rotate-45" /></summary><div className="pb-6">{b}</div></details>)}</div>
        </div>
      </div>

      <div data-wide className="relative mt-28 h-[80svh] overflow-hidden text-ivory lg:h-screen">
        <Img src={`dark-${p.slug}`} alt="" className="absolute -inset-y-[10%] h-[120%] w-full object-cover" /><div className="absolute inset-0 bg-linear-to-t from-ink/80 to-transparent" />
        <div className="gutter absolute inset-x-0 bottom-0 pb-12"><Split className="display d1 max-w-[9em]">{p.story}</Split></div>
      </div>

      <section className="sec gutter">
        <div className="flex flex-wrap items-center gap-5"><h2 className="display d2">Reviews</h2><SampleTag>Sample content</SampleTag></div>
        {rv.length ? rv.map((r) => <blockquote key={r.name} className="mt-8 max-w-3xl"><Stars n={r.stars} /><p className="display d3 mt-4">“{r.text}”</p><footer className="mt-4 text-mute">{r.name}, verified purchase (demo label)</footer></blockquote>) : <p className="lead mt-6 max-w-lg">No written reviews in this demo yet. The rating above is sample data.</p>}
        <h2 className="display d2 mt-28">Wear it with</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">{p.pairs.map((s) => <ProductCard key={s} p={bySlug(s)!} />)}</div>
        {others.length > 0 && <><h2 className="modern mt-24 text-[1.1rem]">Recently viewed</h2><ul className="mt-5 flex flex-wrap gap-5">{others.map((s) => <li key={s} className="w-32"><Link to={`/product/${s}`}><Img src={`still-${s}`} alt="" sizes="128px" /><span className="mt-2 block text-[.95rem]">{products.find((x) => x.slug === s)!.short}</span></Link></li>)}</ul></>}
      </section>
      <div className={`w-light fixed inset-x-0 bottom-0 z-40 border-t border-line transition-transform duration-700 ease-lux ${past ? '' : 'translate-y-full'}`} inert={!past}>
        <div className="gutter flex items-center justify-between gap-4 py-3"><p className="modern truncate">{p.name}<span className="ml-3 text-mute max-sm:hidden">{p.variants[v].label}</span></p><button className="btn min-h-[2.9rem] shrink-0" onClick={() => add(p.slug, v, qty)}>Add to cart, {money(price * qty)}</button></div>
      </div>
    </div>
  )
}
