import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/admin",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
