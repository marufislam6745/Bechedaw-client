"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { cn } from "cn";
import {
    ChevronRight,
    Loader2,
    MapPin,
    SearchX,
    SlidersHorizontal,
    Store,
    TriangleAlert,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/src/lib/format";
import type { Product } from "@/src/lib/mock-data";
import { productsApi } from "@/src/lib/api";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { EmptyState, Panel, PanelBody } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";

type SortKey = "newest" | "price-asc" | "price-desc";

const sortOptions: { value: SortKey; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "price-asc", label: "Price: low to high" },
    { value: "price-desc", label: "Price: high to low" },
];

/**
 * Public "Browse Listings" page.
 *
 * Pulls live products from the Express API and renders only `active`
 * listings. Search, category chips and price sorting are composed in a
 * single memo so every filter narrows the same active-only pool.
 */
export function BrowseListings() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("all");
    const [sort, setSort] = useState<SortKey>("newest");

    useEffect(() => {
        let cancelled = false;

        productsApi
            .list()
            .then((all) => {
                if (!cancelled) setProducts(all);
            })
            .catch((cause) => {
                if (cancelled) return;
                setProducts([]);
                setError(cause instanceof Error ? cause.message : "Failed to load listings");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    /* Reset the states here (event handler), not inside the effect. */
    const retry = () => {
        setLoading(true);
        setError(null);
        setReloadKey((key) => key + 1);
    };

    /* Every derived list starts from active listings only: draft, pending
       and inactive products never reach the grid, the chips or the counts. */
    const activeProducts = useMemo(
        () => products.filter((product) => product.status === "active"),
        [products],
    );

    const categories = useMemo(() => {
        const unique = Array.from(new Set(activeProducts.map((product) => product.category)));
        return [
            { value: "all", label: "All categories" },
            ...unique.map((value) => ({ value, label: value })),
        ];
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
                default:
                    return +new Date(b.createdAt) - +new Date(a.createdAt);
            }
        });
    }, [activeProducts, query, category, sort]);

    const hasActiveFilters = query.trim() !== "" || category !== "all";

    const clearFilters = () => {
        setQuery("");
        setCategory("all");
    };

    return (
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-8 sm:px-6">
            <header className="space-y-1.5 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    Browse listings
                </h1>
                <p className="mx-auto max-w-xl text-sm text-gray-500">
                    Search live products from sellers across the marketplace — only active
                    listings are shown.
                </p>
            </header>

            {/* Filters */}
            {!loading && !error ? (
                <>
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
                                    label="Sort listings"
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
                        Showing <span className="font-semibold text-gray-700">{visible.length}</span>{" "}
                        of {activeProducts.length} active listings
                    </p>
                </>
            ) : null}

            {loading ? (
                <Panel>
                    <EmptyState
                        icon={Loader2}
                        title="Loading listings…"
                        description="Fetching the latest products from the server."
                    />
                </Panel>
            ) : error ? (
                <Panel>
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load listings"
                        description={error}
                        action={
                            <Btn variant="secondary" onClick={retry}>
                                Try again
                            </Btn>
                        }
                    />
                </Panel>
            ) : visible.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="No listings match your filters"
                        description="Try a different keyword or clear the category filter."
                        action={
                            hasActiveFilters ? (
                                <Btn variant="secondary" onClick={clearFilters}>
                                    Clear filters
                                </Btn>
                            ) : undefined
                        }
                    />
                </Panel>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visible.map((product) => (
                        <ListingCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </main>
    );
}

/* --------------------------------------------------------------- card UI */

function ListingCard({ product }: { product: Product }) {
    const outOfStock = product.quantity <= 0;
    /* Legacy documents may lack a seller name — never render a blank slot. */
    const sellerName = product.seller?.trim() || "Marketplace seller";

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-purple-100 bg-white shadow-sm shadow-purple-100/40 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-purple-200/50">
            <div className="relative flex h-40 items-center justify-center overflow-hidden bg-linear-to-br from-purple-50 via-fuchsia-50 to-indigo-50">
                <ProductThumb
                    src={product.image}
                    alt={product.title}
                    className="size-full rounded-none transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5">
                    {outOfStock ? (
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
                <p className="line-clamp-2 text-xs text-gray-500">{product.description}</p>

                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Store size={12} aria-hidden /> {sellerName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={12} aria-hidden /> {product.location}
                </span>

                <div className="mt-auto flex items-end justify-between gap-2 border-t border-purple-50 pt-2">
                    <span className="text-lg font-bold text-gray-900">
                        {formatCurrency(product.price)}
                    </span>
                    <span className="text-[11px] text-gray-400">
                        {formatNumber(product.quantity)} available
                    </span>
                </div>

                <Link
                    href={`/browselisting/${product.id}`}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-50"
                >
                    View Details <ChevronRight size={14} aria-hidden />
                </Link>
            </div>
        </article>
    );
}
