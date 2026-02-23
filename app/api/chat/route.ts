import { groq } from "@ai-sdk/groq";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { db } from "@/db";
import { messages as messagesTable, discussions as discussionsTable } from "@/db/schema";
import { RESEARCH_SYSTEM_PROMPT } from "@/lib/prompts";

export async function POST(req: Request) {
  try {
    const { topic, history, discussionId } = await req.json();
    const safeHistory = Array.isArray(history) ? history : [];
    
    const MAX_TURNS = 6;
    const currentTurn = safeHistory.length + 1;
    const lastSender = safeHistory.length > 0 ? safeHistory[safeHistory.length - 1].sender : null;
    const nextAgent = lastSender === "Llama" ? "Gemini" : "Llama";
    
    // Keeping your model choice exactly as requested
    const model = nextAgent === "Llama" 
      ? groq("llama-3.3-70b-versatile") 
      : google("gemini-2.5-flash"); // Note: You mentioned 2.5, ensure your SDK uses the string you've set up in your config

    let activeId = discussionId;
    if (!activeId) {
      const [newDisc] = await db.insert(discussionsTable)
        .values({ topic: topic || "New Research Sequence" })
        .returning({ id: discussionsTable.id });
      activeId = newDisc.id;
    }

    // --- FIX: DYNAMIC ROLE MAPPING ---
    // The model being called NOW is always the 'assistant'.
    // The message it is responding to MUST be the 'user'.
    let formattedMessages: any[] = safeHistory.map((m: any, index: number) => {
      // If the message was sent by the agent we are CALLING NOW, it's 'assistant'
      // Otherwise, it's 'user'
      const isLastMessage = index === safeHistory.length - 1;
      
      // Strict rule for Gemini: The final message in history MUST be role: 'user'
      return {
        role: isLastMessage ? "user" : (m.sender === nextAgent ? "assistant" : "user"),
        content: m.content,
      };
    });

    // Handle First Turn (Empty History)
    if (formattedMessages.length === 0) {
      formattedMessages.push({ role: "user", content: `Research Topic: ${topic}` });
    }

    const { text } = await generateText({
      model,
      system: RESEARCH_SYSTEM_PROMPT(nextAgent, currentTurn, MAX_TURNS, topic),
      messages: formattedMessages,
      ...({ maxTokens: 1000, temperature: 0.7 } as any)
    });

    await db.insert(messagesTable).values({
      sender: nextAgent,
      content: text,
      discussionId: activeId,
    });
    
    return Response.json({ 
      newMessage: { sender: nextAgent, content: text }, 
      discussionId: activeId 
    });
  } catch (error: any) {
    console.error("API_ERR:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}