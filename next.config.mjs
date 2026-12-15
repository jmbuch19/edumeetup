import { withSentryConfig } from "@sentry/nextjs/config";
/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'files.edumeetup.com',       // Cloudflare R2 — primary CDN domain
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: '*.r2.dev',                  // Cloudflare R2 — public dev / preview URLs
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'res.cloudinary.com',        // Legacy logos uploaded before R2 migration
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com', // Google profile pictures
            },
            {
                protocol: 'https',
                hostname: '*.googleusercontent.com',   // Google profile pictures (other subdomains)
            },
        ],
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on'
                    },
                    // Moved from netlify.toml so every host sends the same set
                    // (Netlify was not applying its [[headers]] to app pages).
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    },
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload'
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin'
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(self), microphone=(), geolocation=(), browsing-topics=()'
                    },
                    {
                        // Canonical CSP. Do not duplicate this policy in netlify.toml:
                        // multiple CSP headers are intersected by browsers and can block
                        // third-party integrations even when one policy allows them.
                        key: 'Content-Security-Policy',
                        value: [
                            "default-src 'self'",
                            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.clare.ai https://*.wati.io https://static.cloudflareinsights.com https://challenges.cloudflare.com https://checkout.razorpay.com",
                            "worker-src 'self' blob:",
                            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                            "img-src 'self' data: blob: https://files.edumeetup.com https://*.r2.dev https://res.cloudinary.com https://lh3.googleusercontent.com https://*.googleusercontent.com https://*.clare.ai https://*.wati.io",
                            "font-src 'self' data: https://fonts.gstatic.com",
                            "connect-src 'self' https://*.neon.tech https://api.resend.com https://o4511006401691648.ingest.us.sentry.io https://*.clare.ai https://*.wati.io https://wati-integration-prod-service.clare.ai https://static.cloudflareinsights.com https://api.whereby.dev https://challenges.cloudflare.com https://api.razorpay.com https://*.razorpay.com",
                            "media-src 'self'",
                            "object-src 'none'",
                            "frame-src 'self' https://*.clare.ai https://*.wati.io https://*.whereby.com https://challenges.cloudflare.com https://api.razorpay.com https://checkout.razorpay.com",
                            "frame-ancestors 'none'",
                            "base-uri 'self'",
                            "form-action 'self'",
                            "upgrade-insecure-requests",
                        ].join('; ')
                    },
                    {
                        key: 'Cross-Origin-Opener-Policy',
                        value: 'same-origin'
                    },
                    {
                        key: 'Cross-Origin-Resource-Policy',
                        value: 'same-origin'
                    },
                ]
            },
            {
                // API routes — no caching, no indexing
                source: '/api/(.*)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'no-store, no-cache, must-revalidate'
                    },
                    {
                        key: 'X-Robots-Tag',
                        value: 'noindex'
                    },
                ]
            },
        ]
    }
};

export default withSentryConfig(nextConfig, {
    // For all available options, see:
    // https://github.com/getsentry/sentry-webpack-plugin#options

    org: "edumeetupcom",
    project: "edumeetup-mvp",

    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    // widenClientFileUpload: true, // disabled to prevent Netlify OOM

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    // This can increase your server load as well as your hosting bill.
    // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
    // side errors will fail.
    tunnelRoute: "/monitoring",

    // Hides source maps from generated client bundles
    hideSourceMaps: true,
});
