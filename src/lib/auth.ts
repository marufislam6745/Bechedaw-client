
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
            // Account lifecycle flag enforced by `project-server` middleware.
            // Missing on legacy accounts, which means `active`.
            status: {
                type: ["active", "suspended"],
                input: true,
                defaultValue: "active"
            }
        }
    },
});