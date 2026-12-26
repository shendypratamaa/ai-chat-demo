import { RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AssistantMessage, Card, Message } from "@/lib/chat";
import { Logo } from "./logo";
import { OrderCard, OrderCardSkeleton } from "./order-card";
import { PhoneChart, PhoneChartSkeleton } from "./phone-chart";
import { PhoneTable, PhoneTableSkeleton } from "./phone-table";
import { PictureGallery, PictureGallerySkeleton } from "./picture-gallery";
import { PriceChart, PriceChartSkeleton } from "./price-chart";
import { ProductList, ProductListSkeleton } from "./product-list";
import { ProductShowcase, ProductShowcaseSkeleton } from "./product-showcase";
import { ReturnForm, ReturnFormSkeleton } from "./return-form";
import { StreamedText } from "./streamed-text";
import { ToolRun } from "./tool-run";

function ReplyCard({ card, ready, id }: { card: Card; ready: boolean; id: string }) {
  switch (card.kind) {
    case "products":
      return ready ? <ProductList products={card.products} /> : <ProductListSkeleton rows={card.products.length} />;
    case "phone-table":
      return ready ? <PhoneTable /> : <PhoneTableSkeleton />;
    case "phone-chart":
      return ready ? <PhoneChart /> : <PhoneChartSkeleton />;
    case "price-chart":
      return ready ? <PriceChart /> : <PriceChartSkeleton />;
    case "pictures":
      return ready ? <PictureGallery /> : <PictureGallerySkeleton />;
    case "showcase":
      return ready ? <ProductShowcase product={card.product} /> : <ProductShowcaseSkeleton />;
    case "order":
      return ready ? <OrderCard id={card.order} /> : <OrderCardSkeleton />;
    case "return":
      return ready ? <ReturnForm order={card.order} formId={id} /> : <ReturnFormSkeleton />;
  }
}

function TypingDots() {
  return (
    <span className="flex h-6 items-center gap-1" aria-hidden>
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-pulse"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

function ReplyEnd({ reply, onRetry }: { reply: AssistantMessage; onRetry: () => void }) {
  if (reply.status !== "failed" && reply.status !== "stopped") return null;
  const failed = reply.status === "failed";
  return (
    <div role={failed ? "alert" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <span className={failed ? "flex items-center gap-2 text-destructive" : "text-muted-foreground"}>
        {failed && <TriangleAlertIcon aria-hidden className="size-4 shrink-0" />}
        {failed ? "The reply didn't arrive. Your message is safe." : "You stopped this reply."}
      </span>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RotateCcwIcon />
        Try again
      </Button>
    </div>
  );
}

export function ChatMessage({ message, onRetry }: { message: Message; onRetry: (reply: AssistantMessage) => void }) {
  if (message.role === "user") {
    return (
      <li className="ml-auto max-w-[85%] rounded-2xl bg-secondary px-4 py-2.5 leading-relaxed wrap-anywhere whitespace-pre-wrap">
        <span className="sr-only">You: </span>
        {message.text}
      </li>
    );
  }
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground max-sm:hidden">
        <Logo className="w-4" />
      </span>
      <div className="min-w-0 flex-1 space-y-3 pt-0.5 leading-relaxed">
        <span className="sr-only">Assistant: </span>
        {message.parts.map((part, index) => {
          switch (part.type) {
            case "text":
              return <StreamedText key={index} text={part.text} streaming={message.status === "streaming"} />;
            case "tool":
              return (
                <ToolRun
                  key={index}
                  tool={part.tool}
                  stepsDone={part.stepsDone}
                  streaming={message.status === "streaming"}
                />
              );
            case "card":
              return <ReplyCard key={index} card={part.card} ready={part.ready} id={`${message.id}-${index}`} />;
          }
        })}
        {message.status === "streaming" && message.parts.length === 0 && <TypingDots />}
        <ReplyEnd reply={message} onRetry={() => onRetry(message)} />
      </div>
    </li>
  );
}
