"use client";

import { useMemo, useState } from "react";

import {
    ArrowDown,
    ArrowUp,
    Boxes,
    Minus,
    PackageOpen,
    Pencil,
    SearchX,
    TriangleExclamationPoint,
} from "lucide-react";

import { cn } from "cn";
import { formatCurrency, formatNumber } from "@/src/lib/format";
import type { Product } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter, TextInput } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { Badge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";

/* ------------------------------------------------------------------ */
/* Stock helpers                                                       */
/* ------------------------------------------------------------------ */

/** Stock level at or below which a product is considered "running low". */
export const LOW_STOCK_THRESHOLD = 10;

type StockState = "out" | "low" | "ok";

function stockState(stock: number, threshold = LOW_STOCK_THRESHOLD): StockState {
    if (stock <= 0) return "out";
    if (stock <= threshold) return "low";
    return "ok";
}

const STOCK_META: Record<
    StockState,
    { label: string; className: string; icon: typeof Boxes }
> = {
    out: {
        label: "Out of stock",
        className: "bg-rose-50 text-rose-700 ring-rose-100",
        icon: PackageOpen,
    },
    low: {
        label: "Low stock",
        className: "bg-amber-50 text-amber-700 ring-amber-100",
        icon: TriangleExclamationPoint,
    },
    ok: {
        label: "In stock",
        className: "bg-emerald-50 text-emerald-700 ring-emerald-100",
        icon: Boxes,
    },
};

/** Status pill shared by the inventory table and the stock overview. */
export function StockBadge({
    stock,
    threshold = LOW_STOCK_THRESHOLD,
    className,
}: {
    stock: number;
    threshold?: number;
    className?: string;
}) {
    const meta = STOCK_META[stockState(stock, threshold)];
    const Icon = meta.icon;

    return (
        <Badge className={cn(meta.className, className)}>
            <Icon className="h-3 w-3" aria-hidden />
            {meta.label}
        </Badge>
    );
}

/* ------------------------------------------------------------------ */
/* Inventory view                                                      */
/* ------------------------------------------------------------------ */

type SortKey = "name" | "stock" | "price";

const sortOptions: { value: SortKey; label: string }[] = [
    { value: "stock", label: "Stock: low first" },
    { value: "name", label: "Name: A to Z" },
    { value: "price", label: "Price: high first" },
];

const stateOptions: { value: "all" | StockState; label: string }[] = [
    { value: "all", label: "All stock states" },
    { value: "ok", label: "In stock" },
    { value: "low", label: "Low stock" },
    { value: "out", label: "Out of stock" },
];

export function Inventory() {
    const { myProducts, adjustStock, updateProduct, pushToast } = useDashboard();

    const sellerProducts = myProducts;

    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<"all" | StockState>("all");
    const [sort, setSort] = useState<SortKey>("stock");
    const [adjustingId, setAdjustingId] = useState<string | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        const list = sellerProducts.filter((product) => {
            const matchesQuery = !needle || product.title.toLowerCase().includes(needle);
            const matchesState =
                filter === "all" || stockState(product.quantity) === filter;
            return matchesQuery && matchesState;
        });

        return [...list].sort((a, b) => {
            switch (sort) {
                case "name":
                    return a.title.localeCompare(b.title);
                case "price":
                    return b.price - a.price;
                case "stock":
                default:
                    return a.quantity - b.quantity;
            }
        });
    }, [sellerProducts, query, filter, sort]);

    const stats = useMemo(() => {
        const units = sellerProducts.reduce((sum, p) => sum + p.quantity, 0);
        const value = sellerProducts.reduce((sum, p) => sum + p.quantity * p.price, 0);
        const low = sellerProducts.filter(
            (p) => p.quantity > 0 && p.quantity <= LOW_STOCK_THRESHOLD,
        ).length;
        const out = sellerProducts.filter((p) => p.quantity <= 0).length;
        return { units, value, low, out };
    }, [sellerProducts]);

    const lowStock = sellerProducts.filter(
        (p) => p.quantity > 0 && p.quantity <= LOW_STOCK_THRESHOLD,
    );

    function applyAdjustment(product: Product, raw: string) {
        const delta = Number.parseInt(raw, 10);

        if (raw.trim() === "" || Number.isNaN(delta) || delta === 0) {
            pushToast("Stock adjustment cancelled", "info");
            setAdjustingId(null);
            return;
        }

        const next = Math.max(0, product.quantity + delta);
        void updateProduct(product.id, { quantity: next });
        pushToast(
            `${product.title} stock ${delta > 0 ? "increased" : "reduced"} to ${formatNumber(next)}`,
            "success",
        );
        setAdjustingId(null);
    }

    function quickAdjust(product: Product, delta: number) {
        const next = Math.max(0, product.quantity + delta);
        void adjustStock(product.id, delta);
        pushToast(
            `${product.title} ${delta > 0 ? "restocked to" : "reduced to"} ${formatNumber(next)}`,
            delta > 0 ? "success" : "info",
        );
    }

    const columns: Column<Product>[] = [
        {
            key: "product",
            header: "Product",
            render: (product) => (
                <div className="flex items-center gap-3">
                    <ProductThumb src={product.image} alt={product.title} className="size-9" />
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">
                            {product.title}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                            {product.category} · threshold {LOW_STOCK_THRESHOLD}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "state",
            header: "Status",
            render: (product) => <StockBadge stock={product.quantity} />,
        },
        {
            key: "stock",
            header: "Stock",
            align: "right",
            render: (product) => (
                <span className="flex flex-col items-end">
                    <span className="font-semibold text-gray-900 tabular-nums">
                        {formatNumber(product.quantity)}
                    </span>
                    <span className="text-xs text-gray-500">
                        {formatCurrency(product.price)} each
                    </span>
                </span>
            ),
        },
        {
            key: "adjust",
            header: "Adjust",
            align: "right",
            render: (product) =>
                adjustingId === product.id ? (
                    <div className="flex items-center justify-end gap-1">
                        <TextInput
                            autoFocus
                            inputMode="numeric"
                            defaultValue=""
                            placeholder="+/-"
                            aria-label={`Adjust stock for ${product.title}`}
                            className="w-20 py-1.5 text-center"
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    applyAdjustment(
                                        product,
                                        (event.target as HTMLInputElement).value,
                                    );
                                }
                                if (event.key === "Escape") setAdjustingId(null);
                            }}
                        />
                        <Btn
                            variant="ghost"
                            className="h-8 px-2"
                            aria-label="Cancel stock adjustment"
                            onClick={() => setAdjustingId(null)}
                        >
                            <Minus size={14} />
                        </Btn>
                    </div>
                ) : (
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Btn
                            variant="secondary"
                            className="h-8 px-2 text-xs"
                            onClick={() => setAdjustingId(product.id)}
                        >
                            <Pencil size={13} /> Adjust
                        </Btn>
                        <Btn
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            aria-label={`Restock ${product.title}`}
                            onClick={() => quickAdjust(product, 10)}
                        >
                            <ArrowUp size={13} /> 10
                        </Btn>
                        <Btn
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            aria-label={`Remove stock from ${product.title}`}
                            disabled={product.quantity <= 0}
                            onClick={() => quickAdjust(product, -10)}
                        >
                            <ArrowDown size={13} /> 10
                        </Btn>
                    </div>
                ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Units on hand"
                    value={formatNumber(stats.units)}
                    icon={Boxes}
                    hint={`${sellerProducts.length} products`}
                />
                <StatCard
                    label="Inventory value"
                    value={formatCurrency(stats.value)}
                    icon={ArrowUp}
                    tone="indigo"
                    hint="At current list price"
                />
                <StatCard
                    label="Low stock items"
                    value={formatNumber(stats.low)}
                    icon={TriangleExclamationPoint}
                    tone="amber"
                    hint={`At or below ${LOW_STOCK_THRESHOLD} units`}
                />
                <StatCard
                    label="Out of stock"
                    value={formatNumber(stats.out)}
                    icon={PackageOpen}
                    tone="rose"
                    hint="Unavailable to buyers"
                />
            </div>

            {lowStock.length > 0 ? (
                <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
                    <TriangleExclamationPoint
                        size={18}
                        className="mt-0.5 shrink-0 text-amber-600"
                        aria-hidden
                    />
                    <div className="min-w-0">
                        <p className="font-semibold text-amber-800">
                            {lowStock.length} product{lowStock.length > 1 ? "s are" : " is"}{" "}
                            running low
                        </p>
                        <p className="mt-0.5 text-amber-700">
                            {lowStock.map((p) => p.title).join(", ")} — restock soon to avoid
                            lost sales.
                        </p>
                    </div>
                </div>
            ) : null}

            <Panel>
                <PanelHeader
                    title="Stock levels"
                    description="Search, filter and adjust stock without leaving the table."
                    actions={
                        <Btn variant="secondary">
                            <Boxes size={15} /> Export report
                        </Btn>
                    }
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search inventory…"
                    />
                    <SelectFilter
                        label="Filter by stock state"
                        value={filter}
                        onChange={setFilter}
                        options={stateOptions}
                    />
                    <SelectFilter
                        label="Sort inventory"
                        value={sort}
                        onChange={setSort}
                        options={sortOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                <DataTable
                    columns={columns}
                    rows={visible}
                    getRowKey={(product) => product.id}
                    emptyTitle="No inventory matches"
                    emptyDescription={
                        sellerProducts.length === 0
                            ? "Create your first product to start tracking stock."
                            : "Try another search term or stock filter."
                    }
                />
            </Panel>

            {sellerProducts.length === 0 ? (
                <Panel>
                    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                            <SearchX size={22} aria-hidden />
                        </span>
                        <p className="text-sm font-semibold text-gray-900">
                            No products yet
                        </p>
                        <p className="max-w-sm text-xs text-gray-500 sm:text-sm">
                            Add a listing from the Products page and it will appear here with
                            live stock tracking.
                        </p>
                    </div>
                </Panel>
            ) : null}
        </div>
    );
}
