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
import { authClient } from "@/src/lib/auth-client";
import { isRole } from "@/src/lib/roles";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { EmptyState, Panel } from "@/src/components/dashboard/panel";
import { Btn } from "@/src/components/dashboard/controls";
import { OrderConfirmDialog } from "@/src/components/order-confirm-dialog";

/**
 * Public product detail view for `/browselisting/[id]`.
 *
 * "Buy Now" opens the responsive order confirmation dialog (see
 * `src/components/order-confirm-dialog.tsx`): the buyer reviews the product,
 * fills in the required delivery address, delivery date and contact number,
 * and "Order Now" hands the browser over to Stripe Checkout. Order and
 * payment records are written by the Stripe webhook only after the payment
 * succeeds — a cancelled payment (`?payment=cancelled`) simply returns here
 * with a notice and creates nothing.
 */
export function ProductDetails({
    productId,
    paymentCancelled = false,
}: {
    productId: string;
    paymentCancelled?: boolean;
}) {
    const router = useRouter();

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [orderOpen, setOrderOpen] = useState(false);
    const [signedIn, setSignedIn] = useState(false);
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

    /* Opens the order confirmation dialog (session is only probed so the
       dialog can explain the sign in step to visitors without one). */
    const handleBuyNow = async () => {
        if (!product || product.quantity <= 0) return;
        let role: string | null = null;
        try {
            const { data } = await authClient.getSession();
            const raw = (data?.user as { role?: unknown } | undefined)?.role;
            role = isRole(raw) ? raw : null;
        } catch {
            role = null;
        }
        setSignedIn(role !== null);
        setOrderOpen(true);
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
            {paymentCancelled ? (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 ring-1 ring-amber-100 ring-inset">
                    <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
                    Payment was cancelled — no order or payment was created. You can try again
                    whenever you are ready.
                </p>
            ) : null}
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
                            disabled={outOfStock}
                            className="sm:flex-1"
                        >
                            <Zap size={16} /> {outOfStock ? "Out of stock" : "Buy Now"}
                        </Btn>
                        <Btn variant="secondary" onClick={() => router.push("/browselisting")}>
                            Continue shopping
                        </Btn>
                    </div>
                    <p className="text-xs text-gray-500">
                        Buy Now opens the order confirmation — add your delivery details and
                        press Order Now to place the order.
                    </p>
                </div>
            </div>

            <OrderConfirmDialog
                open={orderOpen}
                product={product}
                signedIn={signedIn}
                onClose={() => setOrderOpen(false)}
            />
        </main>
    );
}
