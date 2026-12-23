"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "cn";
import { X } from "lucide-react";

type ModalProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: "sm" | "md" | "lg";
    className?: string;
};

const sizeClass = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
};

/** Lightweight accessible dialog used for create / edit / confirm flows. */
export function Modal({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    size = "md",
    className,
}: ModalProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    // Keep the latest onClose in a ref so the open-effect below never needs it
    // as a dependency. Call sites pass inline arrows (new identity every
    // render); depending on it re-ran the effect on every keystroke and
    // panelRef.current?.focus() stole focus from form inputs.
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        onCloseRef.current = onClose;
    });

    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCloseRef.current();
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

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-80 flex items-end justify-center overflow-y-auto p-4 sm:items-center">
            <div
                className="fixed inset-0 bg-gray-900/40 backdrop-blur-[2px]"
                onClick={onClose}
                aria-hidden
            />
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                className={cn(
                    "relative w-full rounded-t-3xl bg-white shadow-2xl shadow-purple-900/20 outline-none sm:rounded-3xl",
                    sizeClass[size],
                    className,
                )}
            >
                <header className="flex items-start justify-between gap-4 border-b border-purple-50 px-5 py-4">
                    <div className="min-w-0">
                        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
                        {description ? (
                            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">{description}</p>
                        ) : null}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-full p-1.5 text-gray-500 transition hover:bg-purple-50 hover:text-purple-700"
                    >
                        <X size={18} />
                    </button>
                </header>

                <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>

                {footer ? (
                    <footer className="flex flex-col-reverse gap-2 border-t border-purple-50 px-5 py-4 sm:flex-row sm:justify-end">
                        {footer}
                    </footer>
                ) : null}
            </div>
        </div>
    );
}
