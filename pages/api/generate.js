import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { prompt = "", context = null, editMode = false } = req.body;
  console.log("Incoming body:", req.body);

  if (!prompt.trim()) return res.status(400).json({ error: "Invalid prompt" });

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: process.env.MODEL_NAME || "gemini-2.0-flash",
    });

    // 🧠 Strong system message with image requirement
    const systemMsg = `
You are SlideJSONer. 
Output ONLY valid JSON with this exact schema:
{
  "slides": [
    {
      "title": "string",
      "bullets": ["string","string"],
      "body": "optional string",
      "imageUrl": "url string (MUST be included for every slide)"
    }
  ]
}
Return the full JSON object only (no explanation, no markdown).
Each slide MUST have a unique, visually relevant image URL (use realistic Unsplash URLs).
Bullets concise (<= 80 chars). Default to 5 slides unless user requests otherwise.
`;

    // 🔧 Build user instruction
    let userInstruction = `User prompt: ${prompt}`;
    if (editMode && context) {
      userInstruction += `\n\nExistingSlidesJSON: ${JSON.stringify(
        context
      )}\n\nInstruction: Modify the existing slides JSON based on the user's prompt and return the full updated JSON.`;
    } else {
      userInstruction += `\n\nInstruction: Generate a new slides JSON per the schema above.`;
    }

    const result = await model.generateContent([systemMsg, userInstruction]);
    const text = await result.response.text();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
    }

    if (!parsed || !Array.isArray(parsed.slides)) {
      return res.status(200).json({
        error: "Model did not return valid slides array",
        rawText: text,
      });
    }

    // 🖼️ Always ensure each slide has an image URL fallback
    parsed.slides = parsed.slides.map((s, i) => ({
      title: s.title || `Slide ${i + 1}`,
      bullets: Array.isArray(s.bullets) ? s.bullets : [],
      body: s.body || "",
      imageUrl:
        s.imageUrl ||
        `https://source.unsplash.com/800x600/?${encodeURIComponent(
          s.title || "presentation"
        )}`,
    }));

    res.status(200).json(parsed);
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({ error: err.message });
  }
}

