"use client";

import { useMemo } from "react";
import Link from "next/link";

import {
    Activity,
    Boxes,
    Package,
    Store,
    UserPlus,
    Users,
} from "lucide-react";

import { formatCurrency, formatNumber, relativeTime } from "@/src/lib/format";
import { productDisplayStatus, type MetricPoint, type Product } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { BarChart, DonutChart, LineChart } from "@/src/components/dashboard/charts";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { Btn } from "@/src/components/dashboard/controls";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { activityToneClass } from "@/src/components/dashboard/admin/activity";

/* ------------------------------------------------------- derived series */

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Last `count` month buckets ending with the current month. */
function lastMonths(count: number): { key: string; label: string }[] {
    const now = new Date();
    const months: { key: string; label: string }[] = [];
    for (let offset = count - 1; offset >= 0; offset -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
        months.push({
            key: `${date.getFullYear()}-${date.getMonth()}`,
            label: MONTH_LABELS[date.getMonth()],
        });
    }
    return months;
}

function monthKey(iso: string): string {
    const date = new Date(iso);
    return `${date.getFullYear()}-${date.getMonth()}`;
}

/** Buckets a list of timestamps into one point per month (missing months = 0). */
function byMonth(items: { createdAt: string }[], count = 12): MetricPoint[] {
    const months = lastMonths(count);
    const counts = new Map<string, number>(months.map((month) => [month.key, 0]));
    items.forEach((item) => {
        const key = monthKey(item.createdAt);
        if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return months.map((month) => ({ label: month.label, value: counts.get(month.key) ?? 0 }));
}

/** Share (0-100) of listings per category, largest first. */
function categorySplit(products: Product[]) {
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
}

export function AdminOverview() {
    const { users, sellers, products, activity, productsLoading, usersLoading } = useDashboard();

    const stats = useMemo(() => {
        const listings = products.length;
        const stockValue = products.reduce((sum, product) => sum + product.price * product.quantity, 0);
        const suspended = users.filter((account) => account.status === "suspended").length;

        return {
            accounts: users.length,
            sellers: sellers.length,
            listings,
            stockValue,
            suspended,
            lowStock: products.filter((product) => product.quantity > 0 && product.quantity <= 5).length,
        };
    }, [users, sellers, products]);

    const accountGrowth = useMemo(() => byMonth(users), [users]);
    const listingGrowth = useMemo(() => byMonth(products), [products]);
    const categoryMix = useMemo(() => categorySplit(products), [products]);
    const roleMix = useMemo(() => {
        const palette: Record<string, string> = {
            user: "#7c3aed",
            seller: "#a855f7",
            admin: "#6366f1",
        };
        const labels: Record<string, string> = { user: "Buyers", seller: "Sellers", admin: "Admins" };
        const total = users.length || 1;
        return (["user", "seller", "admin"] as const)
            .map((role) => ({
                name: labels[role],
                value: Math.round((users.filter((account) => account.role === role).length / total) * 100),
                color: palette[role],
            }))
            .filter((segment) => segment.value > 0);
    }, [users]);

    const topProducts = useMemo(
        () =>
            [...products]
                .sort((a, b) => b.quantity - a.quantity || b.createdAt.localeCompare(a.createdAt))
                .slice(0, 5),
        [products],
    );

    const empty = !productsLoading && !usersLoading && users.length === 0 && products.length === 0;

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Registered accounts"
                    value={formatNumber(stats.accounts)}
                    icon={Users}
                    hint={`${formatNumber(stats.sellers)} sellers on board`}
                />
                <StatCard
                    label="Active listings"
                    value={formatNumber(stats.listings)}
                    icon={Package}
                    tone="indigo"
                    hint={`${formatNumber(stats.lowStock)} running low on stock`}
                />
                <StatCard
                    label="Inventory value"
                    value={formatCurrency(stats.stockValue)}
                    icon={Boxes}
                    tone="emerald"
                    hint="Price × stock across all listings"
                />
                <StatCard
                    label="Suspended accounts"
                    value={formatNumber(stats.suspended)}
                    icon={Activity}
                    tone={stats.suspended > 0 ? "rose" : "amber"}
                    hint="Blocked from dashboards & APIs"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Account growth"
                        description="New registrations per month, straight from the database"
                        actions={
                            <Link href="/dashboard/admin/users">
                                <Btn variant="secondary">Manage users</Btn>
                            </Link>
                        }
                    />
                    <PanelBody>
                        <BarChart data={accountGrowth} />
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Listings by category" description="Share of live listings" />
                    <PanelBody>
                        {categoryMix.length > 0 ? (
                            <DonutChart
                                segments={categoryMix}
                                centerLabel="of listings"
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

            <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                <Panel>
                    <PanelHeader title="New listings" description="Products published per month" />
                    <PanelBody>
                        <LineChart data={listingGrowth} color="#4f46e5" />
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Accounts by role" description="Buyers, sellers and admins" />
                    <PanelBody>
                        {roleMix.length > 0 ? (
                            <DonutChart
                                segments={roleMix}
                                centerLabel="accounts"
                                centerValue={formatNumber(stats.accounts)}
                            />
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-500">No accounts yet.</p>
                        )}
                    </PanelBody>
                </Panel>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Top products"
                        description="Biggest listings across every seller"
                    />
                    {topProducts.length === 0 ? (
                        <p className="px-5 py-8 text-center text-sm text-gray-500">
                            No listings published yet.
                        </p>
                    ) : (
                        <ul className="divide-y divide-purple-50">
                            {topProducts.map((product, index) => (
                                <li
                                    key={product.id}
                                    className="flex items-center gap-3 px-4 py-3 sm:px-5"
                                >
                                    <span className="w-5 shrink-0 text-xs font-bold text-gray-400">
                                        #{index + 1}
                                    </span>
                                    <ProductThumb
                                        src={product.image}
                                        alt={product.title}
                                        className="size-9"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium text-gray-900">
                                            {product.title}
                                        </span>
                                        <span className="block truncate text-xs text-gray-500">
                                            {product.seller} · {formatCurrency(product.price)}
                                        </span>
                                    </span>
                                    <span className="w-24 shrink-0 text-right text-xs text-gray-500">
                                        <span className="block font-semibold text-gray-900">
                                            {formatNumber(product.quantity)}
                                        </span>
                                        in stock
                                    </span>
                                    <span className="hidden shrink-0 sm:block">
                                        <StatusBadge status={productDisplayStatus(product)} />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel>
                    <PanelHeader
                        title="Recent activity"
                        description="Accounts and listings, newest first"
                        actions={
                            <Link href="/dashboard/admin/activities">
                                <Btn variant="ghost">View all</Btn>
                            </Link>
                        }
                    />
                    {activity.length === 0 ? (
                        <p className="px-5 py-8 text-center text-sm text-gray-500">
                            Nothing has happened yet.
                        </p>
                    ) : (
                        <ul className="divide-y divide-purple-50">
                            {activity.slice(0, 6).map((entry) => (
                                <li key={entry.id} className="flex gap-3 px-4 py-3 sm:px-5">
                                    <span
                                        className={`mt-1 size-2.5 shrink-0 rounded-full ${activityToneClass[entry.tone]}`}
                                        aria-hidden
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm leading-snug text-gray-700">
                                            {entry.message}
                                        </span>
                                        <span className="block text-xs text-gray-400">
                                            {entry.actor} · {relativeTime(entry.time)}
                                        </span>
                                    </span>
                                    <Badge tone="slate">{entry.type}</Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Panel>
                    <PanelHeader title="Quick actions" />
                    <PanelBody className="grid gap-2">
                        <Link href="/dashboard/admin/users">
                            <Btn variant="secondary" className="w-full justify-start">
                                <Users size={15} /> Manage users
                            </Btn>
                        </Link>
                        <Link href="/dashboard/admin/sellers">
                            <Btn variant="secondary" className="w-full justify-start">
                                <Store size={15} /> Manage sellers
                            </Btn>
                        </Link>
                        <Link href="/dashboard/admin/products">
                            <Btn variant="secondary" className="w-full justify-start">
                                <Package size={15} /> Moderate listings
                            </Btn>
                        </Link>
                        <Link href="/dashboard/admin/orders">
                            <Btn variant="secondary" className="w-full justify-start">
                                <UserPlus size={15} /> Manage orders
                            </Btn>
                        </Link>
                    </PanelBody>
                </Panel>

                <Panel className="sm:col-span-2 xl:col-span-3">
                    <PanelHeader
                        title="Platform snapshot"
                        description="Everything below is computed from live API data"
                    />
                    <PanelBody className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <MiniMetric
                            icon={Users}
                            label="Total accounts"
                            value={formatNumber(stats.accounts)}
                        />
                        <MiniMetric
                            icon={Store}
                            label="Sellers"
                            value={formatNumber(stats.sellers)}
                        />
                        <MiniMetric
                            icon={Package}
                            label="Live listings"
                            value={formatNumber(stats.listings)}
                        />
                        <MiniMetric
                            icon={Boxes}
                            label="Units in stock"
                            value={formatNumber(
                                products.reduce((sum, product) => sum + product.quantity, 0),
                            )}
                        />
                    </PanelBody>
                </Panel>
            </div>

            {empty ? (
                <Panel>
                    <p className="px-5 py-8 text-center text-sm text-gray-500">
                        No accounts or listings yet — the dashboard fills up as soon as people sign
                        in and publish products.
                    </p>
                </Panel>
            ) : null}
        </div>
    );
}

function MiniMetric({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof Users;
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
