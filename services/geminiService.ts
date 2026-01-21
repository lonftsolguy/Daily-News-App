
import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchDailySummary = async (categories: string[]) => {
  const categoryStr = categories.join(", ");
  const prompt = `Act as a senior executive assistant. Search for the most impactful news from today in the following areas: ${categoryStr}.
  
  SPECIAL INSTRUCTION: If "Emerging Markets" is included in the categories, ensure a strong focus on developments within Africa and Asia, highlighting significant economic shifts, political stability, and technological leaps in these regions.

  Create a "5-Minute Management Summary" suitable for a busy executive. 
  Structure the output strictly with the following sections using Markdown:
  
  # Executive Brief: [Current Date]
  
  ## ⚡ Key Highlights (Top 3 must-know items across all fields)
  
  ## ⚖️ Politics & Global Affairs
  (Summarize top 2-3 events, impact assessment, and a "Bottom Line" for each)
  
  ## 💻 Technology & Innovation
  (Summarize top 2-3 breakthroughs or industry shifts, impact assessment, and a "Bottom Line" for each)
  
  ## 📊 Business & Finance
  (Summarize market movements, major earnings or M&A, and a "Bottom Line" for each)
  
  ## 🌍 Emerging Markets (Africa & Asia Focus)
  (If applicable, summarize key updates from these regions. If not a specific section, integrate heavily into the above categories)

  ## 🎯 Strategic Recommendation
  (One overarching advice based on today's trends)

  Keep the tone professional, objective, and concise. Ensure the total read time is approximately 5 minutes.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const content = response.text || "Failed to generate summary.";
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources = rawChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title || "Source",
        uri: chunk.web.uri
      }));

    return {
      content,
      sources,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      sentimentScore: Math.floor(Math.random() * 40) + 60,
      type: 'daily' as const
    };
  } catch (error) {
    console.error("Error fetching summary:", error);
    throw error;
  }
};

export const fetchMonthlySummary = async (categories: string[]) => {
  const categoryStr = categories.join(", ");
  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const prompt = `Act as a strategic business consultant. Synthesize a "Monthly Strategic Outlook" for ${currentMonth} based on global developments in: ${categoryStr}.
  
  Focus on the GENERAL MOOD, DIRECTION, and LONG-TERM SHIFTS rather than specific daily news. 
  
  Structure the output strictly with the following sections using Markdown:
  
  # Strategic Outlook: ${currentMonth}
  
  ## 📈 The Month's Macro Direction
  (Provide a 2-paragraph overview of the global sentiment and overarching narrative of this month)
  
  ## ⚖️ Geopolitical Climate
  (Synthesis of the political mood and major shifting alliances or tensions)
  
  ## 🚀 Technological Trajectory
  (Analysis of where the tech industry is heading this month, key themes like AI, infrastructure, or regulation)
  
  ## 💰 Financial Sentiment
  (Summary of investor confidence, market direction, and economic health)
  
  ## 🌏 Emerging Markets Pulse (Africa & Asia)
  (Specific focus on the developmental speed and investment mood in these regions)
  
  ## 💡 Executive Takeaway
  (The single most important trend to monitor for long-term planning)

  Tone: Sophisticated, analytical, and forward-looking.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const content = response.text || "Failed to generate monthly outlook.";
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources = rawChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        title: chunk.web.title || "Source",
        uri: chunk.web.uri
      }));

    return {
      content,
      sources,
      date: currentMonth,
      sentimentScore: Math.floor(Math.random() * 30) + 50,
      type: 'monthly' as const
    };
  } catch (error) {
    console.error("Error fetching monthly summary:", error);
    throw error;
  }
};

export const generateAudioBrief = async (text: string) => {
  const cleanText = text.replace(/[#*⚡⚖️💻📊🌍📈🚀💰🌏💡🎯]/g, '').slice(0, 1500); 
  const prompt = `Read this executive summary professionally and clearly: ${cleanText}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received");
  return base64Audio;
};

export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
