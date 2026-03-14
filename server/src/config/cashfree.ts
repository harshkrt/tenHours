import { Cashfree, CFEnvironment } from "cashfree-pg";

const clientId = process.env.CASHFREE_CLIENT_ID!;
const clientSecret = process.env.CASHFREE_CLIENT_SECRET!;
const env = process.env.CASHFREE_ENV === "production"
    ? CFEnvironment.PRODUCTION
    : CFEnvironment.SANDBOX;

// Create one client instance
const pgApi = new Cashfree(env, clientId, clientSecret);

export default pgApi;