"use client";

import { useMemo, useState, type ReactNode } from "react";

import {
    CircleCheck,
    Clock,
    Eye,
    FileText,
    Loader2,
    RefreshCw,
    SearchX,
    TriangleAlert,
    UserPlus,
    XCircle,
} from "lucide-react";

import { absoluteUrl, type SellerApplication } from "@/src/lib/api";
import { formatDate, formatNumber, initials } from "@/src/lib/format";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import {
    Btn,
    Field,
    SearchInput,
    SelectFilter,
    TextArea,
} from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { Badge, StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | "pending" | "approved" | "rejected";
type Decision = "approved" | "rejected";

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
];

/**
 * Admin dashboard "All Seller Applications": every Become a Seller
 * application with applicant details and the uploaded NID, plus the
 * approve / reject actions. Approval promotes the applicant's account to
 * the `seller` role server side; rejection only notifies them.
 */
export function SellerApplicationsManager() {
    const {
        applications,
        applicationsLoading,
        applicationsError,
        refreshApplications,
        reviewSellerApplication,
    } = useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [viewing, setViewing] = useState<SellerApplication | null>(null);
    const [deciding, setDeciding] = useState<{
        application: SellerApplication;
        decision: Decision;
    } | null>(null);
    const [note, setNote] = useState("");
    const [actionBusy, setActionBusy] = useState(false);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return applications.filter((application) => {
            const matchesStatus = status === "all" || application.status === status;
            const matchesQuery =
                !needle ||
                application.businessName.toLowerCase().includes(needle) ||
                application.applicantName.toLowerCase().includes(needle) ||
                application.applicantEmail.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [applications, query, status]);

    const stats = useMemo(() => {
        const count = (value: SellerApplication["status"]) =>
            applications.filter((application) => application.status === value).length;
        return {
            total: applications.length,
            pending: count("pending"),
            approved: count("approved"),
            rejected: count("rejected"),
        };
    }, [applications]);

    const openDecision = (application: SellerApplication, decision: Decision) => {
        setNote("");
        setViewing(null);
        setDeciding({ application, decision });
    };

    const handleConfirm = async () => {
        if (!deciding || actionBusy) return;
        setActionBusy(true);
        const updated = await reviewSellerApplication(
            deciding.application.id,
            deciding.decision,
            deciding.decision === "rejected" ? note.trim() || undefined : undefined,
        );
        setActionBusy(false);
        if (updated) {
            setDeciding(null);
            setNote("");
        }
    };

    const columns: Column<SellerApplication>[] = [
        {
            key: "applicant",
            header: "Applicant",
            render: (application) => (
                <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 text-xs font-bold text-white">
                        {initials(application.applicantName)}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate font-semibold text-gray-900">
                            {application.applicantName}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                            {application.applicantEmail}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "business",
            header: "Business",
            render: (application) => (
                <span className="block min-w-0">
                    <span className="block truncate font-semibold text-gray-900">
                        {application.businessName}
                    </span>
                    <span className="block truncate text-xs text-gray-500">
                        {application.description}
                    </span>
                </span>
            ),
        },
        {
            key: "document",
            header: "Document",
            hideOnMobile: true,
            render: (application) => (
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <FileText size={14} className="shrink-0 text-purple-500" aria-hidden />
                    <span className="max-w-32 truncate" title={application.documentName}>
                        {application.documentName}
                    </span>
                </span>
            ),
        },
        {
            key: "submitted",
            header: "Submitted",
            hideOnMobile: true,
            render: (application) => (
                <span className="text-sm text-gray-500">{formatDate(application.createdAt)}</span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (application) => (
                <span className="inline-flex flex-col items-start gap-1">
                    <StatusBadge status={application.status} />
                    {application.status !== "pending" && application.reviewedByName ? (
                        <span className="text-[11px] text-gray-400">
                            by {application.reviewedByName}
                        </span>
                    ) : null}
                </span>
            ),
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (application) => (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs"
                        onClick={() => setViewing(application)}
                    >
                        <Eye size={14} /> View
                    </Btn>
                    {application.status === "pending" ? (
                        <>
                            <Btn
                                variant="success"
                                className="h-8 px-2 text-xs"
                                onClick={() => openDecision(application, "approved")}
                            >
                                <CircleCheck size={14} /> Approve
                            </Btn>
                            <Btn
                                variant="danger"
                                className="h-8 px-2 text-xs"
                                onClick={() => openDecision(application, "rejected")}
                            >
                                <XCircle size={14} /> Reject
                            </Btn>
                        </>
                    ) : null}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total applications"
                    value={formatNumber(stats.total)}
                    icon={UserPlus}
                    hint={`${formatNumber(stats.pending)} awaiting review`}
                />
                <StatCard
                    label="Pending"
                    value={formatNumber(stats.pending)}
                    icon={Clock}
                    tone="amber"
                    hint="Waiting for a decision"
                />
                <StatCard
                    label="Approved"
                    value={formatNumber(stats.approved)}
                    icon={CircleCheck}
                    tone="emerald"
                    hint="Buyers promoted to sellers"
                />
                <StatCard
                    label="Rejected"
                    value={formatNumber(stats.rejected)}
                    icon={XCircle}
                    tone="rose"
                    hint="Applicants notified"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="All Seller Applications"
                    description="Every Become a Seller application — open one to inspect the applicant and their uploaded NID, then approve or reject it."
                />
                <Toolbar>
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        placeholder="Search applicant, email or business…"
                    />
                    <SelectFilter
                        label="Filter by application status"
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        className="sm:ml-auto"
                    />
                </Toolbar>

                {applicationsLoading ? (
                    <div className="space-y-3 px-4 pb-5 sm:px-5">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-12 animate-pulse rounded-lg bg-gray-100"
                            />
                        ))}
                    </div>
                ) : applicationsError ? (
                    <EmptyState
                        icon={TriangleAlert}
                        title="Could not load applications"
                        description={applicationsError}
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => void refreshApplications()}
                            >
                                <RefreshCw size={15} /> Try again
                            </Btn>
                        }
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        rows={visible}
                        getRowKey={(application) => application.id}
                        emptyTitle="No applications found"
                        emptyDescription={
                            applications.length === 0
                                ? "Buyer applications from the Become a Seller page will appear here."
                                : "No applications match the current search and filters."
                        }
                    />
                )}
            </Panel>

            {visible.length === 0 &&
            !applicationsLoading &&
            !applicationsError &&
            applications.length > 0 ? (
                <Panel>
                    <EmptyState
                        icon={SearchX}
                        title="Nothing to show"
                        description="Try clearing the search box or the filters above."
                        action={
                            <Btn
                                variant="secondary"
                                onClick={() => {
                                    setQuery("");
                                    setStatus("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            {/* --------------------------------------------- details modal */}
            <Modal
                open={viewing !== null}
                onClose={() => setViewing(null)}
                title={viewing?.businessName ?? "Application"}
                description={
                    viewing
                        ? `From ${viewing.applicantName} · ${viewing.applicantEmail}`
                        : undefined
                }
                size="lg"
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setViewing(null)}>
                            Close
                        </Btn>
                        {viewing?.status === "pending" ? (
                            <>
                                <Btn
                                    variant="danger"
                                    disabled={actionBusy}
                                    onClick={() => openDecision(viewing, "rejected")}
                                >
                                    Reject
                                </Btn>
                                <Btn
                                    variant="success"
                                    disabled={actionBusy}
                                    onClick={() => openDecision(viewing, "approved")}
                                >
                                    Approve
                                </Btn>
                            </>
                        ) : null}
                    </>
                }
            >
                {viewing ? (
                    <div className="space-y-4">
                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <Info label="Applicant">{viewing.applicantName}</Info>
                            <Info label="Email">{viewing.applicantEmail}</Info>
                            <Info label="Submitted">{formatDate(viewing.createdAt)}</Info>
                            <Info label="Status">
                                <StatusBadge status={viewing.status} />
                            </Info>
                            {viewing.status !== "pending" ? (
                                <>
                                    <Info label="Reviewed by">
                                        {viewing.reviewedByName ?? "—"}
                                    </Info>
                                    <Info label="Reviewed on">
                                        {viewing.reviewedAt
                                            ? formatDate(viewing.reviewedAt)
                                            : "—"}
                                    </Info>
                                </>
                            ) : null}
                        </dl>

                        <div>
                            <h3 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                Business description
                            </h3>
                            <p className="mt-1.5 rounded-lg bg-purple-50/60 px-3 py-2.5 whitespace-pre-wrap text-sm text-gray-700">
                                {viewing.description}
                            </p>
                        </div>

                        <div>
                            <h3 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
                                Uploaded document
                            </h3>
                            <DocumentPreview application={viewing} />
                        </div>

                        {viewing.note ? (
                            <div className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 ring-1 ring-rose-100">
                                <span className="font-semibold">Decision reason: </span>
                                {viewing.note}
                            </div>
                        ) : null}
                    </div>
                ) : null}
            </Modal>

            {/* ------------------------------------------- decision modal */}
            <Modal
                open={deciding !== null}
                onClose={() => setDeciding(null)}
                title={
                    deciding?.decision === "approved"
                        ? "Approve application"
                        : "Reject application"
                }
                description={
                    deciding
                        ? `${deciding.application.businessName} — ${deciding.application.applicantName}`
                        : undefined
                }
                footer={
                    <>
                        <Btn
                            variant="secondary"
                            onClick={() => setDeciding(null)}
                            disabled={actionBusy}
                        >
                            Cancel
                        </Btn>
                        <Btn
                            variant={deciding?.decision === "approved" ? "success" : "danger"}
                            onClick={() => void handleConfirm()}
                            disabled={actionBusy}
                        >
                            {actionBusy ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : deciding?.decision === "approved" ? (
                                <CircleCheck size={16} />
                            ) : (
                                <XCircle size={16} />
                            )}
                            {deciding?.decision === "approved"
                                ? "Approve & promote to seller"
                                : "Reject application"}
                        </Btn>
                    </>
                }
            >
                {deciding?.decision === "approved" ? (
                    <div className="space-y-3 text-sm text-gray-600">
                        <p>Approving will:</p>
                        <ul className="list-disc space-y-1.5 pl-5">
                            <li>Mark the application as approved.</li>
                            <li>
                                Change <strong>{deciding.application.applicantName}</strong> from
                                a <Badge tone="slate">Buyer</Badge> to a{" "}
                                <Badge tone="indigo">Seller</Badge> account.
                            </li>
                            <li>
                                Set{" "}
                                <code className="rounded bg-purple-50 px-1 py-0.5 text-xs">
                                    sellerStatus: approved
                                </code>{" "}
                                on their account.
                            </li>
                            <li>Send them an approval notification.</li>
                        </ul>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <p className="text-sm text-gray-600">
                            The applicant keeps their current role and will be notified. An
                            optional reason helps them fix the issue before reapplying.
                        </p>
                        <Field label="Reason (optional)">
                            <TextArea
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                                placeholder="e.g. The NID photo is blurry — please upload a clearer scan."
                                maxLength={500}
                                rows={3}
                            />
                        </Field>
                        <p className="text-right text-[11px] text-gray-400">
                            {note.length}/500
                        </p>
                    </div>
                )}
            </Modal>
        </div>
    );
}

/* ------------------------------------------------------------- helpers */

function Info({
    label,
    children,
    className,
}: {
    label: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-lg bg-purple-50/70 px-3 py-2 ${className ?? ""}`}>
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}

/** Inline preview of the uploaded NID / document (images embed, PDFs frame). */
function DocumentPreview({ application }: { application: SellerApplication }) {
    const href = absoluteUrl(application.documentUrl);
    const isPdf = application.documentUrl.toLowerCase().split("?")[0].endsWith(".pdf");

    return (
        <div className="mt-1.5 space-y-2">
            {isPdf ? (
                <iframe
                    src={href}
                    title={application.documentName}
                    className="h-72 w-full rounded-lg border border-purple-100 bg-gray-50"
                />
            ) : (
                <a href={href} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- uploaded NID served by the API */}
                    <img
                        src={href}
                        alt={`Uploaded document: ${application.documentName}`}
                        className="max-h-72 rounded-lg border border-purple-100 bg-gray-50 object-contain"
                    />
                </a>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                <span className="truncate">
                    {application.documentName}
                    {application.documentSize > 0
                        ? ` · ${(application.documentSize / (1024 * 1024)).toFixed(2)} MB`
                        : ""}
                </span>
                <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-purple-700 hover:underline"
                >
                    Open original
                </a>
            </div>
        </div>
    );
}
