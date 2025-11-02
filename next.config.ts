
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/manifest.json',
        destination: 'https://4000-firebase-studio-1753800764167.cluster-nzwlpk54dvagsxetkvxzbvslyi.cloudworkstations.dev/manifest.json',
      },
      {
        source: '/_workstation/:path*',
        destination: 'https://4000-firebase-studio-1753800764167.cluster-nzwlpk54dvagsxetkvxzbvslyi.cloudworkstations.dev/_workstation/:path*',
      },
      {
        source: '/api/image-proxy',
        destination: 'https://firebasestorage.googleapis.com/:path*',
      },
    ]
  },
};

export default nextConfig;
