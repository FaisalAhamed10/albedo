import { lazy, Suspense, useEffect, useState } from 'react'
import Hero from '../home/Hero'
import { Seo } from '../components/ui'

const load = () => import('../home/Body')
const Body = lazy(load)
// fetched alongside the app, so the sections are ready before the intro ends
if (location.pathname.replace(/\/?$/, '/') === import.meta.env.BASE_URL) load()

export default function Home({ go }: { go: boolean }) {
  const [more, setMore] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMore(true), 120), f = () => setMore(true)
    addEventListener('scroll', f, { once: true, passive: true })
    return () => { clearTimeout(t); removeEventListener('scroll', f) }
  }, [])
  return (
    <>
      <Seo title="ALBEDO | Skincare, redefined by science" desc="Dermatologist-led skincare in six considered products. Explore the ingredients, see each formula in 3D and build a routine that makes sense." />
      <Hero go={go} />
      {more ? <Suspense fallback={<div className="min-h-[200vh]" />}><Body /></Suspense> : <div className="min-h-[200vh]" />}
    </>
  )
}
