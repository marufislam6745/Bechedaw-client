
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URL as string);
const db = client.db('Assignment_10');

export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client,
    }),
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