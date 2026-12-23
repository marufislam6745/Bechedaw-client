"use client";

import { useMemo, useState } from "react";

import {
    Boxes,
    Package,
    Store,
    TrendingUp,
    UserPlus,
    Users,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/src/lib/format";
import type { MetricPoint } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { BarChart, DonutChart, LineChart } from "@/src/components/dashboard/charts";
import { SegmentedControl } from "@/src/components/dashboard/controls";

type Period = "7d" | "30d" | "12m";

const periodOptions: { value: Period; label: string }[] = [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "12m", label: "12 months" },
];

const PERIOD_DAYS: Record<Period, number> = { "7d": 7, "30d": 30, "12m": 365 };
const DAY_MS = 24 * 60 * 60 * 1000;

/** Snapshot of "now" taken once at module load so renders stay pure. */
const NOW = Date.now();

const MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Cutoff timestamp (inclusive) for the selected period. */
function cutoff(period: Period): number {
    return NOW - PERIOD_DAYS[period] * DAY_MS;
}

function within(iso: string, from: number): boolean {
    const time = +new Date(iso);
    return Number.isNaN(time) ? false : time >= from;
}

/** Buckets `createdAt` timestamps into one metric point per day or per month. */
function bucketize(items: { createdAt: string }[], period: Period): MetricPoint[] {
    const from = cutoff(period);
    const now = new Date();

    if (period === "12m") {
        const months: { key: string; label: string }[] = [];
        for (let offset = 11; offset >= 0; offset -= 1) {
            const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
            months.push({
                key: `${date.getFullYear()}-${date.getMonth()}`,
                label: MONTH_LABELS[date.getMonth()],
            });
        }
        const counts = new Map<string, number>(months.map((month) => [month.key, 0]));
        items.forEach((item) => {
            const date = new Date(item.createdAt);
            const key = `${date.getFullYear()}-${date.getMonth()}`;
            if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
        });
        return months.map((month) => ({ label: month.label, value: counts.get(month.key) ?? 0 }));
    }

    const days = period === "7d" ? 7 : 30;
    const points: MetricPoint[] = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
        const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        const value = items.filter((item) => {
            const created = new Date(item.createdAt);
            const itemKey = `${created.getFullYear()}-${created.getMonth()}-${created.getDate()}`;
            return itemKey === key && within(item.createdAt, from);
        }).length;
        points.push({
            label: period === "7d" ? date.toLocaleDateString("en-US", { weekday: "short" }) : `${date.getDate()}`,
            value,
        });
    }
    return points;
}

