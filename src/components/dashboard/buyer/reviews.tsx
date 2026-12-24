"use client";

import { useMemo, useState } from "react";

import { MessageSquare, PenLine, Star, Trash } from "lucide-react";

import { formatDate, formatNumber } from "@/src/lib/format";
import type { Review } from "@/src/lib/mock-data";
import { useDashboard } from "@/src/components/dashboard/store";
import { EmptyState, Panel, PanelBody, PanelHeader, StatCard } from "@/src/components/dashboard/panel";
import { Btn, Field, SelectInput, TextArea } from "@/src/components/dashboard/controls";
import { RatingInput, RatingStars, StatusBadge, Badge } from "@/src/components/dashboard/badge";

export function BuyerReviews() {
    const { reviews, reviewsLoading, reviewsError, products, user, addReview, deleteReview } =
        useDashboard();

    const mine = useMemo(
        () => reviews.filter((review) => review.authorId === user.id),
        [reviews, user],
    );

    const [targetType, setTargetType] = useState<"product" | "seller">("product");
    const [productId, setProductId] = useState("");
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Products arrive from the API after mount; fall back to the first one.
    const selectedProductId = productId || products[0]?.id || "";

    const average = mine.length
        ? mine.reduce((sum, review) => sum + review.rating, 0) / mine.length
        : 0;
    const fiveStar = mine.filter((review) => review.rating === 5).length;

    const submit = async () => {
        if (!selectedProductId || comment.trim().length < 3 || submitting) return;
        setSubmitting(true);
        const created = await addReview({
            productId: selectedProductId,
            rating,
            comment: comment.trim(),
            targetType,
        });
        setSubmitting(false);
        if (created) {
            setComment("");
            setRating(5);
            setFormOpen(false);
        }
    };

    return (
        <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    label="Reviews written"
                    value={formatNumber(mine.length)}
                    icon={MessageSquare}
                    hint="Products and sellers"
                />
                <StatCard
                    label="Average rating"
                    value={average ? average.toFixed(1) : "—"}
                    icon={Star}
                    tone="amber"
                    hint="Out of 5 stars"
                />
                <StatCard
                    label="Five star reviews"
                    value={formatNumber(fiveStar)}
                    icon={PenLine}
                    tone="emerald"
                    hint="Your highest ratings"
                />
            </div>

            <Panel>
                <PanelHeader
                    title="Leave a review"
                    description="Share feedback about a product you bought or about a seller."
                    actions={
                        <Btn onClick={() => setFormOpen((open) => !open)}>
                            <PenLine size={15} /> {formOpen ? "Hide form" : "Write review"}
                        </Btn>
                    }
                />
                {formOpen ? (
                    <PanelBody className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="I want to review">
                                <SelectInput
                                    value={targetType}
                                    onChange={(event) =>
                                        setTargetType(event.target.value as "product" | "seller")
                                    }
                                >
                                    <option value="product">A product</option>
                                    <option value="seller">A seller</option>
                                </SelectInput>
                            </Field>

                            <Field label={targetType === "product" ? "Product" : "Seller"}>
                                <SelectInput
                                    value={selectedProductId}
                                    onChange={(event) => setProductId(event.target.value)}
                                >
                                    {products.map((product) => (
                                        <option key={product.id} value={product.id}>
                                            {targetType === "product"
                                                ? product.title
                                                : product.seller}
                                        </option>
                                    ))}
                                </SelectInput>
                            </Field>
                        </div>

                        <div className="space-y-2">
                            <span className="block text-sm font-semibold text-gray-700">Rating</span>
                            <RatingInput value={rating} onChange={setRating} />
                        </div>

                        <Field label="Your review">
                            <TextArea
                                value={comment}
                                onChange={(event) => setComment(event.target.value)}
                                placeholder="What did you like or dislike?"
                                rows={4}
                            />
                        </Field>

                        <div className="flex flex-wrap gap-2">
                            <Btn
                                onClick={() => void submit()}
                                disabled={comment.trim().length < 3 || submitting}
                            >
                                {submitting ? "Publishing…" : "Publish review"}
                            </Btn>
                            <Btn variant="ghost" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Btn>
                        </div>
                    </PanelBody>
                ) : null}
            </Panel>

            <Panel>
                <PanelHeader
                    title="My reviews"
                    description="Everything you have published as a buyer."
                />
                {reviewsLoading ? (
                    <div className="space-y-3 px-4 pb-5 sm:px-5">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <div key={index} className="h-16 animate-pulse rounded-lg bg-purple-50" />
                        ))}
                    </div>
                ) : reviewsError ? (
                    <EmptyState
                        icon={MessageSquare}
                        title="Could not load your reviews"
                        description={reviewsError}
                    />
                ) : mine.length === 0 ? (
                    <EmptyState
                        icon={Star}
                        title="You have not reviewed anything yet"
                        description="Your published reviews will appear here."
                        action={
                            <Btn onClick={() => setFormOpen(true)}>
                                <PenLine size={15} /> Write your first review
                            </Btn>
                        }
                    />
                ) : (
                    <ul className="divide-y divide-purple-50">
                        {mine.map((review) => (
                            <ReviewRow key={review.id} review={review} onDelete={() => void deleteReview(review.id)} />
                        ))}
                    </ul>
                )}
            </Panel>
        </div>
    );
}

function ReviewRow({ review, onDelete }: { review: Review; onDelete: () => void }) {
    return (
        <li className="px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                            {review.productName}
                        </span>
                        <Badge tone={review.targetType === "seller" ? "indigo" : "purple"}>
                            {review.targetType === "seller" ? "Seller" : "Product"}
                        </Badge>
                        <StatusBadge status={review.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                        <RatingStars value={review.rating} />
                        <span className="text-xs text-gray-400">{formatDate(review.date)}</span>
                        {review.verified ? (
                            <Badge tone="emerald">Verified account</Badge>
                        ) : null}
                    </div>
                </div>
                <Btn
                    variant="ghost"
                    className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                    onClick={onDelete}
                >
                    <Trash size={14} /> Delete
                </Btn>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-gray-600">{review.comment}</p>

            {review.reply ? (
                <div className="mt-3 rounded-xl bg-purple-50 px-3 py-2.5">
                    <p className="text-[11px] font-semibold tracking-wide text-purple-600 uppercase">
                        Seller replied
                    </p>
                    <p className="mt-1 text-sm text-purple-900">{review.reply}</p>
                </div>
            ) : null}
        </li>
    );
}
