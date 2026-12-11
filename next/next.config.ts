import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "schoolnext.test",
      },
      {
        protocol: "https",
        hostname: "schoolnext.test",
      },
      {
        protocol: "https",
        hostname: "cms.bieschool.website",
      },
      {
        protocol: "http",
        hostname: "cms.bieschool.website",
      },
    ],
  },
  webpack(config) {
    config.resolve.alias["@"] = path.resolve(process.cwd(), "src");
    return config;
  },
};

export default nextConfig;
