import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.SNAI_PREVIEW === "1" ? { output: "export" as const } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
