"use client";

import { useMemo, useState, type ReactNode } from "react";

import { CalendarDays, CreditCard, Receipt, SearchX, TriangleAlert, Wallet } from "lucide-react";

import { formatCurrency, formatDate } from "@/src/lib/format";
import type { Payment, PaymentStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | PaymentStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "paid", label: "Paid" },
    { value: "pending", label: "Pending" },
    { value: "refunded", label: "Refunded" },
    { value: "failed", label: "Failed" },
];

/**
 * Buyer dashboard "My Payments": every successful payment the signed-in
 * buyer made, read live from the MongoDB `payments` collection (records are
 * written by the Stripe webhook, never by this page).
 */
export function BuyerPayments() {
    const { payments, paymentsLoading, paymentsError, user } = useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [inspecting, setInspecting] = useState<Payment | null>(null);

    // The server already scopes the list to the session's buyer — this
    // second filter keeps the view correct even if the data is shared.
    const mine = useMemo(
        () => payments.filter((payment) => payment.buyerId === user.id),
        [payments, user.id],
    );

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return mine.filter((payment) => {
            const matchesStatus = status === "all" || payment.status === status;
            const matchesQuery =
                !needle ||
                payment.productTitle.toLowerCase().includes(needle) ||
                payment.orderId.toLowerCase().includes(needle) ||
                payment.transactionId.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [mine, query, status]);

    const stats = useMemo(() => {
        const settled = mine.filter((payment) => payment.status === "paid");
        const total = settled.reduce((sum, payment) => sum + payment.amount, 0);
        const refunded = mine
            .filter((payment) => payment.status === "refunded")
            .reduce((sum, payment) => sum + payment.amount, 0);
        return {
            total,
            count: settled.length,
            average: settled.length > 0 ? total / settled.length : 0,
            refunded,
            last: mine[0]?.date ?? "",
        };
    }, [mine]);

    const columns: Column<Payment>[] = [
        {
            key: "product",
            header: "Product",
            render: (payment) => (
                <span className="min-w-0">
                    <span className="block truncate font-semibold text-gray-900">
                        {payment.productTitle}
                    </span>
                    <span className="block truncate text-xs text-gray-500">
                        Sold by {payment.seller}
                    </span>
                </span>
            ),
        },
        {
            key: "orderId",
            header: "Order ID",
            render: (payment) => (
                <span className="font-mono text-xs font-semibold text-gray-700">
                    {payment.orderId}
                </span>
            ),
        },
        {
            key: "transactionId",
            header: "Transaction ID",
            hideOnMobile: true,
            render: (payment) => (
                <span
                    className="block max-w-40 truncate font-mono text-xs text-gray-500"
                    title={payment.transactionId}
                >
                    {payment.transactionId}
                </span>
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
            header: "Payment method",
            hideOnMobile: true,
            render: (payment) => <span className="text-sm text-gray-600">{payment.method}</span>,
        },
        {
            key: "status",
            header: "Payment status",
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
        {
            key: "actions",
            header: "",
            align: "right",
            render: (payment) => (
                <Btn
                    variant="secondary"
                    className="h-8 px-2 text-xs"
                    onClick={() => setInspecting(payment)}
                >
                    Details
                </Btn>
            ),
        },
    ];

    if (paymentsLoading) {
        return (
            <Panel>
                <EmptyState
                    icon={Wallet}
                    title="Loading payments…"
                    description="Fetching your payment history from the server."
                />
            </Panel>
        );
    }

    if (paymentsError) {
        return (
            <Panel>
                <EmptyState
                    icon={TriangleAlert}
                    title="Could not load payments"
                    description={paymentsError}
                />
            </Panel>
        );
    }

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total spent"
                    value={formatCurrency(stats.total)}
                    icon={Wallet}
                    hint="Successful payments only"
                />
                <StatCard
                    label="Payments"
                    value={String(stats.count)}
                    icon={Receipt}
                    tone="indigo"
                    hint="Confirmed by Stripe"
                />
                <StatCard
                    label="Average payment"
                    value={formatCurrency(stats.average)}
                    icon={CreditCard}
                    tone="amber"
                    hint="Per successful checkout"
                />
                <StatCard
                    label="Last payment"
                    value={stats.last ? formatDate(stats.last) : "—"}
                    icon={CalendarDays}
                    hint={
                        stats.refunded > 0
                            ? `${formatCurrency(stats.refunded)} refunded`
                            : "No refunds so far"
                    }
                />
            </div>

            <Panel>
                <PanelHeader
                    title="My Payments"
                    description="Every successful payment you made — order and transaction IDs included."
                />
                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search product, order or transaction…"
                    />
                    <SelectFilter
                        label="Filter by payment status"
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
                    emptyTitle="No payments found"
                    emptyDescription={
                        mine.length === 0
                            ? "Payments appear here after you complete a Stripe checkout from a product page."
                            : "No payments match the current filters."
                    }
                />
                {mine.length === 0 ? null : visible.length === 0 ? (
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

            <Modal
                open={inspecting !== null}
                onClose={() => setInspecting(null)}
                title="Payment details"
                description={
                    inspecting ? `${inspecting.productTitle} — ${inspecting.orderId}` : undefined
                }
                size="md"
                footer={
                    <Btn variant="secondary" onClick={() => setInspecting(null)}>
                        Close
                    </Btn>
                }
            >
                {inspecting ? (
                    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <Detail label="Product" className="col-span-2 sm:col-span-3">
                            {inspecting.productTitle}
                        </Detail>
                        <Detail label="Order ID">{inspecting.orderId}</Detail>
                        <Detail label="Amount">{formatCurrency(inspecting.amount)}</Detail>
                        <Detail label="Status">
                            <StatusBadge status={inspecting.status} />
                        </Detail>
                        <Detail label="Transaction ID" className="col-span-2 sm:col-span-3">
                            <span className="break-all font-mono text-xs">
                                {inspecting.transactionId}
                            </span>
                        </Detail>
                        <Detail label="Payment method">{inspecting.method}</Detail>
                        <Detail label="Paid on">{formatDate(inspecting.date)}</Detail>
                        <Detail label="Currency">{inspecting.currency.toUpperCase()}</Detail>
                        <Detail label="Seller" className="col-span-2 sm:col-span-3">
                            {inspecting.seller}
                        </Detail>
                        <Detail label="Buyer" className="col-span-2 sm:col-span-3">
                            {inspecting.buyer}
                        </Detail>
                    </dl>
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
    children: ReactNode;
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
