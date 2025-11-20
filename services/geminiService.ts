import { GoogleGenAI, type GenerateContentResponse } from "@google/genai";
import { Message, Role, Source, SearchMode, GeneratedMedia, Extension } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const createNewTab = (): string => {
  return `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Helper to extract sources from grounding metadata
const extractSources = (candidate: any): Source[] => {
  const sources: Source[] = [];
  const chunks = candidate?.groundingMetadata?.groundingChunks;

  if (chunks && Array.isArray(chunks)) {
    chunks.forEach((chunk: any) => {
      if (chunk.web) {
        sources.push({
          title: chunk.web.title || "Web Source",
          uri: chunk.web.uri,
        });
      }
    });
  }
  return sources;
};

export const generateImage = async (prompt: string): Promise<GeneratedMedia> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9'
            }
        });
        
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return {
            type: 'image',
            uri: `data:image/jpeg;base64,${base64ImageBytes}`,
            mimeType: 'image/jpeg'
        };
    } catch (e) {
        console.error("Image generation failed", e);
        throw e;
    }
};

export const generateVideo = async (prompt: string): Promise<GeneratedMedia> => {
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p', // Fast model supports 720p
                aspectRatio: '16:9'
            }
        });

        // Polling loop
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
            operation = await ai.operations.getVideosOperation({operation: operation});
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) throw new Error("Video generation failed to return URI");

        // Fetch the actual video bytes
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await videoResponse.blob();
        
        // Convert blob to object URL for playback
        const videoUrl = URL.createObjectURL(blob);

        return {
            type: 'video',
            uri: videoUrl,
            mimeType: 'video/mp4'
        };
    } catch (e) {
        console.error("Video generation failed", e);
        throw e;
    }
};

const getExtensionInstructions = (extensions: Extension[]): string => {
    if (!extensions || extensions.length === 0) return "";
    // Format clearly so the model recognizes these as distinct behavioral modifiers
    return extensions.map((ext, i) => 
        `[EXTENSION ${i + 1}: ${ext.name}]\nBEHAVIOR/INSTRUCTION: ${ext.instruction}`
    ).join("\n\n");
};

export const streamGeminiResponse = async (
  history: Message[],
  mode: SearchMode,
  activeExtensions: Extension[],
  onChunk: (text: string, sources?: Source[]) => void,
  onFinish: () => void,
  onError: (error: Error) => void
) => {
  try {
    let model = "gemini-2.5-flash"; 

    if (mode === 'fast' || mode === 'nobs') {
      model = "gemini-flash-lite-latest";
    } else if (mode === 'pro') {
      model = "gemini-3-pro-preview";
    }
    
    const previousMessages = history.slice(0, -1);
    const currentMessage = history[history.length - 1];

    const apiHistory = previousMessages.slice(-10).map(msg => ({
      role: msg.role === Role.USER ? 'user' : 'model',
      parts: msg.attachment 
        ? [
            { text: msg.content }, 
            { inlineData: { mimeType: msg.attachment.mimeType, data: msg.attachment.base64 } }
          ]
        : [{ text: msg.content || (msg.generatedMedia ? "[Media Generated]" : "") }]
    }));

    let systemInstruction = mode === 'nobs' 
        ? "Answer with exactly ONE word. No period. No explanation. Just one word." 
        : "You are a helpful AI browser assistant.";
    
    // Append extension instructions with strict priority
    if (mode !== 'nobs') {
        const extInstructions = getExtensionInstructions(activeExtensions);
        if (extInstructions) {
            systemInstruction += `\n\n` +
                `*** ACTIVE EXTENSION OVERRIDES ***\n` +
                `The user has installed the following extensions. You MUST adopt their behaviors. ` +
                `These instructions take PRECEDENCE over your default persona.\n\n` +
                `${extInstructions}\n` +
                `*** END EXTENSIONS ***`;
        }
    }

    const chat = ai.chats.create({
      model: model,
      history: apiHistory,
      config: {
        tools: (mode !== 'fast' && mode !== 'nobs') ? [{ googleSearch: {} }] : [],
        systemInstruction: systemInstruction,
      },
    });

    let messagePayload;
    if (currentMessage.attachment) {
        messagePayload = [
            { text: currentMessage.content },
            { inlineData: { mimeType: currentMessage.attachment.mimeType, data: currentMessage.attachment.base64 } }
        ];
    } else {
        messagePayload = currentMessage.content;
    }

    const resultStream = await chat.sendMessageStream({
        message: messagePayload
    });

    let aggregatedSources: Source[] = [];

    for await (const chunk of resultStream) {
      const responseChunk = chunk as GenerateContentResponse;
      const text = responseChunk.text || "";
      
      if (responseChunk.candidates && responseChunk.candidates[0]) {
        const newSources = extractSources(responseChunk.candidates[0]);
        if (newSources.length > 0) {
          aggregatedSources = [...aggregatedSources, ...newSources];
          aggregatedSources = Array.from(new Map(aggregatedSources.map(item => [item.uri, item])).values());
        }
      }

      onChunk(text, aggregatedSources);
    }

    onFinish();
  } catch (error) {
    console.error("Gemini API Error:", error);
    onError(error instanceof Error ? error : new Error("Unknown error occurred"));
  }
};