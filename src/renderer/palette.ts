import type { FrameMode } from "../types";

export const colors = {
  green: "#0B6839",
  yellow: "#F6E600",
  magenta: "#B30054",
  cream: "#E4E3D8",
  surface: "#13140E",
  black: "#0E0F09",
  dark: "#1B1C16",
  mid: "#2A2A24",
};

export const modeCopy: Record<FrameMode, { label: string; line: string; accent: string; base: string }> = {
  sun: { label: "GOA / DAY MODE", line: "SUN'S OUT. CODE'S IN.", accent: colors.yellow, base: colors.green },
  night: { label: "GOA / AFTER DARK", line: "BUILD LATE. SHIP EARLY.", accent: colors.magenta, base: colors.black },
  carnival: { label: "GOA / CARNIVAL", line: "CHAOS WITH A SHIPPING LABEL.", accent: colors.magenta, base: colors.yellow },
  monsoon: { label: "GOA / MONSOON", line: "STILL BUILDING.", accent: "#73BFA1", base: colors.green },
  heritage: { label: "GOA / HERITAGE", line: "OLD ROOTS. NEW BUILDS.", accent: "#D96F32", base: colors.cream },
  coast: { label: "GOA / COAST", line: "SHIP TO SHORE.", accent: colors.yellow, base: "#174B39" },
};
