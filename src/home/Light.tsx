/* Light-world sections: philosophy, 3D object, ingredient laboratory, collection, concerns. */
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP, DESKTOP, MOTION, hasWebGL, isWide, probeWebGL, reduced, scrollTo } from '../lib/motion'
import { add } from '../lib/store'
import { bySlug, categories, money, products, type Category } from '../data/products'
import { concerns, ingredients, photos } from '../data/content'
import { BASE, Img, Magnetic, Mask, ProductCard, Split } from '../components/ui'
import Diagram from '../components/Diagram'

const Viewer = lazy(() => import('../three/Viewer'))

/** True once the element is within a screen of the viewport. Keeps three.js out of the first load. */
export function useNear(ref: RefObject<HTMLElement | null>, margin = '90%') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(ref.current!); return () => io.disconnect()
  }, [])
  return near
}

const beliefs = [
  ['Start with skin, not trends.', 'Every formula begins with a dermatologist’s question: what does skin already do well, and how do we stay out of its way?'],
  ['Say what is inside.', 'Full ingredient lists, plain-language notes and the reason each one is there. No mystery complexes.'],
  ['Make less, better.', 'Six products. Each has one job, and each was made to work beside the other five.'],
]
export function Philosophy() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(DESKTOP, () => {
      const im = gsap.utils.toArray<HTMLElement>('[data-im]'), tx = gsap.utils.toArray<HTMLElement>('[data-tx]')
      gsap.set(tx.slice(1), { autoAlpha: 0, y: 40 }); gsap.set(im.slice(1), { clipPath: 'inset(100% 0 0 0)' })
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, defaults: { ease: 'power2.inOut', duration: 1 } })
      im.forEach((el, i) => {
        tl.fromTo(el.firstChild, { scale: 1.18 }, { scale: 1, duration: 2, ease: 'none' }, i ? i * 2 - 1 : 0)
        if (!i) return
        tl.to(el, { clipPath: 'inset(0% 0 0 0)' }, i * 2 - 1).to(tx[i - 1], { autoAlpha: 0, y: -40, duration: 0.5 }, i * 2 - 1).to(tx[i], { autoAlpha: 1, y: 0, duration: 0.5 }, i * 2 - 0.5)
      })
      tl.to({}, { duration: 0.6 })
    })
  }, { scope: root })
  return (
    <section ref={root} data-to="light" className="w-light relative z-10 motion-safe:-mt-[100svh] lg:motion-safe:h-[260vh]">
      <div className="lg:motion-safe:sticky lg:motion-safe:top-0 lg:grid lg:min-h-screen lg:grid-cols-2">
        <div className="gutter flex flex-col justify-between pb-12 pt-16 lg:py-[13vh]">
          <Split className="display d2">BEYOND SKINCARE. A&nbsp;SCIENCE-LED APPROACH.</Split>
          <div className="mt-14 grid max-w-md gap-10 lg:motion-safe:gap-0">
            {beliefs.map(([h, p]) => <div key={h} data-tx className="lg:motion-safe:[grid-area:1/1]"><h3 className="display d3">{h}</h3><p className="lead mt-4 text-mute">{p}</p></div>)}
          </div>
        </div>
        <div className="snap-row relative gap-3 max-lg:scroll-px-5 max-lg:px-5 lg:grid lg:min-h-screen lg:overflow-visible">
          {[[photos.dropper, 'Close view of serum being applied to freckled skin'], [photos.face, 'Portrait of a person with freckled, natural skin'], ['detail-barrier-repair-moisturizer', 'Barrier Repair Moisturizer jar with a champagne lid']].map(([s, a]) => (
            <div key={s} data-im className="frame max-lg:aspect-[4/5] max-lg:w-[78vw] lg:motion-safe:absolute lg:motion-safe:inset-0"><Img src={s} alt={a} soon sizes="(min-width:1000px) 50vw, 78vw" ratio="4/5" /></div>
          ))}
        </div>
      </div>
    </section>
  )
}

