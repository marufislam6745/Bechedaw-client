/**
 * Minimal fetch client for the Express product API (`project-server`).
 *
 * Every dashboard mutation goes through here so cookies are always sent
 * (`credentials: "include"`) and responses are unwrapped from the
 * `{ success, data, message }` envelope used by the server.
 */
import type { Order, OrderStatus, Payment, PlatformUser, Product, Review, ReviewStatus } from "@/src/lib/mock-data";
import type { AccountStatus } from "@/src/lib/roles";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** Turns a stored relative path (`/uploads/…`) into an absolute API URL. */
export const absoluteUrl = (pathOrUrl: string): string =>
    /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${API_BASE}${pathOrUrl}`;

export class ApiError extends Error {
    readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

interface Envelope<T> {
    success: boolean;
    data: T;
    message?: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_BASE}/api/v1${path}`, {
            ...init,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...(init?.headers ?? {}),
            },
        });
    } catch {
        throw new ApiError(0, "Could not reach the server. Is the API running on port 5000?");
    }

    return unwrap<T>(response);
}

/**
 * Multipart upload variant of `request` — used by the seller application
 * form. The browser sets the `Content-Type` boundary itself, so no JSON
 * header is attached here.
 */
async function uploadRequest<T>(path: string, formData: FormData): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${API_BASE}/api/v1${path}`, {
            method: "POST",
            credentials: "include",
            body: formData,
        });
    } catch {
        throw new ApiError(0, "Could not reach the server. Is the API running on port 5000?");
    }

    return unwrap<T>(response);
}

/** Unwraps the `{ success, data, message }` envelope used by the server. */
async function unwrap<T>(response: Response): Promise<T> {
    const payload = (await response.json().catch(() => null)) as Envelope<T> | null;
    if (!response.ok || !payload?.success) {
        throw new ApiError(response.status, payload?.message ?? "Request failed");
    }
    return payload.data;
}

export interface NewProductInput {
    title: string;
    description: string;
    price: number;
    category: string;
    condition: "new" | "used";
    image: string;
    location: string;
    quantity: number;
}

export type ProductPatch = Partial<NewProductInput> & {
    status?: "active" | "inactive";
};

export const productsApi = {
    list: () => request<Product[]>("/products"),

    get: (id: string) => request<Product>(`/products/${id}`),

    mine: () => request<Product[]>("/products/mine"),

    create: (input: NewProductInput) =>
        request<Product>("/products", {
            method: "POST",
            body: JSON.stringify(input),
        }),

    update: (id: string, patch: ProductPatch) =>
        request<Product>(`/products/${id}`, {
            method: "PATCH",
            body: JSON.stringify(patch),
        }),

    remove: (id: string) =>
        request<null>(`/products/${id}`, {
            method: "DELETE",
        }),
};

/** Admin-only account APIs (see `project-server/src/modules/user`). */
export const usersApi = {
    list: () => request<PlatformUser[]>("/users"),

    /** Sets the single `status` field: suspend/activate accounts and activate `pending` sellers. */
    setStatus: (id: string, status: AccountStatus) =>
        request<PlatformUser>(`/users/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
};

export interface NewOrderItem {
    productId: string;
    qty: number;
}

export interface NewOrderInput {
    items: NewOrderItem[];
    address?: string;
    method?: string;
    /** Requested delivery date (`YYYY-MM-DD`). */
    deliveryDate?: string;
    /** Buyer contact number for delivery updates. */
    contactNumber?: string;
}

/**
 * Order APIs (see `project-server/src/modules/order`).
 *
 * `list()` is scoped by the server from the session: admins get every order
 * (read-only), sellers get the orders for their own products plus the ones
 * they placed, buyers only get their own. `setStatus()` is rejected server
 * side for admins and for anyone who does not own the order.
 */
