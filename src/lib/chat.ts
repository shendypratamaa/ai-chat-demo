import type { OrderId, ProductId } from "./shop";
import type { ShowcaseId } from "./showcase/products";

/** An interactive block that the assistant places inside its reply. */
export type Card =
  | { kind: "products"; products: readonly ProductId[] }
  | { kind: "phone-table" }
  | { kind: "phone-chart" }
  | { kind: "price-chart" }
  | { kind: "pictures" }
  | { kind: "showcase"; product: ShowcaseId }
  | { kind: "order"; order: OrderId }
  | { kind: "return"; order: OrderId };

/** Work the assistant does before it answers. Each step shows what it found. */
export type Tool = {
  kind: "tool";
  running: string;
  finished: string;
  steps: readonly { label: string; result: string }[];
};

export type ReplyEvent =
  | { type: "text"; delta: string }
  | { type: "tool-start"; tool: Tool }
  | { type: "tool-step-done" }
  | { type: "card-loading"; card: Card }
  | { type: "card-ready" };

export type Part =
  | { type: "text"; text: string }
  | { type: "tool"; tool: Tool; stepsDone: number }
  | { type: "card"; card: Card; ready: boolean };

export type UserMessage = { role: "user"; id: string; text: string };
export type AssistantMessage = {
  role: "assistant";
  id: string;
  prompt: string;
  status: "streaming" | "done" | "stopped" | "failed";
  parts: Part[];
};
export type Message = UserMessage | AssistantMessage;

export type Chat = { id: string; title: string; messages: Message[] };
export type ChatState = { chats: Chat[]; activeId: string };

export type ChatAction =
  | { type: "new-chat"; id: string }
  | { type: "open-chat"; id: string }
  | { type: "send"; chatId: string; text: string; userId: string; replyId: string }
  | { type: "receive"; replyId: string; event: ReplyEvent }
  | { type: "finish"; replyId: string; status: "done" | "stopped" | "failed" }
  | { type: "retry"; replyId: string };

export function addEvent(parts: Part[], event: ReplyEvent): Part[] {
  const last = parts.at(-1);
  switch (event.type) {
    case "text":
      return last?.type === "text"
        ? [...parts.slice(0, -1), { type: "text", text: last.text + event.delta }]
        : [...parts, { type: "text", text: event.delta }];
    case "tool-start":
      return [...parts, { type: "tool", tool: event.tool, stepsDone: 0 }];
    case "tool-step-done":
      return last?.type === "tool" ? [...parts.slice(0, -1), { ...last, stepsDone: last.stepsDone + 1 }] : parts;
    case "card-loading":
      return [...parts, { type: "card", card: event.card, ready: false }];
    case "card-ready":
      return parts.map((part) => (part.type === "card" ? { ...part, ready: true } : part));
  }
}

function updateReply(state: ChatState, id: string, update: (reply: AssistantMessage) => AssistantMessage): ChatState {
  return {
    ...state,
    chats: state.chats.map((chat) =>
      chat.messages.some((message) => message.id === id)
        ? {
            ...chat,
            messages: chat.messages.map((message) =>
              message.role === "assistant" && message.id === id ? update(message) : message,
            ),
          }
        : chat,
    ),
  };
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "new-chat": {
      const empty = state.chats.find((chat) => chat.messages.length === 0);
      if (empty) return { ...state, activeId: empty.id };
      return { chats: [{ id: action.id, title: "New chat", messages: [] }, ...state.chats], activeId: action.id };
    }
    case "open-chat":
      return { ...state, activeId: action.id };
    case "send":
      return {
        ...state,
        chats: state.chats.map((chat) =>
          chat.id === action.chatId
            ? {
                ...chat,
                title: chat.messages.length === 0 ? action.text : chat.title,
                messages: [
                  ...chat.messages,
                  { role: "user", id: action.userId, text: action.text },
                  {
                    role: "assistant",
                    id: action.replyId,
                    prompt: action.text,
                    status: "streaming",
                    parts: [],
                  },
                ],
              }
            : chat,
        ),
      };
    case "receive":
      return updateReply(state, action.replyId, (reply) => ({ ...reply, parts: addEvent(reply.parts, action.event) }));
    case "finish":
      return updateReply(state, action.replyId, (reply) => ({
        ...reply,
        status: action.status,
        parts: reply.parts.filter((part) => part.type !== "card" || part.ready),
      }));
    case "retry":
      return updateReply(state, action.replyId, (reply) => ({
        ...reply,
        status: "streaming",
        parts: [],
      }));
  }
}
