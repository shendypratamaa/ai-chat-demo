/** The shop is invented, and its prices are examples. The specifications are from apple.com, December 2026. */
export const PRODUCTS = {
  "iphone-18-pro": { name: "iPhone 18 Pro", price: 27_749_000, note: "6.3-inch screen, three cameras" },
  "iphone-18-pro-max": { name: "iPhone 18 Pro Max", price: 30_499_000, note: "6.9-inch screen, longest battery life" },
  "iphone-17": { name: "iPhone 17", price: 19_999_000, note: "6.3-inch screen, 30 hours of video" },
  "iphone-17e": { name: "iPhone 17e", price: 15_999_000, note: "6.1-inch screen, 26 hours of video" },
  "iphone-air": { name: "iPhone Air", price: 16_999_000, note: "5.6 mm thin, only 165 grams" },
  "macbook-air": { name: "MacBook Air", price: 18_999_000, note: "13.6-inch screen, M5 chip" },
  "ipad-air": { name: "iPad Air", price: 11_999_000, note: "For notes, drawing and films" },
  watch: { name: "Apple Watch", price: 7_999_000, note: "Tracks sport, sleep and health" },
  airpods: { name: "AirPods Pro", price: 4_499_000, note: "Earbuds with noise cancellation" },
  charger: { name: "MagSafe Charger", price: 799_000, note: "Snaps to the back of the phone" },
} as const;

export type ProductId = keyof typeof PRODUCTS;

/** Specifications for the comparison table and the chart. */
export const PHONES = [
  { id: "iphone-17e", screen: 6.1, video: 26 },
  { id: "iphone-air", screen: 6.5, video: 27 },
  { id: "iphone-17", screen: 6.3, video: 30 },
  { id: "iphone-18-pro", screen: 6.3, video: 36 },
  { id: "iphone-18-pro-max", screen: 6.9, video: 45 },
] as const satisfies readonly { id: ProductId; screen: number; video: number }[];
export type Phone = (typeof PHONES)[number];

/** Example prices of the iPhone 17 in this invented shop. The last point is today's price. */
export const IPHONE_17_PRICES = [
  { month: "Jan", price: 20_999_000 },
  { month: "Feb", price: 20_999_000 },
  { month: "Mar", price: 20_999_000 },
  { month: "Apr", price: 20_499_000 },
  { month: "May", price: 20_499_000 },
  { month: "Jun", price: 20_499_000 },
  { month: "Jul", price: 20_999_000 },
  { month: "Aug", price: 20_999_000 },
  { month: "Sep", price: 20_499_000 },
  { month: "Oct", price: 20_499_000 },
  { month: "Nov", price: 17_999_000 },
  { month: "Dec", price: PRODUCTS["iphone-17"].price },
];

export const ORDERS = {
  "TD-1042": {
    items: ["iphone-17", "charger"],
    status: "shipped",
    placed: "Placed 3 days ago",
    news: "Arrives tomorrow with JNE",
  },
  "TD-1036": {
    items: ["airpods", "watch"],
    status: "delivered",
    placed: "Placed 6 days ago",
    news: "Delivered 2 days ago",
  },
} as const satisfies Record<
  string,
  { items: readonly ProductId[]; status: "shipped" | "delivered"; placed: string; news: string }
>;

export type OrderId = keyof typeof ORDERS;

export const RETURN_REASONS = ["Wrong item", "Not as described", "Arrived damaged", "I changed my mind"] as const;
export type ReturnReason = (typeof RETURN_REASONS)[number];
export type BookedReturn = { product: ProductId; reason: ReturnReason };

const grouped = new Intl.NumberFormat("id-ID");
/** Indonesian style, such as Rp2.199.000. */
export const formatRupiah = (amount: number) => `Rp${grouped.format(amount)}`;
