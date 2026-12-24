"use client";

import { useMemo, useState } from "react";

import {
    Ban,
    CircleCheck,
    Clock,
    PackageCheck,
    PackageSearch,
    ShoppingBag,
    TriangleAlert,
    Truck,
} from "lucide-react";

import { cn } from "cn";
import { formatCurrency, formatDate, formatNumber } from "@/src/lib/format";
import type { Order, OrderStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { OrderTracker } from "@/src/components/dashboard/order-tracker";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | OrderStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All orders" },
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

/** Next fulfilment step a seller can move an order to. */
const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: "processing",
    processing: "shipped",
    shipped: "delivered",
};

const nextLabel: Partial<Record<OrderStatus, string>> = {
    pending: "Mark processing",
    processing: "Mark shipped",
    shipped: "Mark delivered",
};

export function SellerOrders() {
    const { orders, ordersLoading, ordersError, user, updateOrderStatus, cancelOrder, pushToast } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [tracking, setTracking] = useState<Order | null>(null);
    const [refunding, setRefunding] = useState<Order | null>(null);

    const mine = useMemo(
        () =>
            orders.filter(
                (order) => order.sellerId === user.id || order.seller === user.name,
            ),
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
                order.buyer.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [mine, query, status]);

    const stats = useMemo(() => {
        const count = (predicate: (order: Order) => boolean) =>
            mine.filter(predicate).length;
        const revenue = mine
            .filter((order) => order.status !== "cancelled")
            .reduce((sum, order) => sum + order.total, 0);
        return {
            total: mine.length,
            toShip: count(
                (order) => order.status === "pending" || order.status === "processing",
            ),
            inTransit: count((order) => order.status === "shipped"),
            delivered: count((order) => order.status === "delivered"),
            revenue,
        };
    }, [mine]);

    if (ordersLoading) {
        return (
            <Panel>
                <EmptyState
                    icon={ShoppingBag}
                    title="Loading orders…"
                    description="Fetching the orders placed on your products from the server."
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

    async function advance(order: Order) {
        const target = nextStatus[order.status];
        if (!target) return;
        const updated = await updateOrderStatus(order.id, target);
        if (updated) pushToast(`${order.id} moved to ${target}`, "success");
    }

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
                        <span className="block truncate font-semibold text-gray-900">
                            {order.id}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                            {order.productName}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "buyer",
            header: "Buyer",
            hideOnMobile: true,
            render: (order) => (
                <span className="flex flex-col">
                    <span className="font-medium text-gray-800">{order.buyer}</span>
                    <span className="text-xs text-gray-500">{formatDate(order.date)}</span>
                </span>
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
                <span className="font-semibold text-gray-900">
                    {formatCurrency(order.total)}
                </span>
            ),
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
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs"
                        onClick={() => setTracking(order)}
                    >
                        <PackageSearch size={14} /> Track
                    </Btn>
                    {nextStatus[order.status] ? (
                        <Btn
                            variant="success"
                            className="h-8 px-2 text-xs"
                            onClick={() => void advance(order)}
                        >
                            <Truck size={14} /> {nextLabel[order.status]}
                        </Btn>
                    ) : null}
                    {order.status !== "cancelled" && order.status !== "delivered" ? (
                        <Btn
                            variant="secondary"
                            className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                            onClick={() => setRefunding(order)}
                        >
                            <Ban size={14} /> Refund
                        </Btn>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Orders received" value={formatNumber(stats.total)} icon={ShoppingBag} />
                <StatCard
                    label="To fulfil"
                    value={formatNumber(stats.toShip)}
                    icon={Clock}
                    tone="amber"
                    hint="Pending or processing"
                />
                <StatCard
                    label="In transit"
                    value={formatNumber(stats.inTransit)}
                    icon={Truck}
                    tone="indigo"
                    hint={`${stats.delivered} delivered`}
                />
                <StatCard
                    label="Order revenue"
                    value={formatCurrency(stats.revenue)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint="Excludes cancelled orders"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Customer orders"
                    description="Advance every order through fulfilment, track shipments and issue refunds."
                    actions={
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 ring-1 ring-purple-100 ring-inset">
                            <PackageCheck size={13} aria-hidden />
                            {stats.toShip} awaiting fulfilment
                        </span>
                    }
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search order, product or buyer…"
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
                            ? "Sales will show up here as soon as buyers order your products."
                            : "No orders match the current filter."
                    }
                />
            </Panel>

            {mine.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={ShoppingBag}
                        title="No sales yet"
                        description="Publish listings and buyers' orders will appear here for fulfilment."
                    />
                </Panel>
            ) : null}

            {/* Fulfilment / tracking modal */}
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
                            <Detail label="Buyer">{tracking.buyer}</Detail>
                            <Detail label="Quantity">{tracking.qty}</Detail>
                            <Detail label="Total">
                                <span className="font-semibold">
                                    {formatCurrency(tracking.total)}
                                </span>
                            </Detail>
                            <Detail label="Ordered on">{formatDate(tracking.date)}</Detail>
                            <Detail label="Order ID">{tracking.id}</Detail>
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

                        {nextStatus[tracking.status] ? (
                            <Btn
                                variant="success"
                                onClick={async () => {
                                    await advance(tracking);
                                    setTracking(null);
                                }}
                            >
                                <Truck size={15} /> {nextLabel[tracking.status]}
                            </Btn>
                        ) : null}
                    </div>
                ) : null}
            </Modal>

            {/* Refund confirmation */}
            <Modal
                open={Boolean(refunding)}
                onClose={() => setRefunding(null)}
                title="Refund this order?"
                description="The item returns to stock and the buyer is refunded."
                size="sm"
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setRefunding(null)}>
                            Keep order
                        </Btn>
                        <Btn
                            variant="danger"
                            onClick={async () => {
                                if (refunding && (await cancelOrder(refunding.id))) {
                                    pushToast(`${refunding.id} refunded to the buyer`, "info");
                                }
                                setRefunding(null);
                            }}
                        >
                            <Ban size={15} /> Refund order
                        </Btn>
                    </>
                }
            >
                {refunding ? (
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            <strong>{refunding.id}</strong> · {refunding.productName}
                        </p>
                        <p>
                            {refunding.qty} × {formatCurrency(refunding.total / refunding.qty)} ={" "}
                            <strong>{formatCurrency(refunding.total)}</strong>
                        </p>
                        <div className="rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800">
                            Refunds can only be issued while an order has not been delivered.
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
