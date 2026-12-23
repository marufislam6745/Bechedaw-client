import { requireRole } from "@/src/lib/dal";
import { DashboardShell } from "@/src/components/dashboard/shell";

export const dynamic = "force-dynamic";

/**
 * Seller dashboard shell. Sellers get their own sidebar which contains both
 * the seller workspace and the full buyer toolset.
 */
export default async function SellerDashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole("seller");

    return (
        <DashboardShell role="seller" user={user}>
            {children}
        </DashboardShell>
    );
}
