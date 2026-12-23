/**
 * Shared cart storage used by the public pages and the dashboard store.
 *
 * The public Browse / Product Details pages live outside `DashboardProvider`,
 * so they persist cart changes here. The dashboard store hydrates from (and
 * persists to) the same key, which makes "Buy Now" on a public page carry the
 * item straight into the signed-in checkout flow.
 */
import type { CartItem } from "@/src/lib/mock-data";

export const CART_STORAGE_KEY = "bechedaw.cart";

/** Reads the persisted cart, tolerating missing or corrupted storage. */
export function readCart(): CartItem[] {
    if (typeof window === "undefined") return [];

    try {
        const raw = window.localStorage.getItem(CART_STORAGE_KEY);
        if (!raw) return [];

        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];

        return parsed.filter(
            (item): item is CartItem =>
                typeof item === "object" &&
                item !== null &&
                typeof (item as CartItem).productId === "string" &&
                Number.isInteger((item as CartItem).qty) &&
                (item as CartItem).qty > 0,
        );
    } catch {
        return [];
    }
}

/** Writes the cart back to storage (no-op outside the browser). */
export function writeCart(items: CartItem[]): void {
    if (typeof window === "undefined") return;

    try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
        /* storage full or unavailable — the cart still works in-memory */
    }
}

/**
 * Merges a product into the persisted cart (clamped to `maxQty`) and returns
 * the updated list so callers can react to the new contents.
 */
export function addProductToCart(productId: string, qty: number, maxQty: number): CartItem[] {
    const cart = readCart();
    const existing = cart.find((item) => item.productId === productId);
    const clamped = Math.max(1, Math.min(qty, maxQty));

    const next = existing
        ? cart.map((item) =>
              item.productId === productId
                  ? { ...item, qty: Math.min(item.qty + clamped, maxQty) }
                  : item,
          )
        : [...cart, { productId, qty: clamped }];

    writeCart(next);
    return next;
}
