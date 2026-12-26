"use client";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { useChats } from "@/hooks/use-chats";
import { Basket } from "./basket";
import { ChatSidebar } from "./chat-sidebar";
import { Composer } from "./composer";
import { MessageList } from "./message-list";
import { PromptGroups } from "./prompt-list";
import { ShopProvider } from "./shop-provider";
import { ThemeToggle } from "./theme-toggle";

function Welcome({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex min-h-0 flex-1 overflow-y-auto">
      <div className="m-auto w-full max-w-3xl px-4 py-8">
        <h2 className="text-2xl font-semibold tracking-tight text-balance">What can I help you with?</h2>
        <p className="mt-1 text-muted-foreground">Pick a question to see 3D products, tables and charts inside the chat, or type your own.</p>
        <PromptGroups onPick={onPick} />
      </div>
    </div>
  );
}

export function ChatApp() {
  const { chats, active, newChat, openChat, send, retry, stop } = useChats();
  const running = active.messages.find((message) => message.role === "assistant" && message.status === "streaming");

  return (
    <ShopProvider>
      <SidebarProvider className="h-svh min-h-0">
        <ChatSidebar chats={chats} activeId={active.id} onNew={newChat} onOpen={openChat} />
        <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <h1 className="min-w-0 truncate font-medium">{active.title}</h1>
            <div className="ml-auto flex items-center gap-1">
              <Basket />
              <ThemeToggle />
            </div>
          </header>
          {active.messages.length === 0 ? (
            <Welcome onPick={send} />
          ) : (
            <MessageList key={active.id} messages={active.messages} onRetry={retry} onSend={send} />
          )}
          <div className="mx-auto w-full max-w-3xl shrink-0 px-4 pb-3">
            <Composer key={active.id} busy={running !== undefined} onSend={send} onStop={() => running && stop(running.id)} />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Simulated assistant: the replies are scripted, no AI model is connected.
            </p>
          </div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster position="top-right" offset={{ top: 72, right: 24 }} mobileOffset={{ top: 64 }} />
    </ShopProvider>
  );
}
