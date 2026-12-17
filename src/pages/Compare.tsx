import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { gsap, reduced, useGSAP } from '../lib/motion'
import { add, set, toggleCompare, useStore } from '../lib/store'
import { bySlug, money, products, type Product } from '../data/products'
import { Img, Seo, Split } from '../components/ui'

const rows: [string, (p: Product) => React.ReactNode][] = [
  ['Texture', (p) => <><span className="block h-1.5 bg-panel"><span data-bar className="block h-full origin-left bg-champagne" style={{ width: `${p.richness * 20}%` }} /></span><span className="mt-3 block">{p.feel}</span></>],
  ['Step', (p) => p.category], ['When', (p) => p.when], ['Key ingredients', (p) => p.key.map((k) => k.name).join(', ')], ['pH', (p) => p.ph],
  ['Price', (p) => p.variants.map((v) => `${v.label}, ${money(v.price)}`).map((t) => <span key={t} className="block">{t}</span>)],
]
export default function Compare() {
  const cmp = useStore((s) => s.compare), root = useRef<HTMLDivElement>(null), list = cmp.map((s) => bySlug(s)!), rest = products.filter((p) => !cmp.includes(p.slug))
  useGSAP(() => {
    if (reduced() || !list.length) return
    gsap.from('[data-bar]', { scaleX: 0, duration: 1.4, stagger: 0.12 }); gsap.from('[data-col]', { clipPath: 'inset(100% 0 0 0)', duration: 1.1, stagger: 0.1, clearProps: 'all' })
  }, { scope: root, dependencies: [cmp.join()] })
  return (
    <section ref={root} data-to="light" className="gutter min-h-screen pb-28 pt-36 lg:pt-44"><Seo index={false} title="Compare" desc="Compare up to three ALBEDO products side by side." />
      <Split as="h1" now delay={0.35} className="display d1">Side by side</Split>
      {list.length ? (
        <div className="no-bar -mx-5 mt-12 overflow-x-auto px-5" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways on small screens">
          <table className="w-full table-fixed border-collapse text-left align-top" style={{ minWidth: 110 + list.length * 210, maxWidth: 190 + list.length * 400 }}>
            <thead><tr><th className="w-[6.5rem] lg:w-48"><span className="sr">Attribute</span></th>{list.map((p) => <th key={p.slug} scope="col" className="pr-5 align-top font-normal"><div data-col className="relative"><Link to={`/product/${p.slug}`}><Img src={`still-${p.slug}`} alt="" sizes="(min-width:1000px) 28vw, 210px" className="aspect-[4/5] w-full object-cover" /></Link><button className="icon absolute right-1 top-1 text-charcoal" aria-label={`Remove ${p.name}`} onClick={() => toggleCompare(p.slug)}><X size={18} strokeWidth={1.4} /></button></div><p className="modern py-4">{p.name}</p></th>)}</tr></thead>
            <tbody>{rows.map(([h, f]) => <tr key={h} className="border-t border-line"><th scope="row" className="modern py-5 pr-4 align-top">{h}</th>{list.map((p) => <td key={p.slug} className="py-5 pr-8 align-top">{f(p)}</td>)}</tr>)}
              <tr className="border-t border-line"><th scope="row"><span className="sr">Buy</span></th>{list.map((p) => <td key={p.slug} className="py-6 pr-5"><button className="btn px-5" onClick={() => add(p.slug)} aria-label={`Add ${p.name} to cart`}>Add to cart</button></td>)}</tr></tbody>
          </table>
        </div>
      ) : <p className="lead mt-6 max-w-md">Choose up to three products and see how they differ in texture, timing and price.</p>}
      {list.length < 3 && <div className="mt-16"><h2 className="display d3">{list.length ? 'Add another' : 'Start with one of these'}</h2><ul className="mt-6 flex flex-wrap gap-4">{rest.map((p) => <li key={p.slug}><button onClick={() => toggleCompare(p.slug)} aria-label={`Compare ${p.name}`} className="w-32 text-left"><Img src={`still-${p.slug}`} alt="" sizes="128px" /><span className="mt-2 block">{p.short}</span></button></li>)}</ul></div>}
      {list.length > 0 && <button className="link mt-10" onClick={() => set({ compare: [] })}>Clear comparison</button>}
    </section>
  )
}
