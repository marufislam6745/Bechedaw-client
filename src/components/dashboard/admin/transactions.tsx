"use client";

import { useMemo, useState } from "react";

import {
    Banknote,
    CreditCard,
    Globe,
    Receipt,
    SearchX,
    Store,
    TriangleAlert,
    TrendingUp,
    Users,
} from "lucide-react";

import { formatCurrency, formatDate } from "@/src/lib/format";
import type { Payment, PaymentStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { BarChart } from "@/src/components/dashboard/charts";

type StatusFilter = "all" | PaymentStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "paid", label: "Paid" },
    { value: "pending", label: "Pending" },
    { value: "refunded", label: "Refunded" },
    { value: "failed", label: "Failed" },
];

/**
 * Admin dashboard transactions: every payment record on the platform,
 * streamed live from the MongoDB `payments` collection. The server returns
 * the unscoped list for admins, so this view always reflects reality —
 * no static or seeded numbers anywhere.
 */
export function TransactionsManager() {
    const { payments, paymentsLoading, paymentsError } = useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return payments.filter((payment) => {
            const matchesStatus = status === "all" || payment.status === status;
            const matchesQuery =
                !needle ||
                payment.productTitle.toLowerCase().includes(needle) ||
                payment.buyer.toLowerCase().includes(needle) ||
                payment.seller.toLowerCase().includes(needle) ||
                payment.orderId.toLowerCase().includes(needle) ||
                payment.transactionId.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [payments, query, status]);

    const stats = useMemo(() => {
        const settled = payments.filter((payment) => payment.status === "paid");
        const total = settled.reduce((sum, payment) => sum + payment.amount, 0);
        const refunded = payments
            .filter((payment) => payment.status === "refunded")
            .reduce((sum, payment) => sum + payment.amount, 0);
        return {
            volume: total,
            count: payments.length,
            buyers: new Set(payments.map((payment) => payment.buyerId)).size,
            sellers: new Set(payments.map((payment) => payment.sellerId)).size,
            refunded,
        };
    }, [payments]);

    /* Platform volume per product — top listings first. */
    const chartData = useMemo(() => {
        const byProduct = new Map<string, number>();
        for (const payment of payments) {
            if (payment.status !== "paid") continue;
            byProduct.set(
                payment.productTitle,
                (byProduct.get(payment.productTitle) ?? 0) + payment.amount,
            );
        }
        return [...byProduct.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([label, value]) => ({
                label: label.length > 14 ? `${label.slice(0, 13)}…` : label,
                value,
            }));
    }, [payments]);

    const columns: Column<Payment>[] = [
        {
            key: "transaction",
            header: "Transaction",
            render: (payment) => (
                <span className="min-w-0">
                    <span
                        className="block truncate font-mono text-xs font-semibold text-gray-900"
                        title={payment.transactionId}
                    >
                        {payment.transactionId}
                    </span>
                    <span className="block text-xs text-gray-500">{payment.orderId}</span>
                </span>
            ),
        },
        {
            key: "product",
            header: "Product",
            render: (payment) => (
                <span className="block truncate font-semibold text-gray-900">
                    {payment.productTitle}
                </span>
            ),
        },
        {
            key: "buyer",
            header: "Buyer",
            hideOnMobile: true,
            render: (payment) => (
                <span className="block truncate text-xs text-gray-700">{payment.buyer}</span>
            ),
        },
        {
            key: "seller",
            header: "Seller",
            hideOnMobile: true,
            render: (payment) => (
                <span className="block truncate text-xs text-gray-700">{payment.seller}</span>
            ),
        },
        {
            key: "amount",
            header: "Amount",
            align: "right",
            render: (payment) => (
                <span className="font-semibold text-gray-900">
                    {formatCurrency(payment.amount)}
                </span>
            ),
        },
        {
            key: "method",
            header: "Method",
            hideOnMobile: true,
            render: (payment) => <span className="text-sm text-gray-600">{payment.method}</span>,
        },
        {
            key: "status",
            header: "Status",
            render: (payment) => <StatusBadge status={payment.status} />,
        },
        {
            key: "date",
            header: "Date",
            hideOnMobile: true,
            render: (payment) => (
                <span className="text-sm text-gray-500">{formatDate(payment.date)}</span>
            ),
        },
    ];

    if (paymentsLoading) {
        return (
            <Panel>
                <EmptyState
                    icon={Receipt}
                    title="Loading transactions…"
                    description="Fetching every payment on the platform from the server."
                />
            </Panel>
        );
    }

    if (paymentsError) {
        return (
            <Panel>
                <EmptyState
                    icon={TriangleAlert}
                    title="Could not load transactions"
                    description={paymentsError}
                />
            </Panel>
        );
    }

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Platform volume"
                    value={formatCurrency(stats.volume)}
                    icon={TrendingUp}
                    hint="Confirmed payments across all sellers"
                />
                <StatCard
                    label="Transactions"
                    value={String(stats.count)}
                    icon={Receipt}
                    tone="indigo"
                    hint="Every payment record on file"
                />
                <StatCard
                    label="Buyers"
                    value={String(stats.buyers)}
                    icon={Users}
                    tone="amber"
                    hint="Customers who completed checkout"
                />
                <StatCard
                    label="Sellers paid"
                    value={String(stats.sellers)}
                    icon={Store}
                    hint={
                        stats.refunded > 0
                            ? `${formatCurrency(stats.refunded)} refunded`
                            : "No refunds recorded"
                    }
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="All transactions"
                        description="Every payment across Bechedaw.com — buyer, seller and payment details."
                    />
                    <Toolbar>
                        <SearchInput
                            value={query}
                            onChange={setQuery}
                            placeholder="Search product, buyer, seller, order or transaction…"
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
                        getRowKey={(payment) => payment.id}
                        emptyTitle="No transactions found"
                        emptyDescription={
                            payments.length === 0
                                ? "Stripe payments land here the moment the webhook confirms them."
                                : "No transactions match the current filters."
                        }
                    />
                    {payments.length > 0 && visible.length === 0 ? (
                        <div className="border-t border-purple-50 px-4 py-3 text-center sm:px-5">
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("all");
                                }}
                            >
                                <SearchX size={16} /> Reset filters
                            </Btn>
                        </div>
                    ) : null}
                </Panel>

                <div className="space-y-5">
                    <Panel>
                        <PanelHeader
                            title="Volume by product"
                            description="Top listings by confirmed payment value."
                        />
                        <PanelBody>
                            {chartData.length > 0 ? (
                                <BarChart data={chartData} height={140} />
                            ) : (
                                <EmptyState
                                    icon={Globe}
                                    title="No volume yet"
                                    description="Confirmed Stripe payments will be charted here."
                                />
                            )}
                        </PanelBody>
                    </Panel>

                    <Panel>
                        <PanelHeader title="Settlement summary" />
                        <ul className="divide-y divide-purple-50">
                            <SummaryRow
                                icon={TrendingUp}
                                label="Gross volume"
                                value={formatCurrency(stats.volume)}
                            />
                            <SummaryRow
                                icon={Receipt}
                                label="Payment records"
                                value={String(stats.count)}
                            />
                            <SummaryRow
                                icon={CreditCard}
                                label="Refunded"
                                value={formatCurrency(stats.refunded)}
                            />
                            <SummaryRow
                                icon={Banknote}
                                label="Active sellers"
                                value={String(stats.sellers)}
                                highlight
                            />
                        </ul>
                    </Panel>
                </div>
            </div>
        </div>
    );
}

function SummaryRow({
    icon: Icon,
    label,
    value,
    highlight = false,
}: {
    icon: typeof Receipt;
    label: string;
    value: string;
    highlight?: boolean;
}) {
    return (
        <li className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
                    highlight ? "bg-purple-700 text-white" : "bg-purple-50 text-purple-700"
                }`}
            >
                <Icon size={16} aria-hidden />
            </span>
            <span className="flex-1 text-sm text-gray-600">{label}</span>
            <span className="text-sm font-bold text-gray-900">{value}</span>
        </li>
    );
}
