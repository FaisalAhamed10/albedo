import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FREE_SHIPPING, get, set, subtotal, useStore, type Order } from '../lib/store'
import { money } from '../data/products'
import { LineRow } from '../components/Overlays'
import { SampleTag, Seo, Split } from '../components/ui'

const fields = [
  ['email', 'Email', 'email', 'email', 'name@example.com'], ['name', 'Full name', 'text', 'name', ''], ['address', 'Street address', 'text', 'street-address', ''],
  ['city', 'City', 'text', 'address-level2', ''], ['zip', 'PIN code', 'text', 'postal-code', ''], ['country', 'Country', 'text', 'country-name', ''],
] as const
const ships = [['Standard', '3 to 5 working days', 149], ['Express', 'Next working day', 299]] as const

export function Field({ id, label, type = 'text', auto, ph, err, value }: { id: string; label: string; type?: string; auto?: string; ph?: string; err?: string; value?: string }) {
  return <div><label htmlFor={id} className="modern">{label}</label><input id={id} name={id} type={type} autoComplete={auto} placeholder={ph} defaultValue={value} className="field" aria-invalid={!!err} aria-describedby={err ? `${id}-e` : undefined} />{err && <p id={`${id}-e`} className="mt-2 text-[.95rem] text-[#8C2F1B]">{err}</p>}</div>
}

export default function Checkout() {
  const cart = useStore((s) => s.cart), user = useStore((s) => s.user), nav = useNavigate()
  const [ship, setShip] = useState(0), [err, setErr] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false)
  const sub = subtotal(cart), cost = ship === 0 && sub >= FREE_SHIPPING ? 0 : ships[ship][2], total = sub + cost
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget), val = (k: string) => String(f.get(k) ?? '').trim(), er: Record<string, string> = {}
    for (const [id, label] of fields) if (!val(id)) er[id] = `${label} is needed to continue.`
    if (val('email') && !/^\S+@\S+\.\S+$/.test(val('email'))) er.email = 'Enter an email address like name@example.com.'
    setErr(er)
    const first = fields.find(([id]) => er[id]); if (first) return document.getElementById(first[0])?.focus()
    setBusy(true)
    const order: Order = { id: 'AL-' + Math.floor(100000 + Math.random() * 900000), date: new Date().toISOString(), lines: cart, total, name: val('name'), city: val('city'), delivery: ships[ship][0] }
    // On this computer only: pass the order to the separate local admin app. Anywhere else this does nothing.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) fetch('http://localhost:5350/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...order, email: val('email'), address: val('address'), zip: val('zip'), country: val('country') }) }).catch(() => { /* admin not running */ })
    setTimeout(() => { nav(`/order/${order.id}`, { replace: true }); set({ orders: [order, ...get().orders] }); setTimeout(() => set({ cart: [] }), 700) }, 900)
  }
  if (!cart.length && !busy) return (
    <section data-to="light" className="gutter grid min-h-[85svh] place-content-center justify-items-start gap-7 pt-24"><Seo index={false} title="Checkout" desc="Demo checkout." /><h1 className="display d2">Your cart is empty.</h1><p className="lead max-w-md">Add something first and this page will be ready for you.</p><Link to="/shop" className="btn">Browse the collection</Link></section>)
  return (
    <section data-to="light" className="gutter pb-28 pt-32 lg:pt-40">
      <Seo index={false} title="Checkout" desc="Demo checkout." />
      <div className="flex flex-wrap items-center gap-5"><Split as="h1" now delay={0.35} className="display d2">Checkout</Split><SampleTag>Demo store, nothing is charged</SampleTag></div>
      <form onSubmit={submit} onInput={(e) => { const n = (e.target as HTMLInputElement).name; if (err[n]) setErr(({ [n]: _, ...r }) => r) }} noValidate className="mt-12 grid gap-14 lg:grid-cols-12">
        <div className="space-y-14 lg:col-span-7">
          <fieldset><legend className="display d3">Where should it go?</legend><p className="mt-2 text-mute">Use made-up details. They stay on this computer.</p>
            <div className="mt-7 grid gap-x-8 gap-y-7 sm:grid-cols-2">{fields.map(([id, l, t, a, ph]) => <div key={id} className={id === 'address' ? 'sm:col-span-2' : ''}><Field id={id} label={l} type={t} auto={a} ph={ph} err={err[id]} value={id === 'email' ? user?.email : id === 'name' ? user?.name : ''} /></div>)}</div>
          </fieldset>
          <fieldset><legend className="display d3">How fast?</legend>
            <div className="mt-5 divide-y divide-line border-y border-line">{ships.map(([n, d, c], i) => <label key={n} className="flex items-center gap-4 py-5"><input type="radio" name="ship" checked={ship === i} onChange={() => setShip(i)} className="h-5 w-5 accent-[#262522]" /><span className="flex-1"><span className="modern">{n}</span><span className="block text-mute">{d}</span></span><span>{!i && sub >= FREE_SHIPPING ? 'Free' : money(c)}</span></label>)}</div>
          </fieldset>
          <div><h2 className="display d3">Payment</h2><p className="mt-3 max-w-lg">Payment is simulated. We do not ask for card details, and no money moves when you place this order.</p></div>
        </div>
        <aside className="lg:col-span-5" aria-label="Order summary">
          <div className="bg-panel p-6 lg:sticky lg:top-28 lg:p-9">
            <h2 className="display d3">Your order</h2>
            <div className="mt-2 divide-y divide-line">{cart.map((l) => <LineRow key={l.slug + l.variant} l={l}><p className="text-[.95rem] text-mute">Quantity {l.qty}</p></LineRow>)}</div>
            <dl className="space-y-2 border-t border-line pt-5">{[['Subtotal', money(sub)], ['Delivery', cost ? money(cost) : 'Free']].map(([a, b]) => <div key={a} className="flex justify-between"><dt>{a}</dt><dd>{b}</dd></div>)}<div className="flex justify-between pt-3 text-[1.35rem]"><dt>Total</dt><dd>{money(total)}</dd></div></dl>
            <button className="btn mt-7 w-full" disabled={busy}>{busy ? 'Placing your order' : 'Place demo order'}</button>
          </div>
        </aside>
      </form>
    </section>
  )
}

