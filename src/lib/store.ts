import { useSyncExternalStore } from 'react'
import { bySlug } from '../data/products'

export type Line = { slug: string; variant: number; qty: number }
export type Order = { id: string; date: string; lines: Line[]; total: number; name: string; city: string; delivery: string }
export type User = { name: string; email: string }
type Saved = { cart: Line[]; wish: string[]; compare: string[]; user: User | null; orders: Order[]; subscribed: boolean; ratings: Record<string, number>; recent: string[] }
type Ui = { cartOpen: boolean; searchOpen: boolean; menuOpen: boolean; quick: string | null; toast: string }
type State = Saved & Ui

const KEY = 'albedo-v2'
const empty: Saved = { cart: [], wish: [], compare: [], user: null, orders: [], subscribed: false, ratings: {}, recent: [] }
const ui: Ui = { cartOpen: false, searchOpen: false, menuOpen: false, quick: null, toast: '' }

function load(): Saved {
  try {
    const d = { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') } as Saved
    const ok = (s: string) => !!bySlug(s)
    return {
      ...d, wish: d.wish.filter(ok), compare: d.compare.filter(ok).slice(0, 3), recent: d.recent.filter(ok),
      cart: d.cart.filter((l) => bySlug(l.slug)?.variants[l.variant] && l.qty > 0),
    }
  } catch { return empty }
}
let state: State = { ...load(), ...ui }
const subs = new Set<() => void>()
export const get = () => state
export function set(p: Partial<State>) {
  state = { ...state, ...p }
  const saved = Object.fromEntries(Object.keys(empty).map((k) => [k, state[k as keyof Saved]]))
  try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* private mode: keep in memory */ }
  subs.forEach((f) => f())
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useStore = <T,>(sel: (s: State) => T) => useSyncExternalStore(sub, () => sel(state))

let t = 0
export function toast(msg: string) { set({ toast: msg }); clearTimeout(t); t = window.setTimeout(() => set({ toast: '' }), 2600) }

export const lineTotal = (l: Line) => (bySlug(l.slug)?.variants[l.variant].price ?? 0) * l.qty
export const subtotal = (c: Line[]) => c.reduce((a, l) => a + lineTotal(l), 0)
export const count = (c: Line[]) => c.reduce((a, l) => a + l.qty, 0)
export const FREE_SHIPPING = 4000

export function add(slug: string, variant = 0, qty = 1) {
  const c = state.cart, i = c.findIndex((l) => l.slug === slug && l.variant === variant)
  const cart = i < 0 ? [...c, { slug, variant, qty }] : c.map((l, k) => (k === i ? { ...l, qty: Math.min(10, l.qty + qty) } : l))
  set({ cart, cartOpen: true, quick: null, searchOpen: false })
}
export const setQty = (i: number, qty: number) => set({ cart: qty < 1 ? state.cart.filter((_, k) => k !== i) : state.cart.map((l, k) => (k === i ? { ...l, qty: Math.min(10, qty) } : l)) })
export function toggleWish(slug: string) {
  const on = state.wish.includes(slug)
  set({ wish: on ? state.wish.filter((s) => s !== slug) : [...state.wish, slug] })
  toast(on ? 'Removed from wishlist' : 'Saved to wishlist')
}
export function toggleCompare(slug: string) {
  const c = state.compare
  if (c.includes(slug)) return set({ compare: c.filter((s) => s !== slug) })
  if (c.length >= 3) return toast('Compare holds three products. Remove one first.')
  set({ compare: [...c, slug] }); toast('Added to compare')
}
export const visit = (slug: string) => set({ recent: [slug, ...state.recent.filter((s) => s !== slug)].slice(0, 4) })
