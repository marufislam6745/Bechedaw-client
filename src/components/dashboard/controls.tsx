"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

import { cn } from "cn";
import { ChevronDown, Search } from "lucide-react";

/* --------------------------------------------------------------- buttons */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "link";

const btnVariants: Record<BtnVariant, string> = {
    primary:
        "bg-purple-700 text-white hover:bg-purple-800 shadow-sm shadow-purple-200",
    secondary:
        "border border-purple-200 bg-white text-purple-700 hover:bg-purple-50",
    ghost: "text-gray-600 hover:bg-purple-50 hover:text-purple-700",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
    success: "bg-emerald-600 text-white hover:bg-emerald-700",
    link: "text-purple-700 underline-offset-4 hover:underline",
};

export function Btn({
    variant = "primary",
    className,
    children,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
    return (
        <button
            type="button"
            className={cn(
                "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-purple-300 disabled:cursor-not-allowed disabled:opacity-50",
                btnVariants[variant],
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function IconButton({
    className,
    label,
    children,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-gray-500 transition outline-none hover:bg-purple-50 hover:text-purple-700 focus-visible:ring-2 focus-visible:ring-purple-300 disabled:opacity-40",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

/* --------------------------------------------------------------- inputs */

export const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-purple-600 focus:ring-4 focus:ring-purple-100";

export function Field({
    label,
    hint,
    children,
    className,
}: {
    label: string;
    hint?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <label className={cn("block", className)}>
            <span className="mb-1.5 block text-sm font-semibold text-gray-700">{label}</span>
            {children}
            {hint ? <span className="mt-1 block text-xs text-gray-500">{hint}</span> : null}
        </label>
    );
}

export const TextInput = forwardRef<
    HTMLInputElement,
    InputHTMLAttributes<HTMLInputElement>
>(function TextInput({ className, ...props }, ref) {
    return <input ref={ref} className={cn(inputClass, className)} {...props} />;
});

export const TextArea = forwardRef<
    HTMLTextAreaElement,
    TextareaHTMLAttributes<HTMLTextAreaElement>
>(function TextArea({ className, ...props }, ref) {
    return (
        <textarea
            ref={ref}
            className={cn(inputClass, "min-h-24 resize-y", className)}
            {...props}
        />
    );
});

export const SelectInput = forwardRef<
    HTMLSelectElement,
    SelectHTMLAttributes<HTMLSelectElement>
>(function SelectInput({ className, children, ...props }, ref) {
    return (
        <div className="relative">
            <select
                ref={ref}
                className={cn(inputClass, "cursor-pointer appearance-none pr-9", className)}
                {...props}
            >
                {children}
            </select>
            <ChevronDown
                size={16}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                aria-hidden
            />
        </div>
    );
});

/* -------------------------------------------------------------- filters */

export function SearchInput({
    value,
    onChange,
    placeholder = "Search…",
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}) {
    return (
        <div className={cn("relative w-full sm:max-w-xs", className)}>
            <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-purple-400"
                aria-hidden
            />
            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
                className={cn(inputClass, "pl-9")}
            />
        </div>
    );
}

export function SelectFilter<T extends string>({
    value,
    onChange,
    options,
    label,
    className,
}: {
    value: T;
    onChange: (value: T) => void;
    options: { value: T; label: string }[];
    label: string;
    className?: string;
}) {
    return (
        <div className={cn("w-full sm:w-48", className)}>
            <SelectInput
                value={value}
                aria-label={label}
                onChange={(event) => onChange(event.target.value as T)}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </SelectInput>
        </div>
    );
}

export function SegmentedControl<T extends string>({
    value,
    onChange,
    options,
    className,
    ariaLabel,
}: {
    value: T;
    onChange: (value: T) => void;
    options: { value: T; label: string }[];
    className?: string;
    ariaLabel?: string;
}) {
    return (
        <div
            role="group"
            aria-label={ariaLabel}
            className={cn(
                "inline-flex flex-wrap gap-1 rounded-xl bg-purple-50 p-1",
                className,
            )}
        >
            {options.map((option) => {
                const active = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        aria-pressed={active}
                        className={cn(
                            "rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm",
                            active
                                ? "bg-white text-purple-700 shadow-sm ring-1 ring-purple-100"
                                : "text-gray-500 hover:text-purple-700",
                        )}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}

/* ------------------------------------------------------------- progress */

const progressTone = {
    purple: "bg-purple-600",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
    sky: "bg-sky-500",
    indigo: "bg-indigo-500",
};

export function ProgressBar({
    value,
    max = 100,
    tone = "purple",
    label,
    showValue = false,
    className,
}: {
    value: number;
    max?: number;
    tone?: keyof typeof progressTone;
    label?: string;
    showValue?: boolean;
    className?: string;
}) {
    const percent = Math.min(Math.max((value / max) * 100, 0), 100);

    return (
        <div className={cn("w-full", className)}>
            {(label || showValue) && (
                <div className="mb-1 flex items-center justify-between gap-2 text-xs text-gray-500">
                    {label ? <span>{label}</span> : <span />}
                    {showValue ? <span className="font-semibold text-gray-700">{Math.round(percent)}%</span> : null}
                </div>
            )}
            <div
                role="progressbar"
                aria-valuenow={Math.round(percent)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={label}
                className="h-2 w-full overflow-hidden rounded-full bg-purple-100"
            >
                <div
                    className={cn("h-full rounded-full transition-all", progressTone[tone])}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}
