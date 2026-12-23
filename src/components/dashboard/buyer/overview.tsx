"use client";

import { useMemo } from "react";
import Link from "next/link";

import {
    Heart,
    PackageSearch,
    ShoppingBag,
    Star,
    Truck,
} from "lucide-react";

import { formatCurrency, formatNumber } from "@/src/lib/format";
import { useDashboard } from "@/src/components/dashboard/store";
import { Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { BarChart, DonutChart } from "@/src/components/dashboard/charts";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { Btn } from "@/src/components/dashboard/controls";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { activityToneClass } from "@/src/components/dashboard/admin/activity";

export function UserOverview() {
    const { orders, products, wishlist, reviews, activity, user } = useDashboard();

    const myOrders = useMemo(
        () =>
            orders.filter(
                (order) => order.buyerId === user.id || order.buyer === user.name,
            ),
        [orders, user],
    );

    const myReviews = useMemo(
        () => reviews.filter((review) => review.authorId === user.id),
        [reviews, user.id],
    );

    const savedProducts = useMemo(
        () => products.filter((product) => wishlist.includes(product.id)),
        [products, wishlist],
    );

    const stats = useMemo(() => {
        const active = myOrders.filter(
            (order) => !["delivered", "cancelled"].includes(order.status),
        );
        const spent = myOrders
            .filter((order) => order.status !== "cancelled")
            .reduce((sum, order) => sum + order.total, 0);

        return {
            total: myOrders.length,
            active: active.length,
            delivered: myOrders.filter((order) => order.status === "delivered").length,
            spent,
            saved: savedProducts.length,
            reviews: myReviews.length,
        };
    }, [myOrders, savedProducts, myReviews]);

    const statusMix = useMemo(() => {
        const colors: Record<string, string> = {
            pending: "#f59e0b",
            processing: "#6366f1",
            shipped: "#38bdf8",
            delivered: "#10b981",
            cancelled: "#f43f5e",
        };
        const counts = new Map<string, number>();
        myOrders.forEach((order) =>
            counts.set(order.status, (counts.get(order.status) ?? 0) + 1),
        );

        return [...counts.entries()].map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value,
            color: colors[name] ?? "#7c3aed",
        }));
    }, [myOrders]);

    const monthlySpend = useMemo(() => {
        const buckets = new Map<number, number>();
        myOrders
            .filter((order) => order.status !== "cancelled")
            .forEach((order) => {
                const date = new Date(order.date);
                if (Number.isNaN(date.getTime())) return;
                buckets.set(date.getMonth(), (buckets.get(date.getMonth()) ?? 0) + order.total);
            });

        const months = [...buckets.keys()].sort((a, b) => a - b);
        const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const source = months.length
            ? months
            : [0, 1, 2, 3, 4, 5].map((offset) => (new Date().getMonth() - 5 + offset + 12) % 12);

        return source.map((month) => ({
            label: labels[month],
            value: buckets.get(month) ?? 0,
        }));
    }, [myOrders]);

    const recent = useMemo(
        () => [...myOrders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
        [myOrders],
    );

    const recommendations = useMemo(
        () =>
            [...products]
                .filter((product) => !wishlist.includes(product.id))
                .sort((a, b) => b.quantity - a.quantity || b.createdAt.localeCompare(a.createdAt))
                .slice(0, 4),
        [products, wishlist],
    );

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total orders"
                    value={formatNumber(stats.total)}
                    icon={ShoppingBag}
                    hint={`${stats.active} currently active`}
                />
                <StatCard
                    label="Total spent"
                    value={formatCurrency(stats.spent)}
                    icon={Truck}
                    tone="emerald"
                    hint={`${stats.delivered} delivered`}
                />
                <StatCard
                    label="Wishlist"
                    value={formatNumber(stats.saved)}
                    icon={Heart}
                    tone="rose"
                    hint="Products saved for later"
                />
                <StatCard
                    label="Reviews written"
                    value={formatNumber(stats.reviews)}
                    icon={Star}
                    tone="amber"
                    hint="Product and seller reviews"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Spending trend"
                        description="What you have spent per calendar month."
                        actions={
                            <Link href="/dashboard/user/browse">
                                <Btn variant="secondary">Start shopping</Btn>
                            </Link>
                        }
                    />
                    <PanelBody>
                        <BarChart
                            data={monthlySpend}
                            formatValue={(value) => formatCurrency(value)}
                            height={190}
                        />
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader title="Order status" description="Where your orders stand." />
                    <PanelBody>
                        {statusMix.length ? (
                            <DonutChart
                                segments={statusMix}
                                size={140}
                                centerLabel="orders"
                                centerValue={formatNumber(stats.total)}
                            />
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-500">
                                No orders yet.
                            </p>
                        )}
                    </PanelBody>
                </Panel>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Recent orders"
                        description="Your latest purchases."
                        actions={
                            <Link href="/dashboard/user/orders">
                                <Btn variant="ghost">View all</Btn>
                            </Link>
                        }
                    />
                    {recent.length ? (
                        <ul className="divide-y divide-purple-50">
                            {recent.map((order) => (
                                <li
                                    key={order.id}
                                    className="flex items-center gap-3 px-4 py-3 sm:px-5"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-lg">
                                        {order.emoji}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium text-gray-900">
                                            {order.productName}
                                        </span>
                                        <span className="block truncate text-xs text-gray-500">
                                            {order.id} · {formatCurrency(order.total)}
                                        </span>
                                    </span>
                                    <span className="shrink-0">
                                        <StatusBadge status={order.status} />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="px-5 py-8 text-center text-sm text-gray-500">
                            You have not placed any orders yet.
                        </p>
                    )}
                </Panel>

                <Panel>
                    <PanelHeader
                        title="Saved for later"
                        description="Your wishlist at a glance."
                        actions={
                            <Link href="/dashboard/user/wishlist">
                                <Btn variant="ghost">Open wishlist</Btn>
                            </Link>
                        }
                    />
                    {savedProducts.length ? (
                        <ul className="divide-y divide-purple-50">
                            {savedProducts.slice(0, 4).map((product) => (
                                <li
                                    key={product.id}
                                    className="flex items-center gap-3 px-4 py-3 sm:px-5"
                                >
                                    <ProductThumb src={product.image} alt={product.title} className="size-9" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-medium text-gray-900">
                                            {product.title}
                                        </span>
                                        <span className="block truncate text-xs text-gray-500">
                                            {formatCurrency(product.price)}
                                        </span>
                                    </span>
                                    <Badge tone="slate">
                                        {product.condition === "new" ? "New" : "Used"}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="px-5 py-8 text-center text-sm text-gray-500">
                            Nothing saved yet — tap the heart on any product.
                        </p>
                    )}
                </Panel>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <QuickStat
                    icon={ShoppingBag}
                    label="Browse products"
                    value={formatNumber(products.length)}
                    href="/dashboard/user/browse"
                />
                <QuickStat
                    icon={Heart}
                    label="Wishlist items"
                    value={formatNumber(stats.saved)}
                    href="/dashboard/user/wishlist"
                />
                <QuickStat
                    icon={PackageSearch}
                    label="Active orders"
                    value={formatNumber(stats.active)}
                    href="/dashboard/user/orders"
                />
                <QuickStat
                    icon={Star}
                    label="Reviews written"
                    value={formatNumber(stats.reviews)}
                    href="/dashboard/user/reviews"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
                <Panel>
                    <PanelHeader
                        title="Recommended for you"
                        description="Popular products you have not saved yet."
                        actions={
                            <Link href="/dashboard/user/browse">
                                <Btn variant="ghost">Browse all</Btn>
                            </Link>
                        }
                    />
                    <ul className="divide-y divide-purple-50">
                        {recommendations.map((product) => (
                            <li
                                key={product.id}
                                className="flex items-center gap-3 px-4 py-3 sm:px-5"
                            >
                                <ProductThumb src={product.image} alt={product.title} className="size-9" />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-gray-900">
                                        {product.title}
                                    </span>
                                    <span className="block truncate text-xs text-gray-500">
                                        {product.category} · {formatCurrency(product.price)}
                                    </span>
                                </span>
                                <Badge tone="amber">
                                    {product.quantity} in stock
                                </Badge>
                            </li>
                        ))}
                    </ul>
                </Panel>

                <Panel>
                    <PanelHeader
                        title="Account activity"
                        description="Recent events on your account."
                    />
                    <ul className="divide-y divide-purple-50">
                        {activity.slice(0, 6).map((entry) => (
                            <li key={entry.id} className="flex gap-3 px-4 py-3 sm:px-5">
                                <span
                                    className={`mt-1.5 size-2.5 shrink-0 rounded-full ${activityToneClass[entry.tone]}`}
                                    aria-hidden
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm leading-snug text-gray-700">
                                        {entry.message}
                                    </span>
                                   
                                </span>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </div>
    );
}

function QuickStat({
    icon: Icon,
    label,
    value,
    href,
}: {
    icon: typeof Truck;
    label: string;
    value: string;
    href: string;
}) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 rounded-2xl border border-purple-100 bg-white px-4 py-4 shadow-sm shadow-purple-100/40 transition hover:border-purple-300 hover:shadow-md"
        >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                <Icon size={18} aria-hidden />
            </span>
            <span className="min-w-0">
                <span className="block truncate text-xs text-gray-500">{label}</span>
                <span className="block truncate text-lg font-bold text-gray-900">{value}</span>
            </span>
        </Link>
    );
}
