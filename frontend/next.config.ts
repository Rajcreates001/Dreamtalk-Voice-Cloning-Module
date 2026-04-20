import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/brain',
        destination: '/',
        permanent: true,
      },
      {
        source: '/avatar',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
