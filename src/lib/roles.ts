/**
 * Shared role definitions for the Bechedaw.com role-based dashboards.
 * Roles mirror the `role` additional field configured in `src/lib/auth.ts`.
 */
export type Role = "admin" | "user" | "seller";

/**
 * Single account lifecycle state stored on the `user` document as `status`:
 * `active` = normal account, `suspended` = locked out everywhere,
 * `pending` = registered with the seller role, awaiting admin activation
 * (blocked from the Seller Dashboard until an admin sets it to `active`).
 */
export type AccountStatus = "active" | "suspended" | "pending";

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

/**
 * Dashboard segment a session user should be linked to from shared pages:
 * sellers whose `status` is still `pending` stay on the buyer dashboard
 * until an admin activates them, everyone else follows their own role.
 */
export function dashboardSegmentFor(user: {
    role: Role;
    status?: AccountStatus;
}): Role {
    if (user.role === "seller" && user.status === "pending") return "user";
    return user.role;
}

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
    /** Single account lifecycle state (`pending` only ever belongs to sellers). */
    status?: AccountStatus;
};

export function isRole(value: unknown): value is Role {
    return value === "admin" || value === "user" || value === "seller";
}

/** Resolve the dashboard path for a role, falling back to the buyer dashboard. */
export function dashboardPathFor(role: Role | null | undefined): string {
    return role && isRole(role) ? ROLE_DASHBOARD[role] : "/login";
}
