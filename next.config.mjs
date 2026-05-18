import withPWAInit from "@ducanh2912/next-pwa";

const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Não bundleia essas libs no edge — só roda no Node server
    serverComponentsExternalPackages: ["@react-pdf/renderer"],
  },
};

const withPWA = withPWAInit({
  dest: "public",
  // SW off no dev (HMR rompe) · também off via PWA_DISABLE=1 (bypass diagnóstico)
  disable: isDev || process.env.PWA_DISABLE === "1",
  register: true,
  reloadOnOnline: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  workboxOptions: {
    disableDevLogs: true,
    // Mata SW antigo + caches obsoletos automaticamente quando o app
    // atualiza — evita "client-side exception" por JS legado em mobile
    // com PWA instalado de versões antigas.
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      // 0) Auth/login — SEMPRE rede. Cachear /login causa loop de
      //    login no PWA: SW serve /login do cache depois que o cookie
      //    foi setado e a rede já estava prontamente disponível.
      {
        urlPattern: ({ url }) => url.pathname === "/login",
        handler: "NetworkOnly",
      },
      // 1) HTML pages: NetworkFirst com fallback p/ cache
      {
        urlPattern: ({ request, url }) =>
          request.mode === "navigate" &&
          !url.pathname.startsWith("/api") &&
          url.pathname !== "/login",
        handler: "NetworkFirst",
        options: {
          cacheName: "lf-pages",
          networkTimeoutSeconds: 3,
          expiration: { maxEntries: 50, maxAgeSeconds: 24 * 60 * 60 },
        },
      },
      // 2) APIs: NetworkFirst — sempre tenta rede antes
      {
        urlPattern: /^https?.*\/api\/.*/,
        handler: "NetworkFirst",
        options: {
          cacheName: "lf-api",
          networkTimeoutSeconds: 5,
          expiration: { maxEntries: 50, maxAgeSeconds: 5 * 60 },
        },
      },
      // 3) Next.js chunks/CSS: CacheFirst (com revalidate)
      {
        urlPattern: /\/_next\/static\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "lf-next-static",
          expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
        },
      },
      // 4) Imagens: StaleWhileRevalidate
      {
        urlPattern: /\.(?:png|jpg|jpeg|gif|webp|svg|ico)$/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "lf-images",
          expiration: { maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 },
        },
      },
      // 5) Fontes Google: CacheFirst long-term
      {
        urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "lf-fonts",
          expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
    ],
  },
});

export default withPWA(nextConfig);
