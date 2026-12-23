import { ClipboardList } from "lucide-react";

import { EmptyState, Panel, PanelHeader } from "@/src/components/dashboard/panel";

export const dynamic = "force-dynamic";

/**
 * Admin · Manage Orders — placeholder page.
 *
 * The API does not persist orders yet (checkout only adjusts stock), so the
 * page renders an honest empty state until the orders module lands.
 */
export default function AdminOrdersPage() {
    return (
        <div className="space-y-5">
            <Panel>
                <PanelHeader
                    title="Manage orders"
                    description="Review, moderate and fulfil every order placed on Bechedaw.com."
                />
                <EmptyState
                    icon={ClipboardList}
                    title="No orders yet"
                    description="Orders will show up here as soon as checkout starts persisting them to the database."
                />
            </Panel>
        </div>
    );
}
