import type { ReactNode } from "react";

import { cn } from "cn";
import { Inbox } from "lucide-react";

export type Column<T> = {
    key: string;
    header: string;
    render: (row: T) => ReactNode;
    align?: "left" | "center" | "right";
    /** Hide this column on phones (it stays available on sm+ tables). */
    hideOnMobile?: boolean;
    /** Width hint passed to the underlying `<col>` element. */
    width?: string;
    className?: string;
};

type DataTableProps<T> = {
    columns: Column<T>[];
    rows: T[];
    getRowKey: (row: T) => string;
    emptyTitle?: string;
    emptyDescription?: string;
    className?: string;
};

const alignClass = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
};

/**
 * Responsive table: a real `<table>` from `sm` upwards and a stacked card list
 * on phones, so every dashboard stays usable on small screens.
 */
export function DataTable<T>({
    columns,
    rows,
    getRowKey,
    emptyTitle = "Nothing here yet",
    emptyDescription = "Once there is data it will show up right here.",
    className,
}: DataTableProps<T>) {
    if (rows.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-purple-50 text-purple-500">
                    <Inbox size={20} aria-hidden />
                </span>
                <p className="text-sm font-semibold text-gray-900">{emptyTitle}</p>
                <p className="max-w-xs text-xs text-gray-500 sm:text-sm">{emptyDescription}</p>
            </div>
        );
    }

    const visibleOnMobile = columns.filter((column) => !column.hideOnMobile);
    const desktopColumns = columns;

    return (
        <div className={cn("w-full", className)}>
            {/* Desktop / tablet ------------------------------------------------ */}
            <div className="hidden overflow-x-auto sm:block">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-purple-50 bg-purple-50/40">
                            {desktopColumns.map((column) => (
                                <th
                                    key={column.key}
                                    style={column.width ? { width: column.width } : undefined}
                                    className={cn(
                                        "px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase",
                                        alignClass[column.align ?? "left"],
                                        column.className,
                                    )}
                                    scope="col"
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-50">
                        {rows.map((row) => (
                            <tr
                                key={getRowKey(row)}
                                className="transition-colors hover:bg-purple-50/40"
                            >
                                {desktopColumns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={cn(
                                            "px-4 py-3 align-middle text-gray-700",
                                            alignClass[column.align ?? "left"],
                                            column.className,
                                        )}
                                    >
                                        {column.render(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Phones ---------------------------------------------------------- */}
            <ul className="divide-y divide-purple-50 sm:hidden">
                {rows.map((row) => (
                    <li key={getRowKey(row)} className="px-4 py-3">
                        <dl className="space-y-2">
                            {visibleOnMobile.map((column) => (
                                <div
                                    key={column.key}
                                    className="flex items-start justify-between gap-3"
                                >
                                    <dt className="shrink-0 text-xs font-medium text-gray-500">
                                        {column.header}
                                    </dt>
                                    <dd
                                        className={cn(
                                            "min-w-0 text-right text-sm text-gray-800",
                                            column.className,
                                        )}
                                    >
                                        {column.render(row)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Horizontal filter bar shared by the list pages. */
export function Toolbar({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "flex flex-col gap-3 border-b border-purple-50 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-5",
                className,
            )}
        >
            {children}
        </div>
    );
}
