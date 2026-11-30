import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["*.vercel.run"],
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
