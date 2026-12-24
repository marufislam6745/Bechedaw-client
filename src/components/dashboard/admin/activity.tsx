"use client";

import { useMemo, useState } from "react";

import {
    Activity as ActivityIcon,
    CreditCard,
    Cpu,
    MessageSquare,
    Package,
    SearchX,
    Store,
    Users,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { cn } from "cn";
import { relativeTime } from "@/src/lib/format";
import type { Activity, ActivityType } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { Toolbar } from "@/src/components/dashboard/table";
import { Badge } from "@/src/components/dashboard/badge";

/** Colour tokens for the activity tones, shared with the overview widget. */
export const activityToneClass: Record<Activity["tone"], string> = {
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-rose-500",
    info: "bg-purple-500",
};

const typeIcon: Record<ActivityType, LucideIcon> = {
    user: Users,
    seller: Store,
    product: Package,
    order: ActivityIcon,
    payment: CreditCard,
    review: MessageSquare,
    system: Cpu,
};

type TypeFilter = "all" | ActivityType;

const typeOptions: { value: TypeFilter; label: string }[] = [
    { value: "all", label: "All events" },
    { value: "user", label: "Users" },
    { value: "seller", label: "Sellers" },
    { value: "product", label: "Products" },
    { value: "review", label: "Reviews" },
];

export function ActivityFeed() {
    const { activity } = useDashboard();
    const [query, setQuery] = useState("");
    const [type, setType] = useState<TypeFilter>("all");

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return activity.filter((entry) => {
            const matchesType = type === "all" || entry.type === type;
            const matchesQuery =
                !needle ||
                entry.message.toLowerCase().includes(needle) ||
                entry.actor.toLowerCase().includes(needle);
            return matchesType && matchesQuery;
        });
    }, [activity, query, type]);

    const byType = useMemo(() => {
        const counts = new Map<ActivityType, number>();
        activity.forEach((entry) => counts.set(entry.type, (counts.get(entry.type) ?? 0) + 1));
        return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    }, [activity]);

    const critical = activity.filter((entry) => entry.tone === "danger").length;
    const warnings = activity.filter((entry) => entry.tone === "warning").length;
    const flagged = useMemo(
        () => activity.filter((entry) => entry.tone === "danger" || entry.tone === "warning"),
        [activity],
    );

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total events" value={String(activity.length)} icon={ActivityIcon} />
                <StatCard
                    label="Requires attention"
                    value={String(critical)}
                    icon={SearchX}
                    tone="rose"
                    hint="Flagged or risky events"
                />
                <StatCard
                    label="Warnings"
                    value={String(warnings)}
                    icon={Store}
                    tone="amber"
                    hint="Pending / suspended items"
                />
                <StatCard
                    label="Event types"
                    value={String(byType.length)}
                    icon={Package}
                    tone="indigo"
                    hint="Tracked categories"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Platform activity"
                    description="A live feed of everything happening across Bechedaw.com."
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search activity or actor…"
                    />
                    <SelectFilter
                        label="Filter by event type"
                        value={type}
                        onChange={setType}
                        options={typeOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                {visible.length === 0 ? (
                    <EmptyState
                        icon={SearchX}
                        title="No activity matches"
                        description="Adjust the search or event type filter."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setType("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                ) : (
                    <ol className="relative px-4 py-2 sm:px-5">
                        <span
                            className="absolute top-4 bottom-4 left-8 w-px bg-purple-100 sm:left-9"
                            aria-hidden
                        />
                        {visible.map((entry) => {
                            const Icon = typeIcon[entry.type];
                            return (
                                <li key={entry.id} className="relative flex gap-3 py-3">
                                    <span
                                        className={cn(
                                            "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-white ring-4 ring-white",
                                            activityToneClass[entry.tone],
                                        )}
                                    >
                                        <Icon size={15} aria-hidden />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-medium text-gray-800">
                                                {entry.message}
                                            </p>
                                            <Badge tone="slate">{entry.type}</Badge>
                                        </div>
                                        <p className="mt-0.5 text-xs text-gray-400">
                                            {entry.actor} · {relativeTime(entry.time)}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </Panel>

            <div className="grid gap-5 lg:grid-cols-2">
                <Panel>
                    <PanelHeader title="Events by type" description="Distribution across categories" />
                    <ul className="space-y-3 px-4 py-4 sm:px-5">
                        {byType.map(([entryType, count]) => {
                            const Icon = typeIcon[entryType];
                            const percent = activity.length
                                ? (count / activity.length) * 100
                                : 0;
                            return (
                                <li key={entryType} className="flex items-center gap-3">
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                                        <Icon size={15} aria-hidden />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between text-sm">
                                            <span className="capitalize text-gray-700">
                                                {entryType}
                                            </span>
                                            <span className="font-semibold text-gray-900">
                                                {count}
                                            </span>
                                        </span>
                                        <span className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-purple-50">
                                            <span
                                                className="block h-full rounded-full bg-purple-600"
                                                style={{ width: `${percent}%` }}
                                            />
                                        </span>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </Panel>

                <Panel>
                    <PanelHeader title="Moderation queue" description="Events flagged by the platform" />
                    {flagged.length === 0 ? (
                        <EmptyState
                            icon={SearchX}
                            title="Nothing flagged"
                            description="No suspended accounts or risky events right now."
                        />
                    ) : (
                        <ul className="divide-y divide-purple-50">
                            {flagged.map((entry) => (
                                <li key={entry.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                                    <span
                                        className={cn(
                                            "mt-1.5 size-2.5 shrink-0 rounded-full",
                                            activityToneClass[entry.tone],
                                        )}
                                        aria-hidden
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm text-gray-700">
                                            {entry.message}
                                        </span>
                                        <span className="block text-xs text-gray-400">
                                            {entry.actor} · {relativeTime(entry.time)}
                                        </span>
                                    </span>
                                    <Badge tone={entry.tone === "danger" ? "rose" : "amber"}>
                                        {entry.tone === "danger" ? "Urgent" : "Review"}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}
