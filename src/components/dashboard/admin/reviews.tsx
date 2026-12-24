"use client";

import { useMemo, useState } from "react";

import {
    Eye,
    Flag,
    MessageSquare,
    SearchX,
    Star,
    Trash,
    TriangleAlert,
    UserCheck,
} from "lucide-react";

import { formatDate, formatNumber, initials } from "@/src/lib/format";
import type { Review, ReviewStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter } from "@/src/components/dashboard/controls";
import { DataTable, Toolbar, type Column } from "@/src/components/dashboard/table";
import { Badge, RatingStars, StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | ReviewStatus;
type RatingFilter = "all" | "5" | "4" | "3" | "2" | "1";

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Any status" },
    { value: "published", label: "Published" },
    { value: "pending", label: "Pending" },
    { value: "flagged", label: "Flagged" },
];

const ratingOptions: { value: RatingFilter; label: string }[] = [
    { value: "all", label: "Any rating" },
    { value: "5", label: "5 stars" },
    { value: "4", label: "4 stars" },
    { value: "3", label: "3 stars" },
    { value: "2", label: "2 stars" },
    { value: "1", label: "1 star" },
];

export function AdminReviews() {
    const { reviews, reviewsLoading, reviewsError, setReviewStatus, deleteReview } =
        useDashboard();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [rating, setRating] = useState<RatingFilter>("all");
    const [selected, setSelected] = useState<Review | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<Review | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return reviews.filter((review) => {
            const matchesStatus = status === "all" || review.status === status;
            const matchesRating = rating === "all" || review.rating === Number(rating);
            const matchesQuery =
                !needle ||
                review.author.toLowerCase().includes(needle) ||
                review.productName.toLowerCase().includes(needle) ||
                review.seller.toLowerCase().includes(needle) ||
                review.comment.toLowerCase().includes(needle);
            return matchesStatus && matchesRating && matchesQuery;
        });
    }, [reviews, query, status, rating]);

    const stats = useMemo(() => {
        const total = reviews.length;
        const average = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0;
        const count = (predicate: (review: Review) => boolean) =>
            reviews.filter(predicate).length;

        return {
            total,
            average,
            published: count((review) => review.status === "published"),
            pending: count((review) => review.status === "pending"),
            flagged: count((review) => review.status === "flagged"),
            replied: count((review) => Boolean(review.reply)),
            sellers: new Set(reviews.map((review) => review.sellerId)).size,
            distribution: [5, 4, 3, 2, 1].map((star) => ({
                star,
                count: count((review) => Math.round(review.rating) === star),
            })),
        };
    }, [reviews]);

    const columns: Column<Review>[] = [
        {
            key: "reviewer",
            header: "Reviewer",
            render: (review) => (
                <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 text-xs font-bold text-white">
                        {initials(review.author)}
                    </span>
                    <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                            <span className="truncate font-semibold text-gray-900">
                                {review.author}
                            </span>
                            {review.verified ? (
                                <Badge tone="emerald">Verified</Badge>
                            ) : null}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                            {review.targetType === "seller" ? "Seller review" : "Product review"}
                        </span>
                    </span>
                </div>
            ),
        },
        {
            key: "product",
            header: "Product / Seller",
            render: (review) => (
                <span className="min-w-0">
                    <span className="block truncate font-medium text-gray-800">
                        {review.productName}
                    </span>
                    <span className="block truncate text-xs text-gray-500">{review.seller}</span>
                </span>
            ),
        },
        {
            key: "rating",
            header: "Rating",
            render: (review) => (
                <span className="flex items-center gap-1.5">
                    <RatingStars value={review.rating} size={12} />
                    <span className="text-xs text-gray-500">{review.rating}</span>
                </span>
            ),
        },
        {
            key: "comment",
            header: "Review",
            hideOnMobile: true,
            render: (review) => (
                <span className="block max-w-[22rem] truncate text-sm text-gray-600">
                    {review.comment}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (review) => <StatusBadge status={review.status} />,
        },
        {
            key: "date",
            header: "Date",
            hideOnMobile: true,
            render: (review) => <span className="text-gray-500">{formatDate(review.date)}</span>,
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (review) => (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs"
                        onClick={() => setSelected(review)}
                    >
                        <Eye size={14} /> View
                    </Btn>
                    {review.status !== "published" ? (
                        <Btn
                            variant="success"
                            className="h-8 px-2 text-xs"
                            onClick={() => void setReviewStatus(review.id, "published")}
                        >
                            <UserCheck size={13} /> Publish
                        </Btn>
                    ) : (
                        <Btn
                            variant="secondary"
                            className="h-8 px-2 text-xs"
                            onClick={() => void setReviewStatus(review.id, "flagged")}
                        >
                            <Flag size={13} /> Flag
                        </Btn>
                    )}
                    <Btn
                        variant="ghost"
                        className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                        onClick={() => setConfirmDelete(review)}
                    >
                        <Trash size={13} />
                    </Btn>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total reviews"
                    value={formatNumber(stats.total)}
                    icon={MessageSquare}
                    hint={`Across ${formatNumber(stats.sellers)} sellers`}
                />
                <StatCard
                    label="Average rating"
                    value={stats.average ? stats.average.toFixed(1) : "—"}
                    icon={Star}
                    tone="amber"
                    hint="Out of 5 stars"
                />
                <StatCard
                    label="Published"
                    value={formatNumber(stats.published)}
                    icon={UserCheck}
                    tone="emerald"
                    hint={`${formatNumber(stats.replied)} with a seller reply`}
                />
                <StatCard
                    label="Flagged"
                    value={formatNumber(stats.flagged)}
                    icon={TriangleAlert}
                    tone="rose"
                    hint={`${formatNumber(stats.pending)} awaiting moderation`}
                />
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
                <Panel>
                    <PanelHeader
                        title="Rating breakdown"
                        description="How buyers scored products on Bechedaw.com."
                    />
                    <div className="space-y-3 px-4 py-4 sm:px-5">
                        <div className="flex items-center gap-4">
                            <span className="text-4xl font-bold tracking-tight text-gray-900">
                                {stats.average ? stats.average.toFixed(1) : "—"}
                            </span>
                            <div className="min-w-0">
                                <RatingStars value={stats.average} size={16} />
                                <p className="mt-1 text-xs text-gray-500">
                                    {formatNumber(stats.total)} total reviews
                                </p>
                            </div>
                        </div>

                        <ul className="space-y-2 pt-1">
                            {stats.distribution.map((row) => (
                                <li key={row.star} className="flex items-center gap-3 text-xs">
                                    <span className="flex w-8 shrink-0 items-center gap-1 text-gray-500">
                                        {row.star}
                                        <Star size={11} className="fill-amber-400 text-amber-400" />
                                    </span>
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-purple-100">
                                        <span
                                            className="block h-full rounded-full bg-amber-400"
                                            style={{
                                                width: `${stats.total ? (row.count / stats.total) * 100 : 0}%`,
                                            }}
                                        />
                                    </span>
                                    <span className="w-6 shrink-0 text-right tabular-nums text-gray-500">
                                        {row.count}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Panel>

                <Panel>
                    <PanelHeader
                        title="All reviews"
                        description="Every review submitted on the platform, newest first."
                    />
                    <Toolbar>
                        <SearchInput
                            value={query}
                            onChange={setQuery}
                            placeholder="Search reviewer, product, seller or text…"
                        />
                        <SelectFilter
                            label="Filter by status"
                            value={status}
                            onChange={setStatus}
                            options={statusOptions}
                        />
                        <SelectFilter
                            label="Filter by rating"
                            value={rating}
                            onChange={setRating}
                            options={ratingOptions}
                            className="sm:ml-auto"
                        />
                    </Toolbar>

                    {reviewsLoading ? (
                        <div className="space-y-3 px-4 pb-5 sm:px-5">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-14 animate-pulse rounded-lg bg-purple-50"
                                />
                            ))}
                        </div>
                    ) : reviewsError ? (
                        <EmptyState
                            icon={TriangleAlert}
                            title="Could not load reviews"
                            description={reviewsError}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            rows={visible}
                            getRowKey={(review) => review.id}
                            emptyTitle="No reviews found"
                            emptyDescription="No reviews match the current search and filters."
                        />
                    )}
                </Panel>
            </div>

            {visible.length === 0 && !reviewsLoading && !reviewsError ? (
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
                                    setRating("all");
                                }}
                            >
                                Reset filters
                            </Btn>
                        }
                    />
                </Panel>
            ) : null}

            {/* Details */}
            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title={selected ? `Review by ${selected.author}` : "Review details"}
                description={selected ? `${selected.productName} · ${selected.seller}` : undefined}
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setSelected(null)}>
                            Close
                        </Btn>
                        {selected && selected.status !== "published" ? (
                            <Btn
                                variant="success"
                                onClick={() => {
                                    if (selected) void setReviewStatus(selected.id, "published");
                                    setSelected(null);
                                }}
                            >
                                <UserCheck size={15} /> Publish
                            </Btn>
                        ) : null}
                    </>
                }
            >
                {selected ? (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <RatingStars value={selected.rating} />
                            <StatusBadge status={selected.status} />
                            <Badge tone={selected.targetType === "seller" ? "indigo" : "purple"}>
                                {selected.targetType === "seller" ? "Seller" : "Product"}
                            </Badge>
                            {selected.verified ? <Badge tone="emerald">Verified account</Badge> : null}
                        </div>

                        <blockquote className="rounded-lg bg-purple-50 px-3 py-2.5 text-sm text-gray-700">
                            {selected.comment}
                        </blockquote>

                        {selected.reply ? (
                            <div className="rounded-lg bg-purple-50 px-3 py-2.5">
                                <p className="text-[11px] font-semibold tracking-wide text-purple-600 uppercase">
                                    Seller replied
                                </p>
                                <p className="mt-1 text-sm text-purple-900">{selected.reply}</p>
                            </div>
                        ) : null}

                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <Info label="Product">{selected.productName}</Info>
                            <Info label="Seller">{selected.seller}</Info>
                            <Info label="Submitted">{formatDate(selected.date)}</Info>
                            <Info label="Last updated">{formatDate(selected.updatedAt)}</Info>
                        </dl>
                    </div>
                ) : null}
            </Modal>

            {/* Delete confirmation */}
            <Modal
                open={Boolean(confirmDelete)}
                onClose={() => setConfirmDelete(null)}
                title="Remove this review?"
                description="The review is deleted permanently from the database."
                size="sm"
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setConfirmDelete(null)}>
                            Keep review
                        </Btn>
                        <Btn
                            variant="danger"
                            onClick={() => {
                                void (async () => {
                                    if (!confirmDelete) return;
                                    const removed = await deleteReview(confirmDelete.id);
                                    if (removed) setConfirmDelete(null);
                                })();
                            }}
                        >
                            <Trash size={15} /> Remove
                        </Btn>
                    </>
                }
            >
                {confirmDelete ? (
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>
                            <strong>{confirmDelete.author}</strong> on {confirmDelete.productName}
                        </p>
                        <p className="text-gray-500">{confirmDelete.comment}</p>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="rounded-lg bg-purple-50/70 px-3 py-2">
            <dt className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">
                {label}
            </dt>
            <dd className="mt-0.5 text-gray-800">{children}</dd>
        </div>
    );
}
