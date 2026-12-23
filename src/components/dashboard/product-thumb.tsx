"use client";

import { Package } from "lucide-react";
import { useState } from "react";

import { cn } from "cn";

/**
 * Product cover image with a graceful fallback.
 *
 * Replaces the old emoji placeholders: renders the API supplied image URL and
 * falls back to a package icon when the URL is missing or fails to load.
 */
export function ProductThumb({
    src,
    alt,
    className,
}: {
    src: string;
    alt: string;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);

    const showImage = Boolean(src) && !failed;

    return (
        <span
            className={cn(
                "flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-purple-50 text-purple-500",
                className,
            )}
        >
            {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt={alt}
                    className="size-full object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                <Package className="size-4" aria-hidden />
            )}
        </span>
    );
}
