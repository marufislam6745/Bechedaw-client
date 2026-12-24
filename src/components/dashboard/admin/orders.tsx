"use client";

import { useMemo, useState } from "react";

import {
    CircleCheck,
    ClipboardList,
    Clock,
    Eye,
    PackageSearch,
    ShoppingBag,
    TriangleAlert,
    Truck,
} from "lucide-react";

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

/**
 * Admin · Manage Orders — read-only monitor.
 *
 * Every order placed on the platform streams in from the API (the server
 * scopes the list to admins), but the admin can only watch: status changes
 * are reserved for the seller who owns the order and the API rejects admin
 * updates with 403.
 */
export function AdminOrders() {
    const { orders, ordersLoading, ordersError } = useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [inspecting, setInspecting] = useState<Order | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return orders.filter((order) => {
            const matchesStatus = status === "all" || order.status === status;
            const matchesQuery =
                !needle ||
                order.id.toLowerCase().includes(needle) ||
                order.productName.toLowerCase().includes(needle) ||
                order.buyer.toLowerCase().includes(needle) ||
                order.seller.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [orders, query, status]);

    const stats = useMemo(() => {
        const count = (predicate: (order: Order) => boolean) =>
            orders.filter(predicate).length;
        return {
            total: orders.length,
            awaiting: count(
                (order) => order.status === "pending" || order.status === "processing",
            ),
            inTransit: count((order) => order.status === "shipped"),
            delivered: count((order) => order.status === "delivered"),
            revenue: orders
                .filter((order) => order.status !== "cancelled")
                .reduce((sum, order) => sum + order.total, 0),
        };
    }, [orders]);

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
            render: (order) => (
                <span className="flex flex-col">
                    <span className="font-medium text-gray-800">{order.buyer}</span>
                    <span className="text-xs text-gray-500">{formatDate(order.date)}</span>
                </span>
            ),
        },
        {
            key: "seller",
            header: "Seller",
            hideOnMobile: true,
            render: (order) => <span className="text-gray-700">{order.seller}</span>,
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
                <Btn
                    variant="ghost"
                    className="h-8 px-2 text-xs"
                    onClick={() => setInspecting(order)}
                >
                    <Eye size={14} /> View
                </Btn>
            ),
        },
    ];

    if (ordersLoading) {
        return (
            <div className="space-y-5">
                <Panel>
                    <PanelHeader
                        title="Manage orders"
                        description="Review, moderate and fulfil every order placed on Bechedaw.com."
                    />
                    <EmptyState
                        icon={ClipboardList}
                        title="Loading orders…"
                        description="Fetching every order placed on the platform from the server."
                    />
                </Panel>
            </div>
        );
    }

    if (ordersError) {
        return (
            <div className="space-y-5">
                <Panel>
                    <PanelHeader
                        title="Manage orders"
                        description="Review, moderate and fulfil every order placed on Bechedaw.com."
                    />
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load orders"
                        description={ordersError}
                    />
                </Panel>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total orders"
                    value={formatNumber(stats.total)}
                    icon={ShoppingBag}
                />
                <StatCard
                    label="Awaiting fulfilment"
                    value={formatNumber(stats.awaiting)}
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
                    label="Order value"
                    value={formatCurrency(stats.revenue)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint="Excludes cancelled orders"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Manage orders"
                    description="Monitor every order placed on Bechedaw.com — buyers, sellers, totals and fulfilment."
                    actions={
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 ring-1 ring-purple-100 ring-inset">
                            <Eye size={13} aria-hidden />
                            Read-only monitor
                        </span>
                    }
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search order, product, buyer or seller…"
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
                    emptyTitle={orders.length === 0 ? "No orders yet" : "No orders found"}
                    emptyDescription={
                        orders.length === 0
                            ? "Orders will show up here as soon as buyers check out."
                            : "No orders match the current filter."
                    }
                />
            </Panel>

            {orders.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={PackageSearch}
                        title="Waiting for the first order"
                        description="Every order placed by buyers appears here in real time for monitoring."
                    />
                </Panel>
            ) : null}

            {/* Read-only order inspection */}
            <Modal
                open={Boolean(inspecting)}
                onClose={() => setInspecting(null)}
                title={inspecting ? `Order ${inspecting.id}` : "Order details"}
                description={inspecting ? inspecting.productName : undefined}
                size="lg"
                footer={
                    <Btn variant="secondary" onClick={() => setInspecting(null)}>
                        Close
                    </Btn>
                }
            >
                {inspecting ? (
                    <div className="space-y-5">
                        <OrderTracker status={inspecting.status} />

                        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                            <Detail label="Status">
                                <StatusBadge status={inspecting.status} />
                            </Detail>
                            <Detail label="Payment">
                                <StatusBadge status={inspecting.payment} />
                            </Detail>
                            <Detail label="Method">{inspecting.method}</Detail>
                            <Detail label="Buyer">{inspecting.buyer}</Detail>
                            <Detail label="Seller">{inspecting.seller}</Detail>
                            <Detail label="Quantity">{inspecting.qty}</Detail>
                            <Detail label="Total">
                                <span className="font-semibold">
                                    {formatCurrency(inspecting.total)}
                                </span>
                            </Detail>
                            <Detail label="Ordered on">{formatDate(inspecting.date)}</Detail>
                            <Detail label="Order ID">{inspecting.id}</Detail>
                            <Detail label="Delivery date">
                                {inspecting.deliveryDate || "—"}
                            </Detail>
                            <Detail label="Contact number">
                                {inspecting.contactNumber || "—"}
                            </Detail>
                            <Detail label="Shipping address" className="col-span-2 sm:col-span-3">
                                {inspecting.address}
                            </Detail>
                        </dl>

                        <div className="rounded-lg bg-purple-50 px-3 py-2 text-xs text-purple-800">
                            Admins monitor orders read-only — the seller who owns the order
                            fulfils it and updates its status.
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
        <div className={`rounded-lg bg-purple-50/60 px-3 py-2 ${className ?? ""}`}>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
