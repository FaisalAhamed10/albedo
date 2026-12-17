/* Dark-world sections and the closing light chapters: formulation, campaign, voices, journal, finale. */
import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, DESKTOP, MOTION, hasWebGL, isWide, probeWebGL, reduced } from '../lib/motion'
import { set, toast, useStore } from '../lib/store'
import { bySlug, products } from '../data/products'
import { articles, reviews, stories } from '../data/content'
import { BASE, Img, Magnetic, Mask, SampleTag, Split, Stars } from '../components/ui'
import { useNear } from './Light'

const Molecule = lazy(() => import('../three/Molecule'))

const steps = [
  ['Choose', 'We begin with molecules that have a long, public research record, then ask what each one needs to stay stable.'],
  ['Combine', 'Niacinamide is a ring, a nitrogen and a small amide arm. Simple shapes like this tend to make good neighbours in a formula.'],
  ['Settle', 'Water, oil and active ingredients are brought together slowly, then watched for months in warm, cold and bright rooms.'],
]
export function Formulation() {
  const root = useRef<HTMLElement>(null), prog = useRef(0), near = useNear(root, '45%'), [s, setS] = useState(0), gl = near && probeWebGL()
  useGSAP(() => {
    if (reduced()) { prog.current = 0.8; return }
    ScrollTrigger.create({ trigger: root.current, start: 'top 60%', end: 'bottom bottom', onUpdate: (x) => { prog.current = x.progress } })
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (x) => setS(Math.min(2, Math.floor(x.progress * 3))) })
    gsap.matchMedia().add(MOTION, () => { gsap.fromTo('[data-iris]', { clipPath: 'circle(12% at 50% 60%)' }, { clipPath: 'circle(80% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'top top', scrub: true } }) })
  }, { scope: root })
  return (
    <section ref={root} data-to="dark" className="relative text-ivory lg:motion-safe:h-[260svh]" aria-labelledby="form-h">
      <div className="relative overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-svh lg:motion-safe:min-h-[38rem]">
        <div data-iris className="absolute inset-0 bg-ink"><picture aria-hidden><source media="(max-width:760px)" srcSet={`${BASE}img/molecule-m.webp`} /><img src={`${BASE}img/molecule-d.webp`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /></picture>{gl ? <Suspense fallback={null}><Molecule progress={prog} /></Suspense> : (near || !hasWebGL()) && <div className="absolute inset-0 opacity-50"><Img src="dark-niacinamide-repair-serum" alt="" className="h-full w-full object-cover" /></div>}</div>
        <div className="gutter pointer-events-none relative isolate flex h-full flex-col justify-between gap-12 pb-14 pt-20 max-lg:gap-[48svh] lg:pb-16 lg:pt-28">
          <div id="form-h"><Split className="display d2 max-w-[10.5em]">FORMULATED WITH PURPOSE. DESIGNED FOR YOUR SKIN.</Split></div>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <ol className="relative grid w-full max-w-md before:absolute before:-inset-x-5 before:-bottom-14 before:-top-16 before:-z-10 before:bg-linear-to-t before:from-ink before:from-60% before:to-transparent lg:before:hidden">{steps.map(([h, p], i) => <li key={h} aria-hidden={isWide() && s !== i && !reduced()} className={`mb-6 lg:motion-safe:mb-0 lg:motion-safe:[grid-area:1/1] transition-all duration-700 ease-lux ${s === i ? '' : 'lg:motion-safe:invisible lg:motion-safe:translate-y-6 lg:motion-safe:opacity-0'}`}><h3 className="display d3">{h}</h3><p className="lead mt-3">{p}</p></li>)}</ol>
            <p className="data max-lg:hidden">Niacinamide, C₆H₆N₂O<br />Carbon black, nitrogen gold, oxygen silver</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Campaign() {
  const root = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(DESKTOP, () => {
      const t = track.current!, dist = () => t.scrollWidth - innerWidth
      const run = gsap.to(t, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } })
      gsap.utils.toArray<HTMLElement>('[data-panel]').forEach((el) => {
        gsap.fromTo(el.querySelector('img'), { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: el, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } })
        gsap.fromTo(el.querySelector('[data-word]'), { xPercent: 22 }, { xPercent: -14, ease: 'none', scrollTrigger: { trigger: el, containerAnimation: run, start: 'left right', end: 'right left', scrub: true } })
      })
    })
  }, { scope: root })
  const words = ['Rinse', 'Glow', 'Even', 'Hold', 'Shield', 'Rest']
  return (
    <section ref={root} data-to="dark" className="overflow-hidden text-ivory" aria-labelledby="camp-h">
      <h2 id="camp-h" className="sr">The campaign: six portraits</h2>
      <div ref={track} className="snap-row max-lg:gap-3 max-lg:px-5 max-lg:py-5 max-lg:scroll-px-5 lg:overflow-visible lg:motion-safe:w-max lg:motion-reduce:flex-col" tabIndex={-1}>
        {products.map((p, i) => (
          <article key={p.slug} data-panel className="relative h-[68svh] w-[82vw] overflow-hidden lg:h-screen lg:w-full lg:motion-safe:w-[84vw]">
            <div className="absolute inset-y-0 -inset-x-[11%] max-lg:inset-0"><Img src={`dark-${p.slug}`} alt={`${p.name}, studio portrait on black`} className="h-full w-full object-cover" sizes="(min-width:1000px) 100vw, 100vw" /></div>
            <div className="absolute inset-0 mix-blend-soft-light" style={{ background: p.tone, opacity: 0.35 }} />
            <p data-word aria-hidden className={`pointer-events-none absolute inset-x-0 select-none text-center font-serif text-[27vw] leading-none tracking-[-.04em] mix-blend-soft-light lg:text-[23vw] ${i % 2 ? 'top-[4%]' : 'bottom-[6%] max-lg:bottom-auto max-lg:top-[6%]'}`}>{words[i]}</p>
            <div className={`gutter absolute inset-x-0 bottom-0 flex bg-linear-to-t from-ink/80 to-transparent pb-10 pt-24 lg:pb-14 ${i % 2 ? 'lg:justify-end' : ''}`}>
              <div className="max-w-sm"><h3 className="display d3">{p.story}</h3><p className="mt-3"><Link to={`/product/${p.slug}`} className="link">{p.name}</Link></p></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Rate() {
  const slug = 'vitamin-c-brightening-serum', mine = useStore((s) => s.ratings[slug] ?? 0), all = useStore((s) => s.ratings), [over, setOver] = useState(0)
  return (
    <fieldset className="mt-10 border-t border-line pt-6" onPointerLeave={() => setOver(0)}>
      <legend className="sr">Rate the Vitamin C Brightening Serum</legend>
      <p className="modern">Tried the Vitamin C serum? Rate it.</p>
      <div className="mt-2 flex">{[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="has-focus-visible:outline-2 outline-fg grid h-11 w-11 place-items-center" onPointerEnter={() => setOver(n)}>
          <input type="radio" name="rate" className="sr" checked={mine === n} onChange={() => { set({ ratings: { ...all, [slug]: n } }); toast('Rating saved on this device') }} /><span className="sr">{n} {n === 1 ? 'star' : 'stars'}</span>
          <Star size={26} strokeWidth={1.1} aria-hidden className="transition-[fill,scale] duration-300" style={{ fill: n <= (over || mine) ? '#C4A989' : 'transparent', scale: over === n ? '1.15' : '1' }} />
        </label>))}</div>
      {mine > 0 && <p className="mt-2 text-[.95rem] text-mute">You gave it {mine} out of 5. Stored on this device only.</p>}
    </fieldset>
  )
}
export function Voices() {
  const [i, setI] = useState(0), q = useRef<HTMLQuoteElement>(null), r = reviews[i]
  useGSAP(() => { if (!reduced()) gsap.from(q.current!.children, { y: 36, opacity: 0, stagger: 0.08, duration: 1, clearProps: 'all' }) }, { dependencies: [i] })
  const avg = products.reduce((a, p) => a + p.rating, 0) / products.length
  return (
    <section data-to="light" className="sec gutter" aria-labelledby="v-h">
      <div className="flex flex-wrap items-center gap-5"><h2 id="v-h" className="modern text-[1.1rem]">What people might say</h2><SampleTag>Sample reviews, written for this demo</SampleTag></div>
      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <blockquote ref={q} className="lg:col-span-8" aria-live="polite">
          <p className="display text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.02]">“{r.text}”</p>
          <footer className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2"><Stars n={r.stars} /><span className="modern">{r.name}</span><span className="text-mute">Verified purchase (demo label)</span><Link className="link" to={`/product/${r.product}`}>{bySlug(r.product)!.name}</Link></footer>
        </blockquote>
        <div className="lg:col-span-3 lg:col-start-10">
          <p className="display text-[5.5rem]">{avg.toFixed(1)}</p><p className="text-mute">Average of our sample ratings, out of 5</p>
          <ul className="mt-8">{reviews.map((x, n) => <li key={x.name}><button aria-pressed={n === i} onClick={() => setI(n)} className="w-full border-t border-line py-3 text-left text-mute transition-[color,padding] duration-500 ease-lux aria-pressed:pl-3 aria-pressed:text-fg">{x.title}</button></li>)}</ul>
          <Rate />
        </div>
      </div>
      <div className="mt-28 grid gap-14 lg:grid-cols-12">
        {stories.map((s, n) => (
          <article key={s.title} className={n ? 'lg:col-span-4 lg:col-start-9 lg:mt-40' : 'lg:col-span-7'}>
            <Mask from="left" className={n ? 'aspect-[4/5]' : 'aspect-[4/3]'}><Img src={s.img} alt="" ratio="4/3" sizes="(min-width:1000px) 58vw, 100vw" /></Mask>
            <h3 className="display d3 mt-6">{s.title}</h3><p className="mt-3 max-w-prose">{s.text}</p><p className="mt-3 text-mute">{s.who}. Illustrative story.</p>
          </article>))}
      </div>
    </section>
  )
}

export function JournalTeaser() {
  const [a, b, c] = articles
  return (
    <section data-to="light" className="sec gutter pt-0!" aria-labelledby="j-h">
      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8"><div id="j-h"><Split className="display d1">The Journal</Split></div><Link to="/journal" className="link mb-3">All articles</Link></div>
      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <Link to={`/journal/${a.slug}`} data-cursor="Read" className="lg:col-span-7"><Mask className="aspect-[4/5] lg:aspect-[6/7]"><Img src={a.img} alt="" sizes="(min-width:1000px) 58vw, 100vw" /></Mask><h3 className="display d2 mt-7">{a.title}</h3><p className="lead mt-4 max-w-xl">{a.dek}</p><p className="mt-3 text-mute">{a.mins} minute read</p></Link>
        <div className="grid content-between gap-12 lg:col-span-4 lg:col-start-9">{[b, c].map((x) => <Link key={x.slug} to={`/journal/${x.slug}`} data-cursor="Read"><Mask className="aspect-square"><Img src={x.img} alt="" sizes="(min-width:1000px) 33vw, 100vw" /></Mask><h3 className="display d3 mt-5">{x.title}</h3><p className="mt-2">{x.dek}</p><p className="mt-2 text-mute">{x.mins} minute read</p></Link>)}</div>
      </div>
    </section>
  )
}

export function Finale() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.fromTo('[data-bg]', { clipPath: 'inset(18% 24% 18% 24%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top top', scrub: true } })
    })
  }, { scope: root })
  return (
    <section ref={root} data-to="dark" className="relative grid min-h-svh place-items-center overflow-hidden text-ivory" aria-labelledby="fin-h">
      <div data-bg className="absolute inset-0"><Img src="dark-overnight-renewal-cream" alt="" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-ink/60" /></div>
      <div className="gutter relative py-28 text-center" id="fin-h">
        <Split className="display mx-auto max-w-[11.5em] text-[clamp(2.25rem,7.4vw,8.2rem)]">THE FUTURE OF SKINCARE STARTS WITH UNDERSTANDING YOUR SKIN.</Split>
        <div className="w-dark mt-12 bg-transparent!"><Magnetic><Link to="/shop" className="btn">EXPLORE THE COLLECTION</Link></Magnetic></div>
      </div>
    </section>
  )
}
