
import { GoogleGenAI } from "@google/genai";
import { Message, UploadedFile, Sender } from "../types";

// Always initialize with the direct named parameter for API_KEY as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const sendMessageToGemini = async (
  currentMessage: string,
  history: Message[],
  files: UploadedFile[]
): Promise<{ text: string; citations: string[] }> => {
  const model = "gemini-3-flash-preview"; 

  const systemInstruction = `You are a specialized RAG (Retrieval-Augmented Generation) Chatbot for a Data Science Capstone project.
  Your goal is to answer questions strictly based on the provided documents.
  
  Guidelines:
  1. Use the provided documents as your ONLY source of truth for answering specific queries about their content.
  2. If the answer is not in the documents, politely state: "I couldn't find that information in the provided documents."
  3. Cite your sources. When you use information from a document, mention the document name in brackets, e.g., [DocumentName.pdf].
  4. Be concise, professional, and helpful.
  5. Provide a "Confidence Score" (Low/Medium/High) at the end of your response based on how well the documents covered the query.
  `;

  // Convert history to Gemini format
  const pastContent = history.map(msg => ({
    role: msg.sender === Sender.USER ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  // Prepare current message parts
  const currentParts: any[] = [];

  // Add all files to the current context as inline data
  files.forEach(file => {
    currentParts.push({
      inlineData: {
        mimeType: file.type,
        data: file.content
      }
    });
  });

  // Add the text query
  currentParts.push({ text: currentMessage });

  try {
    const response = await ai.models.generateContent({
      model: model,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.1, // Even lower temperature for strict factual retrieval
      },
      contents: [
        ...pastContent,
        {
          role: 'user',
          parts: currentParts
        }
      ]
    });

    const responseText = response.text || "I was unable to generate a response from the documents.";
    
    // Simple citation extraction logic (regex for [DocName])
    const citationRegex = /\[(.*?)\]/g;
    const foundCitations = responseText.match(citationRegex) || [];

    return {
      text: responseText,
      citations: Array.from(new Set(foundCitations)) // Unique citations
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An error occurred while communicating with the AI service.");
  }
};
