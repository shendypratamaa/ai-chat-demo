"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { formatRupiah, PRODUCTS, type BookedReturn, type OrderId, type ProductId } from "@/lib/shop";

type Shop = {
  basket: ProductId[];
  toggleBasket: (product: ProductId) => void;
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;
  returns: Partial<Record<OrderId, BookedReturn>>;
  bookReturn: (order: OrderId, booked: BookedReturn) => void;
};

const ShopContext = createContext<Shop | null>(null);

/** Basket and returns live outside the messages, so they survive a switch to another chat. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [basket, setBasket] = useState<ProductId[]>([]);
  const [basketOpen, setOpen] = useState(false);
  const [returns, setReturns] = useState<Shop["returns"]>({});

  function setBasketOpen(open: boolean) {
    if (open) toast.dismiss();
    setOpen(open);
  }

  function toggleBasket(product: ProductId) {
    const { name, price } = PRODUCTS[product];
    const added = !basket.includes(product);
    setBasket((items) => (added ? [...items, product] : items.filter((item) => item !== product)));
    if (added) {
      toast.success(`${name} added to your basket`, {
        id: product,
        description: formatRupiah(price),
        action: { label: "View basket", onClick: () => setBasketOpen(true) },
      });
    } else if (!basketOpen) {
      // In the open basket, the row disappears in front of the reader, so a message would only repeat it.
      toast(`${name} removed from your basket`, { id: product, description: null, action: null });
    }
  }

  return (
    <ShopContext
      value={{
        basket,
        toggleBasket,
        basketOpen,
        setBasketOpen,
        returns,
        bookReturn: (order, booked) => setReturns((current) => ({ ...current, [order]: booked })),
      }}
    >
      {children}
    </ShopContext>
  );
}

export function useShop() {
  const shop = use(ShopContext);
  if (!shop) throw new Error("useShop needs a ShopProvider");
  return shop;
}
