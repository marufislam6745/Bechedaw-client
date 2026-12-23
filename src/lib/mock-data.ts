import type { AccountStatus, Role } from "@/src/lib/roles";

export type { AccountStatus };

/**
 * Seed data for the role based dashboards.
 *
 * The dashboards are fully interactive: every widget reads from the shared
 * `DashboardStore` (see `src/components/dashboard/store.tsx`). Products and
 * platform users/sellers are loaded from and persisted to the Express API
 * (see `src/lib/api.ts`); the constants below only seed the domains the API
 * does not expose yet (orders, transactions, reviews, activity).
 */

/* ------------------------------------------------------------------ types */

export type ProductStatus = "active" | "draft" | "pending" | "out-of-stock" | "inactive";
export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "completed" | "pending" | "failed" | "refunded";
export type ReviewStatus = "published" | "pending" | "flagged";
export type SellerStatus = "active" | "suspended" | "pending";
export type TransactionType = "payment" | "payout" | "refund" | "commission";

export type ProductCondition = "new" | "used";

export type Product = {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    condition: ProductCondition;
    image: string;
    location: string;
    quantity: number;
    sellerId: string;
    seller: string;
    status: ProductStatus;
    createdAt: string;
    updatedAt: string;
};

/** Status shown in the UI: an active listing with no stock reads as out of stock. */
export function productDisplayStatus(product: Product): ProductStatus {
    if (product.status !== "active") return product.status;
    return product.quantity <= 0 ? "out-of-stock" : "active";
}

export type Order = {
    id: string;
    productId: string;
    productName: string;
    emoji: string;
    qty: number;
    total: number;
    date: string;
    status: OrderStatus;
    buyerId: string;
    buyer: string;
    sellerId: string;
    seller: string;
    payment: PaymentStatus;
    method: string;
    address: string;
};

export type PlatformUser = {
    id: string;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
    emailVerified: boolean;
    createdAt: string;
    updatedAt: string;
};

/** A platform user with the `seller` role plus their live listing count. */
export type SellerProfile = PlatformUser & {
    products: number;
};

export type Transaction = {
    id: string;
    date: string;
    orderId: string;
    type: TransactionType;
    amount: number;
    method: string;
    status: PaymentStatus;
    customer: string;
    seller: string;
};

export type Review = {
    id: string;
    productId: string;
    productName: string;
    author: string;
    authorId: string;
    rating: number;
    date: string;
    comment: string;
    status: ReviewStatus;
    reply?: string;
    verified: boolean;
    targetType: "product" | "seller";
};

export type ActivityType =
    | "user"
    | "seller"
    | "product"
    | "order"
    | "payment"
    | "review"
    | "system";

export type Activity = {
    id: string;
    type: ActivityType;
    message: string;
    actor: string;
    time: string;
    tone: "success" | "warning" | "danger" | "info";
};

export type MetricPoint = { label: string; value: number };
export type CategoryShare = { name: string; value: number; color: string };

export type CartItem = { productId: string; qty: number };

/* --------------------------------------------------------------- helpers */

const now = Date.now();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** ISO timestamp `h` hours ago (or `d` days ago when `hours` is undefined). */
function ago(hours?: number): string {
    const ms = hours === undefined ? DAY : hours * HOUR;
    return new Date(now - ms).toISOString();
}

/* ----------------------------------------------------------- seed: orders */

