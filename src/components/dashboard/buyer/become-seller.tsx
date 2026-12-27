"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
    ArrowRight,
    BadgeCheck,
    Clock,
    Loader2,
    RefreshCw,
    TriangleAlert,
    UploadCloud,
    XCircle,
} from "lucide-react";

import { absoluteUrl } from "@/src/lib/api";
import { formatDate } from "@/src/lib/format";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader } from "@/src/components/dashboard/panel";
import { Btn, TextArea, TextInput } from "@/src/components/dashboard/controls";
import { StatusBadge } from "@/src/components/dashboard/badge";

type FieldErrors = {
    businessName?: string;
    description?: string;
    document?: string;
};

/** Mirrors the server-side multer allowlist for NID / document uploads. */
const ALLOWED_DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

const STEPS = [
    {
        title: "1. Share your details",
        text: "Business name, what you sell and your NID document.",
    },
    {
        title: "2. Admin review",
        text: "The team verifies your document and information.",
    },
    {
        title: "3. Start selling",
        text: "Approved accounts unlock the seller dashboard.",
    },
];

/**
 * Buyer dashboard "Become a Seller": files a new application (multipart
 * upload to `POST /seller-applications`) and shows the live status of the
 * signed-in buyer's latest application — pending, approved or rejected.
 */
