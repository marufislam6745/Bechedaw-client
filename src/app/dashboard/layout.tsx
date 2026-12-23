/**
 * Root segment for the three role based dashboards.
 *
 * The whole subtree is rendered per request because every page reads the
 * authenticated session (see `src/lib/dal.ts`).
 */
export const dynamic = "force-dynamic";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
