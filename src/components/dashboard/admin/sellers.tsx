"use client";

import { useMemo, useState } from "react";

import {
    Ban,
    Eye,
    SearchX,
    Store,
    TriangleAlert,
    UserCheck,
    Users,
} from "lucide-react";

import { formatDate, formatNumber, initials } from "@/src/lib/format";
import type { SellerProfile } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { RoleBadge, StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

/** One filter over the single `status` field: active | suspended | pending. */
type StatusFilter = "all" | "active" | "suspended" | "pending";

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
    { value: "pending", label: "Pending" },
];

export function SellersManager() {
    const { sellers, usersLoading, usersError, updateUserStatus, user: sessionUser } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [selected, setSelected] = useState<SellerProfile | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return sellers.filter((seller) => {
            const matchesStatus = status === "all" || seller.status === status;
            const matchesQuery =
                !needle ||
                seller.name.toLowerCase().includes(needle) ||
                seller.email.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [sellers, query, status]);

    const stats = useMemo(() => {
        const count = (predicate: (seller: SellerProfile) => boolean) =>
            sellers.filter(predicate).length;
        return {
            total: sellers.length,
            active: count((seller) => seller.status === "active"),
            suspended: count((seller) => seller.status === "suspended"),
            listings: sellers.reduce((sum, seller) => sum + seller.products, 0),
            empty: count((seller) => seller.products === 0),
        };
    }, [sellers]);

    const columns: Column<SellerProfile>[] = [
        {
            key: "seller",
            header: "Seller",
            render: (seller) => (
                <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                        {initials(seller.name)}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">
                            {seller.name}
                        </span>
                        <span className="block truncate text-xs text-gray-500">{seller.email}</span>
                    </span>
                </div>
            ),
        },
        {
            key: "role",
            header: "Role",
            hideOnMobile: true,
            render: (seller) => <RoleBadge role={seller.role} />,
        },
        {
            key: "status",
            header: "Status",
            render: (seller) => <StatusBadge status={seller.status} />,
        },
        {
            key: "products",
            header: "Listings",
            align: "center",
            hideOnMobile: true,
            render: (seller) => formatNumber(seller.products),
        },
        {
            key: "joined",
            header: "Joined",
            hideOnMobile: true,
            render: (seller) => (
                <span className="text-gray-500">{formatDate(seller.createdAt)}</span>
            ),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (seller) => {
                const isSelf = seller.id === sessionUser.id;
                // One field drives everything: pending sellers are activated,
                // active accounts can be suspended, suspended ones reactivate.
                const pending = seller.status === "pending";
                const suspended = seller.status === "suspended";
                const canActivate = pending || suspended;
                return (
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Btn
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            onClick={() => setSelected(seller)}
                        >
                            <Eye size={14} /> View
                        </Btn>
                        <Btn
                            variant={pending ? "success" : "secondary"}
                            className="h-8 px-2 text-xs"
                            disabled={isSelf}
                            title={
                                isSelf
                                    ? "You cannot suspend your own account"
                                    : pending
                                      ? "Set status to active — unlocks the Seller Dashboard"
                                      : undefined
                            }
                            onClick={() =>
                                void updateUserStatus(
                                    seller.id,
                                    canActivate ? "active" : "suspended",
                                )
                            }
                        >
                            {canActivate ? (
                                <>
                                    <UserCheck size={14} /> Activate
                                </>
                            ) : (
                                <>
                                    <Ban size={14} /> Suspend
                                </>
                            )}
                        </Btn>
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total sellers"
                    value={formatNumber(stats.total)}
                    icon={Store}
                    hint={`${formatNumber(stats.listings)} live listings`}
                />
                <StatCard
                    label="Active sellers"
                    value={formatNumber(stats.active)}
                    icon={UserCheck}
                    tone="emerald"
                    hint="Allowed to sell"
                />
                <StatCard
                    label="Suspended"
                    value={formatNumber(stats.suspended)}
                    icon={Ban}
                    tone="rose"
                    hint="Store access revoked"
                />
                <StatCard
                    label="Without listings"
                    value={formatNumber(stats.empty)}
                    icon={Users}
                    tone="amber"
                    hint="New or idle stores"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Manage all sellers"
                    description="Every account with the seller role, its status and live listing count, straight from the database."
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search store name or email…"
                    />
                    <SelectFilter
                        label="Filter by status"
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                {usersLoading ? (
                    <div className="space-y-3 px-4 pb-5 sm:px-5">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="h-12 animate-pulse rounded-lg bg-gray-100" />
                        ))}
                    </div>
                ) : usersError ? (
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load sellers"
                        description={usersError}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        rows={visible}
                        getRowKey={(seller) => seller.id}
                        emptyTitle="No sellers found"
                        emptyDescription="No stores match the current search and filters."
                    />
                )}
            </Panel>

            {visible.length === 0 && !usersLoading && !usersError ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to show"
                        description="Try clearing the search box or picking another status."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.name ?? "Seller details"}
                description={selected?.email}
                footer={<Btn variant="secondary" onClick={() => setSelected(null)}>Close</Btn>}
            >
                {selected ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-lg font-bold text-white">
                                {initials(selected.name)}
                            </span>
                            <div className="flex items-center gap-2">
                                <StatusBadge status={selected.status} />
                                <RoleBadge role={selected.role} />
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <Info label="Joined">{formatDate(selected.createdAt)}</Info>
                            <Info label="Email verified">
                                {selected.emailVerified ? "Yes" : "No"}
                            </Info>
                            <Info label="Listings">{formatNumber(selected.products)}</Info>
                            <Info label="Last updated">{formatDate(selected.updatedAt)}</Info>
                        </dl>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="rounded-lg bg-purple-50/70 px-3 py-2">
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
