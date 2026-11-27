import type { NextConfig } from "next";

/**
 * Security headers applied to every route.
 * CSP note: Next.js injects inline bootstrap scripts, so 'unsafe-inline' is kept for scripts.
 * For a nonce-based CSP see https://nextjs.org/docs/app/guides/content-security-policy
 * (it makes every page dynamic, so it was not enabled by default).
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.polar.sh",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

/**
 * Demos de plantillas de código (public/demos/<slug>/): son sitios estáticos completos.
 * Pueden cargar el mapa de Google Maps cuando la persona lo pide.
 */
const demoCsp = csp.replace("object-src 'none'", "object-src 'none'; frame-src https://www.google.com https://maps.google.com");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Los archivos de entrega (private/entregas) se incluyen en la función de descargas al desplegar.
  outputFileTracingIncludes: {
    "/api/descargas": ["./private/entregas/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/demos/:path*", headers: [{ key: "Content-Security-Policy", value: demoCsp }] },
    ];
  },
  async redirects() {
    return [{ source: "/demo/web-para-restaurantes", destination: "/demos/web-para-restaurantes/", permanent: false }];
  },
  async rewrites() {
    // Las demos estáticas usan carpetas con index.html (/demos/<slug>/en/ → /demos/<slug>/en/index.html).
    return {
      beforeFiles: [
        { source: "/demos/:demo", destination: "/demos/:demo/index.html" },
        { source: "/demos/:demo/:path([^.]+)", destination: "/demos/:demo/:path/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