const points = [
  { pos: [0.2, 4.5, 0.2], name: 'The dropper', title: 'Four drops, measured by hand', text: 'A soft bulb and a glass pipette. Four drops cover the face, and the metal collar closes tightly to keep air away from the serum.' },
  { pos: [0.72, 2.75, 0.4], name: 'Amber glass', title: 'Shade for a light-shy vitamin', text: 'Vitamin C breaks down in light. Amber glass filters much of it out, so the bottle is doing part of the formulator’s work.' },
  { pos: [-0.55, 1.15, 0.6], name: 'Stabilised vitamin C', title: 'Ascorbyl glucoside', text: 'A more stable relative of pure vitamin C, chosen to help skin look brighter and more even while staying comfortable at pH 6.' },
  { pos: [0.5, 0.45, 0.65], name: 'Hyaluronic acid', title: 'Water, held in place', text: 'A humectant found naturally in skin. It gives the serum its slight cushion and helps skin look plumper.' },
] as const
export function ObjectStudy() {
  const root = useRef<HTMLElement>(null), prog = useRef(0), near = useNear(root, '45%')
  const [act, setAct] = useState(0), [ready, setReady] = useState(false), [can, setCan] = useState(hasWebGL), [wide] = useState(isWide)
  const [probedOk, setOk] = useState(false)
  useEffect(() => { if (near) (probeWebGL() ? setOk : (x: boolean) => setCan(!x))(true) }, [near])
  const refs = useRef(points.map((p) => ({ pos: [...p.pos] as [number, number, number], el: { current: null as HTMLElement | null } }))).current
  useGSAP(() => {
    if (reduced() || !wide) return
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { prog.current = s.progress; setAct(Math.min(3, Math.floor(s.progress * 4))) } })
  }, { scope: root })
  const pick = (i: number) => {
    if (reduced() || !wide) return setAct(i)
    const el = root.current!, top = el.getBoundingClientRect().top + scrollY
    scrollTo(top + (el.offsetHeight - innerHeight) * ((i + 0.5) / 4))
  }
  const p = bySlug('vitamin-c-brightening-serum')!
  return (
    <section ref={root} data-to="light" className="relative lg:motion-safe:h-[300svh]" aria-labelledby="obj-h">
      <div className="sticky top-0 flex h-svh min-h-[42rem] flex-col overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden><span className="select-none whitespace-nowrap font-serif text-[31vw] leading-none tracking-[-.04em] text-beige max-lg:-translate-y-[16svh]">Vitamin C</span></div>
        {can && probedOk ? (
          <Suspense fallback={null}><Viewer slug={p.slug} progress={prog} spin={!wide} anchors={refs} shift onReady={() => setReady(true)} className={`absolute inset-0 transition-opacity duration-1000 ${ready ? '' : 'opacity-0'}`} /></Suspense>
        ) : null}
        {!can && <div className="absolute inset-x-0 top-[12%] mx-auto aspect-[4/5] h-[42%] max-lg:top-[24%]! lg:top-[18%]! lg:h-[62%]"><Img src={`still-${p.slug}`} alt={p.name} className="h-full w-full object-cover" sizes="50vw" /></div>}
        {can && <picture aria-hidden className={`pointer-events-none absolute inset-0 flex justify-center transition-opacity duration-700 ${ready ? 'opacity-0' : ''}`}><source media="(max-width:760px)" srcSet={`${BASE}img/bottle-m.webp`} /><img src={`${BASE}img/bottle-d.webp`} alt="" className="h-full w-auto! max-w-none" /></picture>}
        {can && points.map((h, i) => (
          <div key={h.name} ref={(e) => { refs[i].el.current = e }} className={`absolute left-0 top-0 z-10 transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`}>
            <button onClick={() => pick(i)} aria-label={h.name} aria-pressed={act === i} className="group absolute -left-[22px] -top-[22px] grid h-11 w-11 place-items-center rounded-full">
              <span className={`absolute inset-2 rounded-full border transition-all duration-700 ease-lux ${act === i ? 'scale-125 border-fg' : 'border-fg/50 group-hover:scale-110'}`} /><span className={`h-2 w-2 rounded-full transition-colors duration-500 ${act === i ? 'bg-fg' : 'bg-ivory ring-1 ring-fg/70'}`} />
            </button>
          </div>
        ))}
        <h2 id="obj-h" className="display d2 gutter pointer-events-none relative max-w-[9.5em] pt-24 lg:pt-[15vh]">Turn it over. Ask it questions.</h2>
        <div className="gutter pointer-events-none relative z-10 mt-auto grid pb-8 lg:absolute lg:bottom-[12vh] lg:right-0 lg:w-[33rem] lg:pb-0">
          {points.map((h, i) => (
            <div key={h.name} aria-hidden={act !== i} className={`[grid-area:1/1] transition-all duration-700 ease-lux ${act === i ? '' : 'invisible translate-y-6 opacity-0'}`}>
              <p className="data text-mute">{h.name}</p><h3 className="display d3 mt-2">{h.title}</h3><p className="mt-3 max-w-md lg:text-[1.06rem]">{h.text}</p>
            </div>
          ))}
          {(!can || !wide || reduced()) && <div className="no-bar pointer-events-auto -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Product details">{points.map((h, i) => <button key={h.name} aria-pressed={act === i} onClick={() => setAct(i)} className="modern shrink-0 rounded-full border border-line px-3.5 py-2 text-[.85rem] aria-pressed:bg-fg aria-pressed:text-bg">{h.name}</button>)}</div>}
          <div className="pointer-events-auto mt-6 flex items-center gap-5"><Magnetic><button className="btn" onClick={() => add(p.slug)}>Add to cart, {money(p.variants[0].price)}</button></Magnetic><Link to={`/product/${p.slug}`} className="link">See the serum</Link></div>
        </div>
      </div>
    </section>
  )
}

