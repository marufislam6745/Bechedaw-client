"use client";

import { useMemo, useState } from "react";

import {
    Ban,
    CircleCheck,
    Image as ImageIcon,
    Package,
    Pencil,
    Plus,
    SearchX,
    Star,
    Trash,
} from "lucide-react";

import { formatDate, formatCurrency, formatNumber } from "@/src/lib/format";
import {
    CATEGORIES,
    productDisplayStatus,
    type Product,
    type ProductCondition,
} from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, Field, SearchInput, SelectFilter, SelectInput, TextArea, TextInput } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | "active" | "inactive";

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

type Draft = {
    title: string;
    description: string;
    category: string;
    condition: ProductCondition;
    price: string;
    quantity: string;
    location: string;
    image: string;
};

const emptyDraft: Draft = {
    title: "",
    description: "",
    category: CATEGORIES[0],
    condition: "new",
    price: "",
    quantity: "",
    location: "",
    image: "",
};

export function SellerProductsManager() {
    const { myProducts, productsLoading, productsError, addProduct, updateProduct, setProductStatus, deleteProduct } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [editing, setEditing] = useState<Product | null>(null);
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [draft, setDraft] = useState<Draft>(emptyDraft);
    const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return myProducts.filter((product) => {
            const matchesStatus = status === "all" || product.status === status;
            const matchesQuery =
                !needle ||
                product.title.toLowerCase().includes(needle) ||
                product.category.toLowerCase().includes(needle) ||
                product.location.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [myProducts, query, status]);

    const stats = useMemo(() => {
        const count = (predicate: (product: Product) => boolean) =>
            myProducts.filter(predicate).length;
        return {
            total: myProducts.length,
            active: count((product) => product.status === "active"),
            inactive: count((product) => product.status === "inactive"),
            out: count((product) => product.quantity <= 0),
            value: myProducts.reduce((sum, product) => sum + product.quantity * product.price, 0),
            units: myProducts.reduce((sum, product) => sum + product.quantity, 0),
        };
    }, [myProducts]);

    const priceValue = Number(draft.price);
    const quantityValue = Number(draft.quantity);
    const canSave =
        draft.title.trim().length > 0 &&
        draft.description.trim().length > 0 &&
        draft.location.trim().length > 0 &&
        draft.image.trim().length > 0 &&
        !Number.isNaN(priceValue) &&
        priceValue > 0 &&
        Number.isInteger(quantityValue) &&
        quantityValue >= 0;

    const openCreate = () => {
        setEditing(null);
        setDraft(emptyDraft);
        setOpen(true);
    };

    const openEdit = (product: Product) => {
        setEditing(product);
        setDraft({
            title: product.title,
            description: product.description,
            category: product.category,
            condition: product.condition,
            price: String(product.price),
            quantity: String(product.quantity),
            location: product.location,
            image: product.image,
        });
        setOpen(true);
    };

    const save = async () => {
        if (!canSave || saving) return;

        const payload = {
            title: draft.title.trim(),
            description: draft.description.trim(),
            category: draft.category,
            condition: draft.condition,
            price: priceValue,
            quantity: quantityValue,
            location: draft.location.trim(),
            image: draft.image.trim(),
        };

        setSaving(true);
        const saved = editing
            ? await updateProduct(editing.id, payload)
            : await addProduct(payload);
        setSaving(false);

        if (saved) {
            setOpen(false);
            setEditing(null);
        }
    };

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
                            {product.category} · listed {formatDate(product.createdAt)}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "condition",
            header: "Condition",
            hideOnMobile: true,
            render: (product) => (
                <span className="text-sm capitalize text-gray-700">{product.condition}</span>
            ),
        },
        {
            key: "price",
            header: "Price",
            align: "right",
            render: (product) => (
                <span className="font-semibold text-gray-900">{formatCurrency(product.price)}</span>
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
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs"
                        onClick={() => setProductStatus(product.id, product.status === "active" ? "inactive" : "active")}
                    >
                        {product.status === "active" ? <Ban size={14} /> : <CircleCheck size={14} />}
                    </Btn>
                    <Btn variant="ghost" className="h-8 px-2 text-xs" onClick={() => openEdit(product)}>
                        <Pencil size={14} /> Edit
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
                <StatCard label="My listings" value={formatNumber(stats.total)} icon={Package} />
                <StatCard
                    label="Active"
                    value={formatNumber(stats.active)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint={`${stats.inactive} inactive`}
                />
                <StatCard
                    label="Out of stock"
                    value={formatNumber(stats.out)}
                    icon={Star}
                    tone="rose"
                    hint="Needs a restock"
                />
                <StatCard
                    label="Inventory value"
                    value={formatCurrency(stats.value)}
                    icon={Package}
                    tone="indigo"
                    hint={`${formatNumber(stats.units)} units`}
                />
            </div>

            <Panel>
                <PanelHeader
                    title="My products"
                    description="Create, edit, publish and delete your own listings."
                    actions={
                        <Btn onClick={openCreate}>
                            <Plus size={16} /> New product
                        </Btn>
                    }
                />

                <Toolbar>
                    <SearchInput value={query} onChange={setQuery} placeholder="Search your products…" />
                    <SelectFilter
                        label="Filter by status"
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                {productsLoading ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                        <span className="text-sm font-semibold text-gray-700">Loading your products…</span>
                        <span className="text-xs text-gray-500">Fetching the latest listings from the server.</span>
                    </div>
                ) : productsError ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                        <span className="text-sm font-semibold text-rose-600">Could not load products</span>
                        <span className="text-xs text-gray-500">{productsError}</span>
                    </div>
                ) : (
                    <DataTable
                        columns={columns}
                        rows={visible}
                        getRowKey={(product) => product.id}
                        emptyTitle="No products found"
                        emptyDescription={
                            myProducts.length === 0
                                ? "Create your first listing to start selling."
                                : "No listings match the current search and filters."
                        }
                    />
                )}
            </Panel>

            {visible.length === 0 && myProducts.length > 0 ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to show"
                        description="Try another keyword or clear the status filter."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            {/* Create / edit */}
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? "Edit product" : "Create product"}
                description={
                    editing
                        ? "Update the listing details below."
                        : "Publish a new listing to your store."
                }
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setOpen(false)}>
                            Cancel
                        </Btn>
                        <Btn onClick={save} disabled={!canSave || saving}>
                            {saving ? "Saving…" : editing ? "Save changes" : "Create product"}
                        </Btn>
                    </>
                }
            >
                <div className="space-y-4">
                    <Field label="Title">
                        <TextInput
                            value={draft.title}
                            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                            placeholder="e.g. Aurora Wireless Headphones"
                        />
                    </Field>

                    <Field label="Description">
                        <TextArea
                            value={draft.description}
                            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                            placeholder="What makes this product great?"
                            rows={3}
                        />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Category">
                            <SelectInput
                                value={draft.category}
                                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                            >
                                {CATEGORIES.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </SelectInput>
                        </Field>
                        <Field label="Condition">
                            <SelectInput
                                value={draft.condition}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        condition: event.target.value as ProductCondition,
                                    })
                                }
                            >
                                <option value="new">New</option>
                                <option value="used">Used</option>
                            </SelectInput>
                        </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <Field label="Price (USD)">
                            <TextInput
                                type="number"
                                min={0}
                                step="0.01"
                                value={draft.price}
                                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                                placeholder="0.00"
                            />
                        </Field>
                        <Field label="Quantity">
                            <TextInput
                                type="number"
                                min={0}
                                value={draft.quantity}
                                onChange={(event) => setDraft({ ...draft, quantity: event.target.value })}
                                placeholder="0"
                            />
                        </Field>
                        <Field label="Location">
                            <TextInput
                                value={draft.location}
                                onChange={(event) => setDraft({ ...draft, location: event.target.value })}
                                placeholder="e.g. Dhaka, BD"
                            />
                        </Field>
                    </div>

                    <div className="space-y-2">
                        <span className="block text-sm font-semibold text-gray-700">Image</span>
                        <div className="flex items-start gap-3">
                            <ProductThumb
                                src={draft.image}
                                alt="Product preview"
                                className="size-16"
                            />
                            <div className="flex-1">
                                <TextInput
                                    value={draft.image}
                                    onChange={(event) => setDraft({ ...draft, image: event.target.value })}
                                    placeholder="https://example.com/product.jpg"
                                />
                                <span className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
                                    <ImageIcon size={12} aria-hidden /> Paste a direct image URL for the cover.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Delete */}
            <Modal
                open={Boolean(confirmDelete)}
                onClose={() => setConfirmDelete(null)}
                title="Delete this product?"
                description="The listing is removed from your store permanently."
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
                            <Trash size={15} /> Delete
                        </Btn>
                    </>
                }
            >
                {confirmDelete ? (
                    <div className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                        <strong>{confirmDelete.title}</strong> currently has{" "}
                        {formatNumber(confirmDelete.quantity)} units in stock.
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}
