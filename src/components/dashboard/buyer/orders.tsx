"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
    Ban,
    CircleCheck,
    Clock,
    PackageSearch,
    RotateCcw,
    ShoppingBag,
    Trash,
    TriangleAlert,
    Truck,
} from "lucide-react";

import { cn } from "cn";
import { formatDate, formatCurrency, formatNumber } from "@/src/lib/format";
import type { Order, OrderStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { OrderTracker } from "@/src/components/dashboard/order-tracker";
import { Modal } from "@/src/components/dashboard/modal";
import { ROLE_DASHBOARD, dashboardSegmentFor } from "@/src/lib/roles";

type StatusFilter = "all" | OrderStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All orders" },
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

export function BuyerOrders() {
    const { orders, ordersLoading, ordersError, user, cancelOrder, removeOrder, placeOrder, products } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [tracking, setTracking] = useState<Order | null>(null);
    const [confirmCancel, setConfirmCancel] = useState<Order | null>(null);

    const mine = useMemo(
        () => orders.filter((order) => order.buyerId === user.id || order.buyer === user.name),
        [orders, user],
    );

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return mine.filter((order) => {
            const matchesStatus = status === "all" || order.status === status;
            const matchesQuery =
                !needle ||
                order.id.toLowerCase().includes(needle) ||
                order.productName.toLowerCase().includes(needle) ||
                order.seller.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [mine, query, status]);

    const stats = useMemo(() => {
        const count = (predicate: (order: Order) => boolean) => mine.filter(predicate).length;
        return {
            total: mine.length,
            pending: count((order) => order.status === "pending"),
            transit: count((order) => order.status === "processing" || order.status === "shipped"),
            delivered: count((order) => order.status === "delivered"),
            spent: mine
                .filter((order) => order.status !== "cancelled")
                .reduce((sum, order) => sum + order.total, 0),
        };
    }, [mine]);

    if (ordersLoading) {
        return (
            <Panel>
                <EmptyState
                    icon={ShoppingBag}
                    title="Loading orders…"
                    description="Fetching your orders from the server."
                />
            </Panel>
        );
    }

    if (ordersError) {
        return (
            <Panel>
                <EmptyState
                    icon={TriangleAlert}
                    title="Could not load orders"
                    description={ordersError}
                />
            </Panel>
        );
    }

    const reorder = async (order: Order) => {
        const product = products.find((entry) => entry.id === order.productId);
        if (!product) return;
        await placeOrder({ items: [{ productId: product.id, qty: order.qty }] });
    };

    const columns: Column<Order>[] = [
        {
            key: "order",
            header: "Order",
            render: (order) => (
                <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-lg">
                        {order.emoji}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">{order.id}</span>
                        <span className="block truncate text-xs text-gray-500">
                            {order.productName}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "qty",
            header: "Qty",
            align: "center",
            hideOnMobile: true,
            render: (order) => <span>{order.qty}</span>,
        },
        {
            key: "total",
            header: "Total",
            align: "right",
            render: (order) => (
                <span className="font-semibold text-gray-900">{formatCurrency(order.total)}</span>
            ),
        },
        {
            key: "date",
            header: "Ordered",
            hideOnMobile: true,
            render: (order) => <span className="text-gray-500">{formatDate(order.date)}</span>,
        },
        {
            key: "payment",
            header: "Payment",
            hideOnMobile: true,
            render: (order) => (
                <span className="flex flex-col gap-1">
                    <StatusBadge status={order.payment} />
                    <span className="text-[11px] text-gray-400">{order.method}</span>
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (order) => <StatusBadge status={order.status} />,
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (order) => (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Btn variant="ghost" className="h-8 px-2 text-xs" onClick={() => setTracking(order)}>
                        <PackageSearch size={14} /> Track
                    </Btn>
                    {["pending", "processing"].includes(order.status) ? (
                        <Btn
                            variant="secondary"
                            className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                            onClick={() => setConfirmCancel(order)}
                        >
                            <Ban size={14} /> Cancel
                        </Btn>
                    ) : null}
                    {["cancelled", "delivered"].includes(order.status) ? (
                        <>
                            <Btn
                                variant="ghost"
                                className="h-8 px-2 text-xs"
                                onClick={() => removeOrder(order.id)}
                            >
                                <Trash size={14} /> Remove
                            </Btn>
                            <Btn
                                variant="secondary"
                                className="h-8 px-2 text-xs"
                                onClick={() => void reorder(order)}
                            >
                                <RotateCcw size={14} /> Reorder
                            </Btn>
                        </>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total orders" value={formatNumber(stats.total)} icon={Truck} />
                <StatCard
                    label="Awaiting action"
                    value={formatNumber(stats.pending)}
                    icon={Clock}
                    tone="amber"
                    hint="Pending confirmation"
                />
                <StatCard
                    label="In transit"
                    value={formatNumber(stats.transit)}
                    icon={PackageSearch}
                    tone="indigo"
                    hint="Processing or shipped"
                />
                <StatCard
                    label="Total spent"
                    value={formatCurrency(stats.spent)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint={`${stats.delivered} delivered`}
                />
            </div>

            <Panel>
                <PanelHeader
                    title="My Orders"
                    description="Place orders, track every step and cancel or remove them based on status."
                    actions={
                        <Link href={`${ROLE_DASHBOARD[dashboardSegmentFor(user)]}/browse`}>
                            <Btn>
                                <ShoppingBag size={15} /> New order
                            </Btn>
                        </Link>
                    }
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search order ID, product or seller…"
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
                    getRowKey={(order) => order.id}
                    emptyTitle="No orders found"
                    emptyDescription={
                        mine.length === 0
                            ? "You have not placed any orders yet."
                            : "No orders match the current filter."
                    }
                />
            </Panel>

            {visible.length === 0 && mine.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={ShoppingBag}
                        title="Ready for your first order"
                        description="Browse the catalogue and check out to see orders here."
                        action={
                            <Link href={`${ROLE_DASHBOARD[dashboardSegmentFor(user)]}/browse`}>
                                <Btn>Browse products</Btn>
                            </Link>
                        }
                    />
                </Panel>
            ) : null}

            {/* Tracking modal */}
            <Modal
                open={Boolean(tracking)}
                onClose={() => setTracking(null)}
                title={tracking ? `Track ${tracking.id}` : "Track order"}
                description={tracking ? tracking.productName : undefined}
                size="lg"
                footer={
                    <Btn variant="secondary" onClick={() => setTracking(null)}>
                        Close
                    </Btn>
                }
            >
                {tracking ? (
                    <div className="space-y-5">
                        <OrderTracker status={tracking.status} />

                        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                            <Detail label="Status">
                                <StatusBadge status={tracking.status} />
                            </Detail>
                            <Detail label="Payment">
                                <StatusBadge status={tracking.payment} />
                            </Detail>
                            <Detail label="Method">{tracking.method}</Detail>
                            <Detail label="Quantity">{tracking.qty}</Detail>
                            <Detail label="Total">
                                <span className="font-semibold">
                                    {formatCurrency(tracking.total)}
                                </span>
                            </Detail>
                            <Detail label="Ordered on">{formatDate(tracking.date)}</Detail>
                            <Detail label="Seller">{tracking.seller}</Detail>
                            <Detail label="Buyer">{tracking.buyer}</Detail>
                            <Detail label="Delivery date">
                                {tracking.deliveryDate || "—"}
                            </Detail>
                            <Detail label="Contact number">
                                {tracking.contactNumber || "—"}
                            </Detail>
                            <Detail label="Shipping address" className="col-span-2 sm:col-span-3">
                                {tracking.address}
                            </Detail>
                        </dl>
                    </div>
                ) : null}
            </Modal>

            {/* Cancel confirmation */}
            <Modal
                open={Boolean(confirmCancel)}
                onClose={() => setConfirmCancel(null)}
                title="Cancel this order?"
                description="The item goes back to stock and any payment is refunded."
                size="sm"
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setConfirmCancel(null)}>
                            Keep order
                        </Btn>
                        <Btn
                            variant="danger"
                            onClick={async () => {
                                if (confirmCancel) await cancelOrder(confirmCancel.id);
                                setConfirmCancel(null);
                            }}
                        >
                            <Ban size={15} /> Cancel order
                        </Btn>
                    </>
                }
            >
                {confirmCancel ? (
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            <strong>{confirmCancel.id}</strong> · {confirmCancel.productName}
                        </p>
                        <div className="rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800">
                            Only <strong>pending</strong> and <strong>processing</strong> orders can
                            be cancelled. Shipped orders must be received first.
                        </div>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}

function Detail({
    label,
    children,
    className,
}: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("rounded-lg bg-purple-50/60 px-3 py-2", className)}>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
