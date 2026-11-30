// Tagged – reads clothing-label photos with Claude (Anthropic API).
// The API key stays here on the server: set ANTHROPIC_API_KEY in Netlify → Site configuration → Environment variables.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
const MAX_IMAGES = 4;
const MAX_IMAGE_B64 = 5_000_000; // about 3.7 MB per photo
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const PROMPT = "You read photos of clothing labels (sewn-in care labels, both sides, hang tags, or the garment). The photos may be wrinkled, blurry, rotated, upside down, multilingual, or show white text on a dark label.\nExtract ONLY what is actually printed. Never guess: use null or [] when something is not visible.\nRules:\n- composition: fibre percentages of the main fabric (shell/outer). Translate fibre names to English (cotone/coton/algod\u00f3n/Baumwolle\u2192cotton, poliestere/polyester\u2192polyester, Polyamid/poliammide\u2192nylon, elastan/elastam\u2192elastane, viscosa\u2192viscose, lino\u2192linen, lana\u2192wool). Mark organic cotton and recycled polyester when the label says so. List each fibre once even if repeated in several languages. Format exactly like \"60% cotton, 40% polyester\".\n- country: the country after \"Made in\" / \"Fabbricato in\" / \"Hecho en\" / \"Fabriqu\u00e9 en\" / \"Hergestellt in\", in English.\n- brand: only if a brand name is printed.\n- reference: article/ref/style number if printed.\n- certifications: e.g. GOTS, OEKO-TEX, Fairtrade, Fair Wear, GRS, Better Cotton, Join Life, Conscious \u2013 only if printed.\n- finishes: e.g. \"easy care\", \"water repellent\", \"wash before wearing\" \u2013 only if printed.\n- type: one of top, under, active, jeans, knit, shirt, outer \u2013 only if clear from the photos, else null.\n- desc: 2-4 words describing the garment if a garment is visible, else null.\n- confidence: high, medium or low for the composition and country.\n- missing: list what you could not read among \"composition\", \"country\", \"brand\".\nAnswer with JSON only: {\"brand\":string|null,\"composition\":string|null,\"country\":string|null,\"reference\":string|null,\"certifications\":string[],\"finishes\":string[],\"type\":string|null,\"desc\":string|null,\"confidence\":\"high\"|\"medium\"|\"low\",\"missing\":string[]}";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  if (req.method === "GET") return json({ ok: !!process.env.ANTHROPIC_API_KEY });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: "The API key is not set on the server." }, 500);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const images = Array.isArray(body?.images) ? body.images.slice(0, MAX_IMAGES) : [];
  if (!images.length) return json({ error: "No photo received." }, 400);
  for (const im of images) {
    if (!im || !TYPES.has(im.media_type) || typeof im.data !== "string" || im.data.length > MAX_IMAGE_B64)
      return json({ error: "Photo format or size not supported." }, 400);
  }

  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 800,
      messages: [{
        role: "user",
        content: [
          ...images.map((im) => ({ type: "image", source: { type: "base64", media_type: im.media_type, data: im.data } })),
          { type: "text", text: PROMPT },
        ],
      }],
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return json({ error: data?.error?.message || "The AI service returned an error." }, 502);

  const text = (data.content || []).map((c) => c.text || "").join("");
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return json({ error: "The AI answer could not be read." }, 502);
  try { return json({ result: JSON.parse(m[0]) }); }
  catch { return json({ error: "The AI answer could not be read." }, 502); }
};

export const config = { path: "/api/read-label" };
