import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.pandascore.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.pandascore.co',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;