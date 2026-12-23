"use client";

import { useMemo, useState } from "react";

import {
    CircleCheck,
    CreditCard,
    PackageCheck,
    ShoppingBag,
    TrendingUp,
} from "lucide-react";

import { cn } from "cn";
import { formatCompact, formatCurrency, formatDate, formatNumber } from "@/src/lib/format";
import type { MetricPoint, Order, OrderStatus, Product } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { Divider, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, ProgressBar, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { BarChart, DonutChart, LineChart } from "@/src/components/dashboard/charts";

/** Platform commission taken from every completed sale. */
export const COMMISSION_RATE = 0.1;

type StatusFilter = "all" | OrderStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All sales" },
    { value: "pending", label: "Pending" },
    { value: "processing", label: "Processing" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function SellerSales() {
    const { orders, products, user, pushToast } = useDashboard();

    const myOrders = useMemo(
        () =>
            orders.filter(
                (order) => order.sellerId === user.id || order.seller === user.name,
            ),
        [orders, user],
    );

    const myProducts = useMemo(
        () =>
            products.filter(
                (product) => product.sellerId === user.id || product.seller === user.name,
            ),
        [products, user],
    );

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");

    const completed = useMemo(
        () => myOrders.filter((order) => order.status !== "cancelled"),
        [myOrders],
    );

    const stats = useMemo(() => {
        const gross = completed.reduce((sum, order) => sum + order.total, 0);
        const refunds = myOrders
            .filter((order) => order.status === "cancelled")
            .reduce((sum, order) => sum + order.total, 0);
        const commission = gross * COMMISSION_RATE;
        const units = completed.reduce((sum, order) => sum + order.qty, 0);
        return {
            gross,
            refunds,
            commission,
            net: gross - commission,
            units,
            average: completed.length ? gross / completed.length : 0,
        };
    }, [completed, myOrders]);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return [...myOrders]
            .filter((order) => {
                const matchesStatus = status === "all" || order.status === status;
                const matchesQuery =
                    !needle ||
                    order.id.toLowerCase().includes(needle) ||
                    order.productName.toLowerCase().includes(needle) ||
                    order.buyer.toLowerCase().includes(needle);
                return matchesStatus && matchesQuery;
            })
            .sort((a, b) => b.date.localeCompare(a.date));
    }, [myOrders, query, status]);

    /* Revenue grouped by calendar month of the order date. */
    const revenueSeries = useMemo<MetricPoint[]>(() => {
        const buckets = new Map<number, number>();
        completed.forEach((order) => {
            const date = new Date(order.date);
            if (Number.isNaN(date.getTime())) return;
            buckets.set(date.getMonth(), (buckets.get(date.getMonth()) ?? 0) + order.total);
        });

        const months = [...buckets.keys()].sort((a, b) => a - b);
        const source = months.length
            ? months
            : [0, 1, 2, 3, 4, 5].map((offset) => (new Date().getMonth() - 5 + offset + 12) % 12);

        return source.map((month) => ({
            label: MONTH_LABELS[month],
            value: buckets.get(month) ?? 0,
        }));
    }, [completed]);

    /* Best selling products by revenue. */
    const topProducts = useMemo(() => {
        const revenue = new Map<string, number>();
        completed.forEach((order) => {
            revenue.set(order.productId, (revenue.get(order.productId) ?? 0) + order.total);
        });

        return [...revenue.entries()]
            .map(([productId, value]) => ({
                label:
                    products.find((product) => product.id === productId)?.title ??
                    "Unknown product",
                value,
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [completed, products]);

    /* Revenue share per category for the donut. */
    const categoryShare = useMemo(() => {
        const totals = new Map<string, number>();
        completed.forEach((order) => {
            const product: Product | undefined = products.find(
                (entry) => entry.id === order.productId,
            );
            const category = product?.category ?? "Other";
            totals.set(category, (totals.get(category) ?? 0) + order.total);
        });

        const colors = ["#7c3aed", "#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9"];
        const total = [...totals.values()].reduce((sum, value) => sum + value, 0) || 1;

        return [...totals.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([name, value], index) => ({
                name,
                value: Math.round((value / total) * 100),
                color: colors[index % colors.length],
            }));
    }, [completed, products]);

    const columns: Column<Order>[] = [
        {
            key: "order",
            header: "Sale",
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
            key: "units",
            header: "Units",
            align: "center",
            hideOnMobile: true,
            render: (order) => <span>{order.qty}</span>,
        },
        {
            key: "gross",
            header: "Gross",
            align: "right",
            render: (order) => (
                <span className="font-semibold text-gray-900">
                    {formatCurrency(order.total)}
                </span>
            ),
        },
        {
            key: "net",
            header: "Net (after fee)",
            align: "right",
            hideOnMobile: true,
            render: (order) => (
                <span className="text-emerald-700">
                    {formatCurrency(order.total * (1 - COMMISSION_RATE))}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (order) => <StatusBadge status={order.status} />,
        },
    ];

    const earnings = [
        { label: "Gross sales", value: stats.gross, tone: "text-gray-900" },
        { label: `Platform commission (${Math.round(COMMISSION_RATE * 100)}%)`, value: -stats.commission, tone: "text-rose-600" },
        { label: "Refunds to buyers", value: -stats.refunds, tone: "text-rose-600" },
        { label: "Net earnings", value: stats.net, tone: "text-emerald-700" },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Gross sales"
                    value={formatCurrency(stats.gross)}
                    icon={TrendingUp}
                    hint={`${completed.length} completed sales`}
                />
                <StatCard
                    label="Net earnings"
                    value={formatCurrency(stats.net)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint="After commission and refunds"
                />
                <StatCard
                    label="Units sold"
                    value={formatNumber(stats.units)}
                    icon={PackageCheck}
                    tone="indigo"
                    hint={`${myProducts.length} active listings`}
                />
                <StatCard
                    label="Average order"
                    value={formatCurrency(stats.average)}
                    icon={ShoppingBag}
                    tone="amber"
                    hint="Per completed order"
                />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Panel className="lg:col-span-2">
                    <PanelHeader
                        title="Sales history"
                        description="Revenue booked per calendar month."
                        actions={
                            <span className="text-xs font-semibold text-gray-500">
                                {formatCompact(stats.gross)} total
                            </span>
                        }
                    />
                    <PanelBody>
                        <LineChart data={revenueSeries} color="#7c3aed" height={200} />
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Earnings breakdown" description="What actually lands in your account." />
                    <PanelBody className="space-y-3">
                        {earnings.map((row) => (
                            <div
                                key={row.label}
                                className="flex items-center justify-between gap-3 text-sm"
                            >
                                <span className="min-w-0 truncate text-gray-600">{row.label}</span>
                                <span className={cn("shrink-0 font-semibold tabular-nums", row.tone)}>
                                    {row.value < 0 ? "−" : ""}
                                    {formatCurrency(Math.abs(row.value))}
                                </span>
                            </div>
                        ))}
                        <Divider />
                        <ProgressBar
                            label="Margin kept after fees"
                            value={(1 - COMMISSION_RATE) * 100 - (stats.gross ? (stats.refunds / stats.gross) * 100 : 0)}
                            tone="emerald"
                            showValue
                        />
                        <p className="text-xs text-gray-500">
                            Payouts are released once an order is marked delivered.
                        </p>
                    </PanelBody>
                </Panel>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <Panel>
                    <PanelHeader
                        title="Best sellers"
                        description="Top products ranked by revenue."
                    />
                    <PanelBody>
                        {topProducts.length ? (
                            <BarChart data={topProducts} color="#6366f1" height={170} />
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-500">
                                No completed sales yet.
                            </p>
                        )}
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader
                        title="Revenue by category"
                        description="Where your sales come from."
                    />
                    <PanelBody>
                        {categoryShare.length ? (
                            <DonutChart
                                segments={categoryShare}
                                centerLabel="Sales mix"
                                centerValue={`${categoryShare.length} categories`}
                            />
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-500">
                                No category data yet.
                            </p>
                        )}
                    </PanelBody>
                </Panel>
            </div>

            <Panel>
                <PanelHeader
                    title="Sales history"
                    description="Every order that came through your storefront, newest first."
                    actions={
                        <Btn variant="secondary" onClick={() => pushToast("Sales report exported", "success")}>
                            <CreditCard size={15} /> Export CSV
                        </Btn>
                    }
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search sale, product or buyer…"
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
                    emptyTitle="No sales found"
                    emptyDescription={
                        myOrders.length === 0
                            ? "Once buyers purchase your products, sales will be listed here."
                            : "No sales match the current filter."
                    }
                />
            </Panel>
        </div>
    );
}
