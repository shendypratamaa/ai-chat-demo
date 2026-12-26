import { replyTo } from "./assistant";
import type { ReplyEvent } from "./chat";
import { wait } from "./wait";

type ReplyRequest = { prompt: string; signal: AbortSignal };

const SENTENCE_END = /[.!?:]\**\s+$/;

/** Models send words at an uneven pace. A sentence ends with a short breath. */
const pauseAfter = (word: string) => (SENTENCE_END.test(word) ? 40 : 6 + Math.random() * 14);

/** Some steps are quick lookups and others take longer, so they don't tick by like a clock. */
const stepTime = () => 180 + Math.random() * 520;

/** The one place to connect a real model: replace the body with a call to your server and yield its events. */
export async function* streamReply({ prompt, signal }: ReplyRequest): AsyncGenerator<ReplyEvent> {
  await wait(400, signal);

  for (const step of replyTo(prompt).steps) {
    if (typeof step === "string") {
      for (const delta of step.match(/\S+\s*/g) ?? []) {
        yield { type: "text", delta };
        await wait(pauseAfter(delta), signal);
      }
      await wait(120, signal);
    } else if (step.kind === "tool") {
      yield { type: "tool-start", tool: step };
      for (let index = 0; index < step.steps.length; index++) {
        await wait(stepTime(), signal);
        yield { type: "tool-step-done" };
      }
      await wait(150, signal);
    } else {
      yield { type: "card-loading", card: step };
      await wait(450, signal);
      yield { type: "card-ready" };
      await wait(120, signal);
    }
  }
}
