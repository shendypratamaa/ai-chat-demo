import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { PROMPT_GROUPS, PROMPTS } from "@/lib/assistant";
import { ChatApp } from "./chat-app";
import { StreamedText } from "./streamed-text";

const pace = vi.hoisted(() => ({ paused: false, pauseAfter: Infinity, broken: false }));

/** Pauses between words are shorter than this. */
const WORD_MS = vi.hoisted(() => 100);

// Skips the pauses. When paused, a reply hangs until someone stops it. Only pauses between steps count, not words.
vi.mock("@/lib/wait", () => ({
  wait: (ms: number, signal: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason));
      if (pace.broken) reject(new Error("No connection"));
      if (ms < WORD_MS) resolve();
      else if (!pace.paused && pace.pauseAfter-- > 0) resolve();
    }),
}));

beforeEach(() => {
  pace.paused = false;
  pace.pauseAfter = Infinity;
  pace.broken = false;
});

function start() {
  render(<ChatApp />);
  return userEvent.setup();
}

const messages = () => within(screen.getByRole("list", { name: "Messages" }));

it("answers a typed question with products that go into the basket", async () => {
  const user = start();
  await user.type(screen.getByRole("textbox", { name: "Message" }), "I need a cheap iphone{Enter}");

  await user.click(await screen.findByRole("button", { name: "iPhone Air in basket" }));
  await user.click(screen.getByRole("button", { name: "Basket, items: 1" }));
  expect(await screen.findByRole("dialog", { name: "Basket" })).toHaveTextContent("Total Rp16.999.000");
});

it("confirms an added product, counts it, and opens the basket from the message", async () => {
  const user = start();
  await user.type(screen.getByRole("textbox", { name: "Message" }), "I need a cheap iphone{Enter}");
  const add = await screen.findByRole("button", { name: "iPhone Air in basket" });
  await user.click(add);
  expect(await screen.findByText("iPhone Air added to your basket")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Basket, items: 1" })).toHaveTextContent("1");

  await user.click(add);
  expect(await screen.findByText("iPhone Air removed from your basket")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Basket, items: 0" })).toHaveTextContent("");

  await user.click(add);
  await user.click(await screen.findByRole("button", { name: "View basket" }));
  expect(await screen.findByRole("dialog", { name: "Basket" })).toHaveTextContent("iPhone Air");
});

it("shows an order by its number, and says so when the number is unknown", async () => {
  const user = start();
  const box = screen.getByRole("textbox", { name: "Message" });
  await user.type(box, "where is td-1036?{Enter}");
  expect(await screen.findByText("TD-1036")).toBeInTheDocument();

  await user.type(box, "and TD-9999?{Enter}");
  expect(await messages().findByText(/can't find an order TD-9999/)).toBeInTheDocument();
});

it("books a return only after both choices, and keeps it when switching chats", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "I want to return something" }));

  const book = await screen.findByRole("button", { name: "Book return" });
  expect(book).toBeDisabled();
  await user.click(screen.getByRole("combobox", { name: "Item" }));
  await user.click(await screen.findByRole("option", { name: "Apple Watch" }));
  await user.click(screen.getByRole("combobox", { name: "Reason" }));
  await user.click(await screen.findByRole("option", { name: "Wrong item" }));
  await user.click(book);
  expect(screen.getByText("Return booked for Apple Watch")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "New chat" }));
  expect(screen.queryByText("Return booked for Apple Watch")).not.toBeInTheDocument();
  const chats = within(screen.getByRole("navigation", { name: "Chats" }));
  await user.click(chats.getByRole("button", { name: "I want to return something" }));
  expect(screen.getByText("Return booked for Apple Watch")).toBeInTheDocument();
});

it("explains a failed reply and recovers on retry", async () => {
  pace.broken = true;
  const user = start();
  await user.click(screen.getByRole("button", { name: "Where is my order TD-1042?" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("The reply didn't arrive");

  pace.broken = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Arrives tomorrow with JNE")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("stops a running reply and lets the user try again", async () => {
  pace.paused = true;
  const user = start();
  await user.click(screen.getByRole("button", { name: "Where is my order TD-1042?" }));
  await user.click(screen.getByRole("button", { name: "Stop reply" }));
  expect(await screen.findByText("You stopped this reply.")).toBeInTheDocument();

  pace.paused = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Arrives tomorrow with JNE")).toBeInTheDocument();
});

it("shows the steps of a tool, folds them when done, and sorts the table it returns", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "Compare iPhones in a table" }));

  const table = await screen.findByRole("table");
  const firstPhone = () => within(table).getAllByRole("row")[1];
  expect(firstPhone()).toHaveTextContent("iPhone 17e");
  await user.click(within(table).getByRole("button", { name: "Battery" }));
  await user.click(within(table).getByRole("button", { name: "Battery" }));
  expect(firstPhone()).toHaveTextContent("iPhone 18 Pro Max");

  const tool = screen.getByRole("button", { name: /Compared iPhones/ });
  expect(tool).toHaveAttribute("aria-expanded", "false");
  await user.click(tool);
  expect(screen.getByText("Check today's prices")).toBeInTheDocument();
});

