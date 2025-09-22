import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { GenerateImageRequest, GenerateImageResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const imageEditModel = 'gemini-2.5-flash-image-preview';
const textModel = 'gemini-2.5-flash';

const base64ToGeminiPart = (base64: string): Part => {
  const [mimeType, data] = base64.split(';base64,');
  return {
    inlineData: {
      mimeType: mimeType.replace('data:', ''),
      data,
    },
  };
};

const createPrompt = (request: GenerateImageRequest): string => {
    const { prompt } = request;

    return `
**ROLE:** You are a world-class architectural visualization AI.

**TASK:** Perform a photorealistic re-rendering of an architectural model.

**INPUTS:**
1.  **[BASE IMAGE]:** The architectural model.
    -   **RULE:** You MUST preserve its 3D geometry, form, and perspective exactly. DO NOT alter the structure in any way.
2.  **[STYLE REFERENCE IMAGE]:** This is a mood board for aesthetic inspiration ONLY.
    -   **ACTION:** Analyze and extract its material textures, color palette, lighting style, and overall mood.
    -   **CRITICAL RULE:** You MUST NOT copy, transfer, or composite any objects, shapes, or layouts from this image.
3.  **[TEXT PROMPT]:** The user's specific request is: "${prompt}".

**EXECUTION PLAN:**
1.  Analyze all three inputs.
2.  Apply the aesthetic qualities from the [STYLE REFERENCE IMAGE] to the [BASE IMAGE].
3.  Incorporate the user's [TEXT PROMPT] into the final design.
4.  If the [BASE IMAGE] has a transparent background, create a suitable, photorealistic background that complements the new style. Otherwise, enhance the existing background to match.

**STRICT OUTPUT REQUIREMENT:**
Your only output should be the final rendered image. Do not output any text, commentary, or descriptions.
    `;
};

const createRegenerationPrompt = (adjustmentPrompt: string): string => {
  return `
**ROLE:** You are a world-class architectural visualization AI.

**TASK:** Perform an iterative adjustment on an existing architectural visualization.

**INPUTS:**
1.  **[BASE IMAGE]:** This is the current version of the image to be modified.
2.  **[STYLE REFERENCE IMAGE]:** Continue to use this image for aesthetic consistency in materials, lighting, and mood.
3.  **[TEXT PROMPT]:** The user's specific adjustment request is: "${adjustmentPrompt}".

**EXECUTION PLAN:**
1.  Analyze the [BASE IMAGE] and the user's [TEXT PROMPT].
2.  Modify the [BASE IMAGE] according to the prompt, while maintaining the overall aesthetic established by the [STYLE REFERENCE IMAGE].
3.  Preserve the original image's geometry and composition unless explicitly asked to change it.

**STRICT OUTPUT REQUIREMENT:**
Your only output should be the modified image. Do not output any text, commentary, or descriptions.
  `;
};

export const editArchitectureImage = async (request: GenerateImageRequest, isRegeneration = false): Promise<GenerateImageResponse> => {
    const { baseImage, styleImage, prompt } = request;

    const contents: Part[] = [
        base64ToGeminiPart(baseImage),
        base64ToGeminiPart(styleImage),
        { text: isRegeneration ? createRegenerationPrompt(prompt) : createPrompt(request) },
    ];

    try {
        const result = await ai.models.generateContent({
            model: imageEditModel,
            contents: { parts: contents },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const parts = result.candidates?.[0]?.content?.parts;
        if (!parts || parts.length === 0) {
            throw new Error("AI không trả về nội dung nào. Vui lòng thử lại.");
        }

        const imagePart = parts.find(p => p.inlineData);

        if (!imagePart || !imagePart.inlineData) {
            const textPart = parts.find(p => p.text);
            if (textPart?.text) {
                 console.warn("Model returned text instead of an image:", textPart.text);
            }
            throw new Error("AI đã không trả về hình ảnh. Vui lòng thử lại hoặc thay đổi prompt.");
        }
        
        const imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        
        return { imageUrl, jsonDescription: "" };

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error && error.message.includes('SAFETY')) {
            throw new Error("Yêu cầu đã bị chặn vì lý do an toàn. Vui lòng sửa đổi prompt của bạn.");
        }
        if (error instanceof Error && (error.message.startsWith("AI đã không trả về hình ảnh") || error.message.startsWith("AI không trả về nội dung"))) {
             throw error;
        }
        throw new Error("Tạo ảnh thất bại. Mô hình có thể bị quá tải hoặc đầu vào không hợp lệ.");
    }
};

export const refinePrompt = async (prompt: string): Promise<string> => {
    const fullPrompt = `You are an expert architect and copywriter. Refine the following user prompt to be more descriptive and evocative for an AI image generator. Focus on materials, lighting, atmosphere, and specific architectural styles. The output MUST be only the refined prompt text itself, in Vietnamese.

Original prompt: "${prompt}"

Refined prompt:`;
    try {
        const response = await ai.models.generateContent({
            model: textModel,
            contents: fullPrompt,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error refining prompt:", error);
        throw new Error("Không thể làm rõ prompt.");
    }
};

export const removeBackgroundImage = async (base64Image: string): Promise<string> => {
    const prompt = "Remove the background from this image, making it transparent. The output must be only the image with a transparent background. Do not add any text.";
    try {
        const result = await ai.models.generateContent({
            model: imageEditModel,
            contents: {
                parts: [
                    base64ToGeminiPart(base64Image),
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });
        const parts = result.candidates?.[0]?.content?.parts;
        const imagePart = parts?.find(p => p.inlineData);
        if (!imagePart || !imagePart.inlineData) {
            throw new Error("Không thể tách nền từ hình ảnh.");
        }
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    } catch (error) {
        console.error("Error removing background:", error);
        throw new Error("Lỗi khi tách nền.");
    }
};
