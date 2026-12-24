import { AdminOrders } from "@/src/components/dashboard/admin/orders";

export const dynamic = "force-dynamic";

/**
 * Admin · Manage Orders — read-only monitor.
 *
 * Every order flows in from the API (the server scopes the list to the admin
 * session). The admin can inspect any order but never changes a status: the
 * seller who owns the order fulfils it, and the API rejects admin updates.
 */
export default function AdminOrdersPage() {
    return <AdminOrders />;
}
