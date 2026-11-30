/* =====================================================
   gemini.js – Appel à l'API Gemini
   ===================================================== */

import { CONFIG, SYSTEM_PROMPT } from "./config.js";

export async function askGemini(history) {
  try {
    if (!CONFIG.API_KEY || CONFIG.API_KEY.includes("VOTRE_CLE")) {
      throw new Error(
        "Clé API manquante. Ajoute ta clé dans config.js"
      );
    }

    let recent = history.slice(-CONFIG.MAX_HISTORY);

    while (recent.length && recent[0].role !== "user") {
      recent = recent.slice(1);
    }

    const contents = recent.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${CONFIG.MODEL}:generateContent`;

    console.log("MODEL =", CONFIG.MODEL);
    console.log("URL =", url);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": CONFIG.API_KEY.trim(),
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: CONFIG.TEMPERATURE,
          maxOutputTokens: CONFIG.MAX_OUTPUT_TOKENS,
        },
      }),
    });

    const data = await response.json();

    console.log("STATUS =", response.status);
    console.log("DATA =", data);

    if (!response.ok) {
      throw new Error(
        data?.error?.message ||
        `Erreur HTTP ${response.status}`
      );
    }

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim();

    if (!text) {
      throw new Error("Réponse vide de Gemini");
    }

    return text;

  } catch (error) {
    console.error("Gemini Error:", error);
    return `❌ ${error.message}`;
  }
}
