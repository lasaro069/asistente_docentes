import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.4"],
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  serverExternalPackages: ["@google-cloud/vertexai", "jspdf", "jspdf-autotable"],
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
};

export default nextConfig;
