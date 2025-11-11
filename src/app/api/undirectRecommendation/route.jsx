import { NextResponse } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { userShare, key } = body;

    if (key !== process.env.MY_KEY) {
      return NextResponse.json({ error: "Invalid Credentials", status: 401})
    }

    if (!userShare) {
      return NextResponse.json({ error: "Missing prompt", status: 400 });
    }

    const definePrompt = `
        Curhatan user: ${userShare}
        Tugas: Hasilkan array sesuai urutan: [manis, asam, asin, pahit, umami, pedas, sepat, lemak, protein, fat, karbo, kalori, nutrisi_flag]

        Aturan singkat:
        - Rasa = 1 jika disebut, 0 jika tidak.
        - Nutrisi = 0–1 jika disebut, 0/1 jika umum, -1 jika tidak ada.
        - nutrisi_flag = 1 jika ada nutrisi, jika tidak ada = 0.
        - Output hanya array.

        Contoh:
        "Aku mau makanan pedas dan gurih" → [0,0,0,0,0,1,0,-1,-1,-1,-1,-1,0]
        "Aku mau yang manis, asam, dan tinggi protein" → [1,1,0,0,0,0,0,-1,1,-1,-1,-1,1]
        "Aku mau makanan yang sangat pedas dan sedikit asam" → [0,0.2,0,0,0,1,0,0,-1,1,-1,-1,-1,0 ]
    `;

    const input = { prompt: definePrompt, max_completion_tokens: 100, };

    const output = await replicate.run("openai/gpt-4o-mini", { input });

    let result = Array.isArray(output) ? output.join("") : output;

    if (typeof result === 'string') {
      result = JSON.parse(result);
    }

    const callPyModel = await fetch('https://svin.pythonanywhere.com/recommend', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ features: result, credential: process.env.PY_MODEL_KEY })
    });

    const json = await callPyModel.json()

    return NextResponse.json({ json , status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to generate" }, { status: 500 });
  }
}
