import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ingredients, photos } from '../data/content'
import { bySlug } from '../data/products'
import { Formulation } from '../home/Dark'
import { Img, Magnetic, Mask, Seo, Split } from '../components/ui'
import Diagram from '../components/Diagram'
import { scrollTo } from '../lib/motion'

const principles = [
  ['Evidence before excitement', 'We look for ingredients with a long public record, and we describe what they do in cosmetic terms: how skin looks and feels.'],
  ['Stability is kindness', 'An ingredient that has broken down helps nobody. Packaging, pH and temperature are part of every formula from the first sample.'],
  ['Skin gets the last word', 'Textures are judged on faces, not only in beakers. If people will not use it daily, it does not leave the laboratory.'],
]
export default function Science() {
  const { hash } = useLocation()
  useEffect(() => { if (hash) { const t = setTimeout(() => scrollTo(hash), 900); return () => clearTimeout(t) } }, [hash])
  return (
    <>
      <Seo title="Our science" desc="How ALBEDO thinks about formulation: well-understood ingredients, stable formulas and plain language. Explore five key ingredients." />
      <section data-to="light" className="gutter pb-24 pt-36 lg:pt-44">
        <Split as="h1" now delay={0.35} className="display d1 max-w-[9em]">Understand it first. Then formulate it.</Split>
        <div className="mt-14 grid items-end gap-10 lg:grid-cols-12">
          <Mask from="left" className="aspect-[4/3] lg:col-span-8 lg:aspect-[16/9]"><Img src={photos.bench} alt="Pipette filling a tray of laboratory samples" eager ratio="16/9" sizes="(min-width:1000px) 66vw, 100vw" /></Mask>
          <p className="lead lg:col-span-4">Albedo is the share of light a surface gives back. Snow returns most of it, charcoal almost none. Skin sits somewhere between, and how it returns light depends on how well it is cared for. That is our whole field of study.</p>
        </div>
        <div className="mt-28 grid gap-x-10 gap-y-12 lg:grid-cols-3">{principles.map(([h, p]) => <div key={h}><h2 className="display d3">{h}</h2><p className="mt-4 text-mute">{p}</p></div>)}</div>
      </section>
      <section data-to="light" className="gutter pb-32">
        {ingredients.map((x, i) => (
          <article key={x.id} id={x.id} className="grid scroll-mt-24 items-center gap-10 border-t border-line py-16 lg:grid-cols-12 lg:py-24">
            <Mask className={`aspect-square lg:col-span-6 ${i % 2 ? 'lg:order-2 lg:col-start-7' : ''}`}><Img src={`@ing-${x.id}`} alt={`${x.name}, shown as a studio composition`} sizes="(min-width:1000px) 50vw, 100vw" /></Mask>
            <div className={`lg:col-span-5 ${i % 2 ? '' : 'lg:col-start-8'}`}>
              <Split className="display d2">{x.name}</Split><p className="data mt-3 text-mute">INCI: {x.inci}</p><p className="lead mt-6">{x.body}</p>
              <div className="my-7 max-w-md"><Diagram id={x.id} /><p className="data mt-3 text-mute">{x.caption}</p></div>
              <p>{x.fact}</p><p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">{x.products.map((s) => <Link key={s} to={`/product/${s}`} className="link">{bySlug(s)!.name}</Link>)}</p>
            </div>
          </article>))}
      </section>
      <Formulation />
      <section data-to="light" className="sec gutter text-center"><Split className="display d2 mx-auto max-w-[12em]">Now see what we made with it.</Split><div className="mt-10"><Magnetic><Link to="/shop" className="btn">Explore the collection</Link></Magnetic></div></section>
    </>
  )
}
