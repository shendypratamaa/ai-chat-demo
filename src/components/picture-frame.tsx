import { ImageOffIcon } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Picture } from "@/lib/pictures";
import { PRODUCTS } from "@/lib/shop";
import { cn } from "@/lib/utils";

/** Keeps its space while the file loads, and says so when it can't be loaded. */
export function PictureFrame({ picture }: { picture: Picture }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  return (
    <span className="relative block aspect-[4/3] overflow-hidden">
      {status === "loading" && <Skeleton className="absolute inset-0 rounded-none" />}
      {status === "failed" ? (
        <span className="flex size-full flex-col items-center justify-center gap-2 bg-muted px-4 text-center text-sm text-muted-foreground">
          <ImageOffIcon aria-hidden className="size-5" />
          The picture couldn&apos;t be loaded.
        </span>
      ) : (
        <Image
          src={picture.src}
          width={800}
          height={600}
          alt={`Drawing of ${PRODUCTS[picture.product].name}`}
          loading="eager"
          draggable={false}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("failed")}
          className={cn("size-full object-cover transition-opacity", status === "loading" && "opacity-0")}
        />
      )}
    </span>
  );
}
