import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { articles } from '../data/content'
import { bySlug } from '../data/products'
import { Img, Mask, ProductCard, Seo, Split } from '../components/ui'
import { NotFound } from './Account'

export default function Journal() {
  const [topic, setTopic] = useState('')
  const topics = [...new Set(articles.map((a) => a.topic))], list = articles.filter((a) => !topic || a.topic === topic)
  const span = ['lg:col-span-7', 'lg:col-span-4 lg:col-start-9 lg:mt-48', 'lg:col-span-4', 'lg:col-span-7 lg:col-start-6', 'lg:col-span-8 lg:col-start-3']
  return (
    <section data-to="light" className="gutter pb-32 pt-36 lg:pt-44">
      <Seo title="Journal" desc="Plain-language essays on ingredients, routine and the ideas behind ALBEDO skincare." />
      <Split as="h1" now delay={0.35} className="display text-[clamp(4.5rem,17vw,18rem)] leading-[.8]">Journal</Split>
      <div className="no-bar -mx-5 mt-12 flex gap-1 overflow-x-auto border-b border-line px-5 pb-5 lg:mx-0 lg:px-0" role="group" aria-label="Filter by topic">{['', ...topics].map((t) => <button key={t} aria-pressed={topic === t} onClick={() => setTopic(t)} className="modern shrink-0 rounded-full px-5 py-2.5 transition-colors aria-pressed:bg-fg aria-pressed:text-bg">{t || 'Everything'}</button>)}</div>
      <div key={topic} className="mt-12 grid gap-x-10 gap-y-20 lg:grid-cols-12">
        {list.map((a, i) => { const w = topic ? 'lg:col-span-6' : span[i]; return (
          <Link key={a.slug} to={`/journal/${a.slug}`} data-cursor="Read" className={w}>
            <Mask className={w.includes('4') ? 'aspect-[4/5]' : 'aspect-[4/3]'}><Img src={a.img} alt="" eager={!i} sizes="(min-width:1000px) 58vw, 100vw" /></Mask>
            <h2 className={`display mt-6 ${w.includes('4') ? 'd3' : 'd2'}`}>{a.title}</h2><p className="lead mt-3 max-w-xl">{a.dek}</p><p className="mt-3 text-mute">{a.topic}, {a.mins} minute read</p>
          </Link>) })}
      </div>
    </section>
  )
}

export function Article() {
  const a = articles.find((x) => x.slug === useParams().slug), body = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const f = () => { if (!body.current || !bar.current) return; const r = body.current.getBoundingClientRect(); bar.current.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))})` }
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f)
  }, [])
  if (!a) return <NotFound />
  const next = articles[(articles.indexOf(a) + 1) % articles.length]
  return (
    <article data-to="light">
      <Seo title={a.title} desc={a.dek} />
      <header className="gutter grid gap-10 pt-32 lg:grid-cols-12 lg:pt-40">
        <div className="lg:col-span-7 lg:self-end"><p className="text-mute"><Link className="link" to="/journal">Journal</Link></p><Split as="h1" now delay={0.35} className="display d1 mt-5">{a.title}</Split></div>
        <p className="lead lg:col-span-4 lg:col-start-9 lg:self-end">{a.dek}<span className="mt-3 block text-mute">{a.topic}, {a.mins} minute read</span></p>
      </header>
      <Mask className="mt-12 aspect-[4/5] sm:aspect-[16/9] lg:max-h-[88vh] lg:w-full"><Img src={a.img} alt="" eager ratio="16/9" /></Mask>
      <div ref={body} className="relative mx-auto max-w-[38rem] px-5 py-20 font-serif text-[1.45rem] font-medium leading-[1.5] lg:py-28">
        <span ref={bar} aria-hidden className="absolute -left-10 bottom-28 top-28 hidden w-px origin-top bg-champagne lg:block" />
        {a.body.map((b, i) => <div key={i}>{b.h && <h2 className="display d3 mb-4 mt-14">{b.h}</h2>}<p className={i ? '' : 'text-[1.9rem] leading-[1.32]'}>{b.p}</p></div>)}
        <p className="mt-14 border-t border-line pt-6 font-sans text-[.95rem] font-normal text-mute">General information, not medical advice.</p>
      </div>
      <section className="gutter pb-28"><h2 className="display d2">Mentioned in this piece</h2><div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">{a.products.map((s) => <ProductCard key={s} p={bySlug(s)!} />)}</div></section>
      <Link to={`/journal/${next.slug}`} data-cursor="Read" className="gutter block bg-panel py-20"><span className="text-mute">Next</span><span className="display d1 mt-3 block max-w-[12em]">{next.title}</span></Link>
    </article>
  )
}
