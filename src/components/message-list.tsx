import { ArrowDownIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { replyTo } from "@/lib/assistant";
import type { AssistantMessage, Message } from "@/lib/chat";
import { ChatMessage } from "./chat-message";
import { PromptList } from "./prompt-list";

const NEAR_BOTTOM_PX = 60;

/** Screen readers get the whole reply once, instead of every streamed word. */
function announcement(message: Message | undefined): string {
  if (message?.role !== "assistant") return "";
  if (message.status === "streaming") return "The assistant is replying";
  if (message.status !== "done") return "";
  const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join(" ");
  return text.replace(/\*\*|^(>|-) ?/gm, "");
}

type MessageListProps = {
  messages: Message[];
  onRetry: (reply: AssistantMessage) => void;
  onSend: (text: string) => void;
};

export function MessageList({ messages, onRetry, onSend }: MessageListProps) {
  const last = messages.at(-1);
  const list = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);

  useEffect(() => {
    if (following) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, following]);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={list}
        className="h-full overflow-y-auto"
        onScroll={({ currentTarget: box }) =>
          setFollowing(box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_BOTTOM_PX)
        }
      >
        <ol aria-label="Messages" className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} onRetry={onRetry} />
          ))}
        </ol>
        {last?.role === "assistant" && last.status === "done" && (
          <section aria-label="Recommended questions" className="mx-auto max-w-3xl px-4 pb-6 sm:pl-14">
            <PromptList prompts={replyTo(last.prompt).next} onPick={onSend} />
          </section>
        )}
      </div>
      <p role="status" className="sr-only">
        {announcement(last)}
      </p>
      {!following && (
        <Button
          variant="outline"
          size="icon"
          aria-label="Go to the latest message"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background shadow-sm dark:bg-background"
          onClick={() => setFollowing(true)}
        >
          <ArrowDownIcon />
        </Button>
      )}
    </div>
  );
}