export function OrderPage() {
  const { id } = useParams(), o = useStore((s) => s.orders.find((x) => x.id === id))
  if (!o) return <section data-to="light" className="gutter grid min-h-[85svh] place-content-center justify-items-start gap-7"><Seo index={false} title="Order" desc="Demo order." /><h1 className="display d2">We cannot find that order.</h1><p className="lead max-w-md">Demo orders are stored in the browser that placed them.</p><Link to="/account" className="btn">See your orders</Link></section>
  return (
    <section data-to="light" className="gutter pb-28 pt-36 lg:pt-44">
      <Seo index={false} title="Order confirmed" desc="Demo order confirmation." />
      <Split as="h1" now delay={0.5} className="display d1 max-w-[9em]">Thank you, {o.name.split(' ')[0]}.</Split>
      <p className="lead mt-6 max-w-xl">Your demo order is placed. Nothing was charged and nothing will ship, but this is how the moment would feel.</p>
      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <dl className="grid content-start gap-5 lg:col-span-4">{[['Order number', o.id], ['Delivery', `${o.delivery}, to ${o.city}`], ['Total', money(o.total)]].map(([a, b]) => <div key={a} className="border-t border-line pt-3"><dt className="text-mute">{a}</dt><dd className="mt-1 text-[1.15rem]">{b}</dd></div>)}</dl>
        <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">{o.lines.map((l) => <LineRow key={l.slug + l.variant} l={l}><p className="text-mute">Quantity {l.qty}</p></LineRow>)}</div>
      </div>
      <div className="mt-12 flex flex-wrap gap-3"><Link to="/journal" className="btn">Read the journal</Link><Link to="/account" className="btn btn-ghost">View your orders</Link></div>
    </section>
  )
}
