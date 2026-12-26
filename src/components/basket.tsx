import { ShoppingBagIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatRupiah, PRODUCTS } from "@/lib/shop";
import { useShop } from "./shop-provider";

export function Basket() {
  const { basket, toggleBasket, basketOpen, setBasketOpen } = useShop();
  const total = basket.reduce((sum, id) => sum + PRODUCTS[id].price, 0);

  return (
    <Sheet open={basketOpen} onOpenChange={setBasketOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="relative" aria-label={`Basket, items: ${basket.length}`} />}>
        <ShoppingBagIcon />
        {basket.length > 0 && (
          <span
            key={basket.length}
            className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-600 px-1 text-[0.6875rem] leading-none font-semibold text-white tabular-nums ring-2 ring-background motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-300"
          >
            {basket.length}
          </span>
        )}
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Basket</SheetTitle>
          <SheetDescription>
            {basket.length === 0 ? "Empty. Add a product from the chat." : "This demo has no checkout."}
          </SheetDescription>
        </SheetHeader>
        {basket.length > 0 && (
          <div className="px-4 text-sm">
            <ul className="divide-y border-y">
              {basket.map((id) => (
                <li key={id} className="flex items-center gap-3 py-3">
                  <span className="flex-1 font-medium">{PRODUCTS[id].name}</span>
                  <span className="tabular-nums">{formatRupiah(PRODUCTS[id].price)}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${PRODUCTS[id].name}`}
                    onClick={() => toggleBasket(id)}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
            <p className="flex justify-between py-3 font-medium">
              Total <span className="tabular-nums">{formatRupiah(total)}</span>
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
