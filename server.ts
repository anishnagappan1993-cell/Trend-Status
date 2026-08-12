import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI client with GEMINI_API_KEY
const apiKey =
  process.env.GEMINI_API_KEY ||
  process.env.GOOGLE_TTS_API_KEY ||
  process.env.GOOGLE_CLOUD_API_KEY ||
  process.env.VITE_GEMINI_API_KEY;

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Convert raw PCM audio buffer to a standard WAV buffer with 44-byte RIFF header
 */
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitDepth = 16): Buffer {
  const header = Buffer.alloc(44);
  const dataLength = pcmBuffer.length;
  const fileLength = dataLength + 36;

  // RIFF header
  header.write("RIFF", 0);
  header.writeUInt32LE(fileLength, 4);
  header.write("WAVE", 8);

  // fmt subchunk
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE((sampleRate * numChannels * bitDepth) / 8, 28); // ByteRate
  header.writeUInt16LE((numChannels * bitDepth) / 8, 32); // BlockAlign
  header.writeUInt16LE(bitDepth, 34);

  // data subchunk
  header.write("data", 36);
  header.writeUInt32LE(dataLength, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Fetch Google Translate TTS audio as fallback
 */
async function fetchGoogleTranslateTts(text: string): Promise<string> {
  const chunks: string[] = [];
  const maxChunkLen = 150;
  
  // Split long Tamil text into smaller chunks
  let remaining = text.trim();
  while (remaining.length > 0) {
    if (remaining.length <= maxChunkLen) {
      chunks.push(remaining);
      break;
    }
    let cutIdx = remaining.lastIndexOf(" ", maxChunkLen);
    if (cutIdx <= 0) cutIdx = maxChunkLen;
    chunks.push(remaining.slice(0, cutIdx));
    remaining = remaining.slice(cutIdx).trim();
  }

  const audioBuffers: Buffer[] = [];

  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ta&client=tw-ob&q=${encodeURIComponent(chunk)}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      throw new Error(`Google Translate TTS failed with status ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    audioBuffers.push(Buffer.from(arrayBuffer));
  }

  const combinedBuffer = Buffer.concat(audioBuffers);
  return combinedBuffer.toString("base64");
}

// API route for Text-to-Speech
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice, audioConfig } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Tamil text input is required." });
    }

    const cleanText = text.trim();
    const voiceName = voice?.name || "ta-IN-Wavenet-A";
    const isMale =
      voiceName.toLowerCase().endsWith("-b") ||
      voiceName.toLowerCase().includes("male") ||
      voice?.gender === "Male";

    console.log(`[TTS Endpoint] Request received for text: "${cleanText.slice(0, 30)}..." | Voice: ${voiceName} | IsMale: ${isMale}`);

    // Method 1: Try Gemini 2.0 Flash Audio Generation if AI client available
    if (ai) {
      try {
        console.log(`[TTS Endpoint] Attempting Gemini 2.0 Flash Audio generation with prebuilt voice (${isMale ? 'Puck/Fenrir - Male' : 'Kore/Aoede - Female'})...`);
        
        // Select prebuilt voice for Gemini speechConfig
        const geminiVoice = isMale ? "Fenrir" : "Kore";
        
        const geminiResponse = await ai.models.generateContent({
          model: "gemini-2.0-flash",
          contents: `Read out the following Tamil quote in a clear, natural Tamil ${isMale ? "male voice with deep masculine tone" : "female voice"}. Speak ONLY the exact Tamil words given below without adding any introductory or concluding remarks: "${cleanText}"`,
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: geminiVoice,
                },
              },
            },
          },
        });

        const candidates = geminiResponse.candidates;
        if (candidates && candidates.length > 0) {
          const parts = candidates[0].content?.parts || [];
          for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
              const mimeType = part.inlineData.mimeType || "audio/wav";
              console.log(`[TTS Endpoint] Successfully generated audio via Gemini 2.0 Flash! MimeType: ${mimeType}`);

              let base64Audio = part.inlineData.data;

              // If Gemini returns raw PCM audio, convert it to valid WAV format
              if (mimeType.includes("pcm")) {
                const pcmBuf = Buffer.from(base64Audio, "base64");
                const wavBuf = pcmToWav(pcmBuf, 24000, 1, 16);
                base64Audio = wavBuf.toString("base64");
                return res.json({
                  success: true,
                  audioContent: base64Audio,
                  mimeType: "audio/wav",
                  provider: "gemini",
                  isMale,
                });
              }

              return res.json({
                success: true,
                audioContent: base64Audio,
                mimeType: mimeType,
                provider: "gemini",
                isMale,
              });
            }
          }
        }
      } catch (geminiError: any) {
        console.log("[TTS Endpoint] Gemini Audio unavailable, using Google Translate Tamil TTS engine.");
      }
    }

    // Method 2: High Quality Fallback via Google Translate Tamil TTS API
    console.log("[TTS Endpoint] Using Google Translate Tamil TTS engine...");
    const base64Audio = await fetchGoogleTranslateTts(cleanText);

    return res.json({
      success: true,
      audioContent: base64Audio,
      mimeType: "audio/mp3",
      provider: "google-translate",
      isMale,
    });
  } catch (err: any) {
    console.error("[TTS Endpoint] Critical TTS Error:", err);
    return res.status(500).json({
      error: "Voice generation failed, try again.",
      details: err?.message,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
