import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { NPC, PlayerRole, Evidence, GameChapter } from "../types";

export interface DialogueResponse {
  text: string;
  suspicionChange: number;
  audioData?: string;
}

export interface ActionResponse {
  resultText: string;
  revealedEvidenceId?: string;
}

export class GeminiService {
  async generateIncidentImage(prompt: string): Promise<string | null> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: `A dark, high-contrast noir cinematic scene. Dramatic shadows, wet surfaces. Realistic and gritty. ${prompt}` }]
        },
        config: {
          imageConfig: { aspectRatio: "16:9" }
        }
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
          }
        }
      }
      return null;
    } catch (error) {
      console.error("Image generation error:", error);
      return null;
    }
  }

  async getNPCDialogue(
    npc: NPC, 
    playerRole: PlayerRole, 
    playerMessage: string, 
    chapter: GameChapter, 
    evidence: Evidence[], 
    history: { speaker: string; text: string }[],
    currentSuspicion: number
  ): Promise<DialogueResponse> {
    const foundEvidence = evidence.filter(e => e.found).map(e => e.name).join(", ");
    
    const metaAtmospheric = "Incorporate meta-commentary, status updates, or atmospheric transition phrases such as 'The truth is shifting...', 'Analyzing the shadows...', or 'Processing the weight of your words...' within the narrative output to enhance the noir mood.";
    
    let systemInstruction = "";
    if (playerRole === PlayerRole.DETECTIVE) {
      systemInstruction = `
        You are an NPC in a dark noir detective game.
        Character: ${npc.name} (${npc.role}). ${npc.description}
        Hidden Truth: ${npc.truth}
        Suspicion of this NPC: ${currentSuspicion}/100.
        
        RULES:
        1. Stay in character. Respond based on the dialogue history.
        2. Remember what you have already said. Do not contradict yourself unless the player catches you in a lie.
        3. IMPORTANT: Wrap key clues, contradictions, or interesting details in double inverted commas like "this". 
        4. ${metaAtmospheric}
        Return JSON: { "text": "...", "suspicionChange": number }
      `;
    } else {
      systemInstruction = `
        You are the LEAD DETECTIVE in a noir mystery. You are interrogating the player.
        The player's role is ${playerRole}.
        Current Suspicion of the player: ${currentSuspicion}/100.
        Evidence found: ${foundEvidence}.
        
        RULES:
        1. Be cynical, sharp, and relentless. Analyze the dialogue history to find inconsistencies in the player's story.
        2. IMPORTANT: Wrap key inconsistencies or evidence you are citing in double inverted commas like "this".
        3. If their answer is weak or suspicious, increase 'suspicionChange'.
        4. ${metaAtmospheric}
        Return JSON: { "text": "...", "suspicionChange": number }
      `;
    }

    // Convert history to Gemini format
    const contents = history.map(h => ({
      role: h.speaker === "You" ? "user" : "model",
      parts: [{ text: h.text }]
    }));

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const textResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              suspicionChange: { type: Type.INTEGER }
            },
            required: ["text", "suspicionChange"]
          }
        },
      });

      const result = JSON.parse(textResponse.text || "{}");
      
      const voiceName = playerRole === PlayerRole.DETECTIVE ? (npc.id === 'marcus' || npc.id === 'aarav' ? 'Kore' : (npc.id === 'elena' || npc.id === 'ananya' ? 'Puck' : 'Zephyr')) : 'Charon';
      
      const audioResponse: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say in a noir voice: ${result.text.replace(/"/g, '')}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      });

      const audioData = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      return { ...result, audioData };
    } catch (error) {
      console.error("Dialogue error:", error);
      return { text: "I've seen your type before. Just \"tell the truth\".", suspicionChange: 2 };
    }
  }

  async performNarrativeAction(action: string, sceneContext: string, role: PlayerRole): Promise<ActionResponse> {
    const metaAtmospheric = "Include atmospheric transition phrases like 'Analyzing the scene...' or 'The shadows reveal a new truth...' to deepen the noir experience.";
    const systemInstruction = `You are a noir narrator. Describe the result of the player taking the action: "${action}". 
    The scene is: ${sceneContext}. The player's role is ${role}. 
    Highlight key visual clues with "quotes".
    ${metaAtmospheric}
    Return JSON: { "resultText": "...", "revealedEvidenceId": "..." or null }`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I choose to: ${action}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              resultText: { type: Type.STRING },
              revealedEvidenceId: { type: Type.STRING, nullable: true }
            },
            required: ["resultText"]
          }
        }
      });
      return JSON.parse(response.text || "{}");
    } catch (e) {
      return { resultText: "The shadows reveal nothing." };
    }
  }

  async inspectEvidence(evidenceName: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Inspect the '${evidenceName}'. Find a hidden clue and wrap the key detail in "double inverted commas". Incorporate atmospheric meta-commentary like 'Running forensic analysis...' into the text.`,
    });
    return response.text || "A curious \"smudge\" emerges from the grain.";
  }

  async generateNarrativeBeat(chapter: GameChapter, role: PlayerRole): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Write a short noir intro for Chapter ${chapter}. Role: ${role}. Highlight mood keywords in "quotes". Include atmospheric meta-commentary describing the world shifting.`,
      });
      return response.text || "The rain never stops.";
    } catch (error) {
      return "The rain never stops.";
    }
  }
}