type GeminiPart = {
  text?: string;
  inlineData?: { mimeType: string; data: string };
};

type GeminiContent = {
  role: "user" | "model";
  parts: GeminiPart[];
};

type GeminiOptions = {
  systemInstruction: string;
  generationConfig?: Record<string, unknown>;
};

export class GeminiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function generateGeminiContent(
  contents: GeminiContent[],
  options: GeminiOptions,
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiRequestError("Gemini API key is not configured.", 503);
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
    throw new GeminiRequestError("Gemini model configuration is invalid.", 500);
  }

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: options.systemInstruction }] },
          contents,
          generationConfig: options.generationConfig,
        }),
        signal: AbortSignal.timeout(30_000),
      },
    );
  } catch {
    throw new GeminiRequestError("Could not reach the Gemini API.", 502);
  }

  if (!response.ok) {
    let providerStatus: string | undefined;
    try {
      const errorBody = (await response.json()) as {
        error?: { status?: string };
      };
      providerStatus = errorBody.error?.status;
    } catch {
      providerStatus = undefined;
    }
    console.error("Gemini API request failed:", response.status, providerStatus || "unknown");
    if (response.status === 401 || response.status === 403) {
      throw new GeminiRequestError("Gemini rejected the API key or permissions.", 502);
    }
    if (response.status === 429) {
      throw new GeminiRequestError("Gemini rate limit reached. Try again shortly.", 429);
    }
    if (response.status === 400 || response.status === 404) {
      throw new GeminiRequestError(
        `Gemini rejected the model request (${providerStatus || response.status}). Check GEMINI_MODEL and model access.`,
        502,
      );
    }
    throw new GeminiRequestError("Gemini could not complete the request.", 502);
  }

  const result = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    throw new GeminiRequestError("Gemini returned an empty response.", 502);
  }

  return text;
}
