import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    localPatterns: [
      { pathname: "/images/hero-farmer.png", search: "?v=2" },
      { pathname: "/images/farmer-comparison.png", search: "?v=2" },
      { pathname: "/images/coconut-husk.jpeg", search: "" },
      { pathname: "/images/corn-cobs.webp", search: "" },
      { pathname: "/images/rice-husk.jpeg", search: "" },
      { pathname: "/images/rice-straw.jpg", search: "" },
      { pathname: "/images/article-partnership.jpeg", search: "" },
      { pathname: "/images/article-industry-voices.jpeg", search: "" },
      { pathname: "/images/article-public-impact.jpeg", search: "" },
      { pathname: "/images/agrilinc-logo.png", search: "" },
    ],
  },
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
