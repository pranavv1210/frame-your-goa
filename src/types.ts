export type FrameMode = "sun" | "night" | "carnival" | "monsoon" | "heritage" | "coast";

export type FrameFormat = "builder-id" | "pfp";

export type GenerationStatus = "idle" | "loading-photo" | "ready" | "rendering" | "done" | "error";

export interface BuilderProfile {
  name: string;
  stack: string;
}

export interface PhotoAsset {
  file: File;
  blob: Blob;
  url: string;
  bitmap: ImageBitmap;
  width: number;
  height: number;
  type: string;
}

export interface RenderFrameInput {
  photo: ImageBitmap;
  mode: FrameMode;
  format: FrameFormat;
  profile: BuilderProfile;
  seed: string;
  builderClass: string;
}

export interface GeneratedFrame {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  format: FrameFormat;
}

export interface ShareResult {
  ok: boolean;
  shareUrl?: string;
  error?: string;
}
