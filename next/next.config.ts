import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.schoolnext.test", "schoolnext.test"],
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
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
  webpack(config) {
    config.resolve.alias["@"] = path.resolve(process.cwd(), "src");
    return config;
  },
};

export default nextConfig;
