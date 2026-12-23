"use client";

import { useMemo, useState } from "react";

import { cn } from "cn";
import {
    CircleCheck,
    Heart,
    Minus,
    Plus,
    SearchX,
    ShoppingCart,
    SlidersHorizontal,
    Store,
    Trash,
    Zap,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/src/lib/format";
import type { Product } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { Panel, PanelBody, PanelHeader, EmptyState } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { Modal } from "@/src/components/dashboard/modal";

type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

const sortOptions: { value: SortKey; label: string }[] = [
    { value: "featured", label: "Featured" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
    { value: "newest", label: "Newest" },
];

export function BrowseProducts() {
    const {
        products,
        productsLoading,
        productsError,
        addToCart,
        toggleWishlist,
        isInWishlist,
        cart,
        cartTotal,
        cartCount,
        placeOrder,
        removeFromCart,
        user,
    } = useDashboard();

    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const [sort, setSort] = useState<SortKey>("featured");
    const [cartOpen, setCartOpen] = useState(false);
    const [placed, setPlaced] = useState<string[]>([]);

    /* Browse only ever shows live listings: every derived list (category
       chips, search results, counts) is built from active products alone. */
    const activeProducts = useMemo(
        () => products.filter((product) => product.status === "active"),
        [products],
    );

    const categories = useMemo(() => {
        const unique = Array.from(new Set(activeProducts.map((product) => product.category)));
        return [{ value: "all", label: "All categories" }, ...unique.map((value) => ({ value, label: value }))];
    }, [activeProducts]);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        const filtered = activeProducts.filter((product) => {
            const matchesQuery =
                !needle ||
                product.title.toLowerCase().includes(needle) ||
                product.description.toLowerCase().includes(needle) ||
                product.seller?.toLowerCase().includes(needle) ||
                product.category.toLowerCase().includes(needle);
            const matchesCategory = category === "all" || product.category === category;
            return matchesQuery && matchesCategory;
        });

        return [...filtered].sort((a, b) => {
            switch (sort) {
                case "price-asc":
                    return a.price - b.price;
                case "price-desc":
                    return b.price - a.price;
                case "newest":
                    return +new Date(b.createdAt) - +new Date(a.createdAt);
                default:
                    return b.quantity - a.quantity;
            }
        });
    }, [activeProducts, query, category, sort]);

    const cartLines = cart.map((item) => ({
        item,
        product: products.find((product) => product.id === item.productId),
    }));

    const checkout = () => {
        const created = placeOrder();
        if (created.length > 0) {
            setPlaced(created.map((order) => order.id));
            setCartOpen(false);
        }
    };

    return (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-4">
                {/* Filters */}
                <Panel>
                    <PanelBody className="space-y-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <SearchInput
                                value={query}
                                onChange={setQuery}
                                placeholder="Search products, sellers, categories…"
                                className="sm:max-w-sm"
                            />
                            <SelectFilter
                                label="Sort products"
                                value={sort}
                                onChange={setSort}
                                options={sortOptions}
                                className="sm:ml-auto"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                                <SlidersHorizontal size={14} aria-hidden /> Category
                            </span>
                            {categories.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setCategory(option.value)}
                                    className={cn(
                                        "rounded-full px-3 py-1 text-xs font-semibold transition",
                                        category === option.value
                                            ? "bg-purple-700 text-white shadow-sm shadow-purple-200"
                                            : "bg-purple-50 text-purple-700 hover:bg-purple-100",
                                    )}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </PanelBody>
                </Panel>

                <p className="text-xs text-gray-500">
                    Showing <span className="font-semibold text-gray-700">{visible.length}</span> of{" "}
                    {activeProducts.length} active products
                </p>

                {productsLoading ? (
                    <Panel>
                        <EmptyState
                            icon={SearchX}
                            title="Loading products…"
                            description="Fetching the latest listings from the server."
                        />
                    </Panel>
                ) : productsError ? (
                    <Panel>
                        <EmptyState
                            icon={SearchX}
                            title="Could not load products"
                            description={productsError}
                        />
                    </Panel>
                ) : visible.length === 0 ? (
                    <Panel>
                        <EmptyState
                            icon={SearchX}
                            title="No products match your filters"
                            description="Try a different keyword or clear the category filter."
                        />
                    </Panel>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                        {visible.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                saved={isInWishlist(product.id)}
                                onToggleSave={() => toggleWishlist(product.id)}
                                onAdd={() => addToCart(product.id)}
                                onBuyNow={() => {
                                    const created = placeOrder({
                                        items: [{ productId: product.id, qty: 1 }],
                                    });
                                    if (created.length > 0) setPlaced(created.map((o) => o.id));
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop cart */}
            <aside className="hidden xl:block">
                <div className="sticky top-24 space-y-4">
                    <Panel>
                        <PanelHeader
                            title="Your cart"
                            description={`${cartCount()} item${cartCount() === 1 ? "" : "s"} ready to checkout`}
                        />
                        <PanelBody className="space-y-3">
                            {cartLines.length === 0 ? (
                                <p className="py-6 text-center text-sm text-gray-500">
                                    Your cart is empty. Add something you love.
                                </p>
                            ) : (
                                <>
                                    <ul className="space-y-3">
                                        {cartLines.map(({ item, product }) =>
                                            product ? (
                                                <li
                                                    key={item.productId}
                                                    className="flex items-start gap-3"
                                                >
                                                    <ProductThumb src={product.image} alt={product.title} className="size-10" />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate text-sm font-medium text-gray-800">
                                                            {product.title}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {item.qty} × {formatCurrency(product.price)}
                                                        </span>
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFromCart(item.productId)}
                                                        aria-label={`Remove ${product.title} from cart`}
                                                        className="rounded p-1 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                                                    >
                                                        <Trash size={15} />
                                                    </button>
                                                </li>
                                            ) : null,
                                        )}
                                    </ul>

                                    <div className="flex items-center justify-between border-t border-purple-50 pt-3 text-sm">
                                        <span className="text-gray-500">Subtotal</span>
                                        <span className="font-bold text-gray-900">
                                            {formatCurrency(cartTotal())}
                                        </span>
                                    </div>

                                    <Btn className="w-full" onClick={checkout}>
                                        <CircleCheck size={16} /> Checkout
                                    </Btn>
                                </>
                            )}
                        </PanelBody>
                    </Panel>
                </div>
            </aside>

            {/* Mobile cart bar */}
            {cartCount() > 0 ? (
                <div className="fixed inset-x-0 bottom-0 z-30 border-t border-purple-100 bg-white/95 px-4 py-3 backdrop-blur xl:hidden">
                    <div className="mx-auto flex max-w-350 items-center gap-3">
                        <div className="min-w-0 flex-1">
                            <p className="text-xs text-gray-500">
                                {cartCount()} item{cartCount() === 1 ? "" : "s"} in cart
                            </p>
                            <p className="truncate text-sm font-bold text-gray-900">
                                {formatCurrency(cartTotal())}
                            </p>
                        </div>
                        <Btn variant="secondary" onClick={() => setCartOpen(true)}>
                            View cart
                        </Btn>
                        <Btn onClick={checkout}>Checkout</Btn>
                    </div>
                </div>
            ) : null}

            {/* Mobile cart modal */}
            <Modal
                open={cartOpen}
                onClose={() => setCartOpen(false)}
                title="Your cart"
                description={`${cartCount()} item${cartCount() === 1 ? "" : "s"} · signed in as ${user.name}`}
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setCartOpen(false)}>
                            Keep shopping
                        </Btn>
                        <Btn onClick={checkout} disabled={cartLines.length === 0}>
                            Checkout · {formatCurrency(cartTotal())}
                        </Btn>
                    </>
                }
            >
                <ul className="divide-y divide-purple-50">
                    {cartLines.map(({ item, product }) =>
                        product ? (
                            <li key={item.productId} className="flex items-center gap-3 py-3">
                                <ProductThumb src={product.image} alt={product.title} className="size-11" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-gray-900">
                                        {product.title}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {formatCurrency(product.price)} each
                                    </span>
                                </span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {formatCurrency(product.price * item.qty)}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => removeFromCart(item.productId)}
                                    aria-label={`Remove ${product.title}`}
                                    className="rounded p-1 text-gray-400 hover:text-rose-600"
                                >
                                    <Trash size={16} />
                                </button>
                            </li>
                        ) : null,
                    )}
                </ul>
            </Modal>

            {/* Order confirmation */}
            <Modal
                open={placed.length > 0}
                onClose={() => setPlaced([])}
                title="Order confirmed 🎉"
                description="Your order was placed and is now pending confirmation."
                size="sm"
                footer={<Btn onClick={() => setPlaced([])}>Continue shopping</Btn>}
            >
                <div className="space-y-3 text-sm text-gray-600">
                    <p>Order reference:</p>
                    <ul className="space-y-1.5">
                        {placed.map((id) => (
                            <li
                                key={id}
                                className="rounded-lg bg-purple-50 px-3 py-2 font-semibold text-purple-800"
                            >
                                {id}
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-gray-500">
                        Track every step from the <strong>My Orders</strong> page.
                    </p>
                </div>
            </Modal>
        </div>
    );
}

/* --------------------------------------------------------------- card UI */

function ProductCard({
    product,
    saved,
    onToggleSave,
    onAdd,
    onBuyNow,
}: {
    product: Product;
    saved: boolean;
    onToggleSave: () => void;
    onAdd: () => void;
    onBuyNow: () => void;
}) {
    const outOfStock = product.quantity <= 0;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm shadow-purple-100/40 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-purple-200/50">
            <div className="relative flex h-32 items-center justify-center overflow-hidden bg-linear-to-br from-purple-50 via-fuchsia-50 to-indigo-50">
                <ProductThumb
                    src={product.image}
                    alt={product.title}
                    className="size-full rounded-none transition-transform duration-300 group-hover:scale-105"
                />
                <button
                    type="button"
                    onClick={onToggleSave}
                    aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                    aria-pressed={saved}
                    className={cn(
                        "absolute top-2.5 right-2.5 rounded-full p-2 shadow-sm transition",
                        saved
                            ? "bg-rose-50 text-rose-600"
                            : "bg-white/90 text-gray-400 hover:text-rose-600",
                    )}
                >
                    <Heart size={16} className={saved ? "fill-rose-500" : ""} />
                </button>
                <span className="absolute bottom-2.5 left-2.5">
                    {product.quantity <= 0 ? (
                        <StatusBadge status="out-of-stock" />
                    ) : product.quantity < 15 ? (
                        <Badge tone="amber">Only {product.quantity} left</Badge>
                    ) : null}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wide text-purple-600 uppercase">
                        {product.category}
                    </span>
                    <Badge tone="slate">{product.condition === "new" ? "New" : "Used"}</Badge>
                </div>

                <h3 className="text-sm font-semibold text-gray-900">{product.title}</h3>

                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Store size={12} aria-hidden /> {product.seller}
                </span>

                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <span>
                        <span className="text-lg font-bold text-gray-900">
                            {formatCurrency(product.price)}
                        </span>
                        <span className="ml-1 text-[11px] text-gray-400">
                            {formatNumber(product.quantity)} available
                        </span>
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <Btn variant="secondary" onClick={onAdd} disabled={outOfStock}>
                        <ShoppingCart size={15} /> Add
                    </Btn>
                    <Btn onClick={onBuyNow} disabled={outOfStock}>
                        <Zap size={15} /> Buy now
                    </Btn>
                </div>
            </div>
        </article>
    );
}

/** Small quantity stepper reused by cart + inventory editors. */
export function QuantityStepper({
    value,
    onChange,
    min = 1,
    max = 999,
}: {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
}) {
    return (
        <div className="inline-flex items-center rounded-lg border border-purple-100 bg-white">
            <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => onChange(Math.max(value - 1, min))}
                className="px-2 py-1.5 text-gray-500 hover:text-purple-700"
            >
                <Minus size={14} />
            </button>
            <span className="min-w-8 text-center text-sm font-semibold text-gray-800">{value}</span>
            <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => onChange(Math.min(value + 1, max))}
                className="px-2 py-1.5 text-gray-500 hover:text-purple-700"
            >
                <Plus size={14} />
            </button>
        </div>
    );
}
