import { CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ORDERS, PRODUCTS, type OrderId } from "@/lib/shop";
import { cn } from "@/lib/utils";

const STEPS = ["Ordered", "Shipped", "Delivered"];

export function OrderCard({ id }: { id: OrderId }) {
  const order = ORDERS[id];
  const done = order.status === "delivered" ? 3 : 2;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{id}</CardTitle>
        <CardDescription>{order.placed}</CardDescription>
        <CardAction>
          <Badge variant="secondary">{STEPS[done - 1]}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-4">
        <ol aria-label="Order progress" className="grid grid-cols-3 gap-2">
          {STEPS.map((step, index) => (
            <li key={step} className="space-y-1.5 text-xs">
              <span className={cn("block h-1 rounded-full", index < done ? "bg-primary" : "bg-muted")} />
              <span className={cn("flex items-center gap-1", index >= done && "text-muted-foreground")}>
                {index < done && <CheckIcon aria-hidden className="size-3" />}
                {step}
                <span className="sr-only">{index < done ? ", done" : ", not yet"}</span>
              </span>
            </li>
          ))}
        </ol>
        <div>
          <p className="font-medium">{order.news}</p>
          <p className="text-muted-foreground">{order.items.map((item) => PRODUCTS[item].name).join(" · ")}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function OrderCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5.5 w-20" />
        <Skeleton className="h-5 w-32" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-6.5 w-full" />
        <Skeleton className="h-10 w-3/4" />
      </CardContent>
    </Card>
  );
}
