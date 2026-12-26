// Starts the built site with security headers on every answer. Astro serves static pages straight from disk,
// past its middleware, so the headers are set here, around Astro's own handler.
import http from 'node:http';

// Must be set before the entry is loaded, or Astro starts its own server.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler } = await import('./dist/server/entry.mjs');

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // No other site may show this one in a frame, except Tower, for its live preview.
  'Content-Security-Policy': "frame-ancestors 'self' https://tower.chiefstudios.de",
};

const port = Number(process.env.PORT || 4321);
const host = process.env.HOST || '0.0.0.0';

http
  .createServer((req, res) => {
    for (const [name, value] of Object.entries(HEADERS)) res.setHeader(name, value);
    handler(req, res);
  })
  .listen(port, host, () => console.log(`Listening on http://${host}:${port}`));
