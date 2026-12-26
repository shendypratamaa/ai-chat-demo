import type { Card, Tool } from "./chat";
import { PICTURES } from "./pictures";
import { formatRupiah, IPHONE_17_PRICES, ORDERS, PHONES, PRODUCTS, type OrderId } from "./shop";

export type ReplyStep = string | Tool | Card;
/** After a reply, the chat recommends what to ask next. */
export type Reply = { steps: ReplyStep[]; next: Prompt[] };

/** Prompts the chat recommends. */
export const PROMPTS = {
  iphone: "Show me the iPhone 18 Pro",
  macbook: "Show me the MacBook Air",
  recommend: "Which iPhone is best under Rp20 million?",
  college: "MacBook Air or iPad Air for college?",
  gift: "Write a gift message for my sister",
  table: "Compare iPhones in a table",
  pictures: "Show me pictures of popular products",
  battery: "Show iPhone battery life as a chart",
  prices: "Has the iPhone 17 been cheaper?",
  order: "Where is my order TD-1042?",
  return: "I want to return something",
  delivery: "How long does delivery take?",
} as const;
export type Prompt = keyof typeof PROMPTS;

/** The start screen. Groups of the same size keep its columns even. */
export const PROMPT_GROUPS: { title: string; prompts: [Prompt, Prompt, Prompt] }[] = [
  { title: "See products", prompts: ["iphone", "macbook", "pictures"] },
  { title: "Compare", prompts: ["table", "battery", "prices"] },
  { title: "Get advice", prompts: ["recommend", "college", "gift"] },
  { title: "Orders and delivery", prompts: ["order", "return", "delivery"] },
];

const isOrder = (id: string): id is OrderId => Object.hasOwn(ORDERS, id);

function aboutOrder(id: string): Reply {
  if (!isOrder(id)) {
    return {
      steps: [
        {
          kind: "tool",
          running: `Looking for ${id}`,
          finished: `Looked for ${id}`,
          steps: [
            { label: "Search your orders", result: "No match" },
            { label: "Look for similar numbers", result: "2 orders" },
          ],
        },
        `I can't find an order ${id}. The number may have a typo, so check it against your confirmation email.\n\nThis demo has two orders you can ask about:\n\n- **TD-1042**, which is on its way\n- **TD-1036**, which has arrived`,
      ],
      next: ["order", "return"],
    };
  }
  const { items, status, news } = ORDERS[id];
  return {
    steps: [
      `Let me check where ${id} is right now.`,
      {
        kind: "tool",
        running: `Looking up ${id}`,
        finished: `Looked up ${id}`,
        steps: [
          { label: "Find the order", result: `${items.length} items` },
          { label: "Ask JNE for the latest scan", result: news.replace(" with JNE", "") },
        ],
      },
      { kind: "order", order: id },
      status === "shipped"
        ? "Good news: your order is on its way and should reach you **tomorrow**.\n\nTwo things that help:\n\n- **Keep your phone close.** The courier may call when they are near your address.\n- **Not at home?** The courier can leave the parcel with a neighbour.\n\nIf it hasn't arrived by the end of tomorrow, ask me again and I'll look for the latest scan."
        : "This order **has arrived**. It was delivered 2 days ago, so you still have 5 days to send something back.\n\nIf an item is damaged or isn't what you expected, tell me and I'll start a return for you.",
    ],
    next: ["return", "delivery"],
  };
}

const lowest = IPHONE_17_PRICES.reduce((low, point) => (point.price < low.price ? point : low));

const RETURN: Reply = {
  steps: [
    "Of course, I can help with that. First I'll check which of your orders can still go back.",
    {
      kind: "tool",
      running: "Checking what you can return",
      finished: "Checked what you can return",
      steps: [
        { label: "Find delivered orders", result: "TD-1036" },
        { label: "Read the items in the order", result: `${ORDERS["TD-1036"].items.length} items` },
        { label: "Check the 7-day limit", result: "5 days left" },
        { label: "Check the pickup cost", result: "Free" },
      ],
    },
    "Order **TD-1036** can still be returned, and you have **5 days left**. Choose the item and tell me why:",
    { kind: "return", order: "TD-1036" },
    "Here is what happens after you book:\n\n1. **Pack the item** in its original box, with everything that came with it.\n2. **Hand it to the courier**, who picks it up at your address.\n3. **Get your money back** once the shop has checked the item.\n\nReturns are free, so you don't pay for the pickup.",
  ],
  next: ["order", "delivery"],
};

