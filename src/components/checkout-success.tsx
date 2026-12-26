"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
    CircleCheck,
    Clock,
    ExternalLink,
    Loader2,
    ShieldCheck,
    ShoppingBag,
    TriangleAlert,
} from "lucide-react";

import { ApiError, paymentsApi, type PaymentSessionStatus } from "@/src/lib/api";
import { formatCurrency } from "@/src/lib/format";
import { authClient } from "@/src/lib/auth-client";
import { isRole, ROLE_DASHBOARD, type Role } from "@/src/lib/roles";
import { Btn } from "@/src/components/dashboard/controls";

/** How often the page asks the API whether the webhook has recorded yet. */
const POLL_DELAY_MS = 1_500;
/** Fast phase length; afterwards the page keeps verifying, only slower. */
const FAST_ATTEMPTS = 20;
/** Slow phase cadence — a late webhook must still turn the page green. */
const SLOW_POLL_DELAY_MS = 5_000;

/** The order list that matches the signed-in role (admin = read-only monitor). */
const ordersPathFor = (role: Role | null): string => {
    if (role === "seller") return `${ROLE_DASHBOARD.seller}/my-orders`;
    if (role === "admin") return `${ROLE_DASHBOARD.admin}/orders`;
    if (role === "user") return `${ROLE_DASHBOARD.user}/orders`;
    return "/dashboard";
};

/**
 * Stripe Checkout success page (`/checkout/success`).
 *
 * Deliberately READ-ONLY: the browser never creates order or payment
 * records. This page polls `GET /payments/session/:id`, which the server
 * answers from its own records or — when the webhook has not landed yet —
 * by verifying the Checkout Session directly with Stripe. Success is
 * shown only after that backend confirmation. A failed or cancelled
 * payment never reaches this URL (Stripe returns to `cancel_url`).
 */
