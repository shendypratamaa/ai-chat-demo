import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PHONES, formatRupiah, PRODUCTS, type Phone } from "@/lib/shop";
import { cn } from "@/lib/utils";

const COLUMNS = {
  name: { label: "Model", read: (phone: Phone) => PRODUCTS[phone.id].name },
  price: { label: "Price", read: (phone: Phone) => PRODUCTS[phone.id].price },
  screen: { label: "Screen", read: (phone: Phone) => phone.screen },
  video: { label: "Battery", read: (phone: Phone) => phone.video },
};
type Column = keyof typeof COLUMNS;
const COLUMN_IDS = Object.keys(COLUMNS) as Column[];

function compareBy(column: Column) {
  const { read } = COLUMNS[column];
  return (a: Phone, b: Phone) => {
    const [first, second] = [read(a), read(b)];
    return typeof first === "string" ? first.localeCompare(String(second)) : first - Number(second);
  };
}

export function PhoneTable() {
  const [sort, setSort] = useState<{ column: Column; descending: boolean }>({ column: "price", descending: false });
  const sorted = [...PHONES].sort(compareBy(sort.column));
  const rows = sort.descending ? sorted.reverse() : sorted;

  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMN_IDS.map((column) => {
              const active = column === sort.column;
              const Icon = !active ? ChevronsUpDownIcon : sort.descending ? ArrowDownIcon : ArrowUpIcon;
              return (
                <TableHead
                  key={column}
                  aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                  className="px-1 first:pl-3 last:pr-3 sm:first:pl-2 sm:last:pr-2"
                >
                  <button
                    type="button"
                    onClick={() => setSort({ column, descending: active && !sort.descending })}
                    className={cn(
                      "flex w-full items-center gap-1 rounded-md px-1 py-1 sm:px-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                      column !== "name" && "justify-end",
                    )}
                  >
                    {COLUMNS[column].label}
                    <Icon aria-hidden className={cn("size-3.5", !active && "text-muted-foreground max-sm:hidden")} />
                  </button>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ id, screen, video }) => (
            <TableRow key={id}>
              <TableCell className="py-3 pl-4 font-medium whitespace-normal">{PRODUCTS[id].name}</TableCell>
              <TableCell className="px-2 text-right sm:px-3 tabular-nums">{formatRupiah(PRODUCTS[id].price)}</TableCell>
              <TableCell className="px-2 text-right sm:px-3 tabular-nums">{screen}&Prime;</TableCell>
              <TableCell className="pr-4 text-right tabular-nums">{video} hours</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export function PhoneTableSkeleton() {
  return (
    <Card className="gap-0 divide-y py-0">
      <div className="flex h-10 items-center px-4">
        <Skeleton className="h-4 w-full" />
      </div>
      {PHONES.map(({ id }) => (
        <div key={id} className="flex h-11 items-center gap-4 px-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="ml-auto h-4 w-10" />
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </Card>
  );
}
