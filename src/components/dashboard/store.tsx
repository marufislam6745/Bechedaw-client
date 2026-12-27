"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import {
    ApiError,
    notificationsApi,
    ordersApi,
    paymentsApi,
    productsApi,
    reviewsApi,
    sellerApplicationsApi,
    usersApi,
    type AppNotification,
    type NewProductInput,
    type ProductPatch,
    type SellerApplication,
    type SellerApplicationStatus,
} from "@/src/lib/api";
import { readCart, writeCart } from "@/src/lib/cart";
import type { AccountStatus, DashboardUser } from "@/src/lib/roles";
import {
    seedActivity,
    seedTransactions,
    type Activity,
    type ActivityType,
    type CartItem,
    type Order,
    type OrderStatus,
    type Payment,
    type PaymentStatus,
    type PlatformUser,
    type Product,
    type ProductStatus,
    type Review,
    type ReviewStatus,
    type SellerProfile,
    type Transaction,
} from "@/src/lib/mock-data";

export type Toast = {
    id: string;
    message: string;
    tone: "success" | "error" | "info";
};

type PlaceOrderInput = {
    address?: string;
    method?: string;
    items?: CartItem[];
};

type DashboardContextValue = {
    user: DashboardUser;

    products: Product[];
    myProducts: Product[];
    productsLoading: boolean;
    productsError: string | null;
    orders: Order[];
    ordersLoading: boolean;
    ordersError: string | null;
    payments: Payment[];
    paymentsLoading: boolean;
    paymentsError: string | null;
    users: PlatformUser[];
    usersLoading: boolean;
    usersError: string | null;
    sellers: SellerProfile[];
    reviews: Review[];
    reviewsLoading: boolean;
    reviewsError: string | null;
    transactions: Transaction[];
    activity: Activity[];
    cart: CartItem[];
    wishlist: string[];
    toasts: Toast[];

    /* seller applications (API backed) ------------------------------- */
    /** The signed-in buyer's latest application (null before applying). */
    myApplication: SellerApplication | null;
    myApplicationLoading: boolean;
    myApplicationError: string | null;
    /** Admin review queue — every application on the platform. */
    applications: SellerApplication[];
    applicationsLoading: boolean;
    applicationsError: string | null;

    /* notifications (API backed) ------------------------------------- */
    notifications: AppNotification[];
    /** Unread count driving the bell badge. */
    unreadNotifications: number;

    /* catalogue ------------------------------------------------------ */
    addToCart: (productId: string, qty?: number) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    toggleWishlist: (productId: string) => void;
    isInWishlist: (productId: string) => boolean;
    cartQuantity: (productId: string) => number;
    cartCount: () => number;
    cartTotal: () => number;

    /* orders (API backed) --------------------------------------------- */
    placeOrder: (input?: PlaceOrderInput) => Promise<Order[]>;
    cancelOrder: (orderId: string) => Promise<boolean>;
    removeOrder: (orderId: string) => void;
    updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<Order | null>;

    /* reviews (API backed) ------------------------------------------- */
    addReview: (input: {
        productId: string;
        rating: number;
        comment: string;
        targetType?: "product" | "seller";
    }) => Promise<Review | null>;
    deleteReview: (reviewId: string) => Promise<boolean>;
    setReviewStatus: (reviewId: string, status: ReviewStatus) => Promise<boolean>;
    setReviewReply: (reviewId: string, reply: string) => Promise<boolean>;

    /* products (API backed) ------------------------------------------ */
    addProduct: (input: NewProductInput) => Promise<Product | null>;
    updateProduct: (productId: string, patch: ProductPatch) => Promise<Product | null>;
    setProductStatus: (productId: string, status: ProductStatus) => Promise<void>;
    deleteProduct: (productId: string) => Promise<void>;
    adjustStock: (productId: string, delta: number) => Promise<void>;

    /* accounts ------------------------------------------------------- */
    updateUserStatus: (userId: string, status: AccountStatus) => Promise<void>;
    setTransactionStatus: (transactionId: string, status: PaymentStatus) => void;

    /* seller applications (API backed) ------------------------------- */
    submitSellerApplication: (input: {
        businessName: string;
        description: string;
        document: File;
    }) => Promise<SellerApplication | null>;
    /** Re-reads the caller's application (status card / approval polling). */
    refreshMyApplication: () => Promise<void>;
    /** Re-reads the admin review queue (error retry). */
    refreshApplications: () => Promise<void>;
    reviewSellerApplication: (
        applicationId: string,
        status: SellerApplicationStatus,
        note?: string,
    ) => Promise<SellerApplication | null>;

    /* notifications (API backed) ------------------------------------- */
    markNotificationRead: (notificationId: string) => void;
    markAllNotificationsRead: () => void;

    /* misc ----------------------------------------------------------- */
    addActivity: (input: { type: ActivityType; message: string; tone: Activity["tone"] }) => void;
    pushToast: (message: string, tone?: Toast["tone"]) => void;
    dismissToast: (toastId: string) => void;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

let idCounter = 0;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter += 1)}`;

export function DashboardProvider({
    user,
    children,
}: {
    user: DashboardUser;
    children: ReactNode;
}) {
    const [products, setProducts] = useState<Product[]>([]);
    const [myProducts, setMyProducts] = useState<Product[]>([]);
    const [productsLoading, setProductsLoading] = useState(true);
    const [productsError, setProductsError] = useState<string | null>(null);
    // Orders are fully API backed: the server scopes the list by session
    // (admin = every order, seller = own sales + own purchases, buyer = own).
    const [orders, setOrders] = useState<Order[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState<string | null>(null);
    // Payments are written by the Stripe webhook on the server; this list is
    // scoped there too (admin = all, seller = own sales, buyer = own).
    const [payments, setPayments] = useState<Payment[]>([]);
    const [paymentsLoading, setPaymentsLoading] = useState(true);
    const [paymentsError, setPaymentsError] = useState<string | null>(null);
    const [users, setUsers] = useState<PlatformUser[]>([]);
    const [usersLoading, setUsersLoading] = useState(user.role === "admin");
    const [usersError, setUsersError] = useState<string | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>(
        user.role === "admin" ? [] : seedTransactions,
    );
    const [reviews, setReviews] = useState<Review[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState<string | null>(null);
    const [activity, setActivity] = useState<Activity[]>(
        user.role === "admin" ? [] : seedActivity,
    );
    const [cart, setCart] = useState<CartItem[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [toasts, setToasts] = useState<Toast[]>([]);
    // Seller applications: `mine` drives the Become a Seller status card for
    // buyers, `applications` is the admin review queue.
    const [myApplication, setMyApplication] = useState<SellerApplication | null>(null);
    const [myApplicationLoading, setMyApplicationLoading] = useState(user.role === "user");
    const [myApplicationError, setMyApplicationError] = useState<string | null>(null);
    const [applications, setApplications] = useState<SellerApplication[]>([]);
    const [applicationsLoading, setApplicationsLoading] = useState(user.role === "admin");
    const [applicationsError, setApplicationsError] = useState<string | null>(null);
    // Personal notification feed behind the bell menu (every role).
    const [notifications, setNotifications] = useState<AppNotification[]>([]);

    /* ------------------------------------------- cart: localStorage sharing */

    /* The cart is shared with the public Browse / Product Details pages via
       localStorage. Hydration happens after mount (never during render) so the
       SSR output and the first client render stay identical; the ready flag
       keeps the initial commit from wiping the stored items. */
    const [cartReady, setCartReady] = useState(false);

    useEffect(() => {
        const hydrateCart = () => {
            setCart(readCart());
            setCartReady(true);
        };
        hydrateCart();
    }, []);

    useEffect(() => {
        if (cartReady) writeCart(cart);
    }, [cart, cartReady]);

    /* ---------------------------------------------------------- toasts */

    const dismissToast = useCallback((toastId: string) => {
        setToasts((current) => current.filter((toast) => toast.id !== toastId));
    }, []);

    const pushToast = useCallback(
        (message: string, tone: Toast["tone"] = "success") => {
            const id = nextId("toast");
            setToasts((current) => [...current, { id, message, tone }]);
            setTimeout(() => dismissToast(id), 3600);
        },
        [dismissToast],
    );

    const addActivity = useCallback(
        (input: { type: ActivityType; message: string; tone: Activity["tone"] }) => {
            setActivity((current) => [
                {
                    id: nextId("act"),
                    time: new Date().toISOString(),
                    actor: user.name,
                    ...input,
                },
                ...current,
            ]);
        },
        [user.name],
    );

    const toastError = useCallback(
        (fallback: string, error: unknown) => {
            pushToast(error instanceof Error ? error.message : fallback, "error");
        },
        [pushToast],
    );

    /* ------------------------------------------- products: API loading */

    useEffect(() => {
        let cancelled = false;

        const loadProducts = async () => {
            setProductsLoading(true);
            try {
                const all = await productsApi.list();
                if (cancelled) return;
                setProducts(all);
                setProductsError(null);

                if (user.role === "seller" || user.role === "admin") {
                    const mine = await productsApi.mine();
                    if (!cancelled) setMyProducts(mine);
                } else if (!cancelled) {
                    setMyProducts([]);
                }
            } catch (error) {
                if (!cancelled) {
                    setProductsError(
                        error instanceof Error ? error.message : "Failed to load products",
                    );
                }
            } finally {
                if (!cancelled) setProductsLoading(false);
            }
        };

        void loadProducts();
        return () => {
            cancelled = true;
        };
    }, [user.id, user.role]);

    /* ------------------------------------------- accounts: API loading */

    useEffect(() => {
        // Non-admin dashboards never load accounts; `usersLoading` is seeded
        // to false for them, so there is nothing to reset here.
        if (user.role !== "admin") return;

        let cancelled = false;
        const loadUsers = async () => {
            setUsersLoading(true);
            try {
                const all = await usersApi.list();
                if (!cancelled) {
                    setUsers(all);
                    setUsersError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setUsersError(
                        error instanceof Error ? error.message : "Failed to load accounts",
                    );
                }
            } finally {
                if (!cancelled) setUsersLoading(false);
            }
        };

        void loadUsers();
        return () => {
            cancelled = true;
        };
    }, [user.role]);

    /* -------------------------------------------- reviews: API loading */

    useEffect(() => {
        let cancelled = false;
        const loadReviews = async () => {
            setReviewsLoading(true);
            try {
                // The server scopes this by session: all reviews for admins,
                // reviews on their products (plus their own) for sellers and
                // only their own reviews for buyers.
                const all = await reviewsApi.list();
                if (!cancelled) {
                    setReviews(all);
                    setReviewsError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setReviewsError(
                        error instanceof Error ? error.message : "Failed to load reviews",
                    );
                }
            } finally {
                if (!cancelled) setReviewsLoading(false);
            }
        };

        void loadReviews();
        return () => {
            cancelled = true;
        };
    }, [user.id]);

    /* --------------------------------------------- orders: API loading */

    useEffect(() => {
        let cancelled = false;
        const loadOrders = async () => {
            setOrdersLoading(true);
            try {
                // The server scopes this by session: every order for admins,
                // their own sales (and purchases) for sellers and only their
                // own purchases for buyers.
                const all = await ordersApi.list();
                if (!cancelled) {
                    setOrders(all);
                    setOrdersError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setOrdersError(
                        error instanceof Error ? error.message : "Failed to load orders",
                    );
                }
            } finally {
                if (!cancelled) setOrdersLoading(false);
            }
        };

        void loadOrders();
        return () => {
            cancelled = true;
        };
    }, [user.id]);

    /* -------------------------------------------- payments: API loading */

    useEffect(() => {
        let cancelled = false;
        const loadPayments = async () => {
            setPaymentsLoading(true);
            try {
                // The server scopes this by session: every transaction for
                // admins, their own product sales for sellers and only the
                // payments they made for buyers.
                const all = await paymentsApi.list();
                if (!cancelled) {
                    setPayments(all);
                    setPaymentsError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setPaymentsError(
                        error instanceof Error ? error.message : "Failed to load payments",
                    );
                }
            } finally {
                if (!cancelled) setPaymentsLoading(false);
            }
        };

        void loadPayments();
        return () => {
            cancelled = true;
        };
    }, [user.id]);

    /* ------------------------- seller applications: API loading */

    const loadMyApplication = useCallback(async () => {
        setMyApplicationLoading(true);
        try {
            const application = await sellerApplicationsApi.mine();
            setMyApplication(application);
            setMyApplicationError(null);
        } catch (error) {
            setMyApplicationError(
                error instanceof Error ? error.message : "Failed to load your application",
            );
        } finally {
            setMyApplicationLoading(false);
        }
    }, []);

    const loadApplications = useCallback(async () => {
        setApplicationsLoading(true);
        try {
            const all = await sellerApplicationsApi.list();
            setApplications(all);
            setApplicationsError(null);
        } catch (error) {
            setApplicationsError(
                error instanceof Error ? error.message : "Failed to load applications",
            );
        } finally {
            setApplicationsLoading(false);
        }
    }, []);

    useEffect(() => {
        // Only buyers track an application — the role layouts remount this
        // provider per dashboard, so sellers/admins never run this load.
        if (user.role !== "user") return;

        let cancelled = false;
        const load = async () => {
            setMyApplicationLoading(true);
            try {
                const application = await sellerApplicationsApi.mine();
                if (!cancelled) {
                    setMyApplication(application);
                    setMyApplicationError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setMyApplicationError(
                        error instanceof Error ? error.message : "Failed to load your application",
                    );
                }
            } finally {
                if (!cancelled) setMyApplicationLoading(false);
            }
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [user.role, user.id]);

    useEffect(() => {
        // Only admins see the review queue (the endpoint is admin-only).
        if (user.role !== "admin") return;

        let cancelled = false;
        const load = async () => {
            setApplicationsLoading(true);
            try {
                const all = await sellerApplicationsApi.list();
                if (!cancelled) {
                    setApplications(all);
                    setApplicationsError(null);
                }
            } catch (error) {
                if (!cancelled) {
                    setApplicationsError(
                        error instanceof Error ? error.message : "Failed to load applications",
                    );
                }
            } finally {
                if (!cancelled) setApplicationsLoading(false);
            }
        };

        void load();
        return () => {
            cancelled = true;
        };
    }, [user.role]);

    /* -------------------------------- notifications: API loading */

    useEffect(() => {
        let cancelled = false;
        const loadNotifications = async () => {
            try {
                const all = await notificationsApi.list();
                if (!cancelled) setNotifications(all);
            } catch {
                // The bell menu degrades to an empty feed if the API is
                // unreachable — it must never break the dashboard shell.
            }
        };

        void loadNotifications();
        return () => {
            cancelled = true;
        };
    }, [user.id]);

    /** Sellers are derived from the real account list + live listing counts. */
    const sellers = useMemo<SellerProfile[]>(() => {
        return users
            .filter((account) => account.role === "seller")
            .map((account) => ({
                ...account,
                products: products.filter((product) => product.sellerId === account.id).length,
            }));
    }, [users, products]);

    /**
     * Admin activity feed: local moderation events merged with real account,
     * listing and review events, newest first.
     */
    const activityFeed = useMemo<Activity[]>(() => {
        if (user.role !== "admin") return activity;

        const derived: Activity[] = [
            ...users.map((account) => ({
                id: `act-user-${account.id}`,
                type: (account.role === "seller" ? "seller" : "user") as ActivityType,
                message:
                    account.role === "seller"
                        ? `Seller account registered: ${account.name}`
                        : `New buyer account: ${account.name}`,
                actor: account.name,
                time: account.createdAt,
                tone: "info" as const,
            })),
            ...products.map((product) => ({
                id: `act-product-${product.id}`,
                type: "product" as ActivityType,
                message: `Listing published: ${product.title}`,
                actor: product.seller,
                time: product.createdAt,
                tone: "success" as const,
            })),
            ...reviews.map((review) => ({
                id: `act-review-${review.id}`,
                type: "review" as ActivityType,
                message:
                    review.status === "flagged"
                        ? `Review flagged for moderation on ${review.productName}`
                        : `New ${review.rating}-star review on ${review.productName}`,
                actor: review.author,
                time: review.date,
                tone: (review.rating <= 2 ? "warning" : "info") as Activity["tone"],
            })),
        ];

        return [...activity, ...derived]
            .sort((a, b) => +new Date(b.time) - +new Date(a.time))
            .slice(0, 60);
    }, [user.role, activity, users, products, reviews]);

    /* ------------------------------------------- products: CRUD actions */

    const applyProductUpdate = useCallback((updated: Product) => {
        setProducts((current) =>
            current.map((product) => (product.id === updated.id ? updated : product)),
        );
        setMyProducts((current) =>
            current.map((product) => (product.id === updated.id ? updated : product)),
        );
    }, []);

    const addProduct = useCallback(
        async (input: NewProductInput): Promise<Product | null> => {
            try {
                const product = await productsApi.create(input);
                setProducts((current) => [product, ...current]);
                setMyProducts((current) => [product, ...current]);
                addActivity({
                    type: "product",
                    message: `New listing published: ${product.title}`,
                    tone: "success",
                });
                pushToast("Product created");
                return product;
            } catch (error) {
                toastError("Failed to create product", error);
                return null;
            }
        },
        [addActivity, pushToast, toastError],
    );

    const updateProduct = useCallback(
        async (productId: string, patch: ProductPatch): Promise<Product | null> => {
            try {
                const product = await productsApi.update(productId, patch);
                applyProductUpdate(product);
                pushToast("Product updated");
                return product;
            } catch (error) {
                toastError("Failed to update product", error);
                return null;
            }
        },
        [applyProductUpdate, pushToast, toastError],
    );

    const setProductStatus = useCallback(
        async (productId: string, status: ProductStatus): Promise<void> => {
            if (status !== "active" && status !== "inactive") {
                pushToast("Only active or inactive is supported", "error");
                return;
            }
            try {
                const product = await productsApi.update(productId, { status });
                applyProductUpdate(product);
            } catch (error) {
                toastError("Failed to update product status", error);
            }
        },
        [applyProductUpdate, pushToast, toastError],
    );

    const deleteProduct = useCallback(
        async (productId: string): Promise<void> => {
            try {
                await productsApi.remove(productId);
                setProducts((current) => current.filter((product) => product.id !== productId));
                setMyProducts((current) => current.filter((product) => product.id !== productId));
                setWishlist((current) => current.filter((id) => id !== productId));
                setCart((current) => current.filter((item) => item.productId !== productId));
                pushToast("Product deleted", "info");
            } catch (error) {
                toastError("Failed to delete product", error);
            }
        },
        [pushToast, toastError],
    );

    const adjustStock = useCallback(
        async (productId: string, delta: number): Promise<void> => {
            const product = products.find((entry) => entry.id === productId);
            if (!product) return;

            const quantity = Math.max(product.quantity + delta, 0);
            if (quantity === product.quantity) return;

            try {
                const updated = await productsApi.update(productId, { quantity });
                applyProductUpdate(updated);
            } catch (error) {
                toastError("Failed to update stock", error);
            }
        },
        [products, applyProductUpdate, toastError],
    );

    /** Mirrors a server side stock change into the local catalogue state. */
    const syncLocalStock = useCallback((productId: string, delta: number) => {
        const apply = (list: Product[]) =>
            list.map((entry) =>
                entry.id === productId
                    ? { ...entry, quantity: Math.max(entry.quantity + delta, 0) }
                    : entry,
            );
        setProducts(apply);
        setMyProducts(apply);
    }, []);

    /* --------------------------------------------------------- catalogue */

    const isInWishlist = useCallback(
        (productId: string) => wishlist.includes(productId),
        [wishlist],
    );

    const toggleWishlist = useCallback(
        (productId: string) => {
            setWishlist((current) => {
                const exists = current.includes(productId);
                pushToast(
                    exists ? "Removed from wishlist" : "Saved to your wishlist",
                    exists ? "info" : "success",
                );
                return exists
                    ? current.filter((id) => id !== productId)
                    : [productId, ...current];
            });
        },
        [pushToast],
    );

    const cartQuantity = useCallback(
        (productId: string) => cart.find((item) => item.productId === productId)?.qty ?? 0,
        [cart],
    );

    const addToCart = useCallback(
        (productId: string, qty = 1) => {
            const product = products.find((item) => item.id === productId);
            if (!product) return;
            if (product.quantity <= 0) {
                pushToast("This product is out of stock", "error");
                return;
            }

            setCart((current) => {
                const existing = current.find((item) => item.productId === productId);
                if (existing) {
                    return current.map((item) =>
                        item.productId === productId
                            ? { ...item, qty: Math.min(item.qty + qty, product.quantity) }
                            : item,
                    );
                }
                return [...current, { productId, qty: Math.min(qty, product.quantity) }];
            });
            pushToast(`${product.title} added to cart`);
        },
        [products, pushToast],
    );

    const removeFromCart = useCallback((productId: string) => {
        setCart((current) => current.filter((item) => item.productId !== productId));
    }, []);

    const clearCart = useCallback(() => setCart([]), []);

    const cartCount = useCallback(
        () => cart.reduce((total, item) => total + item.qty, 0),
        [cart],
    );

    const cartTotal = useCallback(
        () =>
            cart.reduce((total, item) => {
                const product = products.find((entry) => entry.id === item.productId);
                return total + (product ? product.price * item.qty : 0);
            }, 0),
        [cart, products],
    );

    /* ------------------------------------------------------------- orders */

    const placeOrder = useCallback(
        async (input: PlaceOrderInput = {}): Promise<Order[]> => {
            const items = input.items ?? cart;
            if (items.length === 0) return [];

            try {
                // The server validates stock, persists one order per line item
                // in the MongoDB `orders` collection and reserves the units.
                const created = await ordersApi.create({
                    items: items.map((item) => ({ productId: item.productId, qty: item.qty })),
                    ...(input.address ? { address: input.address } : {}),
                    ...(input.method ? { method: input.method } : {}),
                });
                if (created.length === 0) return [];

                setOrders((current) => [...created, ...current]);
                // The server already deducted the stock — mirror it locally.
                items.forEach((item) => syncLocalStock(item.productId, -item.qty));

                created.forEach((order) => {
                    setTransactions((current) => [
                        {
                            id: nextId("TXN"),
                            date: order.date,
                            orderId: order.id,
                            type: "payment",
                            amount: order.total,
                            method: order.method,
                            status: order.payment,
                            customer: order.buyer,
                            seller: order.seller,
                        },
                        ...current,
                    ]);
                });

                setCart([]);
                addActivity({
                    type: "order",
                    message: `${created.length} order${created.length > 1 ? "s" : ""} placed (${created
                        .map((order) => order.id)
                        .join(", ")})`,
                    tone: "info",
                });
                pushToast("Order placed successfully 🎉");

                return created;
            } catch (error) {
                toastError("Failed to place order", error);
                return [];
            }
        },
        [cart, syncLocalStock, addActivity, pushToast, toastError],
    );

    /** Persists a status change through the API (admins are rejected server side). */
    const updateOrderStatus = useCallback(
        async (orderId: string, status: OrderStatus): Promise<Order | null> => {
            try {
                const updated = await ordersApi.setStatus(orderId, status);
                setOrders((current) =>
                    current.map((order) => (order.id === orderId ? updated : order)),
                );
                setTransactions((current) =>
                    current.map((transaction) =>
                        transaction.orderId === orderId && transaction.type === "payment"
                            ? { ...transaction, status: updated.payment }
                            : transaction,
                    ),
                );
                pushToast(`Order ${orderId} marked as ${status}`, "info");
                return updated;
            } catch (error) {
                toastError("Failed to update order status", error);
                return null;
            }
        },
        [pushToast, toastError],
    );

    const cancelOrder = useCallback(
        async (orderId: string): Promise<boolean> => {
            const target = orders.find((order) => order.id === orderId);
            if (!target) return false;
            if (!["pending", "processing"].includes(target.status)) {
                pushToast("Only pending or processing orders can be cancelled", "error");
                return false;
            }
            const updated = await updateOrderStatus(orderId, "cancelled");
            if (!updated) return false;
            // Return the reserved units through the API (best effort).
            void adjustStock(target.productId, target.qty);
            addActivity({
                type: "order",
                message: `Order ${orderId} was cancelled and refunded`,
                tone: "warning",
            });
            return true;
        },
        [orders, updateOrderStatus, adjustStock, pushToast, addActivity],
    );

    const removeOrder = useCallback(
        (orderId: string) => {
            const target = orders.find((order) => order.id === orderId);
            if (!target) return;
            if (!["cancelled", "delivered"].includes(target.status)) {
                pushToast("Only cancelled or delivered orders can be removed", "error");
                return;
            }
            setOrders((current) => current.filter((order) => order.id !== orderId));
            pushToast(`Order ${orderId} removed`, "info");
        },
        [orders, pushToast],
    );

    /* ------------------------------------------------------------ reviews */

    /** Persists a new review through the API (relationships are stored server side). */
    const addReview = useCallback(
        async (input: {
            productId: string;
            rating: number;
            comment: string;
            targetType?: "product" | "seller";
        }): Promise<Review | null> => {
            try {
                const review = await reviewsApi.create(input);
                setReviews((current) => [review, ...current]);
                pushToast("Thanks! Your review was published");
                return review;
            } catch (error) {
                toastError("Failed to submit review", error);
                return null;
            }
        },
        [pushToast, toastError],
    );

    const deleteReview = useCallback(
        async (reviewId: string): Promise<boolean> => {
            try {
                await reviewsApi.remove(reviewId);
                setReviews((current) => current.filter((review) => review.id !== reviewId));
                pushToast("Review deleted", "info");
                return true;
            } catch (error) {
                toastError("Failed to delete review", error);
                return false;
            }
        },
        [pushToast, toastError],
    );

    const setReviewStatus = useCallback(
        async (reviewId: string, status: ReviewStatus): Promise<boolean> => {
            try {
                const updated = await reviewsApi.setStatus(reviewId, status);
                setReviews((current) =>
                    current.map((review) => (review.id === reviewId ? updated : review)),
                );
                pushToast(`Review marked as ${status}`, "info");
                return true;
            } catch (error) {
                toastError("Failed to update review status", error);
                return false;
            }
        },
        [pushToast, toastError],
    );

    const setReviewReply = useCallback(
        async (reviewId: string, reply: string): Promise<boolean> => {
            try {
                const updated = await reviewsApi.setReply(reviewId, reply);
                setReviews((current) =>
                    current.map((review) => (review.id === reviewId ? updated : review)),
                );
                pushToast("Reply saved");
                return true;
            } catch (error) {
                toastError("Failed to save reply", error);
                return false;
            }
        },
        [pushToast, toastError],
    );

    /* ----------------------------------------------------------- accounts */

    /** Persists the account status through the admin API (suspension is enforced server side). */
    const updateUserStatus = useCallback(
        async (userId: string, status: AccountStatus): Promise<void> => {
            try {
                const updated = await usersApi.setStatus(userId, status);
                setUsers((current) =>
                    current.map((account) => (account.id === userId ? updated : account)),
                );
                addActivity({
                    type: updated.role === "seller" ? "seller" : "user",
                    message:
                        status === "suspended"
                            ? `Account suspended: ${updated.name}`
                            : `Account reactivated: ${updated.name}`,
                    tone: status === "suspended" ? "warning" : "success",
                });
                pushToast(
                    status === "suspended" ? "Account suspended" : "Account reactivated",
                    "info",
                );
            } catch (error) {
                toastError("Failed to update account status", error);
            }
        },
        [addActivity, pushToast, toastError],
    );

    /* ------------------------------ seller applications */

    /** Posts the Become a Seller form (multipart: fields + document file). */
    const submitSellerApplication = useCallback(
        async (input: {
            businessName: string;
            description: string;
            document: File;
        }): Promise<SellerApplication | null> => {
            try {
                const created = await sellerApplicationsApi.submit(input);
                setMyApplication(created);
                setMyApplicationError(null);
                addActivity({
                    type: "user",
                    message: `Seller application submitted: ${created.businessName}`,
                    tone: "info",
                });
                pushToast("Application submitted for review");
                return created;
            } catch (error) {
                toastError("Failed to submit application", error);
                // A duplicate (409) means a pending application already exists —
                // reload it so the status card replaces the form.
                if (error instanceof ApiError && error.status === 409) {
                    void loadMyApplication();
                }
                return null;
            }
        },
        [addActivity, pushToast, toastError, loadMyApplication],
    );

    const refreshMyApplication = useCallback(async () => {
        await loadMyApplication();
    }, [loadMyApplication]);

    const refreshApplications = useCallback(async () => {
        await loadApplications();
    }, [loadApplications]);

    /**
     * Admin approve/reject. Approval promotes the applicant's account to the
     * `seller` role server side, so the refreshed user record is merged back
     * into the account list; rejection only touches the application (the
     * applicant is notified through their bell menu).
     */
    const reviewSellerApplication = useCallback(
        async (
            applicationId: string,
            status: SellerApplicationStatus,
            note?: string,
        ): Promise<SellerApplication | null> => {
            try {
                const { application, user: applicant } = await sellerApplicationsApi.review(
                    applicationId,
                    status,
                    note,
                );
                setApplications((current) =>
                    current.map((entry) => (entry.id === applicationId ? application : entry)),
                );
                if (applicant) {
                    setUsers((current) =>
                        current.map((account) =>
                            account.id === applicant.id ? applicant : account,
                        ),
                    );
                }
                addActivity({
                    type: "seller",
                    message:
                        status === "approved"
                            ? `Seller application approved: ${application.businessName} (${application.applicantName})`
                            : `Seller application rejected: ${application.businessName} (${application.applicantName})`,
                    tone: status === "approved" ? "success" : "warning",
                });
                pushToast(
                    status === "approved"
                        ? "Approved — the applicant is now a seller"
                        : "Application rejected — the applicant was notified",
                    status === "approved" ? "success" : "info",
                );
                return application;
            } catch (error) {
                toastError("Failed to update application", error);
                return null;
            }
        },
        [addActivity, pushToast, toastError],
    );

    /* ------------------------------------------- notifications */

    /** Optimistically marks one notification as read, then persists it. */
    const markNotificationRead = useCallback((notificationId: string) => {
        setNotifications((current) =>
            current.map((entry) =>
                entry.id === notificationId ? { ...entry, read: true } : entry,
            ),
        );
        void notificationsApi.markRead(notificationId).catch(() => {
            // Best effort — the feed is reloaded on the next visit.
        });
    }, []);

    /** Optimistically clears the whole unread badge. */
    const markAllNotificationsRead = useCallback(() => {
        setNotifications((current) =>
            current.map((entry) => (entry.read ? entry : { ...entry, read: true })),
        );
        void notificationsApi.markAllRead().catch(() => {
            // Best effort — the feed is reloaded on the next visit.
        });
    }, []);

    const unreadNotifications = useMemo(
        () => notifications.reduce((total, entry) => (entry.read ? total : total + 1), 0),
        [notifications],
    );

    const setTransactionStatus = useCallback(
        (transactionId: string, status: PaymentStatus) => {
            setTransactions((current) =>
                current.map((transaction) =>
                    transaction.id === transactionId ? { ...transaction, status } : transaction,
                ),
            );
            pushToast(`Transaction marked as ${status}`, "info");
        },
        [pushToast],
    );

    const value = useMemo<DashboardContextValue>(
        () => ({
            user,
            products,
            myProducts,
            productsLoading,
            productsError,
            orders,
            ordersLoading,
            ordersError,
            payments,
            paymentsLoading,
            paymentsError,
            users,
            usersLoading,
            usersError,
            sellers,
            transactions,
            reviews,
            reviewsLoading,
            reviewsError,
            activity: activityFeed,
            cart,
            wishlist,
            toasts,
            myApplication,
            myApplicationLoading,
            myApplicationError,
            applications,
            applicationsLoading,
            applicationsError,
            notifications,
            unreadNotifications,
            addToCart,
            removeFromCart,
            clearCart,
            toggleWishlist,
            isInWishlist,
            cartQuantity,
            cartCount,
            cartTotal,
            placeOrder,
            cancelOrder,
            removeOrder,
            updateOrderStatus,
            addReview,
            deleteReview,
            setReviewStatus,
            setReviewReply,
            addProduct,
            updateProduct,
            setProductStatus,
            deleteProduct,
            adjustStock,
            updateUserStatus,
            setTransactionStatus,
            submitSellerApplication,
            refreshMyApplication,
            refreshApplications,
            reviewSellerApplication,
            markNotificationRead,
            markAllNotificationsRead,
            addActivity,
            pushToast,
            dismissToast,
        }),
        [
            user,
            products,
            myProducts,
            productsLoading,
            productsError,
            orders,
            ordersLoading,
            ordersError,
            payments,
            paymentsLoading,
            paymentsError,
            users,
            usersLoading,
            usersError,
            sellers,
            transactions,
            reviews,
            reviewsLoading,
            reviewsError,
            activityFeed,
            cart,
            wishlist,
            toasts,
            myApplication,
            myApplicationLoading,
            myApplicationError,
            applications,
            applicationsLoading,
            applicationsError,
            notifications,
            unreadNotifications,
            addToCart,
            removeFromCart,
            clearCart,
            toggleWishlist,
            isInWishlist,
            cartQuantity,
            cartCount,
            cartTotal,
            placeOrder,
            cancelOrder,
            removeOrder,
            updateOrderStatus,
            addReview,
            deleteReview,
            setReviewStatus,
            setReviewReply,
            addProduct,
            updateProduct,
            setProductStatus,
            deleteProduct,
            adjustStock,
            updateUserStatus,
            setTransactionStatus,
            submitSellerApplication,
            refreshMyApplication,
            refreshApplications,
            reviewSellerApplication,
            markNotificationRead,
            markAllNotificationsRead,
            addActivity,
            pushToast,
            dismissToast,
        ],
    );

    return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error("useDashboard must be used inside <DashboardProvider>");
    }
    return context;
}
