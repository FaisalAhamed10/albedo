import { useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { gsap, reduced, useGSAP } from '../lib/motion'
import { useStore } from '../lib/store'
import { bySlug, categories, products } from '../data/products'
import { concerns } from '../data/content'
import { ProductCard, Seo, Split } from '../components/ui'

const sorts = { featured: 'Featured', low: 'Price, low to high', high: 'Price, high to low', light: 'Texture, lightest first' }
export default function Shop() {
  const [q, setQ] = useSearchParams(), grid = useRef<HTMLDivElement>(null), cmp = useStore((s) => s.compare)
  const cat = q.get('category') ?? '', con = q.get('concern') ?? '', sort = (q.get('sort') ?? 'featured') as keyof typeof sorts
  const put = (k: string, v: string) => { const n = new URLSearchParams(q); if (v) n.set(k, v); else n.delete(k); setQ(n, { replace: true, preventScrollReset: true }) }
  let list = products.filter((p) => (!cat || p.category === cat) && (!con || concerns.find((c) => c.id === con)?.products.includes(p.slug)))
  const price = (i: number, d: number) => (list = [...list].sort((a, b) => (a.variants[i].price - b.variants[i].price) * d))
  if (sort === 'low') price(0, 1); if (sort === 'high') price(0, -1); if (sort === 'light') list = [...list].sort((a, b) => a.richness - b.richness)
  useGSAP(() => { if (!reduced()) gsap.from(grid.current!.children, { opacity: 0, y: 36, stagger: 0.06, duration: 0.9, clearProps: 'all' }) }, { dependencies: [cat, con, sort] })
  const sel = 'field pr-8 sm:w-auto!'
  return (
    <section data-to="light" className="gutter min-h-screen pb-32 pt-36 lg:pt-44">
      <Seo title="The collection" desc="Shop six dermatologist-led skincare products: cleanser, vitamin C, niacinamide, barrier cream, SPF 50 and overnight cream." />
      <Split as="h1" now delay={0.35} className="display d1">The collection</Split>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-line pb-6">
        <div className="no-bar -mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:px-0" role="group" aria-label="Filter by step">
          {['', ...categories].map((c) => <button key={c} aria-pressed={cat === c} onClick={() => put('category', c)} className="modern shrink-0 rounded-full px-5 py-2.5 transition-colors duration-300 aria-pressed:bg-fg aria-pressed:text-bg">{c || 'All'}</button>)}
        </div>
        <div className="grid w-full grid-cols-2 gap-6 sm:flex sm:w-auto">
          <label className="text-[.9rem] text-mute">Concern<select value={con} onChange={(e) => put('concern', e.target.value)} className={`${sel} block text-fg`}><option value="">Any</option>{concerns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="text-[.9rem] text-mute">Sort<select value={sort} onChange={(e) => put('sort', e.target.value === 'featured' ? '' : e.target.value)} className={`${sel} block text-fg`}>{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
      </div>
      <p className="mt-5 text-mute" role="status">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
      <div ref={grid} className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.slug} p={p} eager={i < 3} />)}</div>
      {!list.length && <div className="py-16"><p className="lead max-w-md">No product covers both of those filters.</p><button className="btn mt-6" onClick={() => setQ({}, { replace: true })}>Clear filters</button></div>}
      {cmp.length > 0 && (
        <div className="w-dark fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-full py-2 pl-7 pr-2">
          <p className="truncate">{cmp.map((s) => bySlug(s)!.short).join(', ')}</p><Link to="/compare" className="btn shrink-0">Compare {cmp.length}</Link>
        </div>)}
    </section>
  )
}
