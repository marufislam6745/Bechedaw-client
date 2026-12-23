import { Star } from "lucide-react";

import { EmptyState, Panel, PanelHeader } from "@/src/components/dashboard/panel";

export const dynamic = "force-dynamic";

/**
 * Admin · Manage Reviews — placeholder page.
 *
 * Reviews are not persisted by the API yet, so the page renders an honest
 * empty state until the reviews module lands.
 */
export default function AdminReviewsPage() {
    return (
        <div className="space-y-5">
            <Panel>
                <PanelHeader
                    title="Manage reviews"
                    description="Moderate product and seller reviews across the marketplace."
                />
                <EmptyState
                    icon={Star}
                    title="No reviews yet"
                    description="Reviews will show up here as soon as buyers start leaving them and the API persists them."
                />
            </Panel>
        </div>
    );
}
