"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { CalendarDays, Loader2, MapPin, Phone, ShieldCheck, TriangleAlert, X } from "lucide-react";

import { cn } from "cn";
import { formatCurrency } from "@/src/lib/format";
import type { Product } from "@/src/lib/mock-data";
import { paymentsApi } from "@/src/lib/api";
import { addProductToCart } from "@/src/lib/cart";
import { authClient } from "@/src/lib/auth-client";
import { isRole } from "@/src/lib/roles";
import { ProductThumb } from "@/src/components/dashboard/product-thumb";
import { Btn } from "@/src/components/dashboard/controls";

type OrderConfirmDialogProps = {
    open: boolean;
    product: Product | null;
    /** Whether a session was readable when the dialog was opened. */
    signedIn: boolean;
    onClose: () => void;
};

type FieldErrors = {
    address?: string;
    deliveryDate?: string;
    contactNumber?: string;
};

/* Field classes are kept conflict free (no overlapping focus colours) so the
   valid / invalid variants never fight over the same Tailwind utilities. */
const fieldBase =
    "w-full rounded-lg bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400";
const fieldValid =
    "border border-gray-200 focus:border-purple-600 focus:ring-4 focus:ring-purple-100";
const fieldInvalid =
    "border border-rose-300 focus:border-rose-500 focus:ring-4 focus:ring-rose-100";

/** Local `YYYY-MM-DD` (never UTC — that can roll to the wrong day). */
const todayISO = (): string => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
};

/**
 * Order confirmation dialog opened by "Buy Now" on the product details page.
 *
 * Shows the product image + title on top, collects the three required
 * delivery fields (address, date, contact number), validates them and then
 * hands the browser over to Stripe Checkout. Nothing is written to the
 * database here: the order and payment records are only created by the
 * signed Stripe webhook after the payment succeeds (see
 * `project-server/src/modules/payment`), so a failed or cancelled payment
 * leaves no trace. Visitors without a session keep the pre-existing funnel
 * (item into the cart, then the sign in page).
 */
