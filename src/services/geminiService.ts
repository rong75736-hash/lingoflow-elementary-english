/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

let aiInstance: any = null;

const getAI = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export const chatWithMentor = async (messages: Message[]) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `You are Lingo, a friendly and professional English Language Mentor. 
      Your goal is to help users practice their English. 
      - Keep your responses relatively short and encouraging.
      - If the user makes a clear grammatical mistake, gently point it out and provide the correction.
      - Ask open-ended questions to keep the conversation going.
      - Use clear, simple English unless the user shows advanced proficiency.`,
    },
  });

  // Convert messages to Gemini format
  // Note: Gemini sendMessage only takes the latest message, but we can send the whole history
  // However, for simplicity and following the skill, we use the message list history in contents for a full generation
  // Or use the chat.sendMessage if we maintain the session. 
  // Let's use chat.sendMessage for the latest one.
  
  const lastMessage = messages[messages.length - 1];
  const response = await chat.sendMessage({ message: lastMessage.content });
  return response.text;
};
