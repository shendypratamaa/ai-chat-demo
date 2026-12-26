import { CircleCheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ORDERS, PRODUCTS, RETURN_REASONS, type OrderId, type ProductId, type ReturnReason } from "@/lib/shop";
import { useShop } from "./shop-provider";

type ChoiceProps<T extends string> = {
  id: string;
  label: string;
  value: T | null;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
};

function Choice<T extends string>({ id, label, value, options, onChange }: ChoiceProps<T>) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select items={options} value={value} onValueChange={(next) => next !== null && onChange(next)}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder="Choose one" />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

const REASONS = RETURN_REASONS.map((reason) => ({ value: reason, label: reason }));

export function ReturnForm({ order, formId }: { order: OrderId; formId: string }) {
  const { returns, bookReturn } = useShop();
  const [product, setProduct] = useState<ProductId | null>(null);
  const [reason, setReason] = useState<ReturnReason | null>(null);
  const booked = returns[order];

  if (booked) {
    return (
      <Card role="status">
        <CardContent className="flex items-start gap-3">
          <CircleCheckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Return booked for {PRODUCTS[booked.product].name}</p>
            <p className="text-muted-foreground">
              Order {order} · {booked.reason}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Return from {order}</CardTitle>
        <CardDescription>{ORDERS[order].news}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Choice
            id={`${formId}-item`}
            label="Item"
            value={product}
            options={ORDERS[order].items.map((item: ProductId) => ({ value: item, label: PRODUCTS[item].name }))}
            onChange={setProduct}
          />
          <Choice id={`${formId}-reason`} label="Reason" value={reason} options={REASONS} onChange={setReason} />
        </FieldGroup>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          disabled={!product || !reason}
          onClick={() => product && reason && bookReturn(order, { product, reason })}
        >
          Book return
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ReturnFormSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5.5 w-40" />
        <Skeleton className="h-5 w-32" />
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-15" />
        <Skeleton className="h-15" />
      </CardContent>
      <CardFooter className="justify-end">
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
