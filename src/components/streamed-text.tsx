import type { ElementContent, Root } from "hast";
import Markdown, { type Components } from "react-markdown";

const COMPONENTS: Components = {
  ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5 marker:text-muted-foreground">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5 marker:text-muted-foreground">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  blockquote: ({ children }) => <blockquote className="space-y-3 border-l-2 pl-4">{children}</blockquote>,
};

/** Bold text whose end hasn't arrived yet would show its asterisks. */
function closeBold(text: string): string {
  if (text.split("**").length % 2 === 1) return text;
  const open = text.trimEnd();
  return open.endsWith("**") ? open.slice(0, -2) : `${open}**`;
}

function wrapWords(nodes: ElementContent[]): ElementContent[] {
  return nodes.flatMap((node): ElementContent[] => {
    if (node.type === "element") return [{ ...node, children: wrapWords(node.children) }];
    if (node.type !== "text" || !node.value.trim()) return [node];
    return (node.value.match(/\s*\S+\s*/g) ?? []).map((word) => ({
      type: "element",
      tagName: "span",
      properties: { className: ["motion-safe:animate-in", "motion-safe:fade-in", "motion-safe:duration-300"] },
      children: [{ type: "text", value: word }],
    }));
  });
}

/** Each word is its own element, so a new word fades in while the earlier words stay still. */
function fadeInWords() {
  return (tree: Root) => {
    tree.children = wrapWords(tree.children as ElementContent[]);
  };
}

const FADE_IN = [fadeInWords];

/** Markdown from the assistant, readable while it is still arriving. */
export function StreamedText({ text, streaming }: { text: string; streaming: boolean }) {
  return (
    <div className="space-y-3 wrap-anywhere">
      <Markdown components={COMPONENTS} rehypePlugins={streaming ? FADE_IN : undefined}>
        {closeBold(text)}
      </Markdown>
    </div>
  );
}