export function BecomeSellerApplication() {
    const router = useRouter();
    const {
        myApplication,
        myApplicationLoading,
        myApplicationError,
        submitSellerApplication,
        refreshMyApplication,
    } = useDashboard();

    const [businessName, setBusinessName] = useState("");
    const [description, setDescription] = useState("");
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const status = myApplication?.status;

    // An approved application means the account is now a seller — send them
    // to their seller dashboard instead of leaving them on this form.
    useEffect(() => {
        if (status !== "approved") return;
        router.push("/dashboard/seller");
        router.refresh();
    }, [status, router]);

    // While an application is pending, re-check for a decision every 15s so
    // approvals show up without the applicant clicking anything.
    useEffect(() => {
        if (status !== "pending") return;
        const interval = setInterval(() => {
            void refreshMyApplication();
        }, 15_000);
        return () => clearInterval(interval);
    }, [status, refreshMyApplication]);

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (!file) {
            setDocumentFile(null);
            setErrors((current) => ({ ...current, document: undefined }));
            return;
        }
        if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
            setDocumentFile(null);
            setErrors((current) => ({
                ...current,
                document: "Only JPG, PNG or WebP images or PDF documents are allowed.",
            }));
            return;
        }
        if (file.size > MAX_DOCUMENT_BYTES) {
            setDocumentFile(null);
            setErrors((current) => ({
                ...current,
                document: "The document must be 5 MB or smaller.",
            }));
            return;
        }
        setDocumentFile(file);
        setErrors((current) => ({ ...current, document: undefined }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = businessName.trim();
        const trimmedDescription = description.trim();

        const nextErrors: FieldErrors = {};
        if (trimmedName.length < 3) {
            nextErrors.businessName = "Business name must be at least 3 characters.";
        }
        if (trimmedDescription.length < 10) {
            nextErrors.description = "Describe your business in at least 10 characters.";
        }
        if (!documentFile) {
            nextErrors.document = "Upload your NID or verification document.";
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0 || !documentFile) return;

        setSubmitting(true);
        const created = await submitSellerApplication({
            businessName: trimmedName,
            description: trimmedDescription,
            document: documentFile,
        });
        setSubmitting(false);

        if (created) {
            setBusinessName("");
            setDescription("");
            setDocumentFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    // The skeleton only covers the very first load — later refreshes keep the
    // current status card on screen (the "Check status" button shows progress).
    const initialLoading = myApplicationLoading && !myApplication && !myApplicationError;

    return (
        <div className="space-y-5">
            <Panel>
                <PanelHeader
                    title="Become a Seller"
                    description="Tell us about your business, upload your NID for verification, and an admin will review your application."
                    actions={myApplication ? <StatusBadge status={myApplication.status} /> : null}
                />
                <PanelBody className="space-y-5">
                    {initialLoading ? (
                        <div className="space-y-3" aria-busy>
                            <div className="h-5 w-56 animate-pulse rounded bg-gray-100" />
                            <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                            <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
                            <div className="h-28 w-full animate-pulse rounded-xl bg-gray-100" />
                        </div>
                    ) : myApplicationError ? (
                        <EmptyState
                            icon={TriangleAlert}
                            title="Could not load your application"
                            description={myApplicationError}
                            action={
                                <Btn
                                    variant="secondary"
                                    onClick={() => void refreshMyApplication()}
                                >
                                    <RefreshCw size={15} /> Try again
                                </Btn>
                            }
                        />
                    ) : (
                        <>
                            {/* -------------------------------------- approved */}
                            {status === "approved" && myApplication ? (
                                <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-8 text-center">
                                    <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                                        <BadgeCheck size={24} aria-hidden />
                                    </span>
                                    <div>
                                        <p className="text-base font-bold text-gray-900">
                                            Your application was approved!
                                        </p>
                                        <p className="mt-1 max-w-md text-sm text-gray-600">
                                            “{myApplication.businessName}” is ready — your account is
                                            now a seller with its own dashboard.
                                        </p>
                                    </div>
                                    <Btn
                                        onClick={() => {
                                            router.push("/dashboard/seller");
                                            router.refresh();
                                        }}
                                    >
                                        Go to my seller dashboard <ArrowRight size={16} />
                                    </Btn>
                                </div>
                            ) : null}

                            {/* -------------------------------------- pending */}
                            {status === "pending" && myApplication ? (
                                <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4 sm:p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                                                <Clock size={20} aria-hidden />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-gray-900">
                                                    Application under review
                                                </p>
                                                <p className="mt-0.5 text-xs text-gray-600">
                                                    Submitted {formatDate(myApplication.createdAt)} —
                                                    an admin will approve or reject it soon. You
                                                    will get a notification either way.
                                                </p>
                                            </div>
                                        </div>
                                        <Btn
                                            variant="secondary"
                                            className="h-8 px-2.5 text-xs"
                                            disabled={myApplicationLoading}
                                            onClick={() => void refreshMyApplication()}
                                        >
                                            <RefreshCw
                                                size={14}
                                                className={myApplicationLoading ? "animate-spin" : ""}
                                            />{" "}
                                            Check status
                                        </Btn>
                                    </div>

                                    <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-amber-100">
                                            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                                                Business name
                                            </dt>
                                            <dd className="mt-0.5 truncate text-sm font-semibold text-gray-800">
                                                {myApplication.businessName}
                                            </dd>
                                        </div>
                                        <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-amber-100">
                                            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                                                Uploaded document
                                            </dt>
                                            <dd className="mt-0.5 truncate text-sm">
                                                <a
                                                    href={absoluteUrl(myApplication.documentUrl)}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="font-semibold text-purple-700 hover:underline"
                                                >
                                                    {myApplication.documentName}
                                                </a>
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            ) : null}

                            {/* ------------------------------------ rejected */}
                            {status === "rejected" && myApplication ? (
                                <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 sm:p-5">
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                                            <XCircle size={20} aria-hidden />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-gray-900">
                                                Application rejected
                                            </p>
                                            <p className="mt-0.5 text-xs text-gray-600">
                                                Reviewed{" "}
                                                {formatDate(
                                                    myApplication.reviewedAt ??
                                                        myApplication.updatedAt,
                                                )}
                                                {myApplication.reviewedByName
                                                    ? ` by ${myApplication.reviewedByName}`
                                                    : ""}
                                                . Update your details below and apply again.
                                            </p>
                                            {myApplication.note ? (
                                                <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs text-rose-700 ring-1 ring-rose-100">
                                                    <span className="font-semibold">Reason: </span>
                                                    {myApplication.note}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            ) : null}

                            {/* ----------------------------------- the form */}
                            {!myApplication || status === "rejected" ? (
                                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                                    <div className="grid gap-3 rounded-2xl bg-purple-50/60 p-4 sm:grid-cols-3">
                                        {STEPS.map((step) => (
                                            <div
                                                key={step.title}
                                                className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-purple-100"
                                            >
                                                <p className="text-xs font-bold text-purple-700">
                                                    {step.title}
                                                </p>
                                                <p className="mt-0.5 text-xs text-gray-600">
                                                    {step.text}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="seller-business-name"
                                                className="mb-1.5 block text-sm font-semibold text-gray-700"
                                            >
                                                Business name{" "}
                                                <span className="text-rose-500" aria-hidden>
                                                    *
                                                </span>
                                            </label>
                                            <TextInput
                                                id="seller-business-name"
                                                value={businessName}
                                                onChange={(event) =>
                                                    setBusinessName(event.target.value)
                                                }
                                                placeholder="e.g. Rupali Handicrafts"
                                                maxLength={120}
                                                autoComplete="organization"
                                                aria-invalid={Boolean(errors.businessName)}
                                            />
                                            {errors.businessName ? (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.businessName}
                                                </p>
                                            ) : null}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="seller-description"
                                                className="mb-1.5 block text-sm font-semibold text-gray-700"
                                            >
                                                Business description{" "}
                                                <span className="text-rose-500" aria-hidden>
                                                    *
                                                </span>
                                            </label>
                                            <TextArea
                                                id="seller-description"
                                                value={description}
                                                onChange={(event) =>
                                                    setDescription(event.target.value)
                                                }
                                                placeholder="What do you sell? Where do you source from? What makes your store special?"
                                                maxLength={2000}
                                                rows={4}
                                                aria-invalid={Boolean(errors.description)}
                                            />
                                            <p className="mt-1 text-[11px] text-gray-400">
                                                {description.length}/2000 characters
                                            </p>
                                            {errors.description ? (
                                                <p className="mt-1 text-xs font-medium text-rose-600">
                                                    {errors.description}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div>
                                        <span className="mb-1.5 block text-sm font-semibold text-gray-700">
                                            NID / verification document{" "}
                                            <span className="text-rose-500" aria-hidden>
                                                *
                                            </span>
                                        </span>
                                        <label
                                            htmlFor="seller-document"
                                            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/40 px-4 py-6 text-center transition hover:border-purple-400 hover:bg-purple-50"
                                        >
                                            <UploadCloud
                                                size={24}
                                                className="text-purple-500"
                                                aria-hidden
                                            />
                                            {documentFile ? (
                                                <>
                                                    <span className="max-w-full truncate text-sm font-semibold text-gray-800">
                                                        {documentFile.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {(documentFile.size / (1024 * 1024)).toFixed(2)}{" "}
                                                        MB — click to choose a different file
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="text-sm font-semibold text-gray-700">
                                                        Click to upload your NID or document
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        JPG, PNG, WebP or PDF — up to 5 MB
                                                    </span>
                                                </>
                                            )}
                                            <input
                                                ref={fileInputRef}
                                                id="seller-document"
                                                type="file"
                                                className="sr-only"
                                                accept={ALLOWED_DOCUMENT_TYPES.join(",")}
                                                onChange={handleFileChange}
                                            />
                                        </label>
                                        {errors.document ? (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {errors.document}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <Btn type="submit" disabled={submitting}>
                                            {submitting ? (
                                                <>
                                                    <Loader2 size={16} className="animate-spin" />{" "}
                                                    Submitting…
                                                </>
                                            ) : (
                                                <>
                                                    Submit application{" "}
                                                    <ArrowRight size={16} />
                                                </>
                                            )}
                                        </Btn>
                                        <p className="text-xs text-gray-500">
                                            Your NID is only used to verify your identity.
                                        </p>
                                    </div>
                                </form>
                            ) : null}
                        </>
                    )}
                </PanelBody>
            </Panel>
        </div>
    );
}
