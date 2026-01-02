// import dotenv from 'dotenv';
// dotenv.config();
// import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
// import { BufferMemory } from 'langchain/memory';
// import { BaseMessage } from '@langchain/core/messages';

// /**
//  * TECH STACK USED
//  * - TypeScript
//  * - LangChain (NO LangGraph)
//  * - Google Gemini (2.5 Flash)
//  * - BufferMemory (request-scoped)
//  * - Designed for Next.js Server / API routes
//  */

// // ============ MODEL INITIALIZATION ============
// const model = new ChatGoogleGenerativeAI({
//   model: 'gemini-2.5-flash',
//   apiKey: process.env.GEMINI_API_KEY!,
// });

// // ============ MEMORY FACTORY (IMPORTANT) ============
// function createMemory() {
//   return new BufferMemory({
//     memoryKey: 'chat_history',
//     inputKey: 'input',
//     outputKey: 'output',
//     humanPrefix: 'User',
//     aiPrefix: 'Campaign AI',
//   });
// }

// // ============ TEMPORARY CAMPAIGN FETCH (TEST MODE) ============
// /**
//  * ⚠️ TEMPORARY FUNCTION
//  * Replace this function body with Firestore query later.
//  */
// async function fetchCampaignDescription(
//   campaignId: string
// ): Promise<string> {
//   // ✅ DEFAULT RETURN FOR TESTING PURPOSE
//   return `
// This is a summer electronics sale of 2026 organized by GadgetHub.
// The campaign is hosted at Mumbai Exhibition Center, Bandra Kurla Complex.
// Dates are January 15 to January 22, 2026, from 10 AM to 8 PM daily.
// Offers include 50% off on all smartphones and laptops,
// buy one get one free on selected models,
// and free installation on appliances.
// Special chief guest is tech influencer @GadgetGuruMK on January 18.
// `.trim();
// }

// // ============ PROMPT BUILDER ============
// async function buildPrompt(
//   memory: BufferMemory,
//   campaignDescription: string,
//   userMessage: string
// ): Promise<string> {
//   const memoryVars = await memory.loadMemoryVariables({});
//   const chatHistory = memoryVars.chat_history ?? '';

//   return `
// You are an AI campaign assistant for OutreachX.

// RULES:
// - Answer ONLY using the campaign information below
// - Do NOT hallucinate or invent facts
// - Be concise, accurate, and conversational
// - Do NOT repeat the entire description unless asked

// CAMPAIGN INFORMATION:
// ${campaignDescription}

// CONVERSATION HISTORY:
// ${chatHistory}

// User: ${userMessage}
// Campaign AI:
// `;
// }

// // ============ MAIN CHAT FUNCTION (PRODUCTION READY) ============
// /**
//  * This is the ONLY function your Next.js app should call.
//  */
// export async function runCampaignChat(params: {
//   campaignId: string;
//   userMessage: string;
//   previousMessages?: { input: string; output: string }[];
// }): Promise<string> {
//   const {
//     campaignId,
//     userMessage,
//     previousMessages = [],
//   } = params;

//   // 1️⃣ Load campaign data (currently mocked)
//   const campaignDescription =
//     await fetchCampaignDescription(campaignId);

//   // 2️⃣ Create request-scoped memory
//   const memory = createMemory();

//   // 3️⃣ Restore previous messages (from DB later)
//   for (const msg of previousMessages) {
//     await memory.saveContext(
//       { input: msg.input },
//       { output: msg.output }
//     );
//   }

//   // 4️⃣ Build prompt
//   const prompt = await buildPrompt(
//     memory,
//     campaignDescription,
//     userMessage
//   );

//   // 5️⃣ Invoke LLM
//   const response: BaseMessage = await model.invoke(prompt);

//   const assistantReply =
//     typeof response.content === 'string'
//       ? response.content
//       : (response.content as any[])[0]?.text ?? '';

//   // 6️⃣ Save new interaction to memory
//   await memory.saveContext(
//     { input: userMessage },
//     { output: assistantReply }
//   );

//   return assistantReply;
// }


import 'dotenv/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import * as readlineSync from 'readline-sync';

// SIMULATED DATABASE FETCH (replace with your actual DB call)
async function fetchCampaignData(campaignId: string): Promise<string> {
  // TODO: Replace with your actual DB query
  // Example: const data = await db.campaigns.findOne({ id: campaignId });
  
  // For testing - your exact paragraph example:
  return `
  This is a summer electronics sale of 2026. We are organizing at Mumbai exhibition center, Bandra Kurla Complex. 
  Dates from January 15-22, 2026 (10 AM - 8 PM daily). 
  Offers: 50% off on all smartphones and laptops, buy one get one free for same model, free installation on appliances. 
  Special chief guest tech influencer @GadgetGuruMK on Jan 18.
  `;
}

// Initialize Gemini model
const genAI: GoogleGenerativeAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model: GenerativeModel = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });

async function startChat(): Promise<void> {
  console.log('Outreach X Campaign Chatbot\nType \'exit\' to quit.\n');

  // Fetch campaign data from DB (replace campaignId with actual ID)
  const campaignDescription: string = await fetchCampaignData('summer-sale-2026');
  
  const systemPrompt: string = `You are a helpful campaign assistant. Answer questions ONLY using the following campaign description. 
  Give natural, conversational answers that extract ONLY the relevant information. 
  Do NOT repeat the entire description. Be specific and helpful.
  
  CAMPAIGN DESCRIPTION:
  ${campaignDescription}`;

  const history = [
    {
      role: 'user',
      parts: [{ text: systemPrompt }]
    }
  ];

  const chat = model.startChat({
    history: history as any
  });

  while (true) {
    const userInput: string = readlineSync.question('You: ');
    
    if (userInput.toLowerCase() === 'exit') {
      console.log('Goodbye!');
      break;
    }

    try {
      const result = await chat.sendMessage(userInput);
      const response: string = await result.response.text();
      console.log(`Campaign Bot: ${response}\n`);
    } catch (error) {
      console.error('Error:', error);
    }
  }
}

startChat().catch(console.error);