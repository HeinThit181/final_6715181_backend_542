/** @type {import('next').NextConfig} */

const nextConfig = {
  // basePath: '/api',
  reactCompiler: true,
  async rewrites() {
    return [
      // Map /api/books → /api/book  (spec requires plural, base code uses singular)
      { source: "/api/books", destination: "/api/book" },
      { source: "/api/books/:id", destination: "/api/book/:id" },
    ];
  },
};

export default nextConfig;
