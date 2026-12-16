/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
  },
  async rewrites() {
    return {
      // beforeFiles: /lp/interior-design-jaipur exists as a page, so a normal
      // rewrite would never fire. Ads link to ?h=villa|apartment|renovation;
      // serve the matching prerendered page while the browser keeps the
      // clicked URL (and its UTM/gclid query). `has` values are anchored, so
      // any other h value falls through to the static default page.
      beforeFiles: [
        {
          source: '/lp/interior-design-jaipur',
          has: [{ type: 'query', key: 'h', value: '(?<variant>villa|apartment|renovation)' }],
          destination: '/lp/interior-design-jaipur/:variant',
        },
      ],
    }
  },
}

module.exports = nextConfig