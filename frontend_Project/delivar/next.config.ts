import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['26.207.30.249', 'localhost',],
  async rewrites() {
    return [
      {
        source: '/Food/:path*',
        destination: 'http://127.0.0.1:3000/Food/:path*',
      },
    ];
  },
};

export default nextConfig;