export function CheckoutSuccess() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const sessionId = searchParams.get("session_id");

    const [result, setResult] = useState<PaymentSessionStatus | null>(null);
    const [timedOut, setTimedOut] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [attempt, setAttempt] = useState(0);

    /* Resolve the signed-in role once so "View my orders" points to the
       right dashboard (and falls back to sign-in for visitors). */
    useEffect(() => {
        let cancelled = false;
        void (async () => {
            try {
                const { data } = await authClient.getSession();
                if (cancelled) return;
                const raw = (data?.user as { role?: unknown } | undefined)?.role;
                setRole(isRole(raw) ? raw : null);
            } catch {
                if (!cancelled) setRole(null);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    /* Poll the status endpoint until the server confirms the payment — it
       checks its own records first and falls back to verifying the session
       with Stripe itself, so confirmation does not depend on webhook timing. */
    useEffect(() => {
        if (!sessionId) return;

        let cancelled = false;
        let timer: ReturnType<typeof setTimeout> | null = null;
        let count = 0;

        const check = async () => {
            count += 1;
            try {
                const status = await paymentsApi.sessionStatus(sessionId);
                if (cancelled) return;
                if (status.status === "paid") {
                    setResult(status);
                    setTimedOut(false);
                    return;
                }
            } catch (cause) {
                if (cancelled) return;
                if (
                    cause instanceof ApiError &&
                    [400, 401, 403, 404].includes(cause.status)
                ) {
                    setError(cause.message);
                    return;
                }
                // Transient network trouble — keep polling.
            }
            if (cancelled) return;
            if (count >= FAST_ATTEMPTS) {
                // Keep the "still confirming" state visible but do not give
                // up: slow down and keep asking, because the server verifies
                // the session directly with Stripe on every attempt.
                setTimedOut(true);
            }
            timer = setTimeout(
                () => void check(),
                count >= FAST_ATTEMPTS ? SLOW_POLL_DELAY_MS : POLL_DELAY_MS,
            );
        };

        // Reset outside the effect body's statement list (nested call, the
        // same pattern `store.tsx` uses) — keeps the setState-in-effect rule
        // happy while still clearing any previous result.
        const reset = () => {
            setResult(null);
            setError(null);
            setTimedOut(false);
        };
        reset();
        void check();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
        };
    }, [sessionId, attempt]);

    /* Missing session id: nothing to verify (no payment was made here). */
    if (!sessionId) {
        return (
            <StatusCard
                icon={<TriangleAlert size={28} aria-hidden />}
                iconClass="bg-rose-50 text-rose-600"
                title="No payment session found"
                description="This page was opened without a checkout reference, so there is nothing to confirm."
                actions={
                    <Btn onClick={() => router.push("/browselisting")}>
                        <ShoppingBag size={16} /> Browse products
                    </Btn>
                }
            />
        );
    }

    if (error) {
        const needsSignIn = error.toLowerCase().includes("authentication");
        return (
            <StatusCard
                icon={<TriangleAlert size={28} aria-hidden />}
                iconClass="bg-rose-50 text-rose-600"
                title={needsSignIn ? "Please sign in first" : "We could not verify this payment"}
                description={
                    needsSignIn
                        ? "Your session expired before this page finished loading. Sign in again to see your confirmed orders — the payment itself is safe."
                        : error
                }
                actions={
                    needsSignIn ? (
                        <Btn
                            onClick={() =>
                                router.push(
                                    `/login?next=${encodeURIComponent(`${pathname}?session_id=${sessionId}`)}`,
                                )
                            }
                        >
                            Sign in
                        </Btn>
                    ) : (
                        <>
                            <Btn onClick={() => setAttempt((value) => value + 1)}>
                                Try again
                            </Btn>
                            <Btn variant="secondary" onClick={() => router.push("/browselisting")}>
                                Continue shopping
                            </Btn>
                        </>
                    )
                }
            />
        );
    }

    if (!result) {
        return (
            <StatusCard
                icon={
                    timedOut ? (
                        <Clock size={28} aria-hidden />
                    ) : (
                        <Loader2 size={28} className="animate-spin" aria-hidden />
                    )
                }
                iconClass={timedOut ? "bg-amber-50 text-amber-600" : "bg-purple-50 text-purple-600"}
                title={timedOut ? "Still confirming your payment…" : "Confirming your payment…"}
                description={
                    timedOut
                        ? "Stripe is taking a little longer than usual. Your payment is safe — we keep verifying with Stripe and the order is saved automatically as soon as confirmation finishes."
                        : "We are checking with the server that your payment went through. This only takes a moment."
                }
                actions={
                    timedOut ? (
                        <Btn onClick={() => setAttempt((value) => value + 1)}>
                            <ExternalLink size={16} /> Check again
                        </Btn>
                    ) : null
                }
            />
        );
    }

    const primaryPayment = result.payments[0];

    return (
        <StatusCard
            icon={<CircleCheck size={30} aria-hidden />}
            iconClass="bg-purple-700 text-white"
            title="Payment successful"
            description="Thank you! Your payment was verified and your order has been saved."
            actions={
                <>
                    <Btn onClick={() => router.push(ordersPathFor(role))}>
                        <ShieldCheck size={16} /> View my orders
                    </Btn>
                    <Btn variant="secondary" onClick={() => router.push("/browselisting")}>
                        Continue shopping
                    </Btn>
                </>
            }
        >
            <div className="mt-5 rounded-2xl border border-purple-100 bg-purple-50/60 p-4 text-left">
                <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs font-semibold tracking-wide text-purple-600 uppercase">
                        Amount paid
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                        {formatCurrency(result.amount)}
                    </span>
                </div>
                <dl className="mt-3 grid gap-3 border-t border-purple-100 pt-3 sm:grid-cols-2">
                    <div>
                        <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                            Order ID{result.orderIds.length > 1 ? "s" : ""}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold text-gray-800">
                            {result.orderIds.join(", ")}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                            Transaction ID
                        </dt>
                        <dd className="mt-0.5 truncate font-mono text-xs font-semibold text-gray-800">
                            {result.transactionId || "—"}
                        </dd>
                    </div>
                    {primaryPayment ? (
                        <>
                            <div>
                                <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                                    Payment method
                                </dt>
                                <dd className="mt-0.5 text-sm font-semibold text-gray-800">
                                    {primaryPayment.method}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                                    Status
                                </dt>
                                <dd className="mt-0.5 text-sm font-semibold text-emerald-600">
                                    {primaryPayment.status === "paid" ? "Paid" : primaryPayment.status}
                                </dd>
                            </div>
                        </>
                    ) : null}
                </dl>
            </div>
        </StatusCard>
    );
}

/** Shared white card on the soft purple backdrop used by every state. */
function StatusCard({
    icon,
    iconClass,
    title,
    description,
    actions,
    children,
}: {
    icon: ReactNode;
    iconClass: string;
    title: string;
    description: string;
    actions: ReactNode;
    children?: ReactNode;
}) {
    return (
        <main className="mx-auto flex min-h-[75vh] w-full max-w-lg items-center px-4 py-10">
            <div className="w-full overflow-hidden rounded-3xl border border-purple-100 bg-white p-6 text-center shadow-2xl shadow-purple-900/10 sm:p-8">
                <p className="text-[11px] font-semibold tracking-widest text-purple-600 uppercase">
                    Bechedaw.com
                </p>
                <span
                    className={`mx-auto mt-4 flex size-16 items-center justify-center rounded-full ${iconClass}`}
                >
                    {icon}
                </span>
                <h1 className="mt-4 text-xl font-bold text-gray-900">{title}</h1>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                    {description}
                </p>
                {children}
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">{actions}</div>
                <p className="mt-5 text-xs text-gray-400">
                    Need help? Reply to your order from{" "}
                    <Link href="/dashboard/user/orders" className="font-semibold text-purple-600">
                        My Orders
                    </Link>
                    .
                </p>
            </div>
        </main>
    );
}
