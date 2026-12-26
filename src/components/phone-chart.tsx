import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupiah, PHONES, PRODUCTS, type Phone } from "@/lib/shop";
import { cn } from "@/lib/utils";

type Metric = {
  label: string;
  title: string;
  /** Shown first, and named as the best. */
  best: Phone["id"];
  bestLabel: string;
  read: (phone: Phone) => number;
  format: (value: number) => string;
  short: (value: number) => string;
};

const METRICS = {
  battery: {
    label: "Battery",
    title: "Video playback",
    best: "iphone-18-pro-max",
    bestLabel: "longest",
    read: (phone) => phone.video,
    format: (hours) => `${hours} hours`,
    short: (hours) => `${hours} h`,
  },
  price: {
    label: "Price",
    title: "Price today",
    best: "iphone-17e",
    bestLabel: "lowest",
    read: (phone) => PRODUCTS[phone.id].price,
    format: formatRupiah,
    short: (price) => `Rp${(price / 1_000_000).toFixed(1)}M`,
  },
} satisfies Record<string, Metric>;
type MetricId = keyof typeof METRICS;

const PLOT = "h-44";

/** Point at a column, or select it, to read that phone in the headline. */
export function PhoneChart() {
  const [metricId, setMetricId] = useState<MetricId>("battery");
  const [chosen, setChosen] = useState<Phone["id"] | null>(null);
  const metric: Metric = METRICS[metricId];
  const phone = PHONES.find(({ id }) => id === (chosen ?? metric.best)) ?? PHONES[0];
  const largest = Math.max(...PHONES.map(metric.read));

  return (
    <Card>
      <Tabs
        value={metricId}
        onValueChange={(id: MetricId) => {
          setMetricId(id);
          setChosen(null);
        }}
        className="gap-5"
      >
        <CardHeader className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardDescription>{metric.title}</CardDescription>
            <CardTitle className="mt-1 text-2xl font-semibold tracking-tight">{metric.format(metric.read(phone))}</CardTitle>
            <p className="mt-0.5 text-sm whitespace-nowrap text-muted-foreground">
              <span className="font-medium text-foreground">{PRODUCTS[phone.id].name}</span>
              {phone.id === metric.best && `, ${metric.bestLabel}`}
            </p>
          </div>
          <TabsList aria-label="Measure">
            {Object.entries(METRICS).map(([id, { label }]) => (
              <TabsTrigger key={id} value={id} className="px-2.5">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </CardHeader>
        <CardContent>
          <TabsContent value={metricId}>
            <ul className="grid grid-cols-5" onPointerLeave={() => setChosen(null)}>
              {PHONES.map((item, index) => {
                const { name } = PRODUCTS[item.id];
                const value = metric.read(item);
                const active = item.id === phone.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-label={`${name}, ${metric.format(value)}`}
                      aria-pressed={active}
                      onPointerEnter={() => setChosen(item.id)}
                      onFocus={() => setChosen(item.id)}
                      onClick={() => setChosen(item.id)}
                      className="w-full rounded-lg text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className={cn("flex flex-col items-center justify-end border-b", PLOT)}>
                        <span
                          className={cn(
                            "mb-1.5 font-medium tabular-nums transition-colors",
                            !active && "text-muted-foreground",
                          )}
                        >
                          {metric.short(value)}
                        </span>
                        <span
                          className="flex w-9 overflow-hidden rounded-t-md transition-[height] duration-500 ease-out motion-reduce:transition-none sm:w-14"
                          style={{ height: `${(value / largest) * 84}%` }}
                        >
                          <span
                            className={cn(
                              "size-full rounded-t-md bg-linear-to-b from-chart-1 to-chart-1/65 transition-opacity duration-200 fill-mode-backwards motion-safe:animate-in motion-safe:duration-700 motion-safe:slide-in-from-bottom-full",
                              !active && "opacity-25",
                            )}
                            style={{ animationDelay: `${index * 70}ms` }}
                          />
                        </span>
                      </span>
                      <span
                        className={cn(
                          "block px-0.5 pt-2 pb-1 leading-tight text-balance transition-colors max-sm:min-h-10",
                          active ? "font-medium" : "text-muted-foreground",
                        )}
                      >
                        {name}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}

const SKELETON_HEIGHTS = ["h-[48%]", "h-[50%]", "h-[56%]", "h-[67%]", "h-[84%]"];

export function PhoneChartSkeleton() {
  return (
    <Card className="gap-5">
      <CardHeader className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-8 w-28" />
      </CardHeader>
      <CardContent>
        <div className={cn("grid grid-cols-5 items-end justify-items-center border-b", PLOT)}>
          {SKELETON_HEIGHTS.map((height) => (
            <Skeleton key={height} className={cn("w-9 rounded-b-none sm:w-14", height)} />
          ))}
        </div>
        <div className="grid h-7.5 grid-cols-5 items-center justify-items-center max-sm:h-13">
          {SKELETON_HEIGHTS.map((height) => (
            <Skeleton key={height} className="h-3 w-12" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
