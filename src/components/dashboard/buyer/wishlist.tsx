"use client";

import { useMemo } from "react";
import Link from "next/link";

import { Heart, ShoppingCart, Store, Trash, Zap } from "lucide-react";

import { formatCurrency } from "@/src/lib/format";
import { productDisplayStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn } from "@/src/components/dashboard/controls";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { ROLE_DASHBOARD, dashboardSegmentFor } from "@/src/lib/roles";

export function WishlistManager() {
    const { products, wishlist, toggleWishlist, addToCart, placeOrder, user } = useDashboard();

    const saved = useMemo(
        () =>
            wishlist
                .map((id) => products.find((product) => product.id === id))
                .filter((product): product is NonNullable<typeof product> => Boolean(product)),
        [wishlist, products],
    );

    const totalValue = saved.reduce((sum, product) => sum + product.price, 0);
    const available = saved.filter((product) => product.quantity > 0).length;

    const buyAll = async () => {
        const items = saved
            .filter((product) => product.quantity > 0)
            .map((product) => ({ productId: product.id, qty: 1 }));
        if (items.length > 0) await placeOrder({ items });
    };

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Saved products"
                    value={String(saved.length)}
                    icon={Heart}
                    hint={`Wishlist of ${user.name}`}
                    tone="rose"
                />
                <StatCard
                    label="Total value"
                    value={formatCurrency(totalValue)}
                    icon={ShoppingCart}
                    hint="Combined price of saved items"
                />
                <StatCard
                    label="Available now"
                    value={`${available}/${saved.length}`}
                    icon={Zap}
                    hint="Items currently in stock"
                    tone="emerald"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Wishlist / Favorites"
                    description="Save products while you browse and come back to them later."
                    actions={
                        saved.length > 0 ? (
                            <>
                                <Btn variant="secondary" onClick={() => void buyAll()} disabled={available === 0}>
                                    <Zap size={15} /> Buy all in stock
                                </Btn>
                                <Link href={`${ROLE_DASHBOARD[dashboardSegmentFor(user)]}/browse`}>
                                    <Btn variant="ghost">Browse more</Btn>
                                </Link>
                            </>
                        ) : undefined
                    }
                />

                {saved.length === 0 ? (
                    <EmptyState
                        icon={Heart}
                        title="Your wishlist is empty"
                        description="Tap the heart on any product while browsing to save it here."
                        action={
                            <Link href={`${ROLE_DASHBOARD[dashboardSegmentFor(user)]}/browse`}>
                                <Btn>
                                    <ShoppingCart size={15} /> Start browsing
                                </Btn>
                            </Link>
                        }
                    />
                ) : (
                    <PanelBody>
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {saved.map((product) => (
                                <li
                                    key={product.id}
                                    className="flex flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white"
                                >
                                    <div className="flex items-center gap-3 bg-gradient-to-br from-purple-50 to-fuchsia-50 px-4 py-3">
                                        <ProductThumb
                                            src={product.image}
                                            alt={product.title}
                                            className="size-12 rounded-xl bg-white shadow-sm"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-gray-900">
                                                {product.title}
                                            </p>
                                            <p className="flex items-center gap-1 truncate text-xs text-gray-500">
                                                <Store size={11} aria-hidden /> {product.seller}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col gap-3 p-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-lg font-bold text-gray-900">
                                                {formatCurrency(product.price)}
                                            </span>
                                            <Badge tone="slate">
                                                {product.condition === "new" ? "New" : "Used"}
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between gap-2">
                                            <StatusBadge status={productDisplayStatus(product)} />
                                            <button
                                                type="button"
                                                onClick={() => toggleWishlist(product.id)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                                            >
                                                <Trash size={13} /> Remove
                                            </button>
                                        </div>

                                        <div className="mt-auto grid grid-cols-2 gap-2">
                                            <Btn
                                                variant="secondary"
                                                disabled={product.quantity <= 0}
                                                onClick={() => addToCart(product.id)}
                                            >
                                                <ShoppingCart size={15} /> Add
                                            </Btn>
                                            <Btn
                                                disabled={product.quantity <= 0}
                                                onClick={() =>
                                                    void placeOrder({
                                                        items: [{ productId: product.id, qty: 1 }],
                                                    })
                                                }
                                            >
                                                <Zap size={15} /> Buy
                                            </Btn>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </PanelBody>
                )}
            </Panel>
        </div>
    );
}
