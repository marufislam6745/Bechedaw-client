
import { betterAuth, type BetterAuthOptions } from "better-auth";
import {
    MongoClient,
    MongoNetworkError,
    MongoNotConnectedError,
    MongoServerSelectionError,
    MongoTopologyClosedError,
    type Db,
} from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const DB_NAME = 'Assignment_10';

type MongoConnection = {
    client: MongoClient;
    db: Db;
};

/**
 * Cached on `globalThis` instead of a module level variable so a warm
 * serverless instance (and a dev hot reload) keeps reusing the same client
 * rather than creating a new one every time this module is evaluated.
 */
const globalForMongo = globalThis as typeof globalThis & {
    __mongoConnection?: MongoConnection;
};

/** Lazily creates (and caches) the shared client + `Db`. Never connects. */
function getMongoConnection(): MongoConnection {
    if (!globalForMongo.__mongoConnection) {
        const url = process.env.MONGODB_URL;
        if (!url) {
            throw new Error(
                "MONGODB_URL is not set. Copy it from your local .env file into " +
                    "Vercel -> Project Settings -> Environment Variables and redeploy.",
            );
        }
        const client = new MongoClient(url);
        globalForMongo.__mongoConnection = { client, db: client.db(DB_NAME) };
    }
    return globalForMongo.__mongoConnection;
}

/** Failures a second connection attempt can realistically fix. */
const TRANSIENT_CONNECT_ERRORS = [
    MongoNetworkError,
    MongoServerSelectionError,
    MongoTopologyClosedError,
    MongoNotConnectedError,
];

function isTransientConnectError(error: unknown): boolean {
    return TRANSIENT_CONNECT_ERRORS.some((ErrorClass) => error instanceof ErrorClass);
}

/**
 * Guarantees the shared client has a usable topology before a query runs.
 *
 * The driver only reconnects on its own when `client.topology` is `null`.
 * When the very first connect attempt fails (cold start, DNS/Atlas hiccup,
 * transient network error, ...), the driver closes the topology but leaves
 * it attached to the client, so every later query on that warm instance
 * fails with `MongoTopologyClosedError` until the process is recycled - the
 * original error is never reported again.
 *
 * `client.connect()` is a no-op while the client is connected and rebuilds
 * a closed topology, so awaiting it here both heals the client (the `Db`
 * handed to the adapter keeps pointing at it) and surfaces the real
 * connection error instead of the misleading closed-topology one.
 */
async function ensureConnected(): Promise<void> {
    const { client } = getMongoConnection();
    for (let attempt = 1; ; attempt++) {
        try {
            await client.connect();
            return;
        } catch (error) {
            // Bad URLs or rejected credentials are not retried; only
            // transient failures get a second chance.
            if (attempt >= 2 || !isTransientConnectError(error)) throw error;
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
    }
}

/**
 * Wraps every adapter method so the connection is (re)established right
 * before the operation runs. better-auth assigns the result of `database()`
 * synchronously, so the wrapper itself stays synchronous - only the
 * returned methods become async, and they already were.
 */
function withConnectionGuard<Adapter extends object>(adapter: Adapter): Adapter {
    return new Proxy(adapter, {
        get(target, property) {
            const value = Reflect.get(target, property);
            if (typeof value !== "function") return value;
            return async (...args: unknown[]) => {
                await ensureConnected();
                return Reflect.apply(value, target, args);
            };
        },
    });
}

export const auth = betterAuth({
    database: (options: BetterAuthOptions) => {
        const { client, db } = getMongoConnection();
        return withConnectionGuard(
            mongodbAdapter(db, {
                client,
            })(options),
        );
    },
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    user: {
        additionalFields: {
            role: {
                type: ['user', 'seller', 'admin'],
                input: true,
                defaultValue: "user"
            },
            number: {
                type: "string",
                required: false,
            },
            address: {
                type: "string",
                required: false,
            },
            description: {
                type: "string",
                required: false,
            },
            // Single account lifecycle flag enforced by `project-server`
            // middleware and the Next.js route guards. Missing on legacy
            // accounts, which means `active`. `pending` is reserved for
            // sellers awaiting admin activation.
            status: {
                type: ["active", "suspended", "pending"],
                input: true,
                defaultValue: "active"
            }
        }
    },
    databaseHooks: {
        user: {
            create: {
                // Registration with the `seller` role starts in `pending`:
                // the account works like a regular buyer until an admin sets
                // its status to `active` from the All Sellers dashboard.
                before: async (user) => {
                    if ((user as { role?: unknown }).role === "seller") {
                        return { data: { ...user, status: "pending" } };
                    }
                    return { data: user };
                },
            },
        },
    },
});
