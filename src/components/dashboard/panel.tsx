import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "cn";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

/** White surface used by every block inside the dashboards. */
export function Panel({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={cn(
                "rounded-2xl border border-purple-100 bg-white shadow-sm shadow-purple-100/40",
                className,
            )}
        >
            {children}
        </section>
    );
}

export function PanelHeader({
    title,
    description,
    actions,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <header
            className={cn(
                "flex flex-col gap-3 border-b border-purple-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5",
                className,
            )}
        >
            <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-gray-900 sm:text-base">
                    {title}
                </h2>
                {description ? (
                    <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{description}</p>
                ) : null}
            </div>
            {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
    );
}

export function PanelBody({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return <div className={cn("px-4 py-4 sm:px-5 sm:py-5", className)}>{children}</div>;
}

type StatCardProps = {
    label: string;
    value: string;
    icon: LucideIcon;
    /** Percentage change compared to the previous period. */
    delta?: number;
    hint?: string;
    tone?: "purple" | "indigo" | "emerald" | "amber" | "rose";
    className?: string;
};

const toneMap: Record<NonNullable<StatCardProps["tone"]>, string> = {
    purple: "bg-purple-50 text-purple-700 ring-purple-100",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
};

/** KPI tile used across all three dashboards. */
export function StatCard({
    label,
    value,
    icon: Icon,
    delta,
    hint,
    tone = "purple",
    className,
}: StatCardProps) {
    const positive = (delta ?? 0) >= 0;

    return (
        <div
            className={cn(
                "rounded-2xl border border-purple-100 bg-white p-4 shadow-sm shadow-purple-100/40 sm:p-5",
                className,
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-gray-500">{label}</p>
                    <p className="mt-1.5 truncate text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                        {value}
                    </p>
                </div>
                <span
                    className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                        toneMap[tone],
                    )}
                >
                    <Icon size={20} aria-hidden />
                </span>
            </div>

            {delta !== undefined || hint ? (
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {delta !== undefined ? (
                        <span
                            className={cn(
                                "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                                positive
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-rose-50 text-rose-700",
                            )}
                        >
                            {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            {Math.abs(delta).toFixed(1)}%
                        </span>
                    ) : null}
                    {hint ? <span className="text-xs text-gray-500">{hint}</span> : null}
                </div>
            ) : null}
        </div>
    );
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-2 px-6 py-12 text-center",
                className,
            )}
        >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                <Icon size={22} aria-hidden />
            </span>
            <p className="text-sm font-semibold text-gray-900">{title}</p>
            {description ? (
                <p className="max-w-sm text-xs text-gray-500 sm:text-sm">{description}</p>
            ) : null}
            {action ? <div className="mt-2">{action}</div> : null}
        </div>
    );
}

/** Simple horizontal divider used inside panels. */
export function Divider({ className }: { className?: string }) {
    return <div className={cn("h-px bg-purple-50", className)} />;
}
