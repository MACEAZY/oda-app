import { useSyncExternalStore } from 'react';
import { PRODUCTS, ART } from './data';

export type CartLine = { key: string; productId?: string; name: string; variant: string; price: number; qty: number; img: any; frame?: { art: any; color: string } };
export type Rect = { x: number; y: number; w: number; h: number };
type State = {
  cart: CartLine[];
  saved: string[];
  bagOpen: boolean;
  bagNonce: number;
  toast: { text: string; id: number } | null;
  heroRect: Rect | null; // grid → PDP shared element
  lookSheet: string | null;
  order: { id: string; lines: CartLine[]; subtotal: number; delivery: number; total: number; date: string; window: string; pay: string } | null;
};

let state: State = {
  cart: [
    { key: 'chair_boucleIvory boucle', productId: 'chair_boucle', name: PRODUCTS.chair_boucle.name, variant: 'Ivory boucle · Single', price: 1290, qty: 1, img: PRODUCTS.chair_boucle.img },
    { key: 'lamp_travertineHoned travertine', productId: 'lamp_travertine', name: PRODUCTS.lamp_travertine.name, variant: 'Honed travertine', price: 420, qty: 1, img: PRODUCTS.lamp_travertine.img },
    { key: 'art-a1-Natural oak-50 × 70', name: 'Clay & Olive, framed', variant: 'Natural oak · 50 × 70', price: 240, qty: 1, img: ART[0].img, frame: { art: ART[0].img, color: '#C9A27A' } },
  ],
  saved: ['chair_boucle', 'lamp_arc'],
  bagOpen: false,
  bagNonce: 0,
  toast: null,
  heroRect: null,
  lookSheet: null,
  order: null,
};
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
}
export const getState = () => state;

let toastId = 0;
export const actions = {
  add(line: Omit<CartLine, 'qty'>, qty = 1) {
    const ex = state.cart.find((l) => l.key === line.key);
    const cart = ex ? state.cart.map((l) => (l.key === line.key ? { ...l, qty: l.qty + qty } : l)) : [...state.cart, { ...line, qty }];
    set({ cart });
    actions.toast(`Added · ${line.name}`);
  },
  qty(key: string, d: number) {
    set({ cart: state.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0) });
  },
  toggleSave(id: string) {
    set({ saved: state.saved.includes(id) ? state.saved.filter((s) => s !== id) : [...state.saved, id] });
  },
  openBag() {
    set({ bagOpen: true, bagNonce: state.bagNonce + 1 });
  },
  closeBag() {
    set({ bagOpen: false });
  },
  toast(text: string) {
    const id = ++toastId;
    set({ toast: { text, id } });
    setTimeout(() => state.toast?.id === id && set({ toast: null }), 2200);
  },
  openLook(id: string | null) {
    set({ lookSheet: id });
  },
  setHeroRect(r: Rect | null) {
    state = { ...state, heroRect: r }; // no re-render needed
  },
  placeOrder(window: string, pay: string) {
    const subtotal = state.cart.reduce((s, l) => s + l.price * l.qty, 0);
    const d = new Date();
    const id = `ODA-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(1000 + Math.random() * 8999))}`;
    set({
      order: { id, lines: state.cart, subtotal, delivery: 45, total: subtotal + 45, date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(), window, pay },
      cart: [],
    });
  },
};

export const cartCount = (s: State) => s.cart.reduce((n, l) => n + l.qty, 0);
export const cartTotal = (s: State) => s.cart.reduce((n, l) => n + l.price * l.qty, 0);
