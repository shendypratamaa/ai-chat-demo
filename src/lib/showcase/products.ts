import type { ProductId } from "@/lib/shop";

/** Products with a 3D model. The hex values are close matches of the official colors. */
export const SHOWCASES = {
  "iphone-18-pro": {
    colors: [
      { name: "Burgundy", hex: "#6a2433" },
      { name: "Glacier", hex: "#a9c0cf" },
      { name: "Silver", hex: "#dedfe2" },
      { name: "Black", hex: "#2c2d30" },
    ],
    facts: ["6.3-inch screen", "36 hours of video", "211 g"],
  },
  "macbook-air": {
    colors: [
      { name: "Sky Blue", hex: "#b4c6d6" },
      { name: "Silver", hex: "#dcdde0" },
      { name: "Starlight", hex: "#e2d4bd" },
      { name: "Midnight", hex: "#28303d" },
    ],
    facts: ["13.6-inch screen", "M5 chip", "1.23 kg"],
  },
} as const satisfies Partial<Record<ProductId, { colors: readonly { name: string; hex: string }[]; facts: readonly string[] }>>;

export type ShowcaseId = keyof typeof SHOWCASES;
