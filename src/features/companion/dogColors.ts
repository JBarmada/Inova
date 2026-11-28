import { useEffect, useState } from "react";
import type { CoatColor } from "../../shared/schema";

/**
 * Coat colors by palette swap: every dog sprite uses the same fixed palette, so a coat replaces
 * only the four fur shades (deep shadow, shadow, base, highlight). Outline, cream muzzle, eyes,
 * nose and blush stay, so expressions and fitted clothing are unchanged.
 */
const FUR = ["#9c592c", "#d99346", "#f0aa53", "#ffbd6d"] as const;
export const COATS: Record<CoatColor, { label: string; fur: readonly [string, string, string, string] }> = {
  shiba: { label: "Shiba", fur: FUR },
  cocoa: { label: "Cocoa", fur: ["#5a3420", "#7d4a2c", "#9a613b", "#b77b52"] },
  midnight: { label: "Midnight", fur: ["#1f1a19", "#2f2826", "#433a36", "#5d524c"] },
  cream: { label: "Cream", fur: ["#c9a874", "#e3c99a", "#f2dfba", "#fff0d4"] },
  silver: { label: "Silver", fur: ["#6f747e", "#8f949e", "#b0b4bc", "#cfd2d8"] },
};
export const COAT_IDS = Object.keys(COATS) as CoatColor[];

const cache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();
const NEAR = 12;
const hex = (value: string) => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16));

function recolor(src: string, color: CoatColor): Promise<string> {
  const id = `${color}|${src}`;
  const existing = pending.get(id);
  if (existing) return existing;
  const work = new Promise<string>((resolve) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d");
      if (!context) { resolve(src); return; }
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const swaps = FUR.map((from, index) => [hex(from), hex(COATS[color].fur[index])]);
      for (let i = 0; i < pixels.data.length; i += 4) {
        if (!pixels.data[i + 3]) continue;
        const pixel = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
        // Exact fur shades and near variants (clip atlases contain a few) keep their offset from the base shade.
        const swap = swaps.find(([from]) => Math.abs(from[0] - pixel[0]) + Math.abs(from[1] - pixel[1]) + Math.abs(from[2] - pixel[2]) <= NEAR);
        if (swap) for (let c = 0; c < 3; c++) pixels.data[i + c] = Math.max(0, Math.min(255, swap[1][c] + pixel[c] - swap[0][c]));
      }
      context.putImageData(pixels, 0, 0);
      const url = canvas.toDataURL("image/png");
      cache.set(id, url);
      resolve(url);
    };
    image.onerror = () => resolve(src);
    image.src = src;
  });
  pending.set(id, work);
  return work;
}

/** The sprite URL for this coat: the original for Shiba, otherwise the recolored copy once ready. */
export function coatSrc(src: string, color: CoatColor = "shiba") {
  return color === "shiba" ? src : cache.get(`${color}|${src}`) ?? src;
}

/** Recolors every given sprite for the coat; returns true once all are ready (always true for Shiba). */
export function useCoat(color: CoatColor, sources: string[]) {
  const key = `${color}|${sources.length}`;
  const [readyKey, setReadyKey] = useState(color === "shiba" ? key : "");
  useEffect(() => {
    if (color === "shiba" || typeof document === "undefined") { setReadyKey(key); return; }
    let active = true;
    void Promise.all(sources.map((src) => recolor(src, color))).then(() => { if (active) setReadyKey(key); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return color === "shiba" || readyKey === key;
}
