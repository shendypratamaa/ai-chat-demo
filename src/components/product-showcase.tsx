import { CheckIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PICTURES } from "@/lib/pictures";
import { formatRupiah, PRODUCTS } from "@/lib/shop";
import { SHOWCASES, type ShowcaseId } from "@/lib/showcase/products";
import type { Stage } from "@/lib/showcase/stage";
import { cn } from "@/lib/utils";
import { PictureFrame } from "./picture-frame";
import { useShop } from "./shop-provider";

const STAGE = "relative h-80 w-full sm:h-84";
const KEY_TURN = Math.PI / 6;

export function ProductShowcase({ product }: { product: ShowcaseId }) {
  const { colors, facts } = SHOWCASES[product];
  const { name, price } = PRODUCTS[product];
  const { basket, toggleBasket } = useShop();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const [color, setColor] = useState<string>(colors[0].name);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const added = basket.includes(product);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let cancelled = false;
    const fail = () => setStatus("failed");
    target.addEventListener("webglcontextlost", fail);
    // The 3D code is large, so it is only loaded when a reply needs it.
    import("@/lib/showcase/stage")
      .then(({ createStage }) => {
        if (cancelled) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stage.current = createStage(target, { product, color: SHOWCASES[product].colors[0].hex, still });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) fail();
      });
    return () => {
      cancelled = true;
      target.removeEventListener("webglcontextlost", fail);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [product]);

  const picture = PICTURES.find((item) => item.product === product);

  return (
    <Card className="gap-0 py-0">
      {status === "failed" && picture ? (
        <PictureFrame picture={picture} />
      ) : (
        <div className={cn(STAGE, "bg-[radial-gradient(ellipse_at_50%_35%,#4a4b52,#1d1d21_55%,#0b0b0d)]")}>
          {status === "loading" && <Skeleton className="absolute inset-0 rounded-none" />}
          <canvas
            ref={canvas}
            tabIndex={0}
            role="img"
            aria-label={`${name} in ${color}, a 3D model. Drag it, or press the left and right arrow keys, to turn it.`}
            onKeyDown={({ key }) => {
              if (key === "ArrowLeft") stage.current?.turnBy(-KEY_TURN);
              if (key === "ArrowRight") stage.current?.turnBy(KEY_TURN);
            }}
            className={cn(
              "size-full cursor-grab touch-pan-y outline-none transition-opacity duration-700 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset active:cursor-grabbing",
              status === "loading" && "opacity-0",
            )}
          />
          <span className="pointer-events-none absolute bottom-3 left-4 text-xs text-white/70">Drag to turn</span>
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-3 bottom-2 text-white/80 hover:bg-white/15 hover:text-white dark:hover:bg-white/15"
            onClick={() => stage.current?.replay()}
          >
            <RotateCcwIcon />
            Replay
          </Button>
        </div>
      )}
      <CardContent className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-4">
        <div className="min-w-0">
          <CardTitle>{name}</CardTitle>
          <CardDescription>{facts.join(" · ")}</CardDescription>
          <p className="mt-1 font-medium tabular-nums">{formatRupiah(price)}</p>
        </div>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-5">
          {status !== "failed" && (
            <div role="group" aria-label="Color" className="flex gap-0.5">
              {colors.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  aria-label={option.name}
                  title={option.name}
                  aria-pressed={option.name === color}
                  onClick={() => {
                    if (option.name === color) return;
                    setColor(option.name);
                    stage.current?.setColor(option.hex);
                  }}
                  className="flex size-9 items-center justify-center rounded-full border-2 border-transparent outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-foreground"
                >
                  <span
                    className="size-6 rounded-full ring-1 ring-foreground/15 ring-inset"
                    style={{ backgroundColor: option.hex }}
                  />
                </button>
              ))}
            </div>
          )}
          <Button
            variant={added ? "secondary" : "default"}
            className="w-20"
            aria-pressed={added}
            aria-label={`${name} in basket`}
            onClick={() => toggleBasket(product)}
          >
            {added ? <CheckIcon /> : <PlusIcon />}
            {added ? "Added" : "Add"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductShowcaseSkeleton() {
  return (
    <Card className="gap-0 py-0">
      <Skeleton className={cn(STAGE, "rounded-none")} />
      <CardContent className="flex items-center justify-between gap-6 py-4">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-8 w-20" />
      </CardContent>
    </Card>
  );
}
