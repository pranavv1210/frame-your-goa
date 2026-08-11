import type { BuilderProfile, FrameMode } from "../types";

const classes = [
  "THE SHIPPER",
  "THE NIGHT BUILDER",
  "THE SYSTEMS ALCHEMIST",
  "THE CHAOS ENGINEER",
  "THE PRODUCT HACKER",
  "THE SPEEDRUNNER",
  "THE PIXEL PUSHER",
  "THE TERMINAL DWELLER",
  "THE ARCHITECT",
  "THE LAST-MINUTE SHIPPER",
  "THE FAST FOLLOWER",
];

export function hashText(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createSeed(profile: BuilderProfile, mode: FrameMode, fileSignal: string): string {
  const hash = hashText(`${profile.name}|${profile.stack}|${mode}|${fileSignal}`);
  return `HH26-${mode.toUpperCase()}-${hash.toString(16).toUpperCase().slice(0, 4)}`;
}

export function classForSeed(seed: string): string {
  return classes[hashText(seed) % classes.length];
}

export function rng(seed: string): () => number {
  let state = hashText(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10000) / 10000;
  };
}
