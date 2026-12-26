import { useEffect, useReducer, useRef } from "react";
import { chatReducer, type AssistantMessage } from "@/lib/chat";
import { streamReply } from "@/lib/chat-api";

const FIRST_CHAT = "first-chat";

export function useChats() {
  const [state, dispatch] = useReducer(chatReducer, {
    chats: [{ id: FIRST_CHAT, title: "New chat", messages: [] }],
    activeId: FIRST_CHAT,
  });
  const running = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const controllers = running.current;
    return () => controllers.forEach((controller) => controller.abort());
  }, []);

  async function run(replyId: string, prompt: string) {
    const controller = new AbortController();
    running.current.set(replyId, controller);
    try {
      for await (const event of streamReply({ prompt, signal: controller.signal })) {
        dispatch({ type: "receive", replyId, event });
      }
      dispatch({ type: "finish", replyId, status: "done" });
    } catch {
      dispatch({ type: "finish", replyId, status: controller.signal.aborted ? "stopped" : "failed" });
    } finally {
      running.current.delete(replyId);
    }
  }

  return {
    chats: state.chats,
    active: state.chats.find((chat) => chat.id === state.activeId) ?? state.chats[0],
    newChat: () => dispatch({ type: "new-chat", id: crypto.randomUUID() }),
    openChat: (id: string) => dispatch({ type: "open-chat", id }),
    send(text: string) {
      const replyId = crypto.randomUUID();
      dispatch({ type: "send", chatId: state.activeId, text, userId: crypto.randomUUID(), replyId });
      void run(replyId, text);
    },
    retry(reply: AssistantMessage) {
      dispatch({ type: "retry", replyId: reply.id });
      void run(reply.id, reply.prompt);
    },
    stop: (replyId: string) => running.current.get(replyId)?.abort(),
  };
}
