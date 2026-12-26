# AI chat demo (sample project)

An AI chat interface for a made-up Indonesian online shop that sells Apple products. The shop, its orders and its prices are invented. The specifications are from apple.com (December 2026). This project is not connected to Apple. No client code, design or data is used.

**The assistant is simulated.** Its replies are scripted, and no AI model is connected. That keeps the demo free to host as a static site.

## What it shows

- **Streaming:** replies arrive word by word, with bold text and lists that are readable while they arrive. You can stop them.
- **Tool steps:** before an answer, the chat lists each step of the work and what it found. The number of steps depends on the question, and some answers need none. The list folds to one line when the work is done.
- **Tables, charts and pictures:** a table you can sort, a bar chart, a price chart with a table view, and a row of pictures that scrolls sideways and opens large.
- **3D products:** ask for the iPhone 18 Pro or the MacBook Air. The product moves in, turns, and can be dragged and recolored. The models are built in code with three.js, in `src/lib/showcase`. Without WebGL, the card shows a picture. With reduced motion, it skips the animation.
- **Interactive cards:** add products to a basket (a message confirms it, and a red badge counts them), follow an order, or book a return inside the chat.
- **Recommended questions:** in four groups on the start screen, and after each reply.
- **Loading:** shimmer placeholders have the shape of the card that follows.
- **Errors:** a failed reply keeps your message and offers "Try again".
- **Several chats:** switch between chats while a reply is still arriving.
- **Phones, tablets and desktops**, in light and dark mode.

Everything stays in memory and resets when you reload the page.

## Connect a real model

`src/lib/chat-api.ts` is the one place to change. Call your own server there and yield its events. Keep the model's API key on the server.

## Pictures

The product pictures are drawings made for this project. `python3 scripts/draw-products.py` draws them again.

## Built with

Next.js (static export), React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, three.js, react-markdown, Vitest and React Testing Library.

## Run it

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. `pnpm test`, `pnpm typecheck` and `pnpm lint` check the code. `pnpm build` writes the static site to `out/`, and `pnpm run publish-site` publishes it to GitHub Pages.
