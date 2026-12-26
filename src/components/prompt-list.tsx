import {
  ChartColumnIcon,
  ChartLineIcon,
  GiftIcon,
  GraduationCapIcon,
  ImageIcon,
  LaptopIcon,
  PackageIcon,
  SmartphoneIcon,
  TableIcon,
  ThumbsUpIcon,
  TruckIcon,
  Undo2Icon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PROMPT_GROUPS, PROMPTS, type Prompt } from "@/lib/assistant";

const ICONS: Record<Prompt, ReactNode> = {
  iphone: <SmartphoneIcon />,
  macbook: <LaptopIcon />,
  recommend: <ThumbsUpIcon />,
  college: <GraduationCapIcon />,
  gift: <GiftIcon />,
  table: <TableIcon />,
  pictures: <ImageIcon />,
  battery: <ChartColumnIcon />,
  prices: <ChartLineIcon />,
  order: <PackageIcon />,
  return: <Undo2Icon />,
  delivery: <TruckIcon />,
};

type PickProps = { onPick: (text: string) => void };

/** Recommended questions on the start screen, grouped by what they are about. */
export function PromptGroups({ onPick }: PickProps) {
  return (
    <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {PROMPT_GROUPS.map(({ title, prompts }) => (
        <section key={title} aria-label={title}>
          <h3 className="border-b pb-2 text-sm font-medium text-muted-foreground">{title}</h3>
          <ul className="mt-1 -mx-2">
            {prompts.map((id) => (
              <li key={id}>
                <Button
                  variant="ghost"
                  className="h-auto min-h-10 w-full justify-start gap-3 px-2 py-2 text-left font-normal whitespace-normal [&_svg]:text-muted-foreground"
                  onClick={() => onPick(PROMPTS[id])}
                >
                  {ICONS[id]}
                  {PROMPTS[id]}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Recommended next questions below a finished reply. */
export function PromptList({ prompts, onPick }: PickProps & { prompts: Prompt[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {prompts.map((id) => (
        <li key={id}>
          <Button variant="outline" className="h-auto min-h-8 rounded-2xl px-3 py-1 text-left whitespace-normal" onClick={() => onPick(PROMPTS[id])}>
            {ICONS[id]}
            {PROMPTS[id]}
          </Button>
        </li>
      ))}
    </ul>
  );
}
