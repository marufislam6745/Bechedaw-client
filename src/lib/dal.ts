/**
 * Data Access Layer for the role-based dashboards.
 *
 * Every dashboard route resolves the authenticated session on the server and
 * enforces the role that owns the segment before rendering any UI. This is the
 * single place where role based access control lives for the dashboards.
 */
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/src/lib/auth";
import { dashboardPathFor, isRole, type DashboardUser, type Role } from "@/src/lib/roles";
import type { AccountStatus } from "@/src/lib/roles";

export type SessionUser = DashboardUser & { status: AccountStatus };

/** Unknown/missing values fall back to `active` (legacy accounts have no field). */
function isAccountStatus(value: unknown): value is AccountStatus {
    return value === "active" || value === "suspended";
}

/**
 * Resolves the better-auth session for the current request.
 * Memoized per render pass so layouts + pages only hit the store once.
 */
export const getSession = cache(async () => {
    return auth.api.getSession({
        headers: await headers(),
    });
});

/** Returns the signed in role, or `null` when nobody is authenticated. */
export async function getRole(): Promise<Role | null> {
    const session = await getSession();
    const user = session?.user;
    if (!user) return null;

    const raw = (user as { role?: unknown }).role;
    // Unknown/missing values fall back to the default `user` role
    // (see `defaultValue` configured in src/lib/auth.ts).
    return isRole(raw) ? raw : "user";
}

/** Returns the signed in user (with a normalised role) or `null`. */
export async function getSessionUser(): Promise<SessionUser | null> {
    const session = await getSession();
    const user = session?.user;
    if (!user) return null;

    const raw = (user as { role?: unknown }).role;
    const rawStatus = (user as { status?: unknown }).status;
    return {
        id: user.id,
        name: user.name ?? "Bechedaw user",
        email: user.email ?? "",
        image: user.image ?? null,
        role: isRole(raw) ? raw : "user",
        status: isAccountStatus(rawStatus) ? rawStatus : "active",
    };
}

/**
 * Guards a role specific dashboard segment.
 *
 * - Unauthenticated visitors are sent to the sign in page.
 * - Suspended accounts are sent to the existing `/unauthorized` page until an
 *   admin reactivates them (enforcement also happens server side in
 *   `project-server/src/middleware/auth.ts`).
 * - Authenticated users who own a different dashboard are redirected to their
 *   own dashboard instead of seeing content they are not allowed to access.
 */
export async function requireRole(role: Role): Promise<SessionUser> {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.status === "suspended") redirect("/unauthorized");
    if (user.role !== role) {
        // An approved seller who still has a buyer route open (for example the
        // Become a Seller page they applied from) lands on their seller
        // dashboard instead of the generic unauthorized page.
        if (role === "user" && user.role === "seller") {
            redirect(dashboardPathFor(user.role));
        }
        redirect("/unauthorized");
    }
    return user;
}

/** Requires an authenticated session and returns the user's role. */
export async function requireAuth(): Promise<SessionUser> {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.status === "suspended") redirect("/unauthorized");
    return user;
}

/** Sends an authenticated user to their own dashboard (used by `/dashboard`). */
export async function redirectToRoleDashboard(): Promise<never> {
    const role = await getRole();
    redirect(dashboardPathFor(role));
}
