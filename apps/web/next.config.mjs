import { config } from "dotenv";

// Load the single root .env shared by web, worker and db.
config({ path: "../../.env" });

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@bots-village/db"],
  serverExternalPackages: ["@node-rs/argon2", "@prisma/client"],
};
export default nextConfig;
