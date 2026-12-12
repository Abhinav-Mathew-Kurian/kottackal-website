import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The page's Content-Security-Policy, added to index.html in production builds only:
// Vite's dev server needs inline scripts and a websocket that this policy forbids.
// The same policy is also sent as a header by server/index.js, vercel.json and _headers.
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://api.github.com https://raw.githubusercontent.com; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests"

const cspMeta = () => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('<head>', `<head>\n  <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
})

// Preload the main text font so headings never render in the fallback face first.
const fontPreload = () => ({
  name: 'font-preload',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html, ctx) => {
      const f = Object.keys(ctx.bundle || {}).find((k) => /source-sans-3-latin-[\w-]+\.woff2$/.test(k) && !k.includes('latin-ext'))
      return f ? html.replace('</title>', `</title>\n  <link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`) : html
    },
  },
})

// Production builds ship no source maps, no comments and no console/debugger calls,
// so the deployed bundle exposes as little of the source as possible.
export default defineConfig({
  plugins: [react(), cspMeta(), fontPreload()],
  // dev only: the contact form posts to /api, served by the Express server on :5000
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
  build: { sourcemap: false, target: 'es2020' },
  esbuild: { legalComments: 'none', drop: ['console', 'debugger'] },
})
