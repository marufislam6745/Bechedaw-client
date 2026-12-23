import { requireRole } from "@/src/lib/dal";
import { DashboardShell } from "@/src/components/dashboard/shell";

export const dynamic = "force-dynamic";

/**
 * Buyer dashboard shell. Only accounts with the `user` role may enter;
 * sellers and admins are redirected to their own dashboards.
 */
export default async function UserDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole("user");

    return (
        <DashboardShell role="user" user={user}>
            {children}
        </DashboardShell>
    );
}
