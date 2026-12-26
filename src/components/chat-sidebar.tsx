import { SquarePenIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Chat } from "@/lib/chat";
import { Logo } from "./logo";

type ChatSidebarProps = { chats: Chat[]; activeId: string; onNew: () => void; onOpen: (id: string) => void };

export function ChatSidebar({ chats, activeId, onNew, onOpen }: ChatSidebarProps) {
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex h-10 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Logo className="w-5" />
          </span>
          <span className="grid text-sm leading-tight">
            <span className="font-semibold">Shendy Pratama</span>
            <span className="text-xs text-muted-foreground">Chat AI demo</span>
          </span>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                onNew();
                setOpenMobile(false);
              }}
            >
              <SquarePenIcon />
              New chat
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent role="navigation" aria-label="Chats">
        <SidebarGroup>
          <SidebarGroupLabel>Chats</SidebarGroupLabel>
          <SidebarMenu>
            {chats.map(({ id, title }) => (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton
                  isActive={id === activeId}
                  aria-current={id === activeId ? "true" : undefined}
                  onClick={() => {
                    onOpen(id);
                    setOpenMobile(false);
                  }}
                >
                  <span>{title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 text-xs text-muted-foreground">
        The shop is made up and not part of Apple. Prices are examples. Chats reset when you reload the page.
      </SidebarFooter>
    </Sidebar>
  );
}