export const ordersApi = {
    list: () => request<Order[]>("/orders"),

    create: (input: NewOrderInput) =>
        request<Order[]>("/orders", {
            method: "POST",
            body: JSON.stringify(input),
        }),

    setStatus: (id: string, status: OrderStatus) =>
        request<Order>(`/orders/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
};

export interface NewReviewInput {
    productId: string;
    rating: number;
    comment: string;
    targetType?: "product" | "seller";
}

/** Stripe Checkout Session handed back by `POST /payments/checkout`. */
export interface CheckoutSession {
    url: string;
    sessionId: string;
}

/** Read-only answer of `GET /payments/session/:id` for the success page. */
export interface PaymentSessionStatus {
    status: "paid" | "processing";
    orderIds: string[];
    amount: number;
    currency: string;
    transactionId: string;
    payments: Payment[];
}

/**
 * Payment APIs (see `project-server/src/modules/payment`).
 *
 * `list()` is scoped by the server from the session: admins get every
 * transaction on the platform, sellers get the successful payments for their
 * own products, buyers only get their own. `checkout()` opens Stripe — the
 * order and payment records are written by the Stripe webhook, never by the
 * browser, so a failed or cancelled payment leaves the database untouched.
 */
export const paymentsApi = {
    list: () => request<Payment[]>("/payments"),

    checkout: (input: NewOrderInput) =>
        request<CheckoutSession>("/payments/checkout", {
            method: "POST",
            body: JSON.stringify(input),
        }),

    sessionStatus: (sessionId: string) =>
        request<PaymentSessionStatus>(`/payments/session/${encodeURIComponent(sessionId)}`),
};

/**
 * Review APIs (see `project-server/src/modules/review`).
 *
 * `list()` is scoped by the server from the session: admins get every review,
 * sellers get reviews on their own products plus the ones they wrote, buyers
 * only get their own.
 */
export const reviewsApi = {
    list: () => request<Review[]>("/reviews"),

    create: (input: NewReviewInput) =>
        request<Review>("/reviews", {
            method: "POST",
            body: JSON.stringify(input),
        }),

    setStatus: (id: string, status: ReviewStatus) =>
        request<Review>(`/reviews/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),

    setReply: (id: string, reply: string) =>
        request<Review>(`/reviews/${id}/reply`, {
            method: "PATCH",
            body: JSON.stringify({ reply }),
        }),

    remove: (id: string) =>
        request<null>(`/reviews/${id}`, {
            method: "DELETE",
        }),
};

/* --------------------------------------------------- seller applications */

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

/** A "Become a Seller" application from the `sellerApplications` collection. */
export interface SellerApplication {
    id: string;
    applicantId: string;
    applicantName: string;
    applicantEmail: string;
    businessName: string;
    description: string;
    /** Relative URL of the uploaded NID/document (`/uploads/…`). */
    documentUrl: string;
    documentName: string;
    documentSize: number;
    status: SellerApplicationStatus;
    note: string | null;
    reviewedAt: string | null;
    reviewedByName: string | null;
    createdAt: string;
    updatedAt: string;
}

/**
 * Answer of `PATCH /seller-applications/:id/status`: the updated application
 * plus the applicant's refreshed account (role becomes `seller` on approval).
 */
export interface SellerApplicationReview {
    application: SellerApplication;
    user: PlatformUser | null;
}

export interface NewSellerApplicationInput {
    businessName: string;
    description: string;
    /** NID / verification document (image or PDF, max 5 MB). */
    document: File;
}

/**
 * Seller application APIs (see `project-server/src/modules/sellerApplication`).
 *
 * `mine()` returns the caller's latest application (or null) and drives the
 * status card on `/dashboard/user/become-seller`; `list()` is admin only and
 * `review()` promotes the applicant to the `seller` role on approval.
 */
export const sellerApplicationsApi = {
    mine: () => request<SellerApplication | null>("/seller-applications/mine"),

    list: () => request<SellerApplication[]>("/seller-applications"),

    submit: (input: NewSellerApplicationInput) => {
        const formData = new FormData();
        formData.append("businessName", input.businessName);
        formData.append("description", input.description);
        formData.append("document", input.document);
        return uploadRequest<SellerApplication>("/seller-applications", formData);
    },

    review: (id: string, status: SellerApplicationStatus, note?: string) =>
        request<SellerApplicationReview>(`/seller-applications/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status, ...(note ? { note } : {}) }),
        }),
};

/* --------------------------------------------------------- notifications */

/** An entry in the personal notification feed behind the bell menu. */
export interface AppNotification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: string;
    link: string | null;
    read: boolean;
    createdAt: string;
}

/** Notification APIs (see `project-server/src/modules/notification`). */
export const notificationsApi = {
    list: () => request<AppNotification[]>("/notifications"),

    markRead: (id: string) =>
        request<AppNotification>(`/notifications/${id}/read`, {
            method: "PATCH",
        }),

    markAllRead: () =>
        request<{ updated: number }>("/notifications/read-all", {
            method: "POST",
        }),
};
