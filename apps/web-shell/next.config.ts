import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();
const adminAppUrl = process.env.ADMIN_APP_URL ?? "http://localhost:3003";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/admin",
          destination: `${adminAppUrl}/admin`,
        },
        {
          source: "/admin/:path*",
          destination: `${adminAppUrl}/admin/:path*`,
        },
      ],
    };
  },
};

export default withNextIntl(nextConfig);
