import type { NextConfig } from "next";

const DEFAULT_API_URL = "http://localhost:3000/api/v1";
const DEFAULT_MEDIA_ORIGIN =
  "https://mh-online-store-media-092463576183.s3.eu-central-1.amazonaws.com";
const PAYMENT_FORM_ORIGIN = "https://secure.wayforpay.com";
const ONE_YEAR_SECONDS = 31_536_000;

const isDevelopment = process.env.NODE_ENV === "development";
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL).origin;
const mediaOrigin = process.env.MEDIA_ORIGIN ?? DEFAULT_MEDIA_ORIGIN;
const servedOverHttps = apiOrigin.startsWith("https://");

function directive(name: string, ...sources: string[]): string {
  return [name, ...sources].join(" ");
}

const contentSecurityPolicy = [
  directive("default-src", "'self'"),
  directive(
    "script-src",
    "'self'",
    "'unsafe-inline'",
    ...(isDevelopment ? ["'unsafe-eval'"] : []),
  ),
  directive("style-src", "'self'", "'unsafe-inline'"),
  directive("img-src", "'self'", "data:", "blob:", apiOrigin, mediaOrigin),
  directive("font-src", "'self'"),
  directive("connect-src", "'self'", apiOrigin),
  directive("object-src", "'none'"),
  directive("base-uri", "'self'"),
  directive("form-action", "'self'", PAYMENT_FORM_ORIGIN),
  directive("frame-ancestors", "'none'"),
  ...(servedOverHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Strict-Transport-Security",
    value: `max-age=${ONE_YEAR_SECONDS}; includeSubDomains`,
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
