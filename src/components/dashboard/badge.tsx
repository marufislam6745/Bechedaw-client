import { Star } from "lucide-react";

import { cn } from "cn";
import type {
    AccountStatus,
    OrderStatus,
    PaymentStatus,
    ProductStatus,
    ReviewStatus,
    SellerStatus,
} from "@/src/lib/mock-data";
import { ROLE_BADGE, type Role } from "@/src/lib/roles";

type Tone =
    | "purple"
    | "indigo"
    | "emerald"
    | "amber"
    | "rose"
    | "sky"
    | "slate"
    | "fuchsia";

const toneClasses: Record<Tone, string> = {
    purple: "bg-purple-50 text-purple-700 ring-purple-100",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
    sky: "bg-sky-50 text-sky-700 ring-sky-100",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
    fuchsia: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100",
};

export function Badge({
    tone = "slate",
    className,
    children,
}: {
    tone?: Tone;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
                toneClasses[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}

const statusTone: Record<string, Tone> = {
    /* products */
    active: "emerald",
    draft: "slate",
    pending: "amber",
    "out-of-stock": "rose",
    inactive: "slate",
    /* orders */
    processing: "indigo",
    shipped: "sky",
    delivered: "emerald",
    cancelled: "rose",
    /* payments */
    completed: "emerald",
    paid: "emerald",
    failed: "rose",
    refunded: "fuchsia",
    /* accounts */
    suspended: "rose",
    /* seller applications */
    approved: "emerald",
    rejected: "rose",
    /* reviews */
    published: "emerald",
    flagged: "rose",
    /* sellers */
    verified: "emerald",
};

const statusLabel: Record<string, string> = {
    "out-of-stock": "Out of stock",
    "pending-verification": "Pending verification",
};

export function StatusBadge({
    status,
    className,
}: {
    status:
        | ProductStatus
        | OrderStatus
        | PaymentStatus
        | AccountStatus
        | SellerStatus
        | ReviewStatus
        | string;
    className?: string;
}) {
    const tone = statusTone[status] ?? "slate";
    const label = statusLabel[status] ?? status.charAt(0).toUpperCase() + status.slice(1);

    return (
        <Badge tone={tone} className={className}>
            <span
                className={cn(
                    "size-1.5 rounded-full",
                    tone === "emerald" && "bg-emerald-500",
                    tone === "amber" && "bg-amber-500",
                    tone === "rose" && "bg-rose-500",
                    tone === "indigo" && "bg-indigo-500",
                    tone === "sky" && "bg-sky-500",
                    tone === "fuchsia" && "bg-fuchsia-500",
                    tone === "slate" && "bg-slate-400",
                    tone === "purple" && "bg-purple-500",
                )}
                aria-hidden
            />
            {label}
        </Badge>
    );
}

export function RoleBadge({ role, className }: { role: Role; className?: string }) {
    const tone: Tone =
        role === "admin" ? "purple" : role === "seller" ? "indigo" : "slate";
    return (
        <Badge tone={tone} className={className}>
            {ROLE_BADGE[role]}
        </Badge>
    );
}

/** Read-only star rating used by product, seller and review cards. */
export function RatingStars({
    value,
    size = 14,
    className,
}: {
    value: number;
    size?: number;
    className?: string;
}) {
    const rounded = Math.round(value);

    return (
        <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    size={size}
                    className={
                        star <= rounded ? "fill-amber-400 text-amber-400" : "text-gray-300"
                    }
                    aria-hidden
                />
            ))}
        </span>
    );
}

/** Interactive 1..5 star picker used by the review forms. */
export function RatingInput({
    value,
    onChange,
}: {
    value: number;
    onChange: (value: number) => void;
}) {
    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => onChange(star)}
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    className="rounded p-0.5 transition hover:scale-110"
                >
                    <Star
                        size={22}
                        className={
                            star <= value ? "fill-amber-400 text-amber-400" : "text-gray-300"
                        }
                    />
                </button>
            ))}
        </div>
    );
}
