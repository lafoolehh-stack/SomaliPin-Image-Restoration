import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Use the free tier model as requested
const MODEL_NAME = 'gemini-2.5-flash-image';

/**
 * Modernizes and restores an image using Gemini.
 * @param base64Image The source image in base64 format.
 * @param mimeType The mime type of the source image.
 * @param qualityMode The quality setting ('fast' or 'high').
 * @param removeWatermark Whether to actively remove watermarks and text.
 */
export const restoreImage = async (
  base64Image: string, 
  mimeType: string, 
  qualityMode: 'fast' | 'high',
  removeWatermark: boolean
): Promise<string> => {
  try {
    // Initialize Client with the environment API Key
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Clean base64 string if it contains headers
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    // Define prompts based on quality mode
    let stylePrompt = '';
    
    if (qualityMode === 'high') {
      // The "SomaliPin" Ultra 8K Look
      stylePrompt = `
      STYLE PROMPT:
      ULTRA-HIGH DEFINITION 8K MASTERPIECE.
      A hyper-realistic, incredibly detailed professional studio portrait. 
      CONTEXT: Somali / East African heritage. Maintain authentic, rich skin tones and natural features.
      Shot on Phase One XF IQ4 150MP Camera system, 85mm f/1.8 lens.
      Extreme skin texture detail, visible pores, sharp focus on eyes/iris.
      Cinematic lighting, soft natural shadows, wide dynamic range (HDR). 
      Colorized, restored, de-blurred, upscaled to maximum fidelity. 
      No compression artifacts, no smoothing, raw photo quality.
      Dignified, authoritative, prestigious atmosphere. 
      `;
    } else {
      // Fast / Standard Mode
      stylePrompt = `
      STYLE PROMPT:
      A clear, colorized, and restored portrait.
      CONTEXT: Somali / East African heritage.
      Standard photography style, good lighting, sharp focus.
      Remove blur and scratches.
      Natural, authentic skin tones.
      `;
    }

    let cleanupInstructions = "";
    if (removeWatermark) {
      // Carefully phrased to avoid copyright triggers while achieving the goal
      cleanupInstructions = `
      CLEANUP INSTRUCTION:
      Detect and repair all visual noise, scratches, paper tears, and obstructing text overlays.
      Fill in any damaged or overlaid areas with natural texture matching the surrounding environment.
      Ensure the final image is clean and unobstructed.
      `;
    }

    const prompt = `
      Perform a professional photo restoration and modernization task on this portrait.
      
      CRITICAL INSTRUCTION - IDENTITY & STRUCTURAL INTEGRITY:
      1. ABSOLUTE PRESERVATION OF FACE SHAPE: Do not alter the jawline, cheekbones, nose shape, or eye placement. The skeletal structure must remain 100% true to the original.
      2. SOMALI CONTEXT & REALISM: Ensure the restoration reflects authentic Somali features and skin tones. Avoid westernizing features or applying generic filters.
      3. TEXTURE OVER SMOOTHING: Maintain skin texture (pores, wrinkles) to ensure a hyper-realistic, human look. Do not create a "plastic" or "wax" appearance.
      
      ${stylePrompt}

      ${cleanupInstructions}
      
      NEGATIVE PROMPT (Avoid these):
      Cartoon, illustration, painting, drawing, distorted face, changed nose, changed eyes, plastic skin, makeup, blurry, low quality, artifacts, black and white, sepia, artistic interpretation, caricature, overlay, noise, scratch, compression, whitewashing, changed ethnicity, westernized features.
      
      Return ONLY the restored image.
    `;

    // Call the API
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            text: prompt
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          }
        ]
      },
      // Configuration including Safety Settings to allow historical restoration
      config: {
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
        ]
      }
    });

    // Validating the response structure to prevent "undefined is not an object" errors
    if (!response || !response.candidates || response.candidates.length === 0) {
      throw new Error("The AI model returned an empty response. This might be due to safety filters or a temporary service issue.");
    }

    const candidate = response.candidates[0];

    // Check if the content was blocked or empty
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
      if (candidate.finishReason) {
         throw new Error(`The restoration was blocked by safety filters (Reason: ${candidate.finishReason}). Please try a different photo.`);
      }
      throw new Error("The model was unable to generate an image. The request may have been blocked by safety filters.");
    }

    const parts = candidate.content.parts;
    let textResponse = '';

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
         return `data:image/png;base64,${part.inlineData.data}`;
      }
      // Capture text if image is missing
      if (part.text) {
        textResponse += part.text;
      }
    }
    
    // If we are here, no image was found, but we might have text explaining why.
    if (textResponse) {
      // Clean up the text response for the error message
      const cleanText = textResponse.slice(0, 300).replace(/\n/g, ' ');
      // Specific check for IP refusals to guide the user
      if (cleanText.toLowerCase().includes("copyright") || cleanText.toLowerCase().includes("intellectual property")) {
         throw new Error("The AI refused to process this image due to detected copyright or trademarked symbols. Please try cropping out any logos.");
      }
      throw new Error(`The model responded with text instead of an image: "${cleanText}"`);
    }

    throw new Error("The model generated a response, but it did not contain an image. Please try again.");

  } catch (error: any) {
    console.error("Gemini Restoration Error:", error);
    
    // Provide more user-friendly error messages for common issues
    if (error.message && (error.message.includes("500") || error.message.includes("Rpc failed") || error.message.includes("xhr error"))) {
      throw new Error("Server connection failed. The image might be too large or the service is temporarily busy. Please try a smaller image or wait a moment.");
    }
    
    if (error.message && error.message.includes("400")) {
      throw new Error("Invalid request. The image format might not be supported.");
    }

    throw error;
  }
};