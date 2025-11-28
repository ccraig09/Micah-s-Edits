import { GoogleGenAI } from "@google/genai";

// Helper to convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};

// Check and request API Key
export const ensureApiKey = async (): Promise<boolean> => {
  const aistudio = (window as any).aistudio;
  if (!aistudio) {
    console.warn("AI Studio client not found. Running in non-IDX environment?");
    // In a real generic web app, we might fallback to a manual input, 
    // but for this specific environment/prompt, we assume the IDX context or similar.
    // If process.env.API_KEY is already present, we might be good.
    return !!process.env.API_KEY;
  }

  const hasKey = await aistudio.hasSelectedApiKey();
  if (!hasKey) {
    try {
      await aistudio.openSelectKey();
      // Assume success after modal interaction as per guidelines (race condition mitigation)
      return true;
    } catch (e) {
      console.error("Failed to select API key", e);
      return false;
    }
  }
  return true;
};

export const generateSketchAnimation = async (
  imageFile: File, 
  prompt: string,
  onProgress: (message: string) => void
): Promise<string> => {
  
  // 1. Initialize GenAI with the key from environment (injected after selection)
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  onProgress("Analyzing sketch structure...");
  const base64Image = await fileToBase64(imageFile);
  
  // 2. Start Video Generation
  // Using veo-3.1-fast-generate-preview for interactive speed.
  const model = 'veo-3.1-fast-generate-preview'; 

  onProgress("Initializing simulation engine (this may take 1-2 minutes)...");
  
  let operation;
  try {
    operation = await ai.models.generateVideos({
        model: model,
        prompt: prompt,
        image: {
            imageBytes: base64Image,
            mimeType: imageFile.type || 'image/png', 
        },
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
        }
    });
  } catch (error: any) {
    // Handle the specific error where the key might be missing or invalid
    if (error.message && error.message.includes("Requested entity was not found")) {
         const aistudio = (window as any).aistudio;
         if (aistudio) {
             await aistudio.openSelectKey();
             throw new Error("API Key was invalid. Please try again.");
         }
    }
    throw error;
  }

  // 3. Poll for completion
  const pollingInterval = 5000; // 5 seconds
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, pollingInterval));
    
    // update status message randomly to keep user entertained
    const waitingMessages = [
        "Interpreting stroke dynamics...",
        "Generating 3D geometry...",
        "Applying realistic textures...",
        "Rendering lighting and atmosphere...",
        "Polishing final frames...",
        "Synthesizing motion paths...",
        "Enhancing detail resolution..."
    ];
    onProgress(waitingMessages[Math.floor(Math.random() * waitingMessages.length)]);

    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  // 4. Retrieve Video
  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
    throw new Error("No video URI returned from generation.");
  }

  onProgress("Downloading final render...");
  
  // IMPORTANT: Append API key to download link
  const fetchUrl = `${videoUri}&key=${process.env.API_KEY}`;
  const videoResponse = await fetch(fetchUrl);
  
  if (!videoResponse.ok) {
    throw new Error(`Failed to download video: ${videoResponse.statusText}`);
  }

  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};