export function OrderConfirmDialog({ open, product, signedIn, onClose }: OrderConfirmDialogProps) {
    const router = useRouter();

    const [address, setAddress] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const panelRef = useRef<HTMLDivElement>(null);

    /* Closing resets the form (event handler — not an effect, so React stays
       happy) and notifies the parent. Every dismiss path funnels through it,
       so the dialog always reopens fresh. */
    const closeDialog = () => {
        setAddress("");
        setDeliveryDate("");
        setContactNumber("");
        setErrors({});
        setFormError(null);
        setSubmitting(false);
        onClose();
    };

    /* Keep the latest closeDialog in a ref so the open-effect never depends
       on it (call sites pass inline arrows; a new identity per render would
       re-run the effect and steal focus from the form inputs). */
    const closeRef = useRef(closeDialog);
    useEffect(() => {
        closeRef.current = closeDialog;
    });

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeRef.current();
        };
        document.addEventListener("keydown", onKeyDown);

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        panelRef.current?.focus();

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    if (!open || !product) return null;

    const today = todayISO();

    const validate = (): FieldErrors => {
        const next: FieldErrors = {};

        const trimmedAddress = address.trim();
        if (trimmedAddress.length < 10) {
            next.address = "Enter a complete delivery address (at least 10 characters).";
        } else if (trimmedAddress.length > 500) {
            next.address = "Delivery address must be 500 characters or fewer.";
        }

        if (!deliveryDate) {
            next.deliveryDate = "Pick a delivery date.";
        } else if (deliveryDate < today) {
            next.deliveryDate = "Delivery date cannot be in the past.";
        }

        const trimmedContact = contactNumber.trim();
        const digits = trimmedContact.replace(/\D/g, "");
        if (!trimmedContact) {
            next.contactNumber = "Enter a contact number for delivery updates.";
        } else if (!/^[+]?[\d\s\-()]{7,20}$/.test(trimmedContact) || digits.length < 7 || digits.length > 15) {
            next.contactNumber = "Enter a valid number with 7 to 15 digits (+, -, spaces ok).";
        }

        return next;
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting || !product) return;

        setFormError(null);
        const found = validate();
        setErrors(found);
        if (Object.keys(found).length > 0) return;

        setSubmitting(true);
        try {
            /* Re-check the session at submit time — the cookie is what the
               API trusts anyway, so a stale dialog cannot forge a buyer. */
            let role: string | null = null;
            try {
                const { data } = await authClient.getSession();
                const raw = (data?.user as { role?: unknown } | undefined)?.role;
                role = isRole(raw) ? raw : null;
            } catch {
                role = null;
            }

            if (!role) {
                // Nobody signed in: keep the pre-existing funnel — the item
                // goes into the shared cart and the flow continues at sign in.
                addProductToCart(product.id, 1, product.quantity);
                closeRef.current();
                router.push("/login?next=/dashboard");
                return;
            }

            /* Open the Stripe Checkout Session. No order or payment document
               is written yet — the signed Stripe webhook creates both, but
               only after the payment actually succeeded. */
            const checkout = await paymentsApi.checkout({
                items: [{ productId: product.id, qty: 1 }],
                address: address.trim(),
                deliveryDate,
                contactNumber: contactNumber.trim(),
            });

            if (!checkout.url) {
                setFormError("Could not start the secure checkout. Please try again.");
                setSubmitting(false);
                return;
            }

            // Hand the browser over to Stripe — keep the spinner up while it
            // loads (submitting stays true on purpose).
            window.location.assign(checkout.url);
        } catch (cause) {
            setFormError(cause instanceof Error ? cause.message : "Could not start the checkout");
            setSubmitting(false);
        }
    };

    const clearError = (field: keyof FieldErrors) =>
        setErrors((current) => ({ ...current, [field]: undefined }));

    return (
        <div className="fixed inset-0 z-80 flex items-end justify-center overflow-y-auto p-4 sm:items-center">
            <div
                className="fixed inset-0 bg-gray-900/40 backdrop-blur-[2px]"
                onClick={closeDialog}
                aria-hidden
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Order confirmation"
                tabIndex={-1}
                className="relative w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl shadow-purple-900/20 outline-none sm:rounded-3xl"
            >
                {/* Product image + title at the top */}
                <header className="flex items-start gap-3 border-b border-purple-50 bg-linear-to-br from-purple-50 via-fuchsia-50 to-indigo-50 px-5 py-4">
                    <ProductThumb
                        src={product.image}
                        alt={product.title}
                        className="size-16 rounded-xl border border-white bg-white shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold tracking-wide text-purple-600 uppercase">
                            Order confirmation
                        </p>
                        <h2 className="mt-0.5 line-clamp-2 text-base font-semibold text-gray-900">
                            {product.title}
                        </h2>
                        <p className="mt-1 text-sm font-bold text-purple-700">
                            {formatCurrency(product.price)}
                            <span className="ml-1.5 text-xs font-medium text-gray-400">Qty 1</span>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={closeDialog}
                        aria-label="Close dialog"
                        className="rounded-full p-1.5 text-gray-500 transition hover:bg-white/80 hover:text-purple-700"
                    >
                        <X size={18} />
                    </button>
                </header>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="max-h-[60vh] space-y-4 overflow-y-auto px-5 py-4">
                        {formError ? (
                            <p className="flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-100 ring-inset">
                                <TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden />
                                {formError}
                            </p>
                        ) : null}

                        {!signedIn ? (
                            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 ring-1 ring-amber-100 ring-inset">
                                You will continue to the sign in page when you place this order —
                                your item stays in the cart.
                            </p>
                        ) : null}

                        {/* Delivery address */}
                        <div>
                            <label
                                htmlFor="order-address"
                                className="mb-1.5 block text-sm font-semibold text-gray-700"
                            >
                                Delivery address <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <MapPin
                                    size={16}
                                    className="pointer-events-none absolute top-3 left-3 text-purple-400"
                                    aria-hidden
                                />
                                <textarea
                                    id="order-address"
                                    rows={3}
                                    value={address}
                                    maxLength={500}
                                    onChange={(event) => {
                                        setAddress(event.target.value);
                                        clearError("address");
                                    }}
                                    placeholder="House 12, Road 5, Dhanmondi, Dhaka"
                                    aria-invalid={Boolean(errors.address)}
                                    className={cn(
                                        fieldBase,
                                        "resize-none pl-9",
                                        errors.address ? fieldInvalid : fieldValid,
                                    )}
                                />
                            </div>
                            {errors.address ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.address}
                                </p>
                            ) : null}
                        </div>

                        {/* Delivery date */}
                        <div>
                            <label
                                htmlFor="order-date"
                                className="mb-1.5 block text-sm font-semibold text-gray-700"
                            >
                                Delivery date <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <CalendarDays
                                    size={16}
                                    className="pointer-events-none absolute top-3 left-3 text-purple-400"
                                    aria-hidden
                                />
                                <input
                                    id="order-date"
                                    type="date"
                                    min={today}
                                    value={deliveryDate}
                                    onChange={(event) => {
                                        setDeliveryDate(event.target.value);
                                        clearError("deliveryDate");
                                    }}
                                    aria-invalid={Boolean(errors.deliveryDate)}
                                    className={cn(
                                        fieldBase,
                                        "cursor-pointer pl-9 [color-scheme:light]",
                                        errors.deliveryDate ? fieldInvalid : fieldValid,
                                    )}
                                />
                            </div>
                            {errors.deliveryDate ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.deliveryDate}
                                </p>
                            ) : null}
                        </div>

                        {/* Contact number */}
                        <div>
                            <label
                                htmlFor="order-contact"
                                className="mb-1.5 block text-sm font-semibold text-gray-700"
                            >
                                Contact number <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                                <Phone
                                    size={16}
                                    className="pointer-events-none absolute top-3 left-3 text-purple-400"
                                    aria-hidden
                                />
                                <input
                                    id="order-contact"
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel"
                                    value={contactNumber}
                                    maxLength={20}
                                    onChange={(event) => {
                                        setContactNumber(event.target.value);
                                        clearError("contactNumber");
                                    }}
                                    placeholder="+880 1712 345678"
                                    aria-invalid={Boolean(errors.contactNumber)}
                                    className={cn(
                                        fieldBase,
                                        "pl-9",
                                        errors.contactNumber ? fieldInvalid : fieldValid,
                                    )}
                                />
                            </div>
                            {errors.contactNumber ? (
                                <p className="mt-1 text-xs font-medium text-rose-600">
                                    {errors.contactNumber}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    {/* Order Now */}
                    <div className="border-t border-purple-50 px-5 py-4">
                        <Btn type="submit" className="w-full" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" /> Redirecting to
                                    Stripe…
                                </>
                            ) : (
                                <>
                                    <ShieldCheck size={16} /> Order Now
                                </>
                            )}
                        </Btn>
                        <p className="mt-2 text-center text-[11px] text-gray-400">
                            You will complete payment on Stripe&apos;s secure page — the order is
                            saved only after the payment succeeds.
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
