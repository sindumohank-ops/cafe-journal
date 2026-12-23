import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps the developer badge off the tab bar. Visitors never see it.
  devIndicators: { position: "top-right" },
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
