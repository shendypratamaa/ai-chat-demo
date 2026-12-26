import airpods from "@/assets/airpods.svg";
import charger from "@/assets/charger.svg";
import ipadAir from "@/assets/ipad-air.svg";
import iphone17 from "@/assets/iphone-17.svg";
import iphone18Pro from "@/assets/iphone-18-pro.svg";
import iphoneAir from "@/assets/iphone-air.svg";
import macbookAir from "@/assets/macbook-air.svg";
import watch from "@/assets/watch.svg";
import type { ProductId } from "./shop";

export const PICTURES = [
  { src: iphone18Pro, product: "iphone-18-pro" },
  { src: macbookAir, product: "macbook-air" },
  { src: iphone17, product: "iphone-17" },
  { src: airpods, product: "airpods" },
  { src: iphoneAir, product: "iphone-air" },
  { src: watch, product: "watch" },
  { src: ipadAir, product: "ipad-air" },
  { src: charger, product: "charger" },
] as const satisfies readonly { src: unknown; product: ProductId }[];
export type Picture = (typeof PICTURES)[number];
