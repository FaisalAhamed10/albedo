import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart, Star, Eye, Columns3, Plus } from 'lucide-react'
import { gsap, SplitText, useGSAP, reduced, finePointer, DESKTOP } from '../lib/motion'
import { add, set, toggleCompare, toggleWish, useStore } from '../lib/store'
import { money, type Product } from '../data/products'

export const BASE = import.meta.env.BASE_URL
const widths: Record<string, number[]> = { still: [480, 800, 1200], detail: [480, 800, 1200], dark: [960, 1920], ing: [480, 800, 1200] }

/** One image component for our renders ("still-slug"), "@name" references and remote photography. */
export function Img({ src, alt, sizes = '100vw', className = '', eager, soon, ratio, style }: { src: string; alt: string; sizes?: string; className?: string; eager?: boolean; /** load right away, without outranking the first screen */ soon?: boolean; ratio?: string; style?: CSSProperties }) {
  const name = src.replace('@', '')
  const remote = src.startsWith('http')
  const ws = remote ? [480, 800, 1200, 1800] : widths[name.split('-')[0]]
  const url = (w: number) => (remote ? `${src}?auto=format&fit=crop&q=70&w=${w}` : `${BASE}img/${name}-${w}.webp`)
  const [w, h] = (ratio ?? (name.startsWith('dark') ? '16/10' : name.startsWith('ing') ? '1/1' : '4/5')).split('/').map(Number)
  return (
    <img src={url(ws[1])} srcSet={ws.map((x) => `${url(x)} ${x}w`).join(', ')} sizes={sizes} alt={alt} width={w * 200} height={h * 200} style={style}
      loading={eager || soon ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" className={`${remote ? 'grade ' : ''}${className}`} />
  )
}

/** Headline whose lines rise out of a mask once, when reached. */
export function Split({ as: T = 'h2', children, className = '', delay = 0, now }: { as?: 'h1' | 'h2' | 'h3' | 'p'; children: ReactNode; className?: string; delay?: number; now?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useGSAP(() => {
    if (reduced()) return
    let s: SplitText | undefined, dead = false, done = false
    // measuring text is costly, so each headline is split only as it comes near
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done) return
      done = true; io.disconnect(); document.fonts.ready.then(split)
    }, { rootMargin: '40% 0px' })
    io.observe(ref.current!)
    const split = () => {
      if (dead || !ref.current) return
      s = SplitText.create(ref.current, {
        type: 'lines', mask: 'lines', autoSplit: true, aria: 'none', linesClass: 'pb-[.24em] -mb-[.24em] pl-[.08em] -ml-[.08em]',
        onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1, stagger: 0.08, delay, scrollTrigger: now ? undefined : { trigger: ref.current, start: 'top 97%', once: true } }),
      })
    }
    return () => { dead = true; io.disconnect(); s?.revert() }
  }, [])
  return <T ref={ref} className={className}>{children}</T>
}

/** Image uncovered by a moving mask while it settles from a slight zoom. */
export function Mask({ children, className = '', from = 'bottom' }: { children: ReactNode; className?: string; from?: 'bottom' | 'left' }) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    gsap.matchMedia().add(DESKTOP, () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 96%', once: true }, defaults: { duration: 1.1 } })
      tl.fromTo(ref.current, { clipPath: from === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath' })
        .from(ref.current!.querySelectorAll('img'), { scale: 1.25, clearProps: 'transform' }, 0)
    })
  }, [])
  return <div ref={ref} className={`frame ${className}`}>{children}</div>
}

/** Pulls its child gently towards the pointer. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!finePointer() || reduced()) return
    const x = gsap.quickTo(el, 'x', { duration: 0.7 }), y = gsap.quickTo(el, 'y', { duration: 0.7 })
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35) }
    const out = () => { x(0); y(0) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out) }
  }, [])
  return <span ref={ref} className="inline-block">{children}</span>
}

export function Stars({ n, size = 15 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${n} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} strokeWidth={1.2} fill={i <= Math.round(n) ? 'currentColor' : 'none'} aria-hidden />)}
    </span>
  )
}
export const SampleTag = ({ children = 'Sample content' }: { children?: ReactNode }) => <span className="data inline-block rounded-full border border-line px-3 py-1 text-mute">{children}</span>

export function WishButton({ slug, name, className = '' }: { slug: string; name: string; className?: string }) {
  const on = useStore((s) => s.wish.includes(slug))
  return <button className={`icon ${className}`} aria-pressed={on} aria-label={`Save ${name} to wishlist`} onClick={() => toggleWish(slug)}><Heart size={19} strokeWidth={1.4} fill={on ? 'currentColor' : 'none'} /></button>
}
export function CompareButton({ slug, name, className = '' }: { slug: string; name: string; className?: string }) {
  const on = useStore((s) => s.compare.includes(slug))
  return <button className={`icon ${on ? 'bg-charcoal text-ivory' : ''} ${className}`} aria-pressed={on} aria-label={`Compare ${name}`} onClick={() => toggleCompare(slug)}><Columns3 size={18} strokeWidth={1.4} /></button>
}

export function ProductCard({ p, className = '', ratio = 'aspect-[4/5]', sizes = '(min-width:1000px) 33vw, 50vw', eager }: { p: Product; className?: string; ratio?: string; sizes?: string; eager?: boolean }) {
  const from = Math.min(...p.variants.map((v) => v.price))
  return (
    <article className={`card group relative [container-type:inline-size] ${className}`} data-cursor="View">
      <Link to={`/product/${p.slug}`} aria-label={p.name} className={`card-img block ${ratio}`} style={{ background: p.tone }}>
        <Img src={`still-${p.slug}`} alt="" sizes={sizes} eager={eager} />
        {finePointer() && <Img src={`detail-${p.slug}`} alt="" sizes={sizes} />}
      </Link>
      <div className="absolute right-2 top-2 flex flex-col text-charcoal">
        <WishButton slug={p.slug} name={p.name} />
        <div className="card-tools max-lg:hidden">
          <CompareButton slug={p.slug} name={p.name} />
          <button className="icon" aria-label={`Quick view: ${p.name}`} onClick={() => set({ quick: p.slug })}><Eye size={19} strokeWidth={1.4} /></button>
        </div>
      </div>
      <div className="flex items-start justify-between gap-4 pt-3 sm:pt-5">
        <div>
          <h3 className="modern text-[.98rem] sm:text-[1.06rem]"><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
          <p className="mt-1 font-serif text-[1.2rem] leading-snug text-mute max-sm:hidden">{p.line}</p>
          <p className="mt-1 text-[.95rem] sm:mt-2">{p.variants.length > 1 ? 'From ' : ''}{money(from)}</p>
        </div>
        <button className="icon border border-line max-sm:absolute max-sm:right-2 max-sm:top-[calc(125cqw-3.25rem)] max-sm:border-transparent max-sm:bg-ivory max-sm:text-charcoal" aria-label={`Add ${p.name} to cart`} onClick={() => add(p.slug)}><Plus size={19} strokeWidth={1.4} /></button>
      </div>
    </article>
  )
}

/** Title, description and canonical-friendly tags. React 19 hoists these into <head>. */
export function Seo({ title, desc, index = true }: { title: string; desc: string; index?: boolean }) {
  const { pathname } = useLocation()
  const t = pathname === '/' ? title : `${title} | ALBEDO`
  useEffect(() => { document.title = t }, [t])
  return (
    <>
      <meta name="description" content={desc} />
      <meta property="og:title" content={t} />
      <meta property="og:description" content={desc} />
      {!index && <meta name="robots" content="noindex" />}
    </>
  )
}
