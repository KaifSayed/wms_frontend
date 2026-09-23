/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from external domains if needed in future
  images: {
    domains: [],
  },
  // Suppress React experimental features hydration warnings in dev
  experimental: {},
};

module.exports = nextConfig;
