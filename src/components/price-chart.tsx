import { TrendingDownIcon } from "lucide-react";
import { useId } from "react";
import { Area, AreaChart, CartesianGrid, ReferenceDot, XAxis, YAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupiah, IPHONE_17_PRICES, PRODUCTS } from "@/lib/shop";

const NO_CONFIG: ChartConfig = {};
const PLOT = "h-56";

const first = IPHONE_17_PRICES[0];
const today = IPHONE_17_PRICES[IPHONE_17_PRICES.length - 1];
const lowest = IPHONE_17_PRICES.reduce((low, point) => (point.price < low.price ? point : low));

const DOT = { r: 5, fill: "var(--chart-1)", stroke: "var(--card)", strokeWidth: 2 };

function PriceArea() {
  const fade = useId();
  return (
    <ChartContainer config={NO_CONFIG} className={`aspect-auto ${PLOT}`} initialDimension={{ width: 600, height: 224 }}>
      <AreaChart data={IPHONE_17_PRICES} margin={{ left: 0, right: 14, top: 8 }} accessibilityLayer>
        <defs>
          <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
        {/* The prices are close together, so the axis starts at Rp16M to show the changes. */}
        <YAxis
          domain={[16_000_000, 22_000_000]}
          ticks={[16_000_000, 18_000_000, 20_000_000, 22_000_000]}
          tickFormatter={(price: number) => `Rp${price / 1_000_000}M`}
          tickLine={false}
          axisLine={false}
          width={48}
        />
        <ChartTooltip
          content={({ active, payload }) => {
            const point: (typeof IPHONE_17_PRICES)[number] | undefined = payload?.[0]?.payload;
            return active && point ? (
              <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
                <span className="font-medium tabular-nums">{formatRupiah(point.price)}</span>{" "}
                <span className="text-muted-foreground">{point.month}</span>
              </div>
            ) : null;
          }}
        />
        <Area
          dataKey="price"
          type="monotone"
          stroke="var(--chart-1)"
          strokeWidth={2}
          fill={`url(#${fade})`}
          fillOpacity={1}
          activeDot={DOT}
          animationDuration={900}
        />
        <ReferenceDot x={today.month} y={today.price} {...DOT} />
        <ReferenceDot
          x={lowest.month}
          y={lowest.price}
          {...DOT}
          label={{
            value: `11.11 sale, ${formatRupiah(lowest.price)}`,
            position: "left",
            offset: 10,
            dy: 14,
            style: { fill: "var(--foreground)", fontWeight: 500 },
          }}
        />
      </AreaChart>
    </ChartContainer>
  );
}

function PriceTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead className="text-right">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {IPHONE_17_PRICES.map(({ month, price }) => (
          <TableRow key={month}>
            <TableCell>{month}</TableCell>
            <TableCell className="text-right tabular-nums">{formatRupiah(price)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function PriceChart() {
  return (
    <Card>
      <Tabs defaultValue="chart" className="gap-5">
        <CardHeader className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardDescription>{PRODUCTS["iphone-17"].name}, example prices this year</CardDescription>
            <CardTitle className="mt-1 text-2xl font-semibold tracking-tight">{formatRupiah(today.price)}</CardTitle>
            <Badge variant="secondary" className="mt-1.5">
              <TrendingDownIcon />
              {formatRupiah(first.price - today.price)} less than in January
            </Badge>
          </div>
          <TabsList aria-label="View">
            <TabsTrigger value="chart" className="px-2.5">
              Chart
            </TabsTrigger>
            <TabsTrigger value="table" className="px-2.5">
              Table
            </TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardContent>
          <TabsContent value="chart">
            <PriceArea />
          </TabsContent>
          <TabsContent value="table" className={`${PLOT} overflow-y-auto`}>
            <PriceTable />
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}

export function PriceChartSkeleton() {
  return (
    <Card className="gap-5">
      <CardHeader className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-52 max-w-full" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-5 w-48 max-w-full rounded-full" />
        </div>
        <Skeleton className="h-8 w-30" />
      </CardHeader>
      <CardContent>
        <Skeleton className={PLOT} />
      </CardContent>
    </Card>
  );
}
