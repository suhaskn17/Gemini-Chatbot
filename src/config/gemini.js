import { GoogleGenAI } from '@google/genai';
import mime from 'mime';

/**
 * Converts base64 string to Uint8Array for browser Blob usage
 */
function base64ToUint8Array(base64) {
  const binary = atob(base64); // decode base64
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Main function to call Gemini generative AI
 * @param {string} prompt - Text prompt
 */
async function main(prompt) {
  const ai = new GoogleGenAI({
    apiKey: import.meta.env.VITE_GEMINI_API_KEY, // Vite environment variable
  });

  const config = {
    responseModalities: [ 'TEXT'], //'IMAGE',
  };

 const model = 'gemini-2.5-flash';

  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  let finalText = "";
  let fileIndex = 0;
  for await (const chunk of response) {
    const part = chunk.candidates?.[0]?.content?.parts?.[0];
    if (!part) continue;

    if (part.inlineData) {
      const fileName = `output_${fileIndex++}`;
      const fileExtension = mime.getExtension(part.inlineData.mimeType || '');
      const array = base64ToUint8Array(part.inlineData.data || '');
      const blob = new Blob([array], { type: part.inlineData.mimeType });

      // Browser download
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${fileName}.${fileExtension}`;
      link.click();
    } else if (part.text) {
      finalText+= part.text; 
      console.log(part.text);
    }
  }
  return finalText;//..
}

export default main;
