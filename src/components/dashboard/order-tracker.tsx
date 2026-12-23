import { cn } from "cn";
import { Ban, Check, PackageCheck } from "lucide-react";

import type { OrderStatus } from "@/src/lib/mock-data";

const STEPS: { status: OrderStatus; label: string }[] = [
    { status: "pending", label: "Pending" },
    { status: "processing", label: "Processing" },
    { status: "shipped", label: "Shipped" },
    { status: "delivered", label: "Delivered" },
];

/**
 * Four step shipment tracker used by the buyer order list and by the seller
 * fulfilment table.
 */
export function OrderTracker({
    status,
    className,
}: {
    status: OrderStatus;
    className?: string;
}) {
    if (status === "cancelled") {
        return (
            <div
                className={cn(
                    "flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-100 ring-inset",
                    className,
                )}
            >
                <Ban size={14} aria-hidden />
                This order was cancelled and refunded
            </div>
        );
    }

    const currentIndex = STEPS.findIndex((step) => step.status === status);

    return (
        <ol className={cn("flex w-full items-start", className)}>
            {STEPS.map((step, index) => {
                const done = index <= currentIndex;
                const isLast = index === STEPS.length - 1;

                return (
                    <li key={step.status} className="flex min-w-0 flex-1 items-start">
                        <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                            <span
                                className={cn(
                                    "flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition",
                                    done
                                        ? "bg-purple-700 text-white"
                                        : "border border-purple-100 bg-white text-purple-300",
                                )}
                            >
                                {done ? <Check size={14} /> : index + 1}
                            </span>
                            <span
                                className={cn(
                                    "truncate text-[11px] font-medium",
                                    done ? "text-purple-700" : "text-gray-400",
                                )}
                            >
                                {step.label}
                            </span>
                        </div>
                        {!isLast ? (
                            <span
                                aria-hidden
                                className={cn(
                                    "mt-3.5 h-0.5 w-full min-w-4 flex-1 rounded-full",
                                    index < currentIndex ? "bg-purple-700" : "bg-purple-100",
                                )}
                            />
                        ) : null}
                    </li>
                );
            })}
        </ol>
    );
}

/** Compact status pill for tables that do not need the full tracker. */
export function FulfilmentHint({ status }: { status: OrderStatus }) {
    if (status === "delivered") {
        return (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <PackageCheck size={13} aria-hidden /> Delivered
            </span>
        );
    }
    return null;
}
