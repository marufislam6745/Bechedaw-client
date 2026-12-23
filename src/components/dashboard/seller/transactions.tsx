"use client";

import { useMemo, useState } from "react";

import {
    Banknote,
    CreditCard,
    Receipt,
    RefreshCcw,
    SearchX,
    TrendingUp,
} from "lucide-react";

import { formatCurrency, formatDate } from "@/src/lib/format";
import type { PaymentStatus, Transaction, TransactionType } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { BarChart } from "@/src/components/dashboard/charts";

type TypeFilter = "all" | TransactionType;
type StatusFilter = "all" | PaymentStatus;

const typeOptions: { value: TypeFilter; label: string }[] = [
    { value: "all", label: "All types" },
    { value: "payment", label: "Payments" },
    { value: "refund", label: "Refunds" },
    { value: "payout", label: "Payouts" },
    { value: "commission", label: "Commission" },
];

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "completed", label: "Completed" },
    { value: "pending", label: "Pending" },
    { value: "failed", label: "Failed" },
    { value: "refunded", label: "Refunded" },
];

const typeTone: Record<TransactionType, "purple" | "rose" | "indigo" | "amber"> = {
    payment: "purple",
    refund: "rose",
    payout: "indigo",
    commission: "amber",
};

export function SellerTransactions() {
    const { transactions, user, setTransactionStatus, pushToast } = useDashboard();

    const mine = useMemo(
        () =>
            transactions.filter(
                (entry) => entry.seller === user.name || entry.type === "commission",
            ),
        [transactions, user.name],
    );

    const [query, setQuery] = useState("");
    const [type, setType] = useState<TypeFilter>("all");
    const [status, setStatus] = useState<StatusFilter>("all");

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return mine.filter((transaction) => {
            const matchesType = type === "all" || transaction.type === type;
            const matchesStatus = status === "all" || transaction.status === status;
            const matchesQuery =
                !needle ||
                transaction.id.toLowerCase().includes(needle) ||
                transaction.orderId.toLowerCase().includes(needle) ||
                transaction.customer.toLowerCase().includes(needle);
            return matchesType && matchesStatus && matchesQuery;
        });
    }, [mine, query, type, status]);

    const stats = useMemo(() => {
        const sum = (predicate: (entry: Transaction) => boolean) =>
            mine.filter(predicate).reduce((total, entry) => total + Math.abs(entry.amount), 0);

        return {
            received: sum((entry) => entry.type === "payment" && entry.status === "completed"),
            pending: sum((entry) => entry.status === "pending"),
            refunds: sum((entry) => entry.type === "refund"),
            fees: sum((entry) => entry.type === "commission"),
            payouts: sum((entry) => entry.type === "payout" && entry.status === "completed"),
            failed: mine.filter((entry) => entry.status === "failed").length,
        };
    }, [mine]);

    const chartData = useMemo(
        () =>
            (["payment", "refund", "payout", "commission"] as TransactionType[]).map(
                (entryType) => ({
                    label: entryType.charAt(0).toUpperCase() + entryType.slice(1),
                    value: Math.abs(
                        mine
                            .filter((entry) => entry.type === entryType)
                            .reduce((total, entry) => total + entry.amount, 0),
                    ),
                }),
            ),
        [mine],
    );

    const columns: Column<Transaction>[] = [
        {
            key: "id",
            header: "Transaction",
            render: (transaction) => (
                <span className="min-w-0">
                    <span className="block font-semibold text-gray-900">{transaction.id}</span>
                    <span className="block text-xs text-gray-500">{transaction.orderId}</span>
                </span>
            ),
        },
        {
            key: "type",
            header: "Type",
            render: (transaction) => (
                <Badge tone={typeTone[transaction.type]}>
                    {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                </Badge>
            ),
        },
        {
            key: "customer",
            header: "Customer",
            hideOnMobile: true,
            render: (transaction) => (
                <span className="block text-xs">
                    <span className="block text-gray-700">{transaction.customer}</span>
                    <span className="block text-gray-400">{transaction.method}</span>
                </span>
            ),
        },
        {
            key: "date",
            header: "Date",
            hideOnMobile: true,
            render: (transaction) => (
                <span className="text-gray-500">{formatDate(transaction.date)}</span>
            ),
        },
        {
            key: "amount",
            header: "Amount",
            align: "right",
            render: (transaction) => (
                <span
                    className={
                        transaction.amount < 0
                            ? "font-semibold text-rose-600"
                            : "font-semibold text-gray-900"
                    }
                >
                    {transaction.amount < 0 ? "-" : ""}
                    {formatCurrency(Math.abs(transaction.amount))}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (transaction) => <StatusBadge status={transaction.status} />,
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (transaction) =>
                transaction.status === "pending" ? (
                    <Btn
                        variant="success"
                        className="h-8 px-2 text-xs"
                        onClick={() => {
                            setTransactionStatus(transaction.id, "completed");
                            pushToast(`${transaction.id} settled to your account`, "success");
                        }}
                    >
                        Withdraw
                    </Btn>
                ) : (
                    <span className="text-xs text-gray-400">—</span>
                ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Payments received"
                    value={formatCurrency(stats.received)}
                    icon={TrendingUp}
                    hint="Completed customer payments"
                />
                <StatCard
                    label="Pending balance"
                    value={formatCurrency(stats.pending)}
                    icon={CreditCard}
                    tone="amber"
                    hint="Available to withdraw"
                />
                <StatCard
                    label="Refunds issued"
                    value={formatCurrency(stats.refunds)}
                    icon={RefreshCcw}
                    tone="rose"
                    hint={`${stats.failed} failed payments`}
                />
                <StatCard
                    label="Paid out"
                    value={formatCurrency(stats.payouts)}
                    icon={Banknote}
                    tone="indigo"
                    hint={`${formatCurrency(stats.fees)} in fees`}
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="My transactions"
                        description="Payments received, refunds, payouts and platform fees."
                    />
                    <Toolbar>
                        <SearchInput
                            value={query}
                            onChange={setQuery}
                            placeholder="Search ID, order or customer…"
                        />
                        <SelectFilter
                            label="Filter by type"
                            value={type}
                            onChange={setType}
                            options={typeOptions}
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
                        getRowKey={(transaction) => transaction.id}
                        emptyTitle="No transactions found"
                        emptyDescription={
                            mine.length === 0
                                ? "Transactions appear here as buyers pay for your products."
                                : "No transactions match the current filters."
                        }
                    />
                </Panel>

                <div className="space-y-5">
                    <Panel>
                        <PanelHeader
                            title="Volume by type"
                            description="Absolute value moved per transaction type."
                        />
                        <PanelBody>
                            <BarChart data={chartData} height={140} />
                        </PanelBody>
                    </Panel>

                    <Panel>
                        <PanelHeader title="Balance summary" />
                        <ul className="divide-y divide-purple-50">
                            <SummaryRow
                                icon={Receipt}
                                label="Gross received"
                                value={formatCurrency(stats.received)}
                            />
                            <SummaryRow
                                icon={RefreshCcw}
                                label="Refunded"
                                value={formatCurrency(stats.refunds)}
                            />
                            <SummaryRow
                                icon={CreditCard}
                                label="Platform fees"
                                value={formatCurrency(stats.fees)}
                            />
                            <SummaryRow
                                icon={Banknote}
                                label="Net settled"
                                value={formatCurrency(Math.max(stats.received - stats.fees - stats.refunds, 0))}
                                highlight
                            />
                        </ul>
                    </Panel>
                </div>
            </div>

            {visible.length === 0 ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="No transactions found"
                        description="Adjust the search box or the filters above."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setType("all");
                                    setStatus("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}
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
