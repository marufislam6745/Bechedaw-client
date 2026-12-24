"use client";

import { useMemo, useState } from "react";

import {
    MessageSquare,
    Star,
    Trash,
    TriangleExclamationPoint,
} from "lucide-react";

import { formatDate, formatNumber } from "@/src/lib/format";
import type { Review, ReviewStatus } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, SearchInput, SelectFilter, TextArea, Field } from "@/src/components/dashboard/controls";
import { Toolbar } from "@/src/components/dashboard/table";
import { Badge, RatingStars, StatusBadge } from "@/src/components/dashboard/badge";
import { Modal } from "@/src/components/dashboard/modal";

type StatusFilter = "all" | ReviewStatus;

const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All reviews" },
    { value: "published", label: "Published" },
    { value: "pending", label: "Pending" },
    { value: "flagged", label: "Flagged" },
];

export function SellerReviews() {
    const {
        reviews,
        reviewsLoading,
        reviewsError,
        user,
        setReviewStatus,
        setReviewReply,
        deleteReview,
    } = useDashboard();

    // The server already scopes the feed to this seller's products (plus the
    // reviews they wrote themselves), so only keep the ones on their listings.
    const mine = useMemo(
        () => reviews.filter((review) => review.sellerId === user.id),
        [reviews, user.id],
    );

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [replying, setReplying] = useState<Review | null>(null);
    const [replyDraft, setReplyDraft] = useState("");
    const [savingReply, setSavingReply] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState<Review | null>(null);

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return mine.filter((review) => {
            const matchesStatus = status === "all" || review.status === status;
            const matchesQuery =
                !needle ||
                review.productName.toLowerCase().includes(needle) ||
                review.author.toLowerCase().includes(needle) ||
                review.comment.toLowerCase().includes(needle);
            return matchesStatus && matchesQuery;
        });
    }, [mine, query, status]);

    const stats = useMemo(() => {
        const published = mine.filter((review) => review.status === "published");
        const average = mine.length
            ? mine.reduce((sum, review) => sum + review.rating, 0) / mine.length
            : 0;
        const distribution = [5, 4, 3, 2, 1].map((star) => ({
            star,
            count: mine.filter((review) => Math.round(review.rating) === star).length,
        }));
        return {
            average,
            total: mine.length,
            published: published.length,
            pending: mine.filter((review) => review.status === "pending").length,
            flagged: mine.filter((review) => review.status === "flagged").length,
            responded: mine.filter((review) => review.reply && review.reply.length > 0).length,
            distribution,
        };
    }, [mine]);

    function openReply(review: Review) {
        setReplying(review);
        setReplyDraft(review.reply ?? "");
    }

    async function saveReply() {
        if (!replying || savingReply) return;
        setSavingReply(true);
        const saved = await setReviewReply(replying.id, replyDraft.trim());
        setSavingReply(false);
        if (saved) {
            setReplying(null);
            setReplyDraft("");
        }
    }

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Average rating"
                    value={stats.average ? stats.average.toFixed(1) : "—"}
                    icon={Star}
                    hint={`Across ${formatNumber(stats.total)} reviews`}
                />
                <StatCard
                    label="Published"
                    value={formatNumber(stats.published)}
                    icon={MessageSquare}
                    tone="emerald"
                    hint={`${stats.responded} with a reply`}
                />
                <StatCard
                    label="Pending review"
                    value={formatNumber(stats.pending)}
                    icon={Star}
                    tone="amber"
                    hint="Waiting for moderation"
                />
                <StatCard
                    label="Flagged"
                    value={formatNumber(stats.flagged)}
                    icon={TriangleExclamationPoint}
                    tone="rose"
                    hint="Needs your attention"
                />
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
                <Panel>
                    <PanelHeader
                        title="Rating breakdown"
                        description="How buyers scored your products."
                    />
                    <PanelBody className="space-y-3">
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
                    </PanelBody>
                </Panel>

                <Panel>
                    <PanelHeader
                        title="Customer reviews"
                        description="Reply to buyers, publish pending reviews or remove violations."
                    />
                    <Toolbar>
                        <SearchInput
                            value={query}
                            onChange={setQuery}
                            placeholder="Search product, reviewer or text…"
                        />
                        <SelectFilter
                            label="Filter by status"
                            value={status}
                            onChange={setStatus}
                            options={statusOptions}
                            className="sm:ml-auto"
                        />
                    </Toolbar>

                    {reviewsLoading ? (
                        <div className="space-y-3 px-4 pb-5 sm:px-5">
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-16 animate-pulse rounded-lg bg-purple-50"
                                />
                            ))}
                        </div>
                    ) : reviewsError ? (
                        <EmptyState
                            icon={MessageSquare}
                            title="Could not load reviews"
                            description={reviewsError}
                        />
                    ) : visible.length === 0 ? (
                        <EmptyState
                            icon={MessageSquare}
                            title="No reviews found"
                            description={
                                mine.length === 0
                                    ? "Reviews left on your products will appear here."
                                    : "No reviews match the current filter."
                            }
                        />
                    ) : (
                        <ul className="divide-y divide-purple-50">
                            {visible.map((review) => (
                                <li key={review.id} className="px-4 py-4 sm:px-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-semibold text-gray-900">
                                                    {review.author}
                                                </span>
                                                <RatingStars value={review.rating} size={13} />
                                                <StatusBadge status={review.status} />
                                                {review.verified ? (
                                                    <Badge tone="emerald">Verified account</Badge>
                                                ) : null}
                                            </div>
                                            <p className="mt-1 text-xs text-gray-500">
                                                {review.productName} · {formatDate(review.date)}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {review.status !== "published" ? (
                                                <Btn
                                                    variant="success"
                                                    className="h-8 px-2 text-xs"
                                                    onClick={() =>
                                                        void setReviewStatus(review.id, "published")
                                                    }
                                                >
                                                    Publish
                                                </Btn>
                                            ) : null}
                                            {review.status !== "flagged" ? (
                                                <Btn
                                                    variant="secondary"
                                                    className="h-8 px-2 text-xs"
                                                    onClick={() =>
                                                        void setReviewStatus(review.id, "flagged")
                                                    }
                                                >
                                                    Flag
                                                </Btn>
                                            ) : null}
                                            <Btn
                                                variant="secondary"
                                                className="h-8 px-2 text-xs"
                                                onClick={() => openReply(review)}
                                            >
                                                {review.reply ? "Edit reply" : "Reply"}
                                            </Btn>
                                            <Btn
                                                variant="ghost"
                                                className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                                                onClick={() => setConfirmDelete(review)}
                                            >
                                                <Trash size={13} /> Remove
                                            </Btn>
                                        </div>
                                    </div>

                                    <p className="mt-2 text-sm text-gray-700">{review.comment}</p>

                                    {review.reply ? (
                                        <div className="mt-2 rounded-lg bg-purple-50 px-3 py-2 text-sm text-purple-900">
                                            <span className="text-xs font-semibold uppercase tracking-wide text-purple-500">
                                                Your reply
                                            </span>
                                            <p className="mt-0.5">{review.reply}</p>
                                        </div>
                                    ) : null}
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>

            {/* Reply modal */}
            <Modal
                open={Boolean(replying)}
                onClose={() => setReplying(null)}
                title="Reply to review"
                description={replying ? `${reviewerLine(replying)}` : undefined}
                footer={
                    <>
                        <Btn variant="secondary" onClick={() => setReplying(null)}>
                            Cancel
                        </Btn>
                        <Btn
                            variant="primary"
                            disabled={!replyDraft.trim() || savingReply}
                            onClick={() => void saveReply()}
                        >
                            {savingReply ? "Saving…" : "Publish reply"}
                        </Btn>
                    </>
                }
            >
                {replying ? (
                    <div className="space-y-4">
                        <blockquote className="rounded-lg bg-purple-50 px-3 py-2 text-sm text-gray-700">
                            <span className="flex items-center gap-2">
                                <RatingStars value={replying.rating} size={13} />
                                <span className="text-xs text-gray-500">
                                    {formatDate(replying.date)}
                                </span>
                            </span>
                            <p className="mt-1">{replying.comment}</p>
                        </blockquote>

                        <Field
                            label="Your reply"
                            hint="Replies are public and shown under the review."
                        >
                            <TextArea
                                value={replyDraft}
                                onChange={(event) => setReplyDraft(event.target.value)}
                                placeholder="Thank you for your feedback…"
                            />
                        </Field>
                    </div>
                ) : null}
            </Modal>

            {/* Delete confirmation */}
            <Modal
                open={Boolean(confirmDelete)}
                onClose={() => setConfirmDelete(null)}
                title="Remove this review?"
                description="The review disappears from your product page permanently."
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
                            <strong>{confirmDelete.author}</strong> on{" "}
                            {confirmDelete.productName}
                        </p>
                        <p className="text-gray-500">{confirmDelete.comment}</p>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}

function reviewerLine(review: Review): string {
    return `${review.author} · ${review.productName}`;
}