const TOPICS: { words: RegExp; reply: Reply }[] = [
  {
    words: /\b(college|university|campus|students?|study\w*)\b/i,
    reply: {
      steps: [
        "Both work well for college, so it depends on how you study. Let me put them side by side.",
        {
          kind: "tool",
          running: "Comparing the two for college",
          finished: "Compared the two for college",
          steps: [
            { label: "Find both products", result: "MacBook Air, iPad Air" },
            { label: "Compare what each one is good at", result: "Typing or drawing" },
          ],
        },
        "**Choose the MacBook Air if** you write long papers, work in large spreadsheets or write code. It has a full keyboard, and it runs desktop apps that an iPad can't.\n\n**Choose the iPad Air if** you take notes by hand, draw, or mostly read and mark up PDFs. It is lighter to carry between classes, but a keyboard and a pencil cost extra.\n\nPrice matters for students too, so I'll check that as well.",
        {
          kind: "tool",
          running: "Checking today's prices",
          finished: "Checked today's prices",
          steps: [
            {
              label: "Compare both prices",
              result: `${formatRupiah(PRODUCTS["macbook-air"].price - PRODUCTS["ipad-air"].price)} apart`,
            },
          ],
        },
        { kind: "products", products: ["macbook-air", "ipad-air"] },
        "**My pick for most students is the MacBook Air.** It costs more today, but it can do all of your coursework without anything extra.\n\nWhat will you study? Design or medicine, for example, could change my answer.",
      ],
      next: ["macbook", "pictures"],
    },
  },
  {
    words: /\b(gift message|gift card|birthday|write)\b/i,
    reply: {
      steps: [
        "Happy to! Here is a warm one that fits on a small card:\n\n> Happy birthday, Sis!\n>\n> Thank you for always picking up when I call, even when it's only to ask what to cook. I hope this makes your mornings a little nicer and your playlists a lot louder.\n>\n> Love you always.\n\nAnd a shorter one, if you want to keep it light:\n\n> For the best sister I have. Yes, you're the only one. You still win.\n\nThe first one goes well with music, so **AirPods Pro** would suit it. Here are three gifts that people often choose:",
        { kind: "products", products: ["airpods", "watch", "charger"] },
        "To make the message more personal, swap in a memory that only the two of you share. One small detail does more than a long text.",
      ],
      next: ["pictures", "delivery"],
    },
  },
  { words: /\b(return|refund|exchange|send (it )?back)/i, reply: RETURN },
  {
    words: /\b(pictures?|photos?|images?|popular|look like)\b/i,
    reply: {
      steps: [
        "Sure, let me get the products that people buy most this week.",
        {
          kind: "tool",
          running: "Getting popular products",
          finished: "Got popular products",
          steps: [
            { label: "Find this week's best sellers", result: `${PICTURES.length} products` },
          ],
        },
        { kind: "pictures" },
        "Scroll sideways to see them all, or select a picture to make it larger.\n\nA few to start with:\n\n- **For every day:** the iPhone 17, with 30 hours of video on one charge.\n- **For work and study:** the MacBook Air, which weighs only 1.23 kg.\n- **For a small gift:** the MagSafe Charger, the lowest price in this row.\n\nWant a closer look? I can show the iPhone 18 Pro and the MacBook Air in 3D.",
      ],
      next: ["iphone", "macbook"],
    },
  },
  {
    words: /\b(been cheaper|price history|discount|sale|promo)/i,
    reply: {
      steps: [
        "Good question to ask before you buy. I'll look at its price for every month of this year.",
        {
          kind: "tool",
          running: "Checking the price history",
          finished: "Checked the price history",
          steps: [
            { label: "Find the product", result: PRODUCTS["iphone-17"].name },
            { label: "Load the prices of this year", result: `${IPHONE_17_PRICES.length} months` },
            { label: "Find the lowest price", result: `${formatRupiah(lowest.price)} in ${lowest.month}` },
          ],
        },
        { kind: "price-chart" },
        `**Yes, once.** It cost ${formatRupiah(lowest.price)} in the 11.11 sale in ${lowest.month}. Today's ${formatRupiah(PRODUCTS["iphone-17"].price)} is still less than in every other month of this year.\n\nSo, should you wait?\n\n- **Buy now** if you need a phone soon. Today's price is already the second lowest of the year.\n- **Wait for a big sale** if your phone still works well. The last one saved ${formatRupiah(PRODUCTS["iphone-17"].price - lowest.price)} compared with today, but I can't promise that it happens again.`,
      ],
      next: ["recommend", "table"],
    },
  },
  {
    words: /\b(batter(y|ies)|charts?|graph)\b/i,
    reply: {
      steps: [
        "I'll read the battery life of each iPhone and draw it, so the difference is easy to see.",
        {
          kind: "tool",
          running: "Reading the specifications",
          finished: "Read the specifications",
          steps: [
            { label: "Load the iPhones", result: `${PHONES.length} models` },
            { label: "Read battery life and price", result: `${PHONES.length * 2} values` },
            { label: "Draw the chart", result: "Done" },
          ],
        },
        { kind: "phone-chart" },
        "The **iPhone 18 Pro Max** lasts the longest, with up to **45 hours** of video. That is 19 hours more than the iPhone 17e.\n\nWhat stands out to me:\n\n- **Best value:** the iPhone 17 reaches 30 hours for much less than the Pro models.\n- **The price of being thin:** the iPhone Air stops at 27 hours, because a 5.6 mm phone has less room for a battery.\n\nThese hours are for video playback. Games, maps and a bright screen use more power, so expect less on a busy day. Switch the chart to price to see what each one costs.",
      ],
      next: ["table", "prices"],
    },
  },
  {
    words: /\b(compare|comparison|tables?|differences?)\b/i,
    reply: {
      steps: [
        "Let me put all five iPhones next to each other.",
        {
          kind: "tool",
          running: "Comparing iPhones",
          finished: "Compared iPhones",
          steps: [
            { label: "Load the iPhones", result: `${PHONES.length} models` },
            { label: "Read the screen sizes", result: "6.1 to 6.9 inches" },
            { label: "Read battery life", result: "26 to 45 hours" },
            { label: "Check today's prices", result: "Up to date" },
            { label: "Build the table", result: "4 columns" },
          ],
        },
        { kind: "phone-table" },
        "Select a column title to sort the table. Here is how I read it:\n\n- **Lowest price:** the iPhone 17e, if you want a new iPhone for the least money.\n- **Best balance:** the iPhone 17. Its screen is as large as the one on the iPhone 18 Pro, and it costs a lot less.\n- **Largest screen and longest battery life:** the iPhone 18 Pro Max, if the price and the size don't bother you.\n\nTell me your budget and what you use your phone for, and I can narrow it down to one.",
      ],
      next: ["battery", "recommend"],
    },
  },
  {
    words: /\b(macbook|mac|laptop)\b/i,
    reply: {
      steps: [
        "Sure! I'll bring it up in 3D, so you can look at it from every side.",
        {
          kind: "tool",
          running: "Preparing the MacBook Air",
          finished: "Prepared the MacBook Air",
          steps: [
            { label: "Check stock", result: "4 colors" },
            { label: "Load the 3D model", result: "Ready" },
          ],
        },
        "Here is the **MacBook Air**. Drag it to look around, or choose another color.",
        { kind: "showcase", product: "macbook-air" },
        "What makes it a good everyday laptop:\n\n- **Easy to carry:** it weighs 1.23 kg, about as much as a large bottle of water.\n- **Lasts all day:** it streams video for up to 18 hours on one charge.\n- **Quick:** the M5 chip handles documents, dozens of browser tabs and photo editing.\n\nIf you edit long videos every day, a MacBook Pro would suit you better. For almost everything else, this one is enough.",
      ],
      next: ["college", "iphone"],
    },
  },
  {
    words: /\b(18 pro|3d|animation)\b/i,
    reply: {
      steps: [
        "Great choice. I'll bring it up in 3D, so you can turn it around yourself.",
        {
          kind: "tool",
          running: "Preparing the iPhone 18 Pro",
          finished: "Prepared the iPhone 18 Pro",
          steps: [
            { label: "Find the product", result: PRODUCTS["iphone-18-pro"].name },
            { label: "Check stock", result: "4 colors" },
            { label: "Compare battery life with the iPhone 17", result: "6 hours more" },
            { label: "Load the 3D model", result: "Ready" },
          ],
        },
        "Here is the **iPhone 18 Pro**. Drag it to turn it, or choose another color.",
        { kind: "showcase", product: "iphone-18-pro" },
        "The short version:\n\n- **Battery:** up to 36 hours of video, 6 hours more than the iPhone 17.\n- **Cameras:** three on the back, so you can go from a wide view to a close-up without walking.\n- **Size:** a 6.3-inch screen that still fits in one hand.\n\n**Is it worth the extra money?** Yes, if you take a lot of photos or often run out of battery. If you mostly chat, browse and watch videos, the iPhone 17 has the same screen size for less.",
      ],
      next: ["macbook", "battery"],
    },
  },
  {
    words: /\b(gifts?|accessor\w*|airpods|earbuds|watch|charger)\b/i,
    reply: {
      steps: [
        "These three are popular gifts, and none of them needs a size or a color that you have to guess:",
        { kind: "products", products: ["airpods", "watch", "charger"] },
        "How I would choose:\n\n- **AirPods Pro** for someone who travels, or works in a noisy place.\n- **Apple Watch** for someone who likes sport. It needs an iPhone, so check that first.\n- **MagSafe Charger** for a smaller budget.\n\nI can also write a message to go with it.",
      ],
      next: ["gift", "pictures"],
    },
  },
  {
    words: /\b(i?phones?|recommend\w*|best|cheap\w*|million|air|17e?)\b/i,
    reply: {
      steps: [
        "Let me see what fits that budget first.",
        {
          kind: "tool",
          running: "Finding iPhones under Rp20 million",
          finished: "Found iPhones under Rp20 million",
          steps: [
            { label: "Search the iPhones", result: `${PHONES.length} models` },
            { label: "Keep prices under Rp20 million", result: "3 left" },
          ],
        },
        "Three iPhones cost less than Rp20 million. Now I'll compare what you notice every day.",
        {
          kind: "tool",
          running: "Comparing the three",
          finished: "Compared the three",
          steps: [
            { label: "Compare battery life", result: "iPhone 17, 30 hours" },
            { label: "Compare screen sizes", result: "iPhone Air, 6.5 inches" },
            { label: "Compare prices", result: "iPhone 17e is lowest" },
          ],
        },
        "**These two stand out:**",
        { kind: "products", products: ["iphone-17", "iphone-air"] },
        "**I would choose the iPhone 17.** It plays video for 30 hours, 3 hours more than the iPhone Air, so it's the safer choice for long days.\n\nThe **iPhone Air** is the better one if you care about comfort. It weighs only 165 grams, has a larger screen, and saves you Rp3 million.\n\nThe third is the iPhone 17e. It costs the least, but its screen and battery life are the smallest of the five.\n\nDo you often take photos or play games? Tell me, and I'll check whether the choice still holds.",
      ],
      next: ["prices", "iphone"],
    },
  },
  { words: /\b(track|where|order|parcel|package)/i, reply: aboutOrder("TD-1042") },
  {
    words: /\b(shipping|deliver\w*|how long|courier)/i,
    reply: {
      steps: [
        {
          kind: "tool",
          running: "Checking delivery times",
          finished: "Checked delivery times",
          steps: [{ label: "Read the courier's schedule", result: "2 regions" }],
        },
        "It depends on where you live. Orders leave the shop **within 1 day**, and then the courier needs:\n\n- **In Java:** 1 to 3 days\n- **Elsewhere in Indonesia:** 3 to 6 days\n\nSo a parcel to Bandung usually arrives within 4 days of your order, and one to Makassar within a week.\n\nDuring big sales such as 11.11 and 12.12, add a day or two. If it's a gift, order at least a week early to be safe.\n\nHave you ordered already? Send me the order number and I'll check where it is.",
      ],
      next: ["order", "return"],
    },
  },
  {
    words: /^\s*(hi|hello|hey|halo)\b/i,
    reply: {
      steps: [
        "Hello! Nice to meet you. I'm the assistant of this sample shop, and I can help you:\n\n- **Choose a product**, with 3D models, tables and charts\n- **Find an order** and see when it arrives\n- **Return something** that isn't right\n\nWhat are you looking for today?",
      ],
      next: ["iphone", "recommend", "order"],
    },
  },
];

/** Scripted replies. A real assistant would let a model choose the text, the tools and the cards. */
export function replyTo(prompt: string): Reply {
  const reply = TOPICS.find(({ words }) => words.test(prompt))?.reply;
  const orderId = prompt.match(/\bTD-?(\d{4})\b/i);
  if (orderId && reply !== RETURN) return aboutOrder(`TD-${orderId[1]}`);
  return (
    reply ?? {
      steps: [
        "I don't have an answer for that one. I'm a **scripted demo**, so I only know a few topics: the products in this shop, their prices, and your orders.\n\nTry one of these, and you'll see what I can do:",
      ],
      next: ["iphone", "recommend", "table", "college", "gift", "order"],
    }
  );
}
