/**
 * Shared role definitions for the Bechedaw.com role-based dashboards.
 * Roles mirror the `role` additional field configured in `src/lib/auth.ts`.
 */
export type Role = "admin" | "user" | "seller";

/** Account state stored on the `user` document; suspended accounts are locked out. */
export type AccountStatus = "active" | "suspended";

export const ROLES: Role[] = ["admin", "user", "seller"];

/** Human friendly label used across the three dashboards. */
export const ROLE_LABEL: Record<Role, string> = {
    admin: "Admin",
    user: "Buyer",
    seller: "Seller",
};

/** Short badge label (kept small so it fits inside pills/badges). */
export const ROLE_BADGE: Record<Role, string> = {
    admin: "Admin",
    user: "Buyer",
    seller: "Seller",
};

/** Root path of each role specific dashboard. */
export const ROLE_DASHBOARD: Record<Role, string> = {
    admin: "/dashboard/admin",
    user: "/dashboard/user",
    seller: "/dashboard/seller",
};

/** Gradient accent used for the avatar / brand block of each dashboard. */
export const ROLE_ACCENT: Record<Role, string> = {
    admin: "from-purple-600 to-fuchsia-600",
    user: "from-purple-600 to-indigo-600",
    seller: "from-purple-600 to-violet-700",
};

/** The serialisable user shape that dashboards receive from the server. */
export type DashboardUser = {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role: Role;
};

export function isRole(value: unknown): value is Role {
    return value === "admin" || value === "user" || value === "seller";
}

/** Resolve the dashboard path for a role, falling back to the buyer dashboard. */
export function dashboardPathFor(role: Role | null | undefined): string {
    return role && isRole(role) ? ROLE_DASHBOARD[role] : "/login";
}
