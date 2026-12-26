import { Collapsible } from "@base-ui/react/collapsible";
import { CheckIcon, ChevronDownIcon, CircleIcon, LoaderCircleIcon, MinusIcon } from "lucide-react";
import { useState } from "react";
import type { Tool } from "@/lib/chat";
import { cn } from "@/lib/utils";

type StepState = "done" | "running" | "waiting" | "skipped";

const ICONS = {
  done: <CheckIcon className="text-foreground" />,
  running: <LoaderCircleIcon className="motion-safe:animate-spin" />,
  waiting: <CircleIcon className="opacity-40" />,
  skipped: <MinusIcon className="opacity-60" />,
};
const SPOKEN = { done: "done", running: "in progress", waiting: "waiting", skipped: "not done" };

type ToolRunProps = { tool: Tool; stepsDone: number; streaming: boolean };

/** Open while the tool works, then folded to one line. The reader can open it again. */
export function ToolRun({ tool, stepsDone, streaming }: ToolRunProps) {
  const [chosen, setChosen] = useState<boolean | null>(null);
  const finished = stepsDone === tool.steps.length;

  function stateOf(index: number): StepState {
    if (index < stepsDone) return "done";
    if (!streaming) return "skipped";
    return index === stepsDone ? "running" : "waiting";
  }

  return (
    <Collapsible.Root
      open={chosen ?? !finished}
      onOpenChange={setChosen}
      className="rounded-xl text-sm ring-1 ring-foreground/10"
    >
      <Collapsible.Trigger className="group flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:shrink-0">
        {ICONS[finished ? "done" : streaming ? "running" : "skipped"]}
        <span className="font-medium">{finished ? tool.finished : tool.running}</span>
        <span className="ml-auto shrink-0 text-muted-foreground tabular-nums">
          {finished ? `${stepsDone} ${stepsDone === 1 ? "step" : "steps"}` : `${stepsDone} of ${tool.steps.length}`}
        </span>
        <ChevronDownIcon className="text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <ol className="space-y-2 border-t px-4 py-3">
          {tool.steps.map(({ label, result }, index) => {
            const state = stateOf(index);
            return (
              <li
                key={label}
                className={cn(
                  "flex items-start gap-2 text-muted-foreground [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0",
                  state === "running" && "text-foreground",
                )}
              >
                {ICONS[state]}
                <span>
                  {label}
                  <span className="sr-only">, {SPOKEN[state]}</span>
                </span>
                {state === "done" && <span className="ml-auto text-right text-foreground">{result}</span>}
              </li>
            );
          })}
        </ol>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
