"use client";

import { Receipt } from "lucide-react";

import { Panel, PanelHeader, EmptyState } from "@/src/components/dashboard/panel";

/**
 * Admin transactions view.
 *
 * The Express API does not persist payments yet (orders only adjust stock),
 * so this page shows an honest empty state instead of fabricated numbers.
 */
export function TransactionsManager() {
    return (
        <div className="space-y-5">
            <Panel>
                <PanelHeader
                    title="Transactions"
                    description="Payments, refunds, payouts and commissions on Bechedaw.com."
                />
                <EmptyState
                    icon={Receipt}
                    title="No transactions yet"
                    description="The payment API is not live yet, so nothing has been recorded. Transactions will appear here as soon as checkout starts persisting them."
                />
            </Panel>
        </div>
    );
}
