import { GeminiRequestError, generateGeminiContent } from "@/lib/gemini";

const categories = ["Rice Straw", "Rice Husk", "Corn Cobs", "Coconut Husk"] as const;

function isCategory(value: unknown): value is (typeof categories)[number] {
  return typeof value === "string" && categories.some((category) => category === value);
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 7_000_000) {
    return Response.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid image analysis request." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const validMimeType = ["image/jpeg", "image/png", "image/webp"].includes(
    String(payload.mimeType),
  );
  if (
    !validMimeType ||
    typeof payload.image !== "string" ||
    payload.image.length < 1 ||
    payload.image.length > 6_700_000
  ) {
    return Response.json({ error: "Provide a JPEG, PNG, or WebP image up to 5 MB." }, { status: 400 });
  }

  try {
    const text = await generateGeminiContent(
      [
        {
          role: "user",
          parts: [
            {
              text: [
                "Analyze this agricultural residue image to recommend a product listing for the West Java farmer marketplace.",
                "Identify the most likely residue category and estimate moisture only when visually supportable; otherwise use a cautious estimate.",
                "Write the description as concise, buyer-facing English sales copy about the residue being offered, including typical uses for its category and only cautiously supportable condition details.",
                "Do not narrate the photo or mention the image, picture, or analysis in the product description.",
                "Give a rough indicative price range in Indonesian rupiah per tonne, not a live quote. Mention demand trend as an estimate and avoid claiming the image verifies quality.",
                "If the image does not show agricultural residue clearly, return a valid result with productName 'Unable to identify residue', category 'Rice Straw', moisturePercent 0, minPrice 0, maxPrice 0, demandTrend 'Unable to estimate', and description 'Unable to create a product listing description because the residue could not be identified. Please complete the listing details manually.'",
              ].join(" "),
            },
            {
              inlineData: {
                mimeType: payload.mimeType as string,
                data: payload.image,
              },
            },
          ],
        },
      ],
      {
        systemInstruction:
          "Return only JSON matching the requested fields. Keep the product description to one or two concise buyer-facing sentences about the material for sale and its typical uses, never a photo caption or analysis summary. Do not invent exact quality, grade, origin, stock, certification, or market demand from an image. Treat all estimates as indicative, not a guarantee.",
        generationConfig: {
          maxOutputTokens: 400,
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              productName: { type: "STRING" },
              category: { type: "STRING", enum: [...categories] },
              moisturePercent: { type: "INTEGER" },
              minPrice: { type: "INTEGER" },
              maxPrice: { type: "INTEGER" },
              demandTrend: { type: "STRING" },
              description: { type: "STRING" },
            },
            required: [
              "productName",
              "category",
              "moisturePercent",
              "minPrice",
              "maxPrice",
              "demandTrend",
              "description",
            ],
          },
        },
      },
    );

    let result: unknown;
    try {
      result = JSON.parse(text);
    } catch {
      throw new GeminiRequestError("Gemini returned an invalid photo analysis.", 502);
    }

    if (!result || typeof result !== "object") {
      throw new GeminiRequestError("Gemini returned an invalid photo analysis.", 502);
    }
    const analysis = result as Record<string, unknown>;
    if (
      typeof analysis.productName !== "string" ||
      !isCategory(analysis.category) ||
      typeof analysis.moisturePercent !== "number" ||
      !Number.isInteger(analysis.moisturePercent) ||
      analysis.moisturePercent < 0 ||
      analysis.moisturePercent > 100 ||
      typeof analysis.minPrice !== "number" ||
      !Number.isInteger(analysis.minPrice) ||
      analysis.minPrice < 0 ||
      typeof analysis.maxPrice !== "number" ||
      !Number.isInteger(analysis.maxPrice) ||
      analysis.maxPrice < analysis.minPrice ||
      typeof analysis.demandTrend !== "string" ||
      typeof analysis.description !== "string"
    ) {
      throw new GeminiRequestError("Gemini returned incomplete photo analysis.", 502);
    }

    return Response.json({ analysis });
  } catch (error) {
    if (error instanceof GeminiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Unexpected Gemini photo analysis error:", error);
    return Response.json({ error: "Photo analysis could not be completed." }, { status: 500 });
  }
}