it("marks the open step as not done when the reply is stopped", async () => {
  const user = start();
  // Before the first word, after the opening sentence, and after the first step.
  pace.pauseAfter = 3;
  await user.click(screen.getByRole("button", { name: "Show iPhone battery life as a chart" }));
  expect(await screen.findByRole("button", { name: /Reading the specifications\s*1 of 3/ })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Stop reply" }));
  expect(await screen.findByText("You stopped this reply.")).toBeInTheDocument();
  expect(screen.getAllByText(/, not done/)).toHaveLength(2);
});

it("names the best phone for each measure, and reads out the phone that is selected", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "Show iPhone battery life as a chart" }));
  await screen.findByRole("tab", { name: "Price" });
  expect(messages().getByText(", longest")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "iPhone 17, 30 hours" }));
  expect(screen.getByRole("button", { name: "iPhone 17, 30 hours" })).toHaveAttribute("aria-pressed", "true");
  expect(messages().getAllByText("30 hours")).not.toHaveLength(0);

  await user.click(screen.getByRole("tab", { name: "Price" }));
  expect(messages().getByText(", lowest")).toBeInTheDocument();
  expect(messages().getByText("Rp15.999.000")).toBeInTheDocument();
});

it("recommends a next question that draws the price chart", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "Show iPhone battery life as a chart" }));
  const next = within(await screen.findByRole("region", { name: "Recommended questions" }));
  await user.click(next.getByRole("button", { name: "Has the iPhone 17 been cheaper?" }));

  await user.click(await screen.findByRole("tab", { name: "Table" }));
  expect(screen.getByRole("row", { name: "Nov Rp17.999.000" })).toBeInTheDocument();
});

it("shows a row of pictures, and steps through them enlarged", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "Show me pictures of popular products" }));
  const row = within(await screen.findByRole("group", { name: "Pictures, 8 in total" }));
  expect(row.getAllByRole("img")).toHaveLength(8);

  await user.click(row.getByRole("button", { name: /MacBook Air/ }));
  const dialog = await screen.findByRole("dialog", { name: "MacBook Air" });
  expect(dialog).toHaveTextContent("2 of 8");
  await user.click(within(dialog).getByRole("button", { name: "Next picture" }));
  expect(dialog).toHaveTextContent("iPhone 17");
  await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
  expect(dialog).toHaveTextContent("8 of 8");
});

it("says so when a picture can't be loaded", async () => {
  const user = start();
  await user.click(screen.getByRole("button", { name: "Show me pictures of popular products" }));
  fireEvent.error(await screen.findByRole("img", { name: "Drawing of MagSafe Charger" }));
  expect(screen.getByText("The picture couldn't be loaded.")).toBeInTheDocument();
});

it("shows a picture when the browser can't draw the 3D product", async () => {
  // jsdom has no WebGL, so this is the real fallback.
  vi.spyOn(console, "error").mockImplementation(() => {});
  const user = start();
  await user.click(screen.getByRole("button", { name: "Show me the iPhone 18 Pro" }));
  expect(await screen.findByRole("img", { name: "Drawing of iPhone 18 Pro" }, { timeout: 4000 })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "iPhone 18 Pro in basket" }));
  expect(screen.getByRole("button", { name: "Basket, items: 1" })).toBeInTheDocument();
});

it.each(PROMPT_GROUPS.flatMap(({ prompts }) => prompts))("has a real answer to the start question '%s'", async (id) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const user = start();
  await user.click(screen.getByRole("button", { name: PROMPTS[id] }));
  await screen.findByRole("region", { name: "Recommended questions" });
  expect(messages().queryByText(/scripted demo/)).not.toBeInTheDocument();
  expect(messages().queryByText(/\*\*/)).not.toBeInTheDocument();
});

it("never shows the asterisks of bold text that is still arriving", () => {
  const { container, rerender } = render(<StreamedText text="Choose the **iPhone " streaming />);
  expect(container).toHaveTextContent(/^Choose the iPhone$/);
  rerender(<StreamedText text="Choose the **" streaming />);
  expect(container).toHaveTextContent(/^Choose the$/);
  rerender(<StreamedText text="Choose the **iPhone 17** today" streaming={false} />);
  expect(container).toHaveTextContent("Choose the iPhone 17 today");
  expect(screen.getByText("iPhone 17").tagName).toBe("STRONG");
});
