import type { IncomingMessage, ServerResponse } from "node:http";
import { put } from "@vercel/blob";

export default async function handler(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    sendJson(response, 503, { error: "Vercel Blob is not configured" });
    return;
  }

  const MAX_BODY_BYTES = 9 * 1024 * 1024; // 8 MB image plus multipart overhead
  const declaredLength = Number(request.headers["content-length"] || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    request.resume();
    sendJson(response, 413, { error: "Request body too large" });
    return;
  }

  const chunks: Uint8Array[] = [];
  let receivedBytes = 0;
  for await (const chunk of request) {
    const data = Buffer.from(chunk);
    receivedBytes += data.length;
    if (receivedBytes > MAX_BODY_BYTES) {
      request.resume();
      sendJson(response, 413, { error: "Request body too large" });
      return;
    }
    chunks.push(data);
  }
  const body = Buffer.concat(chunks);
  const contentType = request.headers["content-type"] || "";
  const boundary = contentType.match(/boundary=(.+)$/)?.[1];
  if (!boundary) {
    sendJson(response, 400, { error: "Missing multipart boundary" });
    return;
  }

  const parsed = parseMultipart(body, boundary);
  const image = parsed.files.image;
  if (!image || image.content.length > 8 * 1024 * 1024) {
    sendJson(response, 400, { error: "Invalid image" });
    return;
  }

  const seed = clean(parsed.fields.seed || "HH26-GOA");
  const mode = clean(parsed.fields.mode || "goa");
  const name = clean(parsed.fields.name || "Builder");
  const pathname = `frames/${Date.now()}-${seed}.png`;
  const blob = await put(pathname, image.content, {
    access: "public",
    contentType: "image/png",
  });

  const origin = `https://${request.headers.host}`;
  const shareUrl = `${origin}/api/share-page?img=${encodeURIComponent(blob.url)}&seed=${encodeURIComponent(seed)}&mode=${encodeURIComponent(mode)}&name=${encodeURIComponent(name)}`;
  sendJson(response, 200, { shareUrl, imageUrl: blob.url });
}

function parseMultipart(body: Buffer, boundary: string): { fields: Record<string, string>; files: Record<string, { filename: string; content: Buffer }> } {
  const fields: Record<string, string> = {};
  const files: Record<string, { filename: string; content: Buffer }> = {};
  const delimiter = Buffer.from(`--${boundary}`);
  const parts = splitBuffer(body, delimiter).slice(1, -1);
  for (const part of parts) {
    const trimmed = trimPart(part);
    const marker = Buffer.from("\r\n\r\n");
    const index = trimmed.indexOf(marker);
    if (index < 0) continue;
    const header = trimmed.subarray(0, index).toString("utf8");
    const content = trimmed.subarray(index + marker.length);
    const name = header.match(/name="([^"]+)"/)?.[1];
    if (!name) continue;
    const filename = header.match(/filename="([^"]*)"/)?.[1];
    if (filename) files[name] = { filename, content };
    else fields[name] = content.toString("utf8");
  }
  return { fields, files };
}

function splitBuffer(buffer: Buffer, delimiter: Buffer): Buffer[] {
  const parts: Buffer[] = [];
  let start = 0;
  let index = buffer.indexOf(delimiter, start);
  while (index !== -1) {
    parts.push(buffer.subarray(start, index));
    start = index + delimiter.length;
    index = buffer.indexOf(delimiter, start);
  }
  parts.push(buffer.subarray(start));
  return parts;
}

function trimPart(part: Buffer): Buffer {
  let start = 0;
  let end = part.length;
  while (part[start] === 13 || part[start] === 10 || part[start] === 45) start += 1;
  while (part[end - 1] === 13 || part[end - 1] === 10 || part[end - 1] === 45) end -= 1;
  return part.subarray(start, end);
}

function clean(value: string): string {
  return value.replace(/[^\w\s.-]/g, "").slice(0, 60);
}

function sendJson(response: ServerResponse, statusCode: number, payload: unknown): void {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.end(JSON.stringify(payload));
}
