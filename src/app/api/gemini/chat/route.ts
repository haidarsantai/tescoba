import { GeminiRequestError, generateGeminiContent } from "@/lib/gemini";

type ChatMessage = { role: "user" | "model"; text: string };
type ListingContext = {
  name: string;
  category: string;
  location: string;
  price: number;
  stock: number;
};

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    (message.role === "user" || message.role === "model") &&
    typeof message.text === "string" &&
    message.text.length > 0 &&
    message.text.length <= 2000
  );
}

function isListingContext(value: unknown): value is ListingContext[] {
  return (
    Array.isArray(value) &&
    value.length <= 30 &&
    value.every((item) => {
      if (!item || typeof item !== "object") return false;
      const listing = item as Record<string, unknown>;
      return (
        typeof listing.name === "string" &&
        listing.name.length <= 120 &&
        typeof listing.category === "string" &&
        listing.category.length <= 40 &&
        typeof listing.location === "string" &&
        listing.location.length <= 60 &&
        typeof listing.price === "number" &&
        Number.isFinite(listing.price) &&
        typeof listing.stock === "number" &&
        Number.isFinite(listing.stock)
      );
    })
  );
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 50_000) {
    return Response.json({ error: "Chat request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid chat request." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  if (
    !Array.isArray(payload.messages) ||
    payload.messages.length < 1 ||
    payload.messages.length > 20 ||
    !payload.messages.every(isChatMessage) ||
    !isListingContext(payload.listings)
  ) {
    return Response.json({ error: "Invalid chat messages or listing context." }, { status: 400 });
  }

  try {
    const text = await generateGeminiContent(
      payload.messages.map((message) => ({
        role: message.role,
        parts: [{ text: message.text }],
      })),
      {
        systemInstruction: [
          "You are AgriBot, the helpful assistant for AGRILINC, an Indonesian B2B marketplace for raw agricultural residues in West Java.",
          "Answer in the same language as the user's latest message. Be concise, practical, and honest.",
          "Use the supplied marketplace listings for current listed prices and availability. Never invent live market data, guarantees, or platform capabilities.",
          "Describe payment protection and AI features accurately. Never claim escrow funds are held or transferred unless a live payment provider is configured, and present AI recommendations as estimates rather than verified facts. Do not request or reveal API keys, passwords, or payment credentials.",
          `Current marketplace listings: ${JSON.stringify(payload.listings)}`,
        ].join("\n"),
        generationConfig: { maxOutputTokens: 512, temperature: 0.4 },
      },
    );
    return Response.json({ text });
  } catch (error) {
    if (error instanceof GeminiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Unexpected AgriBot error:", error);
    return Response.json({ error: "AgriBot could not answer right now." }, { status: 500 });
  }
}
