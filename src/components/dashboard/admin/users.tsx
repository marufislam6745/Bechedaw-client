"use client";

import { useMemo, useState } from "react";

import {
    Ban,
    CircleCheck,
    Eye,
    SearchX,
    ShieldCheck,
    TriangleAlert,
    UserCheck,
    Users,
    UserX,
} from "lucide-react";

import { formatDate, formatNumber, initials } from "@/src/lib/format";
import type { AccountStatus, PlatformUser } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { Badge, RoleBadge, StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

type RoleFilter = "all" | "admin" | "user" | "seller";
type StatusFilter = "all" | AccountStatus;

const roleOptions: { value: RoleFilter; label: string }[] = [
    { value: "all", label: "All roles" },
    { value: "user", label: "Buyers" },
    { value: "seller", label: "Sellers" },
    { value: "admin", label: "Admins" },
];

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "active", label: "Active" },
    { value: "suspended", label: "Suspended" },
];

export function UsersManager() {
    const { users, usersLoading, usersError, updateUserStatus, user: sessionUser } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [role, setRole] = useState<RoleFilter>("all");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [selected, setSelected] = useState<PlatformUser | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return users.filter((account) => {
            const matchesRole = role === "all" || account.role === role;
            const matchesStatus = status === "all" || account.status === status;
            const matchesQuery =
                !needle ||
                account.name.toLowerCase().includes(needle) ||
                account.email.toLowerCase().includes(needle);
            return matchesRole && matchesStatus && matchesQuery;
        });
    }, [users, query, role, status]);

    const stats = useMemo(() => {
        const count = (predicate: (account: PlatformUser) => boolean) =>
            users.filter(predicate).length;
        return {
            total: users.length,
            active: count((account) => account.status === "active"),
            suspended: count((account) => account.status === "suspended"),
            sellers: count((account) => account.role === "seller"),
            buyers: count((account) => account.role === "user"),
            admins: count((account) => account.role === "admin"),
            verified: count((account) => account.emailVerified),
        };
    }, [users]);

    const columns: Column<PlatformUser>[] = [
        {
            key: "user",
            header: "User",
            render: (account) => (
                <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 text-xs font-bold text-white">
                        {initials(account.name)}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">
                            {account.name}
                        </span>
                        <span className="block truncate text-xs text-gray-500">{account.email}</span>
                    </span>
                </div>
            ),
        },
        {
            key: "role",
            header: "Role",
            render: (account) => <RoleBadge role={account.role} />,
        },
        {
            key: "status",
            header: "Status",
            render: (account) => <StatusBadge status={account.status} />,
        },
        {
            key: "verified",
            header: "Verified",
            align: "center",
            hideOnMobile: true,
            render: (account) =>
                account.emailVerified ? (
                    <Badge tone="emerald">Verified</Badge>
                ) : (
                    <Badge tone="amber">Unverified</Badge>
                ),
        },
        {
            key: "joined",
            header: "Joined",
            hideOnMobile: true,
            render: (account) => <span className="text-gray-500">{formatDate(account.createdAt)}</span>,
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (account) => {
                const isSelf = account.id === sessionUser.id;
                const suspended = account.status === "suspended";
                return (
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Btn
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            onClick={() => setSelected(account)}
                        >
                            <Eye size={14} /> View
                        </Btn>
                        <Btn
                            variant="secondary"
                            className="h-8 px-2 text-xs"
                            disabled={isSelf}
                            title={isSelf ? "You cannot suspend your own account" : undefined}
                            onClick={() =>
                                void updateUserStatus(account.id, suspended ? "active" : "suspended")
                            }
                        >
                            {suspended ? (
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
                    label="Total accounts"
                    value={formatNumber(stats.total)}
                    icon={Users}
                    hint={`${formatNumber(stats.buyers)} buyers`}
                />
                <StatCard
                    label="Active accounts"
                    value={formatNumber(stats.active)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint="Allowed to sign in"
                />
                <StatCard
                    label="Suspended"
                    value={formatNumber(stats.suspended)}
                    icon={UserX}
                    tone="rose"
                    hint="Access revoked"
                />
                <StatCard
                    label="Verified emails"
                    value={formatNumber(stats.verified)}
                    icon={ShieldCheck}
                    tone="indigo"
                    hint={`${formatNumber(stats.sellers)} sellers · ${formatNumber(stats.admins)} admins`}
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Manage all accounts"
                    description="Every account on Bechedaw.com, straight from the database. Suspended accounts are blocked from the dashboards and APIs."
                />

                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search name or email…"
                    />
                    <SelectFilter
                        label="Filter by role"
                        value={role}
                        onChange={setRole}
                        options={roleOptions}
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
                            <div
                                key={index}
                                className="h-12 animate-pulse rounded-lg bg-gray-100"
                            />
                        ))}
                    </div>
                ) : usersError ? (
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load accounts"
                        description={usersError}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        rows={visible}
                        getRowKey={(account) => account.id}
                        emptyTitle="No accounts found"
                        emptyDescription="No accounts match the current search and filters."
                    />
                )}
            </Panel>

            {visible.length === 0 && !usersLoading && !usersError ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to show"
                        description="Try clearing the search box or the filters above."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setRole("all");
                                    setStatus("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            {/* Details */}
            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected?.name ?? "Account details"}
                description={selected?.email}
                footer={<Btn variant="secondary" onClick={() => setSelected(null)}>Close</Btn>}
            >
                {selected ? (
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                        <Info label="Role">
                            <RoleBadge role={selected.role} />
                        </Info>
                        <Info label="Status">
                            <StatusBadge status={selected.status} />
                        </Info>
                        <Info label="Email verified">{selected.emailVerified ? "Yes" : "No"}</Info>
                        <Info label="Joined">{formatDate(selected.createdAt)}</Info>
                        <Info label="Last updated" className="col-span-2">
                            {formatDate(selected.updatedAt)}
                        </Info>
                    </dl>
                ) : null}
            </Modal>
        </div>
    );
}

function Info({
    label,
    children,
    className,
}: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-lg bg-purple-50/70 px-3 py-2 ${className ?? ""}`}>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
