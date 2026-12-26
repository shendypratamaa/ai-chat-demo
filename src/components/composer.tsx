import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";

type ComposerProps = { busy: boolean; onSend: (text: string) => void; onStop: () => void };

export function Composer({ busy, onSend, onStop }: ComposerProps) {
  const [draft, setDraft] = useState("");
  const text = draft.trim();

  function send() {
    if (busy || !text) return;
    onSend(text);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent) {
    // While an input method is composing a word, Enter confirms that word.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <form
      className="flex items-end gap-2 rounded-2xl border bg-background p-2 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        aria-label="Message"
        placeholder="Ask about products or orders"
        rows={1}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        className="field-sizing-content max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-base leading-6 outline-none placeholder:text-muted-foreground"
      />
      {busy ? (
        <Button key="stop" type="button" size="icon-lg" aria-label="Stop reply" onClick={onStop}>
          <SquareIcon className="fill-current" />
        </Button>
      ) : (
        <Button key="send" type="submit" size="icon-lg" aria-label="Send message" disabled={!text}>
          <ArrowUpIcon />
        </Button>
      )}
    </form>
  );
}
