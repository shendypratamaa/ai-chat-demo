import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PICTURES } from "@/lib/pictures";
import { formatRupiah, PRODUCTS } from "@/lib/shop";
import { PictureFrame } from "./picture-frame";

const TILE = "w-60 shrink-0 gap-0 py-0 sm:w-64";
/** The row runs to the edge of the screen on phones, so a cut-off tile shows that there is more. */
const ROW = "flex gap-3 py-px max-sm:-mx-4 max-sm:px-4";

const ARROW = "absolute top-24 z-10 rounded-full bg-background shadow-md disabled:opacity-0 max-sm:hidden dark:bg-background";

export function PictureGallery() {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState<"start" | "middle" | "end">("start");
  const [large, setLarge] = useState({ open: false, index: 0 });

  function scrollByPage(direction: 1 | -1) {
    row.current?.scrollBy({ left: direction * row.current.clientWidth * 0.8 });
  }

  return (
    <div role="group" aria-label={`Pictures, ${PICTURES.length} in total`} className="relative">
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="Earlier pictures"
        disabled={edge === "start"}
        className={`${ARROW} -left-3`}
        onClick={() => scrollByPage(-1)}
      >
        <ChevronLeftIcon />
      </Button>
      <ul
        ref={row}
        className={`${ROW} snap-x snap-proximity [scrollbar-width:none] overflow-x-auto max-sm:scroll-px-4 sm:rounded-xl sm:px-px motion-safe:scroll-smooth`}
        onScroll={({ currentTarget: { scrollLeft, clientWidth, scrollWidth } }) =>
          setEdge(scrollLeft < 8 ? "start" : scrollLeft + clientWidth > scrollWidth - 8 ? "end" : "middle")
        }
      >
        {PICTURES.map((picture, index) => (
          <li key={index} className="snap-start">
            <Card className={TILE}>
              <button
                type="button"
                onClick={() => setLarge({ open: true, index })}
                className="text-left outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <PictureFrame picture={picture} />
                <span className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <span className="font-medium">{PRODUCTS[picture.product].name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatRupiah(PRODUCTS[picture.product].price)}
                  </span>
                </span>
              </button>
            </Card>
          </li>
        ))}
      </ul>
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="More pictures"
        disabled={edge === "end"}
        className={`${ARROW} -right-3`}
        onClick={() => scrollByPage(1)}
      >
        <ChevronRightIcon />
      </Button>
      <LargePicture
        {...large}
        onOpenChange={(open) => setLarge((current) => ({ ...current, open }))}
        onIndexChange={(index) => setLarge({ open: true, index })}
      />
    </div>
  );
}

type LargePictureProps = {
  open: boolean;
  index: number;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (index: number) => void;
};

function LargePicture({ open, index, onOpenChange, onIndexChange }: LargePictureProps) {
  const picture = PICTURES[index];

  function move(by: 1 | -1) {
    onIndexChange((index + by + PICTURES.length) % PICTURES.length);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          onKeyDown={onKeyDown}
          className="fixed top-1/2 left-1/2 z-50 w-[min(92vw,56rem,110svh)] -translate-1/2 overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-xl transition-opacity duration-200 outline-none data-ending-style:opacity-0 data-starting-style:opacity-0"
        >
          <PictureFrame key={index} picture={picture} />
          <div className="flex items-center gap-1 py-3 pr-3 pl-4">
            <div className="mr-auto min-w-0">
              <Dialog.Title className="truncate font-medium">{PRODUCTS[picture.product].name}</Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground" aria-live="polite">
                {formatRupiah(PRODUCTS[picture.product].price)} · {index + 1} of {PICTURES.length}
              </Dialog.Description>
            </div>
            <Button variant="ghost" size="icon-lg" aria-label="Previous picture" onClick={() => move(-1)}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="ghost" size="icon-lg" aria-label="Next picture" onClick={() => move(1)}>
              <ChevronRightIcon />
            </Button>
            <Dialog.Close render={<Button variant="ghost" size="icon-lg" aria-label="Close" />}>
              <XIcon />
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PictureGallerySkeleton() {
  return (
    <div className={`${ROW} overflow-hidden sm:px-px`}>
      {PICTURES.slice(0, 4).map((_, index) => (
        <Card key={index} className={TILE}>
          <Skeleton className="aspect-[4/3] rounded-none" />
          <div className="flex h-10 items-center justify-between px-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
        </Card>
      ))}
    </div>
  );
}
