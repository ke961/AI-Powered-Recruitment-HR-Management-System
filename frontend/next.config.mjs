/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'storage.hireflow.ai', 'images.unsplash.com'],
  },
};

export default nextConfig;
