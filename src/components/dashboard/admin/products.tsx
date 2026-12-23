"use client";

import { useMemo, useState } from "react";

import {
    Ban,
    CircleCheck,
    Eye,
    Package,
    SearchX,
    Star,
    Store,
    Trash,
} from "lucide-react";

import { formatDate, formatCurrency, formatNumber } from "@/src/lib/format";
import { productDisplayStatus, type Product, type ProductStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | ProductStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "active", label: "Active" },
    { value: "out-of-stock", label: "Out of stock" },
    { value: "inactive", label: "Inactive" },
];

export function ProductsManager() {
    const { products, setProductStatus, deleteProduct } = useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [category, setCategory] = useState("all");
    const [selected, setSelected] = useState<Product | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

    const categories = useMemo(() => {
        const unique = Array.from(new Set(products.map((product) => product.category)));
        return [
            { value: "all", label: "All categories" },
            ...unique.map((value) => ({ value, label: value })),
        ];
    }, [products]);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return products.filter((product) => {
            const matchesStatus =
                status === "all" ||
                (status === "out-of-stock"
                    ? product.quantity <= 0
                    : product.status === status);
            const matchesCategory = category === "all" || product.category === category;
            const matchesQuery =
                !needle ||
                product.title.toLowerCase().includes(needle) ||
                product.seller.toLowerCase().includes(needle);
            return matchesStatus && matchesCategory && matchesQuery;
        });
    }, [products, query, status, category]);

    const stats = useMemo(() => {
        const count = (predicate: (product: Product) => boolean) =>
            products.filter(predicate).length;
        const stockValue = products.reduce((sum, product) => sum + product.quantity * product.price, 0);
        return {
            total: products.length,
            active: count((product) => product.status === "active"),
            inactive: count((product) => product.status === "inactive"),
            out: count((product) => product.quantity <= 0),
            stockValue,
        };
    }, [products]);

    const columns: Column<Product>[] = [
        {
            key: "product",
            header: "Product",
            render: (product) => (
                <div className="flex items-center gap-3">
                    <ProductThumb src={product.image} alt={product.title} className="size-10" />
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">
                            {product.title}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                            {product.category}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "seller",
            header: "Seller",
            hideOnMobile: true,
            render: (product) => (
                <span className="inline-flex items-center gap-1.5 text-gray-600">
                    <Store size={13} aria-hidden /> {product.seller}
                </span>
            ),
        },
        {
            key: "price",
            header: "Price",
            align: "right",
            render: (product) => (
                <span className="font-semibold text-gray-900">
                    {formatCurrency(product.price)}
                </span>
            ),
        },
        {
            key: "quantity",
            header: "Quantity",
            align: "center",
            render: (product) => (
                <span
                    className={
                        product.quantity <= 0
                            ? "font-semibold text-rose-600"
                            : product.quantity < 15
                              ? "font-semibold text-amber-600"
                              : "text-gray-700"
                    }
                >
                    {formatNumber(product.quantity)}
                </span>
            ),
        },
        {
            key: "condition",
            header: "Condition",
            hideOnMobile: true,
            render: (product) => (
                <span className="flex items-center gap-1.5">
                    <span className="capitalize text-gray-700">{product.condition}</span>
                    <span className="text-xs text-gray-500">· {product.location}</span>
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (product) => <StatusBadge status={productDisplayStatus(product)} />,
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (product) => (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Btn variant="ghost" className="h-8 px-2 text-xs" onClick={() => setSelected(product)}>
                        <Eye size={14} /> View
                    </Btn>
                    <Btn
                        variant="secondary"
                        className="h-8 px-2 text-xs"
                        onClick={() =>
                            setProductStatus(
                                product.id,
                                product.status === "active" ? "inactive" : "active",
                            )
                        }
                    >
                        {product.status === "active" ? (
                            <>
                                <Ban size={14} /> Unlist
                            </>
                        ) : (
                            <>
                                <CircleCheck size={14} /> Publish
                            </>
                        )}
                    </Btn>
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                        onClick={() => setConfirmDelete(product)}
                    >
                        <Trash size={14} />
                    </Btn>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total listings"
                    value={formatNumber(stats.total)}
                    icon={Package}
                    hint={`${stats.active} live right now`}
                />
                <StatCard
                    label="Out of stock"
                    value={formatNumber(stats.out)}
                    icon={Star}
                    tone="rose"
                    hint="Needs a restock"
                />
                <StatCard
                    label="Inactive"
                    value={formatNumber(stats.inactive)}
                    icon={Eye}
                    tone="indigo"
                    hint="Unlisted by sellers"
                />
                <StatCard
                    label="Inventory value"
                    value={formatCurrency(stats.stockValue)}
                    icon={Store}
                    tone="emerald"
                    hint="Across all sellers"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Product listings"
                    description="Moderate every listing published by sellers on the platform."
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search product or seller…"
                    />
                    <SelectFilter
                        label="Filter by category"
                        value={category}
                        onChange={setCategory}
                        options={categories}
                    />
                    <SelectFilter
                        label="Filter by status"
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                <DataTable
                    columns={columns}
                    rows={visible}
                    getRowKey={(product) => product.id}
                    emptyTitle="No products found"
                    emptyDescription="No listings match the current search and filters."
                />
            </Panel>

            {visible.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to moderate"
                        description="Try another keyword or clear the filters."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("all");
                                    setCategory("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.title ?? "Listing details"}
                description={selected ? `Sold by ${selected.seller}` : undefined}
                footer={<Btn variant="secondary" onClick={() => setSelected(null)}>Close</Btn>}
            >
                {selected ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-purple-50 to-fuchsia-50 p-4">
                            <ProductThumb
                                src={selected.image}
                                alt={selected.title}
                                className="size-16 rounded-2xl"
                            />
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-gray-900">
                                    {selected.title}
                                </p>
                                <p className="text-sm text-gray-500">{selected.category}</p>
                                <div className="mt-1">
                                    <StatusBadge status={productDisplayStatus(selected)} />
                                </div>
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed text-gray-600">
                            {selected.description || "No description provided by the seller."}
                        </p>

                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <Info label="Price">{formatCurrency(selected.price)}</Info>
                            <Info label="Quantity">{formatNumber(selected.quantity)} units</Info>
                            <Info label="Condition">
                                <span className="capitalize">{selected.condition}</span>
                            </Info>
                            <Info label="Location">{selected.location}</Info>
                            <Info label="Listed on">{formatDate(selected.createdAt)}</Info>
                        </dl>
                    </div>
                ) : null}
            </Modal>

            <Modal
                open={Boolean(confirmDelete)}
                onClose={() => setConfirmDelete(null)}
                title="Delete this listing?"
                description="The product is removed from the platform permanently."
                size="sm"
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setConfirmDelete(null)}>
                            Cancel
                        </Btn>
                        <Btn
                            variant="danger"
                            onClick={async () => {
                                if (confirmDelete) await deleteProduct(confirmDelete.id);
                                setConfirmDelete(null);
                            }}
                        >
                            <Trash size={15} /> Delete listing
                        </Btn>
                    </>
                }
            >
                {confirmDelete ? (
                    <div className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                        Deleting <strong>{confirmDelete.title}</strong> also removes it from every
                        wishlist and cart.
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}

function Info({
    label,
    children,
    className,
}: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-lg bg-purple-50/70 px-3 py-2 ${className ?? ""}`}>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
