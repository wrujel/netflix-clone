/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // `images.domains` was removed in Next 16 in favour of remotePatterns.
    remotePatterns: [
      // Thumbnails for the trailers and shorts that play through YouTube.
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      // Artwork of the rows that predate prisma/catalog.json.
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "uhdtv.io" },
      { protocol: "https", hostname: "mango.blender.org" },
      { protocol: "https", hostname: "download.blender.org" },
      { protocol: "https", hostname: "www.themoviedb.org" },
      { protocol: "https", hostname: "resizing.flixster.com" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "Permissions-Policy", value: "camera=(), microphone=()" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
