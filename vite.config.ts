import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";

function metadata(siteUrl: string | undefined): Plugin {
  let origin = "";
  if (siteUrl) {
    const url = new URL(siteUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    )
      throw new Error(
        "SITE_URL must be an http(s) origin, without credentials, path, query, or fragment.",
      );
    origin = url.origin;
  }
  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Excuse Generator 3000",
    description:
      "A browser-local humor tool. The original prototype won first place at GitTogether, a Microsoft Meetups event in Bengaluru, according to creator Abhishek Verma.",
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Any modern browser",
    isAccessibleForFree: true,
    author: {
      "@type": "Person",
      name: "Abhishek Verma",
      url: "https://axvrma.com",
    },
    ...(origin ? { url: origin + "/" } : {}),
  }).replace(/</g, "\\u003c");
  const hash = createHash("sha256").update(schema).digest("base64");
  return {
    name: "site-metadata",
    transformIndexHtml(html) {
      const links = origin
        ? `<link rel="canonical" href="${origin}/" /><meta property="og:url" content="${origin}/" />`
        : "";
      return html
        .replace(
          "<!-- SITE_METADATA -->",
          `${links}<script type="application/ld+json">${schema}</script>`,
        )
        .replaceAll('content="/og.png"', `content="${origin}/og.png"`);
    },
    generateBundle() {
      if (origin) {
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>`,
        });
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
        });
      }
      this.emitFile({
        type: "asset",
        fileName: "_headers",
        source: `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' https://www.googletagmanager.com 'sha256-${hash}'; style-src 'self'; font-src 'self'; img-src 'self' https://*.google-analytics.com https://www.googletagmanager.com data: blob:; connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://excuser-three.vercel.app; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'; upgrade-insecure-requests\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), metadata(env.SITE_URL)],
    test: {
      environment: "jsdom",
      setupFiles: ["./tests/setup.ts"],
      include: ["tests/**/*.test.{ts,tsx}"],
      restoreMocks: true,
    },
    build: { target: "es2022" },
  };
});
