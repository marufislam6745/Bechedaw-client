import { Suspense } from "react";

import { CheckoutSuccess } from "@/src/components/checkout-success";

export const dynamic = "force-dynamic";

/**
 * Stripe Checkout landing page (`success_url`). The component inside reads
 * `session_id` via `useSearchParams`, so it is wrapped in a Suspense
 * boundary as recommended by the Next.js docs.
 */
export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={null}>
            <CheckoutSuccess />
        </Suspense>
    );
}
