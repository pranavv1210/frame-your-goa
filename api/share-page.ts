import type { IncomingMessage, ServerResponse } from "node:http";

export default function handler(request: IncomingMessage, response: ServerResponse) {
  const url = new URL(request.url || "/", `https://${request.headers.host || "localhost"}`);
  const image = url.searchParams.get("img") || "";
  const seed = escapeHtml(url.searchParams.get("seed") || "HH26-GOA");
  const mode = escapeHtml(url.searchParams.get("mode") || "GOA");
  const name = escapeHtml(url.searchParams.get("name") || "Builder");
  if (!image.startsWith("https://")) {
    response.statusCode = 400;
    response.end("Missing image");
    return;
  }

  response.setHeader("Content-Type", "text/html; charset=utf-8");
  response.statusCode = 200;
  response.end(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${name}'s HH Goa 2026 Frame</title>
  <meta name="description" content="Built with Frame Your Goa. #FrameInGoa" />
  <meta property="og:title" content="${name}'s HH Goa 2026 Frame" />
  <meta property="og:description" content="${seed} / ${mode.toUpperCase()} / #FrameInGoa" />
  <meta property="og:image" content="${escapeAttribute(image)}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${escapeAttribute(image)}" />
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#13140e;color:#e4e3d8;font-family:system-ui,sans-serif}
    img{width:min(92vw,720px);box-shadow:18px 18px 0 #0b6839}
    a{color:#f6e600;font-weight:800}
  </style>
</head>
<body>
  <main>
    <img src="${escapeAttribute(image)}" alt="HH Goa generated frame" />
    <p><a href="/">Build yours</a> / #FrameInGoa</p>
  </main>
</body>
</html>`);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] || char);
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}
