"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    ArrowLeft,
    Loader2,
    MapPin,
    PackageSearch,
    Store,
    TriangleAlert,
    Zap,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/src/lib/format";
import type { Product } from "@/src/lib/mock-data";
import { ApiError, productsApi } from "@/src/lib/api";
import { addProductToCart } from "@/src/lib/cart";
import { authClient } from "@/src/lib/auth-client";
import { isRole, ROLE_DASHBOARD } from "@/src/lib/roles";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { EmptyState, Panel } from "@/src/components/dashboard/panel";
import { Btn } from "@/src/components/dashboard/controls";

/**
 * Public product detail view for `/browselisting/[id]`.
 *
 * "Buy Now" writes the item into the shared localStorage cart (see
 * `src/lib/cart.ts`) and routes the visitor into their dashboard checkout —
 * or to the sign in page when nobody is authenticated, in which case the
 * cart is still there after login.
 */
export function ProductDetails({ productId }: { productId: string }) {
    const router = useRouter();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [buying, setBuying] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const found = await productsApi.get(productId);
                if (!cancelled) setProduct(found);
            } catch (cause) {
                if (cancelled) return;
                if (cause instanceof ApiError && cause.status === 404) {
                    setNotFound(true);
                } else {
                    setError(cause instanceof Error ? cause.message : "Failed to load the product");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [productId, reloadKey]);

    /* Reset the states here (event handler), not inside the effect. */
    const retry = () => {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setReloadKey((key) => key + 1);
    };

    const handleBuyNow = async () => {
        if (!product || product.quantity <= 0 || buying) return;
        setBuying(true);
        try {
            addProductToCart(product.id, 1, product.quantity);

            let destination = "/login?next=/dashboard";
            try {
                const { data } = await authClient.getSession();
                const raw = (data?.user as { role?: unknown } | undefined)?.role;
                const role = isRole(raw) ? raw : null;

                if (role === "user" || role === "seller") {
                    // The dashboard browse page hosts the cart and checkout.
                    destination = `${ROLE_DASHBOARD[role]}/browse`;
                } else if (role === "admin") {
                    // Admins moderate the store instead of shopping.
                    destination = ROLE_DASHBOARD.admin;
                }
            } catch {
                /* No readable session — fall back to the sign in page. */
            }

            router.push(destination);
        } finally {
            setBuying(false);
        }
    };

    if (loading) {
        return (
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
                <Panel>
                    <EmptyState
                        icon={Loader2}
                        title="Loading product…"
                        description="Fetching the listing details from the server."
                    />
                </Panel>
            </main>
        );
    }

    if (notFound) {
        return (
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
                <Panel>
                    <EmptyState
                        icon={PackageSearch}
                        title="Product not found"
                        description="This listing does not exist or has been removed."
                        action={<Btn onClick={() => router.push("/browselisting")}>Back to listings</Btn>}
                    />
                </Panel>
            </main>
        );
    }

    if (error || !product) {
        return (
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
                <Panel>
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load the product"
                        description={error ?? "Something went wrong while fetching this listing."}
                        action={<Btn variant="secondary" onClick={retry}>Try again</Btn>}
                    />
                </Panel>
            </main>
        );
    }

    if (product.status !== "active") {
        return (
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
                <Panel>
                    <EmptyState
                        icon={PackageSearch}
                        title="This listing is no longer available"
                        description="The seller has paused or removed this product."
                        action={<Btn onClick={() => router.push("/browselisting")}>Back to listings</Btn>}
                    />
                </Panel>
            </main>
        );
    }

    const outOfStock = product.quantity <= 0;
    /* Legacy documents may lack a seller name — never render a blank slot. */
    const sellerName = product.seller?.trim() || "Marketplace seller";

    return (
        <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6">
            <Link
                href="/browselisting"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 transition hover:text-purple-900"
            >
                <ArrowLeft size={16} aria-hidden /> Back to listings
            </Link>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Image */}
                <Panel className="overflow-hidden">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-linear-to-br from-purple-50 via-fuchsia-50 to-indigo-50">
                        <ProductThumb
                            src={product.image}
                            alt={product.title}
                            className="size-full rounded-none"
                        />
                        <span className="absolute bottom-3 left-3">
                            {outOfStock ? (
                                <StatusBadge status="out-of-stock" />
                            ) : product.quantity < 15 ? (
                                <Badge tone="amber">Only {product.quantity} left</Badge>
                            ) : null}
                        </span>
                    </div>
                </Panel>

                {/* Details */}
                <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold tracking-wide text-purple-600 uppercase">
                            {product.category}
                        </span>
                        <Badge tone="slate">{product.condition === "new" ? "New" : "Used"}</Badge>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        {product.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1">
                            <Store size={14} aria-hidden /> {sellerName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MapPin size={14} aria-hidden /> {product.location}
                        </span>
                    </div>

                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-gray-900">
                            {formatCurrency(product.price)}
                        </span>
                        <span className="text-sm text-gray-500">
                            {formatNumber(product.quantity)} in stock
                        </span>
                    </div>

                    <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-4">
                        <h2 className="text-sm font-semibold text-gray-900">Description</h2>
                        <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-gray-600">
                            {product.description}
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Btn
                            onClick={handleBuyNow}
                            disabled={outOfStock || buying}
                            className="sm:flex-1"
                        >
                            <Zap size={16} />{" "}
                            {buying
                                ? "Adding to cart…"
                                : outOfStock
                                  ? "Out of stock"
                                  : "Buy Now"}
                        </Btn>
                        <Btn variant="secondary" onClick={() => router.push("/browselisting")}>
                            Continue shopping
                        </Btn>
                    </div>
                    <p className="text-xs text-gray-500">
                        Buy Now adds this item to your cart and takes you to checkout.
                    </p>
                </div>
            </div>
        </main>
    );
}
