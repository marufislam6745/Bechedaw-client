import type { MetricPoint, CategoryShare } from "@/src/lib/mock-data";
import { cn } from "cn";
import { formatCompact } from "@/src/lib/format";

/* ------------------------------------------------------------ bar chart */

export function BarChart({
    data,
    color = "#7c3aed",
    height = 160,
    formatValue = formatCompact,
    className,
}: {
    data: MetricPoint[];
    color?: string;
    height?: number;
    formatValue?: (value: number) => string;
    className?: string;
}) {
    const max = Math.max(...data.map((point) => point.value), 1);

    return (
        <div className={cn("w-full", className)}>
            <div
                className="flex items-end gap-1.5 sm:gap-2.5"
                style={{ height }}
                role="img"
                aria-label="Bar chart"
            >
                {data.map((point) => (
                    <div
                        key={point.label}
                        className="group relative flex h-full min-w-0 flex-1 items-end"
                        title={`${point.label}: ${formatValue(point.value)}`}
                    >
                        <div
                            className="w-full rounded-t-md transition-all duration-500 group-hover:opacity-80"
                            style={{
                                height: `${Math.max((point.value / max) * 100, 4)}%`,
                                backgroundColor: color,
                            }}
                        />
                        <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded-md bg-gray-900 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white group-hover:block">
                            {formatValue(point.value)}
                        </span>
                    </div>
                ))}
            </div>
            <div className="mt-2 flex gap-1.5 sm:gap-2.5">
                {data.map((point) => (
                    <span
                        key={point.label}
                        className="min-w-0 flex-1 truncate text-center text-[10px] text-gray-400 sm:text-xs"
                    >
                        {point.label}
                    </span>
                ))}
            </div>
        </div>
    );
}

/* ----------------------------------------------------------- line chart */

export function LineChart({
    data,
    color = "#7c3aed",
    height = 180,
    formatValue = formatCompact,
    className,
}: {
    data: MetricPoint[];
    color?: string;
    height?: number;
    formatValue?: (value: number) => string;
    className?: string;
}) {
    const width = 300;
    const chartHeight = 100;
    const max = Math.max(...data.map((point) => point.value), 1);
    const min = Math.min(...data.map((point) => point.value), 0);
    const range = max - min || 1;

    const points = data.map((point, index) => {
        const x = data.length === 1 ? width / 2 : (index / (data.length - 1)) * width;
        const y = chartHeight - ((point.value - min) / range) * (chartHeight - 10) - 5;
        return { x, y, ...point };
    });

    const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
    const area = `${path} L ${points[points.length - 1]?.x ?? 0} ${chartHeight} L ${points[0]?.x ?? 0} ${chartHeight} Z`;
    const gradientId = `line-grad-${color.replace(/[^a-z0-9]/gi, "")}`;

    return (
        <div className={cn("w-full", className)}>
            <div style={{ height }} className="w-full">
                <svg
                    viewBox={`0 0 ${width} ${chartHeight}`}
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                    role="img"
                    aria-label="Line chart"
                >
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
                        </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75, 1].map((ratio) => (
                        <line
                            key={ratio}
                            x1="0"
                            x2={width}
                            y1={chartHeight * ratio}
                            y2={chartHeight * ratio}
                            stroke="#f3e8ff"
                            strokeWidth="1"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}

                    <path d={area} fill={`url(#${gradientId})`} />
                    <path
                        d={path}
                        fill="none"
                        stroke={color}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                    />

                    {points.map((point) => (
                        <circle
                            key={point.label}
                            cx={point.x}
                            cy={point.y}
                            r="2.5"
                            fill="#ffffff"
                            stroke={color}
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                        >
                            <title>{`${point.label}: ${formatValue(point.value)}`}</title>
                        </circle>
                    ))}
                </svg>
            </div>

            <div className="mt-2 flex justify-between gap-1">
                {data.map((point) => (
                    <span
                        key={point.label}
                        className="min-w-0 flex-1 truncate text-center text-[10px] text-gray-400 sm:text-xs"
                    >
                        {point.label}
                    </span>
                ))}
            </div>
        </div>
    );
}

/* ----------------------------------------------------------- donut chart */

export function DonutChart({
    segments,
    size = 150,
    thickness = 18,
    centerLabel,
    centerValue,
    className,
}: {
    segments: CategoryShare[];
    size?: number;
    thickness?: number;
    centerLabel?: string;
    centerValue?: string;
    className?: string;
}) {
    const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
    const radius = (size - thickness) / 2;
    const circumference = 2 * Math.PI * radius;

    /* Pre-compute every arc's dash offset so the render body stays immutable. */
    const arcs = segments.map((segment, index) => {
        const length = (segment.value / total) * circumference;
        const consumed = segments
            .slice(0, index)
            .reduce((sum, entry) => sum + (entry.value / total) * circumference, 0);
        return { segment, length, dashOffset: -consumed };
    });

    return (
        <div className={cn("flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6", className)}>
            <div className="relative shrink-0" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Share chart">
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="#f5f3ff"
                        strokeWidth={thickness}
                    />
                    {arcs.map(({ segment, length, dashOffset }) => (
                        <circle
                            key={segment.name}
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke={segment.color}
                            strokeWidth={thickness}
                            strokeDasharray={`${length} ${circumference - length}`}
                            strokeDashoffset={dashOffset}
                            strokeLinecap="butt"
                        >
                            <title>{`${segment.name}: ${segment.value}%`}</title>
                        </circle>
                    ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {centerValue ? (
                        <span className="text-lg font-bold text-gray-900">{centerValue}</span>
                    ) : null}
                    {centerLabel ? (
                        <span className="text-[11px] text-gray-500">{centerLabel}</span>
                    ) : null}
                </div>
            </div>

            <ul className="w-full space-y-2">
                {segments.map((segment) => (
                    <li key={segment.name} className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2 text-gray-600">
                            <span
                                className="size-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: segment.color }}
                                aria-hidden
                            />
                            <span className="truncate">{segment.name}</span>
                        </span>
                        <span className="shrink-0 font-semibold text-gray-900">{segment.value}%</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/* -------------------------------------------------------------- sparkline */

export function Sparkline({
    values,
    color = "#7c3aed",
    className,
}: {
    values: number[];
    color?: string;
    className?: string;
}) {
    const width = 120;
    const height = 32;
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = max - min || 1;

    const path = values
        .map((value, index) => {
            const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
            const y = height - ((value - min) / range) * (height - 4) - 2;
            return `${index === 0 ? "M" : "L"} ${x} ${y}`;
        })
        .join(" ");

    return (
        <svg
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            className={cn("h-8 w-full", className)}
            aria-hidden
        >
            <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
}
