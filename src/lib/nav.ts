import type { LucideIcon } from "lucide-react";
import {
    Activity,
    ChartColumn,
    ClipboardList,
    CreditCard,
    Heart,
    Layers,
    LayoutDashboard,
    MessageSquare,
    Package,
    Star,
    Store,
    TrendingUp,
    Truck,
    UserPlus,
    Users,
} from "lucide-react";

import type { Role } from "@/src/lib/roles";

export type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    /** Small line of copy shown under the page title in the dashboard header. */
    hint?: string;
};

export type NavGroup = {
    title: string;
    hint?: string;
    items: NavItem[];
};

/**
 * Sidebar navigation for each of the three dashboards.
 * The dashboards are completely separate, so every role owns its own menu.
 */
export const NAV: Record<Role, NavGroup[]> = {
    admin: [
        {
            title: "Overview",
            items: [
                {
                    label: "Dashboard",
                    href: "/dashboard/admin",
                    icon: LayoutDashboard,
                    hint: "Platform statistics, revenue and recent activity at a glance",
                },
                {
                    label: "Platform Activity",
                    href: "/dashboard/admin/activities",
                    icon: Activity,
                    hint: "Live feed of everything happening across Bechedaw.com",
                },
            ],
        },
        {
            title: "Management",
            items: [
                {
                    label: "All Users",
                    href: "/dashboard/admin/users",
                    icon: Users,
                    hint: "View, suspend and reactivate buyer and admin accounts",
                },
                {
                    label: "All Sellers",
                    href: "/dashboard/admin/sellers",
                    icon: Store,
                    hint: "Suspend and manage every seller on the platform",
                },
                {
                    label: "All Seller Applications",
                    href: "/dashboard/admin/seller-applications",
                    icon: UserPlus,
                    hint: "Review Become a Seller applications — approve or reject and promote buyers to sellers",
                },
                {
                    label: "Product Listings",
                    href: "/dashboard/admin/products",
                    icon: Package,
                    hint: "Moderate every product listing across all sellers",
                },
            ],
        },
        {
            title: "Commerce",
            items: [
                {
                    label: "Manage Orders",
                    href: "/dashboard/admin/orders",
                    icon: ClipboardList,
                    hint: "Review and moderate every order placed on the platform",
                },
                {
                    label: "Manage Reviews",
                    href: "/dashboard/admin/reviews",
                    icon: Star,
                    hint: "Moderate product and seller reviews across the marketplace",
                },
                {
                    label: "Transactions",
                    href: "/dashboard/admin/transactions",
                    icon: CreditCard,
                    hint: "Every Stripe payment across the whole platform, live from the backend",
                },
            ],
        },
        {
            title: "Insights",
            items: [
                {
                    label: "Analytics",
                    href: "/dashboard/admin/analytics",
                    icon: ChartColumn,
                    hint: "Revenue, orders, traffic and category performance",
                },
            ],
        },
    ],

    user: [
        {
            title: "Overview",
            items: [
                {
                    label: "Dashboard",
                    href: "/dashboard/user",
                    icon: LayoutDashboard,
                    hint: "Your orders, wishlist and account activity in one place",
                },
            ],
        },
        {
            title: "Selling",
            items: [
                {
                    label: "Become a Seller",
                    href: "/dashboard/user/become-seller",
                    icon: Store,
                    hint: "Apply to start selling on Bechedaw.com — business details and NID verification",
                },
            ],
        },
        {
            title: "Shopping",
            items: [
                {
                    label: "Wishlist",
                    href: "/dashboard/user/wishlist",
                    icon: Heart,
                    hint: "Products you saved for later",
                },
            ],
        },
        {
            title: "Orders",
            items: [
                {
                    label: "My Orders",
                    href: "/dashboard/user/orders",
                    icon: Truck,
                    hint: "Track shipments and cancel or remove orders by status",
                },
                {
                    label: "My Payments",
                    href: "/dashboard/user/payments",
                    icon: CreditCard,
                    hint: "Every successful payment — order and transaction IDs",
                },
            ],
        },
        {
            title: "Feedback",
            items: [
                {
                    label: "My Reviews",
                    href: "/dashboard/user/reviews",
                    icon: Star,
                    hint: "Leave and manage your product and seller reviews",
                },
            ],
        },
    ],

    seller: [
        {
            title: "Overview",
            items: [
                {
                    label: "Dashboard",
                    href: "/dashboard/seller",
                    icon: LayoutDashboard,
                    hint: "Sales, earnings and store performance at a glance",
                },
            ],
        },
        {
            title: "Seller Workspace",
            items: [
                {
                    label: "My Products",
                    href: "/dashboard/seller/products",
                    icon: Package,
                    hint: "Create, edit and delete your own product listings",
                },
                {
                    label: "Inventory",
                    href: "/dashboard/seller/inventory",
                    icon: Layers,
                    hint: "Manage stock levels and restock low inventory",
                },
                {
                    label: "Customer Orders",
                    href: "/dashboard/seller/orders",
                    icon: ClipboardList,
                    hint: "Fulfil customer orders and update their status",
                },
                {
                    label: "Sales & Earnings",
                    href: "/dashboard/seller/sales",
                    icon: TrendingUp,
                    hint: "Sales history, revenue and net earnings",
                },
                {
                    label: "Transactions",
                    href: "/dashboard/seller/transactions",
                    icon: CreditCard,
                    hint: "Successful payments for your own products — buyer and payment details",
                },
                {
                    label: "Customer Reviews",
                    href: "/dashboard/seller/reviews",
                    icon: MessageSquare,
                    hint: "Reply to, publish or remove reviews on your products",
                },
            ],
        },
        {
            title: "Buyer Studio",
            hint: "Seller accounts can also shop like any buyer",
            items: [
                {
                    label: "Wishlist",
                    href: "/dashboard/seller/wishlist",
                    icon: Heart,
                    hint: "Products you saved for later",
                },
                {
                    label: "My Orders",
                    href: "/dashboard/seller/my-orders",
                    icon: Truck,
                    hint: "Track, cancel or remove orders you placed as a buyer",
                },
                {
                    label: "My Reviews",
                    href: "/dashboard/seller/my-reviews",
                    icon: Star,
                    hint: "Leave and manage the reviews you wrote as a buyer",
                },
            ],
        },
    ],
};

/** Looks up a nav item (and its group) for the current pathname. */
export function findNavItem(role: Role, pathname: string): {
    item: NavItem | null;
    group: NavGroup | null;
} {
    for (const group of NAV[role]) {
        for (const item of group.items) {
            if (item.href === pathname) return { item, group };
        }
    }
    // Fall back to the closest parent segment (e.g. `/dashboard/user/orders/123`)
    const match = NAV[role]
        .flatMap((group) => group.items.map((item) => ({ item, group })))
        .filter(({ item }) => pathname.startsWith(`${item.href}/`))
        .sort((a, b) => b.item.href.length - a.item.href.length)[0];

    return match ?? { item: null, group: null };
}