export function AnalyticsPanel() {
    const [period, setPeriod] = useState<Period>("12m");

    const { users, sellers, products, usersLoading, productsLoading } = useDashboard();

    const from = cutoff(period);

    const periodUsers = useMemo(
        () => users.filter((account) => within(account.createdAt, from)),
        [users, from],
    );
    const periodProducts = useMemo(
        () => products.filter((product) => within(product.createdAt, from)),
        [products, from],
    );

    const accountSeries = useMemo(() => bucketize(users, period), [users, period]);
    const listingSeries = useMemo(() => bucketize(products, period), [products, period]);

    const previousFrom = from - PERIOD_DAYS[period] * DAY_MS;

    const previousUsers = useMemo(
        () =>
            users.filter(
                (account) => within(account.createdAt, previousFrom) && !within(account.createdAt, from),
            ),
        [users, from, previousFrom],
    );
    const previousProducts = useMemo(
        () =>
            products.filter(
                (product) =>
                    within(product.createdAt, previousFrom) && !within(product.createdAt, from),
            ),
        [products, from, previousFrom],
    );

    const kpis = useMemo(() => {
        const change = (current: number, previous: number) =>
            previous === 0 ? (current > 0 ? 100 : 0) : ((current - previous) / previous) * 100;

        const stockUnits = products.reduce((sum, product) => sum + product.quantity, 0);

        return {
            accounts: periodUsers.length,
            accountsDelta: change(periodUsers.length, previousUsers.length),
            listings: periodProducts.length,
            listingsDelta: change(periodProducts.length, previousProducts.length),
            suspended: users.filter((account) => account.status === "suspended").length,
            stockUnits,
            stockValue: products.reduce((sum, product) => sum + product.price * product.quantity, 0),
            sellersDelta: change(
                periodUsers.filter((account) => account.role === "seller").length,
                previousUsers.filter((account) => account.role === "seller").length,
            ),
        };
    }, [periodUsers, periodProducts, previousUsers, previousProducts, users, products]);

    const categoryMix = useMemo(() => {
        const counts = new Map<string, number>();
        products.forEach((product) => {
            counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
        });
        const palette = ["#7c3aed", "#a855f7", "#6366f1", "#c084fc", "#ec4899", "#8b5cf6", "#f59e0b"];
        const total = products.length || 1;
        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, palette.length)
            .map(([name, value], index) => ({
                name,
                value: Math.round((value / total) * 100),
                color: palette[index % palette.length],
            }));
    }, [products]);

    const topSellers = useMemo(
        () =>
            [...sellers]
                .sort((a, b) => b.products - a.products || a.name.localeCompare(b.name))
                .slice(0, 5),
        [sellers],
    );

    const loading = usersLoading || productsLoading;
    const periodLabel = period === "7d" ? "last 7 days" : period === "30d" ? "last 30 days" : "last 12 months";

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
                        Platform analytics
                    </h2>
                    <p className="text-xs text-gray-500 sm:text-sm">
                        Real accounts and listings from the API for the {periodLabel}.
                    </p>
                </div>
                <SegmentedControl
                    value={period}
                    onChange={setPeriod}
                    options={periodOptions}
                    ariaLabel="Analytics period"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="New accounts"
                    value={formatNumber(kpis.accounts)}
                    icon={UserPlus}
                    delta={kpis.accountsDelta}
                    hint={`vs previous ${period === "12m" ? "12 months" : period === "30d" ? "30 days" : "7 days"}`}
                />
                <StatCard
                    label="New listings"
                    value={formatNumber(kpis.listings)}
                    icon={Package}
                    delta={kpis.listingsDelta}
                    tone="indigo"
                    hint="Published in this period"
                />
                <StatCard
                    label="New sellers"
                    value={formatNumber(
                        periodUsers.filter((account) => account.role === "seller").length,
                    )}
                    icon={Store}
                    delta={kpis.sellersDelta}
                    tone="purple"
                    hint={`${formatNumber(sellers.length)} sellers in total`}
                />
                <StatCard
                    label="Suspended"
                    value={formatNumber(kpis.suspended)}
                    icon={Users}
                    tone="rose"
                    hint="Accounts currently blocked"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Account growth"
                        description={`Registrations over the ${periodLabel}`}
                    />
                    <PanelBody>
                        {loading ? (
                            <div className="h-[160px] animate-pulse rounded-lg bg-purple-50" />
                        ) : (
                            <BarChart data={accountSeries} height={160} />
                        )}
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Listing mix" description="Share by product category" />
                    <PanelBody>
                        {categoryMix.length > 0 ? (
                            <DonutChart
                                segments={categoryMix}
                                size={140}
                                centerLabel="top category"
                                centerValue={`${categoryMix[0]?.value}%`}
                            />
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-500">
                                No listings yet.
                            </p>
                        )}
                    </PanelBody>
                </Panel>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <Panel>
                    <PanelHeader
                        title="New listings trend"
                        description="Products published over time"
                    />
                    <PanelBody>
                        {loading ? (
                            <div className="h-[190px] animate-pulse rounded-lg bg-purple-50" />
                        ) : (
                            <LineChart data={listingSeries} color="#4f46e5" height={190} />
                        )}
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Inventory" description="Live stock across every seller" />
                    <PanelBody className="grid gap-4 sm:grid-cols-2">
                        <MiniStat
                            icon={Boxes}
                            label="Units in stock"
                            value={formatNumber(kpis.stockUnits)}
                        />
                        <MiniStat
                            icon={TrendingUp}
                            label="Inventory value"
                            value={formatCurrency(kpis.stockValue)}
                        />
                        <MiniStat
                            icon={Package}
                            label="Live listings"
                            value={formatNumber(products.length)}
                        />
                        <MiniStat
                            icon={Users}
                            label="Total accounts"
                            value={formatNumber(users.length)}
                        />
                    </PanelBody>
                </Panel>
            </div>

            <Panel>
                <PanelHeader
                    title="Top sellers"
                    description="Ranked by live listing count"
                />
                {topSellers.length === 0 ? (
                    <p className="px-5 py-8 text-center text-sm text-gray-500">
                        No sellers on the platform yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-purple-50 bg-purple-50/40">
                                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                                        Seller
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase">
                                        Listings
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="hidden px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase sm:table-cell">
                                        Joined
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-purple-50">
                                {topSellers.map((seller) => (
                                    <tr key={seller.id} className="hover:bg-purple-50/40">
                                        <td className="px-4 py-2.5">
                                            <span className="block font-medium text-gray-800">
                                                {seller.name}
                                            </span>
                                            <span className="block text-xs text-gray-500">
                                                {seller.email}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-semibold text-gray-900">
                                            {formatNumber(seller.products)}
                                        </td>
                                        <td className="px-4 py-2.5 text-right text-gray-600 capitalize">
                                            {seller.status}
                                        </td>
                                        <td className="hidden px-4 py-2.5 text-right text-gray-500 sm:table-cell">
                                            {new Date(seller.createdAt).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Panel>
        </div>
    );
}

function MiniStat({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Boxes;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-xl bg-purple-50/70 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-purple-600">
                <Icon size={14} aria-hidden /> {label}
            </div>
            <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
        </div>
    );
}
