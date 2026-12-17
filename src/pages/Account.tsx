import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { set, toast, useStore } from '../lib/store'
import { bySlug, money, products } from '../data/products'
import { concerns } from '../data/content'
import { Img, ProductCard, SampleTag, Seo, Split } from '../components/ui'
import { Field } from './Checkout'

export default function Account() {
  const user = useStore((s) => s.user), orders = useStore((s) => s.orders), wish = useStore((s) => s.wish)
  const [tab, setTab] = useState('Orders'), [err, setErr] = useState<Record<string, string>>({}), [con, setCon] = useState(concerns[0].id)
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), name = String(f.get('name')).trim(), email = String(f.get('email')).trim(), er: Record<string, string> = {}
    if (!name) er.name = 'Enter a name.'; if (!/^\S+@\S+\.\S+$/.test(email)) er.email = 'Enter an email address like name@example.com.'
    setErr(er); if (Object.keys(er).length) return
    toast(user ? 'Details saved' : 'Profile created on this device'); set({ user: { name, email } })
  }
  const form = <form onSubmit={save} noValidate className="grid max-w-md gap-7"><Field id="name" label="Name" auto="name" err={err.name} value={user?.name} /><Field id="email" label="Email" type="email" auto="email" ph="name@example.com" err={err.email} value={user?.email} /><button className="btn justify-self-start">{user ? 'Save details' : 'Create demo profile'}</button></form>
  if (!user) return (
    <section data-to="light" className="gutter grid gap-14 pb-28 pt-36 lg:grid-cols-12 lg:pt-44"><Seo index={false} title="Account" desc="Your ALBEDO account." />
      <div className="lg:col-span-6"><Split as="h1" now delay={0.35} className="display d1">Your shelf, remembered.</Split></div>
      <div className="lg:col-span-5 lg:col-start-8"><p className="lead mb-8">Create a demo profile to see orders and a suggested routine. There is no password, and nothing leaves this browser.</p>{form}</div>
    </section>)
  const picks = concerns.find((c) => c.id === con)!.products
  const routine = ['Cleanse', 'Treat', 'Moisturise', 'Protect'].map((step) => [step, products.find((p) => p.category === step && picks.includes(p.slug)) ?? products.find((p) => p.category === step)!] as const)
  return (
    <section data-to="light" className="gutter min-h-screen pb-28 pt-36 lg:pt-44"><Seo index={false} title="Account" desc="Your ALBEDO account." />
      <div className="flex flex-wrap items-end justify-between gap-6"><h1 className="display d1">Hello, {user.name.split(' ')[0]}.</h1><button className="link" onClick={() => { set({ user: null }); toast('Signed out') }}>Sign out</button></div>
      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-line pb-5" role="group" aria-label="Account sections">{['Orders', 'Routine', 'Details'].map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className="modern rounded-full px-5 py-2.5 aria-pressed:bg-fg aria-pressed:text-bg">{t}</button>)}</div>
      <div className="mt-10">
        {tab === 'Orders' && (orders.length ? <ul className="divide-y divide-line">{orders.map((o) => <li key={o.id} className="flex flex-wrap items-center gap-6 py-6"><div className="flex">{o.lines.slice(0, 4).map((l) => <Img key={l.slug + l.variant} src={`still-${l.slug}`} alt={bySlug(l.slug)!.name} sizes="64px" className="-mr-3 w-16 ring-2 ring-bg" />)}</div><div className="ml-3 flex-1"><p className="modern">{o.id}</p><p className="text-mute">{new Date(o.date).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div><SampleTag>Demo order</SampleTag><p>{money(o.total)}</p><Link to={`/order/${o.id}`} className="link">Details</Link></li>)}</ul> : <div><p className="lead max-w-md">No orders yet. When you place a demo order it will appear here.</p><Link to="/shop" className="btn mt-7">Browse the collection</Link></div>)}
        {tab === 'Routine' && <div><label className="modern">My focus is<select value={con} onChange={(e) => setCon(e.target.value)} className="field mt-1 block max-w-xs">{concerns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">{routine.map(([s, p]) => <div key={s}><p className="display d3 mb-3">{s}</p><ProductCard p={p} sizes="(min-width:1000px) 22vw, 45vw" /></div>)}</div></div>}
        {tab === 'Details' && form}
      </div>
      {wish.length > 0 && <p className="mt-14"><Link className="link" to="/wishlist">You have {wish.length} saved {wish.length === 1 ? 'product' : 'products'}</Link></p>}
    </section>
  )
}

export function Wishlist() {
  const wish = useStore((s) => s.wish)
  return (
    <section data-to="light" className="gutter min-h-[85svh] pb-28 pt-36 lg:pt-44"><Seo index={false} title="Wishlist" desc="Your saved products." />
      <Split as="h1" now delay={0.35} className="display d1">Wishlist</Split>
      {wish.length ? <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3">{wish.map((s) => <ProductCard key={s} p={bySlug(s)!} />)}</div>
        : <div className="mt-8"><p className="lead max-w-md">Nothing saved yet. Tap the heart on any product to keep it here.</p><Link to="/shop" className="btn mt-7">Browse the collection</Link></div>}
    </section>
  )
}

export function NotFound() {
  return (
    <section data-to="dark" className="gutter relative grid min-h-svh place-content-center justify-items-start gap-7 text-ivory"><Seo index={false} title="Page not found" desc="This page does not exist." />
      <p className="data">Albedo 0.00</p><h1 className="display d1 max-w-[8em]">No light reaches this page.</h1><p className="lead max-w-md">The address may have changed. The collection is a good place to start again.</p>
      <div className="flex flex-wrap gap-3"><Link to="/shop" className="btn">See the collection</Link><Link to="/" className="btn btn-ghost">Go home</Link></div>
    </section>
  )
}