export const seedOrders: Order[] = [
    {
        id: "ORD-1041",
        productId: "prd-1",
        productName: "Aurora Wireless Headphones",
        emoji: "🎧",
        qty: 1,
        total: 129,
        date: ago(4),
        status: "processing",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-1",
        seller: "Nova Tech Hub",
        payment: "completed",
        method: "Card",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
    {
        id: "ORD-1040",
        productId: "prd-6",
        productName: "Harvest Organic Green Tea",
        emoji: "🍵",
        qty: 3,
        total: 54,
        date: ago(20),
        status: "shipped",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-4",
        seller: "Green Leaf Market",
        payment: "completed",
        method: "bKash",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
    {
        id: "ORD-1039",
        productId: "prd-3",
        productName: "Terra Ceramic Planter Set",
        emoji: "🪴",
        qty: 2,
        total: 84,
        date: ago(52),
        status: "delivered",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-2",
        seller: "Aurora Home",
        payment: "completed",
        method: "Card",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
    {
        id: "ORD-1038",
        productId: "prd-2",
        productName: "Nimbus Mechanical Keyboard",
        emoji: "⌨️",
        qty: 1,
        total: 89,
        date: ago(76),
        status: "cancelled",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-1",
        seller: "Nova Tech Hub",
        payment: "refunded",
        method: "Card",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
    {
        id: "ORD-1037",
        productId: "prd-7",
        productName: "Lumen Desk Lamp",
        emoji: "💡",
        qty: 1,
        total: 54,
        date: ago(9),
        status: "pending",
        buyerId: "usr-5",
        buyer: "Nusrat Jahan",
        sellerId: "sel-6",
        seller: "Lumen Studio",
        payment: "pending",
        method: "Nagad",
        address: "Jail Road, Rangpur",
    },
    {
        id: "ORD-1036",
        productId: "prd-9",
        productName: "Zenith Stainless Steel Bottle",
        emoji: "🥤",
        qty: 2,
        total: 52,
        date: ago(30),
        status: "delivered",
        buyerId: "usr-2",
        buyer: "Tanvir Hossain",
        sellerId: "sel-6",
        seller: "Lumen Studio",
        payment: "completed",
        method: "bKash",
        address: "Khalishpur, Khulna",
    },
    {
        id: "ORD-1035",
        productId: "prd-8",
        productName: "Trailblazer Canvas Backpack",
        emoji: "🎒",
        qty: 1,
        total: 58,
        date: ago(14),
        status: "shipped",
        buyerId: "usr-7",
        buyer: "Farhana Karim",
        sellerId: "sel-3",
        seller: "Pixel Wears",
        payment: "completed",
        method: "Card",
        address: "Nathullabad, Barishal",
    },
    {
        id: "ORD-1034",
        productId: "prd-12",
        productName: "Flex Resistance Band Kit",
        emoji: "🏋️",
        qty: 1,
        total: 35,
        date: ago(44),
        status: "delivered",
        buyerId: "usr-9",
        buyer: "Sumaiya Aktar",
        sellerId: "sel-4",
        seller: "Green Leaf Market",
        payment: "completed",
        method: "bKash",
        address: "Kandirpar, Cumilla",
    },
    {
        id: "ORD-1033",
        productId: "prd-5",
        productName: "Stride Everyday Sneakers",
        emoji: "👟",
        qty: 1,
        total: 65,
        date: ago(2),
        status: "pending",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-3",
        seller: "Pixel Wears",
        payment: "pending",
        method: "Card",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
    {
        id: "ORD-1032",
        productId: "prd-11",
        productName: "Meadow Scented Candle Trio",
        emoji: "🕯️",
        qty: 2,
        total: 64,
        date: ago(60),
        status: "delivered",
        buyerId: "usr-1",
        buyer: "Ayesha Rahman",
        sellerId: "sel-2",
        seller: "Aurora Home",
        payment: "completed",
        method: "Card",
        address: "House 12, Road 5, Dhanmondi, Dhaka",
    },
];

/* ------------------------------------------------------- seed: transactions */

export const seedTransactions: Transaction[] = [
    {
        id: "TXN-9001",
        date: ago(2),
        orderId: "ORD-1041",
        type: "payment",
        amount: 129,
        method: "Visa •••• 4242",
        status: "completed",
        customer: "Ayesha Rahman",
        seller: "Nova Tech Hub",
    },
    {
        id: "TXN-9002",
        date: ago(5),
        orderId: "ORD-1040",
        type: "payment",
        amount: 54,
        method: "bKash",
        status: "completed",
        customer: "Ayesha Rahman",
        seller: "Green Leaf Market",
    },
    {
        id: "TXN-9003",
        date: ago(8),
        orderId: "ORD-1037",
        type: "payment",
        amount: 54,
        method: "Nagad",
        status: "pending",
        customer: "Nusrat Jahan",
        seller: "Lumen Studio",
    },
    {
        id: "TXN-9004",
        date: ago(11),
        orderId: "TXN-PAYOUT",
        type: "payout",
        amount: 2480,
        method: "Bank transfer",
        status: "completed",
        customer: "—",
        seller: "Nova Tech Hub",
    },
    {
        id: "TXN-9005",
        date: ago(16),
        orderId: "ORD-1038",
        type: "refund",
        amount: -89,
        method: "Visa •••• 4242",
        status: "refunded",
        customer: "Ayesha Rahman",
        seller: "Nova Tech Hub",
    },
    {
        id: "TXN-9006",
        date: ago(22),
        orderId: "ORD-1035",
        type: "payment",
        amount: 58,
        method: "Mastercard •••• 8811",
        status: "completed",
        customer: "Farhana Karim",
        seller: "Pixel Wears",
    },
    {
        id: "TXN-9007",
        date: ago(26),
        orderId: "TXN-COMM",
        type: "commission",
        amount: 186,
        method: "Platform fee",
        status: "completed",
        customer: "—",
        seller: "Aurora Home",
    },
    {
        id: "TXN-9008",
        date: ago(31),
        orderId: "ORD-1036",
        type: "payment",
        amount: 52,
        method: "bKash",
        status: "failed",
        customer: "Tanvir Hossain",
        seller: "Lumen Studio",
    },
    {
        id: "TXN-9009",
        date: ago(38),
        orderId: "TXN-PAYOUT",
        type: "payout",
        amount: 1640,
        method: "Bank transfer",
        status: "completed",
        customer: "—",
        seller: "Aurora Home",
    },
    {
        id: "TXN-9010",
        date: ago(48),
        orderId: "ORD-1034",
        type: "payment",
        amount: 35,
        method: "Nagad",
        status: "completed",
        customer: "Sumaiya Aktar",
        seller: "Green Leaf Market",
    },
];

/* ------------------------------------------------------------ seed: reviews */

export const seedReviews: Review[] = [
    {
        id: "rev-1",
        productId: "prd-1",
        productName: "Aurora Wireless Headphones",
        author: "Ayesha Rahman",
        authorId: "usr-1",
        rating: 5,
        date: ago(6),
        comment: "Noise cancellation is excellent and the battery genuinely lasts a full week.",
        status: "published",
        verified: true,
        targetType: "product",
    },
    {
        id: "rev-2",
        productId: "prd-6",
        productName: "Harvest Organic Green Tea",
        author: "Tanvir Hossain",
        authorId: "usr-2",
        rating: 5,
        date: ago(28),
        comment: "Fresh, fragrant and well packed. Ordering again for sure.",
        status: "published",
        reply: "Thank you for the kind words, Tanvir! 🍵",
        verified: true,
        targetType: "product",
    },
    {
        id: "rev-3",
        productId: "prd-5",
        productName: "Stride Everyday Sneakers",
        author: "Sumaiya Aktar",
        authorId: "usr-9",
        rating: 3,
        date: ago(12),
        comment: "Comfortable but the sizing runs half a size small.",
        status: "pending",
        verified: true,
        targetType: "product",
    },
    {
        id: "rev-4",
        productId: "prd-9",
        productName: "Zenith Stainless Steel Bottle",
        author: "Farhana Karim",
        authorId: "usr-7",
        rating: 4,
        date: ago(40),
        comment: "Keeps water cold all day. The cap feels slightly loose though.",
        status: "published",
        verified: false,
        targetType: "product",
    },
    {
        id: "rev-5",
        productId: "prd-3",
        productName: "Terra Ceramic Planter Set",
        author: "Mehjabin Chowdhury",
        authorId: "usr-3",
        rating: 1,
        date: ago(3),
        comment: "One of the planters arrived with a hairline crack. Very disappointed.",
        status: "flagged",
        verified: true,
        targetType: "product",
    },
    {
        id: "rev-6",
        productId: "prd-2",
        productName: "Nimbus Mechanical Keyboard",
        author: "Zubair Mahmud",
        authorId: "usr-10",
        rating: 4,
        date: ago(50),
        comment: "Great typing feel, though the software could use a rewrite.",
        status: "published",
        verified: true,
        targetType: "product",
    },
    {
        id: "rev-7",
        productId: "prd-1",
        productName: "Nova Tech Hub",
        author: "Nusrat Jahan",
        authorId: "usr-5",
        rating: 5,
        date: ago(18),
        comment: "Seller answered within an hour and shipped the same day.",
        status: "published",
        verified: true,
        targetType: "seller",
    },
    {
        id: "rev-8",
        productId: "prd-7",
        productName: "Lumen Desk Lamp",
        author: "Ayesha Rahman",
        authorId: "usr-1",
        rating: 4,
        date: ago(70),
        comment: "Lovely lamp, the wireless charging base is a nice bonus.",
        status: "published",
        verified: true,
        targetType: "product",
    },
];

/* ---------------------------------------------------------- seed: activity */

export const seedActivity: Activity[] = [
    {
        id: "act-1",
        type: "order",
        message: "New order ORD-1041 placed for Aurora Wireless Headphones",
        actor: "Ayesha Rahman",
        time: ago(1),
        tone: "info",
    },
    {
        id: "act-2",
        type: "user",
        message: "New buyer account registered",
        actor: "Sumaiya Aktar",
        time: ago(3),
        tone: "success",
    },
    {
        id: "act-3",
        type: "review",
        message: "Review flagged for moderation on Terra Ceramic Planter Set",
        actor: "Mehjabin Chowdhury",
        time: ago(4),
        tone: "danger",
    },
    {
        id: "act-4",
        type: "payment",
        message: "Payout of $2,480 released to Nova Tech Hub",
        actor: "Bechedaw Finance",
        time: ago(11),
        tone: "success",
    },
    {
        id: "act-5",
        type: "seller",
        message: "Seller verification requested",
        actor: "Pixel Wears",
        time: ago(26),
        tone: "warning",
    },
    {
        id: "act-6",
        type: "product",
        message: "Pixel Pro Smart Watch saved as a draft listing",
        actor: "Nova Tech Hub",
        time: ago(30),
        tone: "info",
    },
    {
        id: "act-7",
        type: "user",
        message: "Account suspended for suspicious activity",
        actor: "Zubair Mahmud",
        time: ago(54),
        tone: "danger",
    },
    {
        id: "act-8",
        type: "system",
        message: "Nightly platform backup completed successfully",
        actor: "System",
        time: ago(66),
        tone: "success",
    },
    {
        id: "act-9",
        type: "order",
        message: "Order ORD-1038 was cancelled and refunded",
        actor: "Ayesha Rahman",
        time: ago(76),
        tone: "warning",
    },
];

/* -------------------------------------------------------- seed: analytics */

export const revenueSeries: MetricPoint[] = [
    { label: "Jan", value: 18400 },
    { label: "Feb", value: 21200 },
    { label: "Mar", value: 19800 },
    { label: "Apr", value: 24600 },
    { label: "May", value: 27300 },
    { label: "Jun", value: 25900 },
    { label: "Jul", value: 31200 },
    { label: "Aug", value: 33800 },
    { label: "Sep", value: 30600 },
    { label: "Oct", value: 36400 },
    { label: "Nov", value: 41200 },
    { label: "Dec", value: 45780 },
];

export const ordersSeries: MetricPoint[] = [
    { label: "Jan", value: 412 },
    { label: "Feb", value: 468 },
    { label: "Mar", value: 441 },
    { label: "Apr", value: 536 },
    { label: "May", value: 592 },
    { label: "Jun", value: 570 },
    { label: "Jul", value: 668 },
    { label: "Aug", value: 721 },
    { label: "Sep", value: 664 },
    { label: "Oct", value: 780 },
    { label: "Nov", value: 892 },
    { label: "Dec", value: 968 },
];

export const visitorsSeries: MetricPoint[] = [
    { label: "Mon", value: 4200 },
    { label: "Tue", value: 5100 },
    { label: "Wed", value: 4800 },
    { label: "Thu", value: 6300 },
    { label: "Fri", value: 7100 },
    { label: "Sat", value: 8400 },
    { label: "Sun", value: 7600 },
];

export const categoryShare: CategoryShare[] = [
    { name: "Electronics", value: 38, color: "#7c3aed" },
    { name: "Home & Garden", value: 24, color: "#a855f7" },
    { name: "Fashion", value: 18, color: "#c084fc" },
    { name: "Sports", value: 12, color: "#6366f1" },
    { name: "Grocery", value: 8, color: "#e9d5ff" },
];

export const CATEGORIES = [
    "Electronics",
    "Home & Garden",
    "Fashion",
    "Grocery",
    "Sports",
] as const;

/** Quick helper used by widgets that need a deterministic pseudo-random value. */
export function seededValue(seed: number, min: number, max: number): number {
    const x = Math.sin(seed) * 10000;
    return Math.round(min + (x - Math.floor(x)) * (max - min));
}
