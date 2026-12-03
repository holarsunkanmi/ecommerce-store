/** @type {import('next').NextConfig} */
const nextConfig = {
  // `STATIC_EXPORT=1 npm run build` writes a fully static site to /out (used for previews).
  // On Vercel the normal build is used.
  output: process.env.STATIC_EXPORT ? 'export' : undefined,
  assetPrefix: process.env.STATIC_EXPORT ? '/preview-assets' : undefined,
  images: {
    // Product photos come from the DummyJSON CDN. Static exports can't use the image optimiser.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.dummyjson.com' }],
    unoptimized: Boolean(process.env.STATIC_EXPORT),
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
