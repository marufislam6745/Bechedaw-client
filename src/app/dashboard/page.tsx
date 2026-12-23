import { redirect } from "next/navigation";

import { getSessionUser } from "@/src/lib/dal";
import { dashboardPathFor } from "@/src/lib/roles";

export const dynamic = "force-dynamic";

/**
 * `/dashboard` is the single entry point: authenticated users are
 * automatically redirected to the dashboard that matches their role.
 * Suspended accounts are locked out until an admin reactivates them.
 */
export default async function DashboardPage() {
    const user = await getSessionUser();
    if (!user) redirect("/login");
    if (user.status === "suspended") redirect("/unauthorized");
    redirect(dashboardPathFor(user.role));
}
