import type { PhotoAsset } from "../types";

const maxFileSize = 18 * 1024 * 1024;
const supported = ["image/jpeg", "image/jpg", "image/png", "image/heic", "image/heif"];

export async function loadPhoto(file: File): Promise<PhotoAsset> {
  const type = file.type || inferType(file.name);
  if (!supported.includes(type)) {
    throw new Error("UNSUPPORTED FILE|Use JPG, PNG or HEIC.");
  }
  if (file.size > maxFileSize) {
    throw new Error("PHOTO TOO LARGE|Try a smaller image.");
  }

  let blob: Blob = file;
  if (type === "image/heic" || type === "image/heif") {
    try {
      const heic2any = (await import("heic2any")).default;
      const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
      blob = Array.isArray(converted) ? converted[0] : converted;
    } catch {
      throw new Error("HEIC CONVERSION FAILED|Try JPEG or PNG.");
    }
  }

  try {
    const bitmap = await createImageBitmap(blob);
    const url = URL.createObjectURL(blob);
    return { file, blob, url, bitmap, width: bitmap.width, height: bitmap.height, type };
  } catch {
    throw new Error("COULD NOT READ PHOTO|Try another image.");
  }
}

function inferType(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "heic") return "image/heic";
  if (ext === "heif") return "image/heif";
  return "unknown";
}

export function parseProductError(error: unknown): { title: string; body: string } {
  if (error instanceof Error && error.message.includes("|")) {
    const [title, body] = error.message.split("|");
    return { title, body };
  }
  return { title: "FRAME FAILED", body: "Try another photo." };
}
