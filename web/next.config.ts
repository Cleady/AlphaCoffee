import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Ảnh minh hoạ tạm từ Pexels (giấy phép Pexels). Chỉ cho phép đúng kích thước đã nén sẵn.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/photos/**",
        search: "?auto=compress&cs=tinysrgb&w=1600",
      },
      // Ảnh upload trong Medusa Admin (file provider local khi dev)
      { protocol: "http", hostname: "localhost", port: "9000", pathname: "/static/**" },
    ],
    // Ảnh từ backend localhost là IP nội bộ; chỉ cho phép khi dev.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    qualities: [75, 85],
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
