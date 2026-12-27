import { redirectToRoleDashboard } from "@/src/lib/dal";

export const dynamic = "force-dynamic";

/**
 * `/dashboard` is the single entry point: authenticated users are
 * automatically redirected to the dashboard that matches their role.
 * Suspended accounts are locked out until an admin reactivates them, and
 * sellers whose `status` is still `pending` land on the buyer dashboard
 * (the Seller Dashboard unlocks once an admin sets their status to `active`).
 */
export default async function DashboardPage() {
    await redirectToRoleDashboard();
}
