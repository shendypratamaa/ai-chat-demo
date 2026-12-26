import { CheckIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRupiah, PRODUCTS, type ProductId } from "@/lib/shop";
import { useShop } from "./shop-provider";

const ROW = "flex min-h-22 items-center gap-3 px-4 py-3";

export function ProductList({ products }: { products: readonly ProductId[] }) {
  const { basket, toggleBasket } = useShop();

  return (
    <Card className="gap-0 divide-y py-0">
      {products.map((id) => {
        const { name, note, price } = PRODUCTS[id];
        const added = basket.includes(id);
        return (
          <div key={id} className={ROW}>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{name}</p>
              <p className="text-muted-foreground">{note}</p>
              <p className="mt-0.5 font-medium tabular-nums">{formatRupiah(price)}</p>
            </div>
            <Button
              variant={added ? "secondary" : "outline"}
              className="w-20"
              aria-pressed={added}
              aria-label={`${name} in basket`}
              onClick={() => toggleBasket(id)}
            >
              {added ? <CheckIcon /> : <PlusIcon />}
              {added ? "Added" : "Add"}
            </Button>
          </div>
        );
      })}
    </Card>
  );
}

export function ProductListSkeleton({ rows }: { rows: number }) {
  return (
    <Card className="gap-0 divide-y py-0">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={ROW}>
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-44 max-w-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </Card>
  );
}
