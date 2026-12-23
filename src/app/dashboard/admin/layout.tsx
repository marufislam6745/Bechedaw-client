import { requireRole } from "@/src/lib/dal";
import { DashboardShell } from "@/src/components/dashboard/shell";

export const dynamic = "force-dynamic";

/**
 * Admin dashboard shell. `requireRole` redirects unauthenticated visitors to
 * `/login` and non-admins back to their own dashboard.
 */
export default async function AdminDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole("admin");

    return (
        <DashboardShell role="admin" user={user}>
            {children}
        </DashboardShell>
    );
}