export function Laboratory({ heading = true }: { heading?: boolean }) {
  const [i, setI] = useState(0), root = useRef<HTMLElement>(null), ing = ingredients[i]
  const pick = (n: number) => setI((n + ingredients.length) % ingredients.length)
  const key = (e: KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!d) return
    e.preventDefault(); const n = (i + d + ingredients.length) % ingredients.length; pick(n)
    root.current!.querySelectorAll<HTMLElement>('[role=tab]')[n].focus()
  }
  const first = useRef(true)
  useGSAP(() => {
    if (first.current || reduced()) { first.current = false; return }
    gsap.fromTo(`[data-ing="${i}"]`, { clipPath: 'circle(0% at 50% 60%)', scale: 1.15 }, { clipPath: 'circle(75% at 50% 50%)', scale: 1, duration: 1.4 })
    gsap.from('[data-info]>*', { y: 24, opacity: 0, stagger: 0.07, duration: 0.9, clearProps: 'all' })
  }, { scope: root, dependencies: [i] })
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => { gsap.fromTo('[data-float]', { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true } }) })
  }, { scope: root })
  return (
    <section ref={root} data-to="light" className="sec gutter" aria-labelledby="lab-h">
      {heading ? <Split className="display d2 max-w-[11em]">Five ingredients we would explain to a friend.</Split> : <h2 className="display d2">The ingredients</h2>}
      <span id="lab-h" className="sr">Ingredient laboratory</span>
      <div className="mt-12 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-8">
        <div role="tablist" aria-label="Ingredients" aria-orientation="vertical" onKeyDown={key} className="no-bar max-lg:-mx-5 max-lg:flex max-lg:gap-6 max-lg:overflow-x-auto max-lg:px-5 lg:col-span-4 lg:self-center">
          {ingredients.map((x, n) => (
            <button key={x.id} role="tab" id={`t-${x.id}`} aria-selected={n === i} aria-controls="lab-panel" tabIndex={n === i ? 0 : -1} onClick={() => pick(n)}
              className={`display block whitespace-nowrap py-2 text-left text-[1.9rem] transition-all duration-700 ease-lux lg:text-[clamp(2rem,3.5vw,3.6rem)] ${n === i ? 'lg:translate-x-4' : 'text-mute hover:text-fg'}`}>{x.name}<span className={`block h-px origin-left bg-champagne transition-transform duration-700 ease-lux ${n === i ? '' : 'scale-x-0'}`} /></button>
          ))}
        </div>
        <div className="relative aspect-square overflow-hidden rounded-full lg:col-span-4" data-float>
          {ingredients.map((x, n) => <div key={x.id} data-ing={n} className="absolute inset-0" style={{ zIndex: n === i ? 2 : 1, visibility: Math.abs(n - i) < 5 ? 'visible' : 'hidden' }}><Img src={`@ing-${x.id}`} alt={n === i ? `${x.name}, shown as a studio composition` : ''} sizes="(min-width:1000px) 33vw, 92vw" /></div>)}
        </div>
        <div id="lab-panel" role="tabpanel" aria-labelledby={`t-${ing.id}`} data-info className="lg:col-span-4 lg:self-center lg:pl-8">
          <p className="data text-mute">INCI: {ing.inci}</p>
          <h3 className="display d3 mt-3">{ing.line}</h3>
          <p className="mt-4">{ing.body}</p>
          <div className="mt-6 border-y border-line py-5"><Diagram id={ing.id} /><p className="data mt-3 text-mute">{ing.caption}</p></div>
          <p className="mt-5">{ing.fact}</p>
          <p className="mt-5">Found in {ing.products.map((s, k) => <span key={s}>{k > 0 && ' and '}<Link to={`/product/${s}`} className="link">{bySlug(s)!.name}</Link></span>)}</p>
        </div>
      </div>
    </section>
  )
}

