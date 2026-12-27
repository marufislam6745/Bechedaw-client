"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Clock, Heart, LogOut, Menu, ShoppingCart, X, ChevronRight } from "lucide-react";

import { cn } from "cn";
import { authClient } from "@/src/lib/auth-client";
import { NAV, findNavItem } from "@/src/lib/nav";
import { ROLE_ACCENT, ROLE_DASHBOARD, ROLE_LABEL, type DashboardUser, type Role } from "@/src/lib/roles";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { DashboardProvider, useDashboard } from "@/src/components/dashboard/store";
import { RoleBadge } from "@/src/components/dashboard/badge";
import { initials, relativeTime } from "@/src/lib/format";

type ShellProps = {
    role: Role;
    user: DashboardUser;
    children: React.ReactNode;
};

/**
 * Shared chrome for the three dashboards: its own sidebar, its own top bar and
 * its own navigation menu (the public Navbar is hidden on `/dashboard/*`).
 */
export function DashboardShell({ role, user, children }: ShellProps) {
    return (
        <DashboardProvider user={user}>
            <ShellFrame role={role} user={user}>
                {children}
            </ShellFrame>
        </DashboardProvider>
    );
}

function ShellFrame({ role, user, children }: ShellProps) {
    const pathname = usePathname();
    /* The drawer is bound to the route it was opened on, so navigating in the
       sidebar closes it without needing an effect. */
    const [openForPath, setOpenForPath] = useState<string | null>(null);
    const mobileOpen = openForPath === pathname;
    const groups = NAV[role];
    const { item, group } = findNavItem(role, pathname);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpenForPath(null);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    return (
        <div className="min-h-screen bg-[#faf7ff] text-gray-800">
            {/* Mobile backdrop */}
            <div
                className={cn(
                    "fixed inset-0 z-40 bg-gray-900/40 transition-opacity lg:hidden",
                    mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
                )}
                onClick={() => setOpenForPath(null)}
                aria-hidden
            />

            {/* Sidebar ------------------------------------------------------ */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-purple-100 bg-white transition-transform duration-300 lg:translate-x-0",
                    mobileOpen ? "translate-x-0" : "-translate-x-full",
                )}
                aria-label="Dashboard navigation"
            >
                <div className="flex items-center justify-between gap-2 border-b border-purple-50 px-5 py-4">
                    <Link href="/" className="group flex items-center gap-2.5">
                        <span
                            className={cn(
                                "flex size-10 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-md shadow-purple-200",
                                ROLE_ACCENT[role],
                            )}
                        >
                            B
                        </span>
                        <span className="flex flex-col leading-tight">
                            <span className="text-sm font-bold text-gray-900 group-hover:text-purple-700">
                                Bechedaw.com
                            </span>
                            <span className="text-[11px] font-medium text-purple-600">
                                {ROLE_LABEL[role]} Dashboard
                            </span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setOpenForPath(null)}
                        aria-label="Close navigation"
                        className="rounded-full p-1.5 text-gray-500 hover:bg-purple-50 lg:hidden"
                    >
                        <X size={18} />
                    </button>
                </div>

                <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                    {groups.map((navGroup) => (
                        <div key={navGroup.title}>
                            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
                                {navGroup.title}
                            </p>
                            <ul className="space-y-1">
                                {navGroup.items.map((navItem) => {
                                    const Icon = navItem.icon;
                                    const active =
                                        pathname === navItem.href ||
                                        pathname.startsWith(`${navItem.href}/`);
                                    return (
                                        <li key={navItem.href}>
                                            <Link
                                                href={navItem.href}
                                                aria-current={active ? "page" : undefined}
                                                className={cn(
                                                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                                                    active
                                                        ? "bg-purple-700 text-white shadow-md shadow-purple-200"
                                                        : "text-gray-600 hover:bg-purple-50 hover:text-purple-800",
                                                )}
                                            >
                                                <Icon
                                                    size={18}
                                                    className={active ? "text-white" : "text-purple-500"}
                                                    aria-hidden
                                                />
                                                <span className="truncate">{navItem.label}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                <div className="border-t border-purple-50 p-3">
                    <div className="flex items-center gap-3 rounded-xl bg-purple-50/70 px-3 py-3">
                        <span
                            className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
                                ROLE_ACCENT[role],
                            )}
                        >
                            {initials(user.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                            <Link
                                href="/profile"
                                className="block truncate text-sm font-semibold text-gray-900 transition hover:text-purple-700 hover:underline"
                            >
                                {user.name}
                            </Link>
                            <span className="block truncate text-[11px] text-gray-500">
                                {user.email}
                            </span>
                        </span>
                        <RoleBadge role={role} className="shrink-0 bg-white" />
                    </div>
                </div>
            </aside>

            {/* Content ------------------------------------------------------ */}
            <div className="lg:pl-72">
                <TopBar
                    role={role}
                    user={user}
                    title={item?.label ?? group?.title ?? ROLE_LABEL[role]}
                    hint={item?.hint}
                    onOpenMenu={() => setOpenForPath(pathname)}
                />

                <main className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
                    {/* Registered sellers start in `pending` and keep the
                        buyer experience until an admin sets their status to
                        `active` — then the Seller Dashboard unlocks. */}
                    {user.role === "seller" && user.status === "pending" ? (
                        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            <Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                            <p>
                                <span className="font-semibold">Seller status: pending.</span>{" "}
                                You can browse and buy like a regular buyer — the Seller Dashboard
                                and seller features unlock as soon as an admin sets your status to
                                active.
                            </p>
                        </div>
                    ) : null}
                    {children}
                </main>
            </div>

            <ToastHost />
        </div>
    );
}

/* --------------------------------------------------------------- top bar */

function TopBar({
    role,
    user,
    title,
    hint,
    onOpenMenu,
}: {
    role: Role;
    user: DashboardUser;
    title: string;
    hint?: string;
    onOpenMenu: () => void;
}) {
    const router = useRouter();
    const {
        activity,
        cartCount,
        notifications,
        unreadNotifications,
        markNotificationRead,
        markAllNotificationsRead,
    } = useDashboard();

    const handleLogout = async () => {
        await authClient.signOut();
        router.push("/");
        router.refresh();
    };

    return (
        <header className="sticky top-0 z-30 border-b border-purple-100 bg-white/85 backdrop-blur">
            <div className="mx-auto flex w-full max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Open navigation menu"
                    className="rounded-lg p-2 text-purple-700 hover:bg-purple-50 lg:hidden"
                >
                    <Menu size={22} />
                </button>

                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                        <span className="hidden sm:inline">Dashboard</span>
                        <ChevronRight size={12} className="hidden sm:block" aria-hidden />
                        <span className="truncate text-purple-600">{title}</span>
                    </div>
                    <h1 className="truncate text-base font-bold text-gray-900 sm:text-lg">{title}</h1>
                    {hint ? (
                        <p className="hidden truncate text-xs text-gray-500 md:block">{hint}</p>
                    ) : null}
                </div>

                {/* Buyer shortcuts (admins do not shop) */}
                {role !== "admin" ? (
                    <>
                        <Link
                            href={`${ROLE_DASHBOARD[role]}/wishlist`}
                            aria-label="Wishlist"
                            className="hidden rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-purple-700 sm:block"
                        >
                            <Heart size={20} />
                        </Link>

                        <Link
                            href={`${ROLE_DASHBOARD[role]}/browse`}
                            aria-label={`Cart with ${cartCount()} items`}
                            className="relative hidden rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-purple-700 sm:block"
                        >
                            <ShoppingCart size={20} />
                            {cartCount() > 0 ? (
                                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-purple-700 text-[10px] font-bold text-white">
                                    {cartCount()}
                                </span>
                            ) : null}
                        </Link>
                    </>
                ) : null}

                {/* Notifications */}
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <button
                                type="button"
                                aria-label={
                                    unreadNotifications > 0
                                        ? `Notifications, ${unreadNotifications} unread`
                                        : "Notifications"
                                }
                                className="relative rounded-lg p-2 text-gray-500 transition hover:bg-purple-50 hover:text-purple-700"
                            >
                                <Bell size={20} />
                                {unreadNotifications > 0 ? (
                                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                                        {unreadNotifications > 9 ? "9+" : unreadNotifications}
                                    </span>
                                ) : null}
                            </button>
                        }
                    />
                    <DropdownMenuContent align="end" className="w-80 bg-white p-0 text-black">
                        <DropdownMenuLabel className="flex items-center justify-between px-3 py-2.5 text-sm font-bold text-gray-900">
                            <span>Notifications</span>
                            {unreadNotifications > 0 ? (
                                <button
                                    type="button"
                                    onClick={markAllNotificationsRead}
                                    className="text-xs font-semibold text-purple-700 hover:underline"
                                >
                                    Mark all read
                                </button>
                            ) : null}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="mx-0" />
                        <div className="max-h-52 divide-y divide-purple-50 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <p className="px-3 py-5 text-center text-xs text-gray-400">
                                    You&apos;re all caught up
                                </p>
                            ) : (
                                notifications.slice(0, 12).map((notification) => (
                                    <DropdownMenuItem
                                        key={notification.id}
                                        onClick={() => {
                                            markNotificationRead(notification.id);
                                            if (notification.link) router.push(notification.link);
                                        }}
                                        className={cn(
                                            "flex-col items-start gap-0.5 px-3 py-2.5 text-left",
                                            notification.read
                                                ? "bg-transparent focus:bg-purple-50"
                                                : "bg-purple-50/70 focus:bg-purple-100",
                                        )}
                                    >
                                        <span className="flex w-full items-start gap-2">
                                            <span
                                                aria-hidden
                                                className={cn(
                                                    "mt-1.5 size-1.5 shrink-0 rounded-full",
                                                    notification.read ? "bg-transparent" : "bg-purple-600",
                                                )}
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span
                                                    className={cn(
                                                        "block text-sm leading-snug",
                                                        notification.read
                                                            ? "font-normal text-gray-600"
                                                            : "font-semibold text-gray-900",
                                                    )}
                                                >
                                                    {notification.title}
                                                </span>
                                                <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                                                    {notification.message}
                                                </span>
                                                <span className="mt-1 block text-[11px] text-gray-400">
                                                    {relativeTime(notification.createdAt)}
                                                </span>
                                            </span>
                                        </span>
                                    </DropdownMenuItem>
                                ))
                            )}
                        </div>
                        <DropdownMenuSeparator className="mx-0" />
                        <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold text-gray-500">
                            Recent activity
                        </DropdownMenuLabel>
                        <ul className="max-h-32 divide-y divide-purple-50 overflow-y-auto">
                            {activity.slice(0, 3).map((entry) => (
                                <li key={entry.id} className="px-3 py-2.5">
                                    <p className="text-xs leading-snug text-gray-700">
                                        {entry.message}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-gray-400">
                                        {entry.actor} · {relativeTime(entry.time)}
                                    </p>
                                </li>
                            ))}
                        </ul>
                        <DropdownMenuSeparator className="mx-0" />
                        <DropdownMenuGroup className="px-2 py-2">
                            <Link
                                href={
                                    role === "admin"
                                        ? "/dashboard/admin/activities"
                                        : role === "seller"
                                          ? "/dashboard/seller/orders"
                                          : "/dashboard/user/orders"
                                }
                                className="block rounded-lg px-2 py-1.5 text-sm font-semibold text-purple-700 hover:bg-purple-50"
                            >
                                View all
                            </Link>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Account menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <button
                                type="button"
                                aria-label="Account menu"
                                className="rounded-full transition hover:ring-2 hover:ring-purple-200"
                            >
                                <Avatar>
                                    <AvatarImage src={user.image ?? ""} alt={user.name} />
                                    <AvatarFallback className="bg-purple-700 text-white">
                                        {initials(user.name)}
                                    </AvatarFallback>
                                    <AvatarBadge className="bg-green-600" />
                                </Avatar>
                            </button>
                        }
                    />
                    <DropdownMenuContent className="w-64 bg-white text-black" align="end">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="text-base font-bold text-gray-900">
                                {user.name}
                            </DropdownMenuLabel>
                            <DropdownMenuLabel className="text-xs font-normal text-gray-500">
                                {user.email}
                            </DropdownMenuLabel>
                            <div className="px-1.5 pt-1 pb-1">
                                <RoleBadge role={role} />
                            </div>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                render={
                                    <Link
                                        href={
                                            role === "admin"
                                                ? "/dashboard/admin"
                                                : role === "seller"
                                                  ? "/dashboard/seller"
                                                  : "/dashboard/user"
                                        }
                                    />
                                }
                            >
                                My dashboard
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href="/" />}>Back to store</DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={handleLogout}
                                className="cursor-pointer text-base text-red-600 focus:text-red-600"
                            >
                                <LogOut /> Log out
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}

/* ---------------------------------------------------------------- toasts */

function ToastHost() {
    const { toasts, dismissToast } = useDashboard();

    if (toasts.length === 0) return null;

    return (
        <div
            className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
            role="status"
            aria-live="polite"
        >
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={cn(
                        "pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg",
                        toast.tone === "success" && "bg-purple-700",
                        toast.tone === "error" && "bg-rose-600",
                        toast.tone === "info" && "bg-gray-900",
                    )}
                >
                    <span className="flex-1">{toast.message}</span>
                    <button
                        type="button"
                        onClick={() => dismissToast(toast.id)}
                        aria-label="Dismiss notification"
                        className="rounded p-0.5 text-white/80 hover:text-white"
                    >
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
}