export function Collection() {
  const [cat, setCat] = useState<Category | 'All'>('All'), grid = useRef<HTMLDivElement>(null)
  const list = products.filter((p) => cat === 'All' || p.category === cat), all = cat === 'All'
  useGSAP(() => {
    if (!reduced() && isWide()) gsap.fromTo('[data-card]', { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.07, duration: 1, clearProps: 'all', scrollTrigger: { trigger: grid.current, start: 'top 98%', once: true } })
    ScrollTrigger.refresh()
  }, { scope: grid, dependencies: [cat] })
  // an editorial rhythm rather than an even grid
  const span = ['lg:col-span-7', 'lg:col-span-5 lg:mt-40', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-7', 'lg:col-span-5 lg:mt-40']
  return (
    <section data-to="light" id="collection" className="sec gutter" aria-labelledby="col-h">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <div id="col-h"><Split className="display d1">Six products.<br />One complete shelf.</Split></div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by step">
          {(['All', ...categories] as const).map((c) => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className="modern rounded-full px-5 py-2.5 transition-colors duration-300 aria-pressed:bg-fg aria-pressed:text-bg">{c}</button>)}
        </div>
      </div>
      <div ref={grid} className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-8 sm:gap-y-14 lg:mt-20 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20">
        {list.map((p, i) => <div key={p.slug} data-card className={all ? span[i] : 'lg:col-span-4'}><ProductCard p={p} ratio={all && span[i].includes('7') ? 'aspect-[4/5] lg:aspect-[1/1]' : 'aspect-[4/5]'} sizes="(min-width:1000px) 55vw, 50vw" /></div>)}
      </div>
      <div className="mt-20 text-center"><Magnetic><Link to="/shop" className="btn btn-ghost">Shop and compare all six</Link></Magnetic></div>
    </section>
  )
}

export function Concerns() {
  const [i, setI] = useState(0), box = useRef<HTMLDivElement>(null), c = concerns[i]
  useGSAP(() => { if (!reduced()) gsap.from('[data-c]', { y: 30, opacity: 0, stagger: 0.08, duration: 1, clearProps: 'all' }) }, { scope: box, dependencies: [i] })
  return (
    <section data-to="light" className="sec gutter" aria-labelledby="con-h">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="con-h" className="lead max-w-sm">What would you like to understand about your skin today?</h2>
          <div className="mt-8" role="group" aria-label="Skin concerns">
            {concerns.map((x, n) => <button key={x.id} aria-pressed={i === n} onClick={() => setI(n)} className={`display block py-1 text-left text-[clamp(2.5rem,5.4vw,5.4rem)] leading-[1.02] transition-[color,translate] duration-700 ease-lux ${i === n ? 'lg:translate-x-6' : 'text-[#7d766b] hover:text-fg'}`}>{x.name}</button>)}
          </div>
        </div>
        <div ref={box} className="lg:col-span-5 lg:col-start-8" aria-live="polite">
          <h3 data-c className="display d3">{c.lead}</h3>
          <p data-c className="lead mt-4">{c.body}</p>
          <p data-c className="mt-5 border-l-2 border-champagne pl-5"><span className="modern">One habit to try.</span> {c.habit}</p>
          <div data-c className="mt-9 grid grid-cols-2 gap-4">{c.products.map((s) => { const p = bySlug(s)!; return (
            <div key={s} className="card"><Link to={`/product/${s}`} className="card-img block aspect-[4/5]" data-cursor="View" aria-label={p.name}><Img src={`still-${s}`} alt="" sizes="(min-width:1000px) 20vw, 45vw" /></Link><p className="modern mt-3">{p.name}</p><button className="link mt-1" onClick={() => add(s)}>Add<span className="sr"> {p.name} to cart</span>, {money(p.variants[0].price)}</button></div>) })}</div>
          <p data-c className="mt-7 text-[.95rem] text-mute">General information, not a diagnosis. Results vary. If something hurts, changes or worries you, see a dermatologist.</p>
        </div>
      </div>
    </section>
  )
}
export { Mask }
